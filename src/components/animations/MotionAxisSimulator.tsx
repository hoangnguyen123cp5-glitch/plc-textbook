'use client';

import React, { useEffect, useState } from 'react';
import { BLUE, buttonStyle, Choice, clamp, GREEN, INK, LINE, MUTED, NAVY, ORANGE, Panel, PanelRow, Readings, Slider, Stage, Status, tabular } from './simKit';

/* ═════════════════════════════════════════════════════════════════════════
   SECTION 9.4: POSITIONING ONE AXIS THROUGH A PTO
   The PLC sends pulses and assumes that the motor follows them. With a ramp
   that is too short the motor loses steps and the PLC does not notice.
═════════════════════════════════════════════════════════════════════════ */

const LENGTH = 500; // mm
const PULSES_PER_MM = 10;
const V_MAX = 200; // mm/s, reached within the ramp time
const HOME_SPEED = 120; // mm/s
const MOTOR_LIMIT = 700; // mm/s², acceleration the motor of this model can follow
const TICK_MS = 40;
const DT = TICK_MS / 1000;
const SPAN = 8; // s on the chart
const WINDOW = SPAN / DT;

type Kind = 'absolute' | 'relative';

interface Move {
  from: number;
  dir: number;
  distance: number;
  accel: number;
  peak: number;
  tRamp: number;
  tFlat: number;
  t: number;
  /** Step loss that builds up while the axis accelerates, in mm. */
  loss: number;
  actualFrom: number;
}

interface AxisState {
  power: boolean;
  homed: boolean;
  homing: boolean;
  /** Position the PLC calculates from its own pulses. */
  plc: number;
  /** Real position of the carriage. */
  actual: number;
  v: number;
  move: Move | null;
  result: 'none' | 'done' | 'error';
  error: string;
  history: number[];
}

function initialState(): AxisState {
  return { power: false, homed: false, homing: false, plc: 0, actual: 180, v: 0, move: null, result: 'none', error: '', history: new Array(WINDOW).fill(0) };
}

function plan(from: number, actualFrom: number, travel: number, speed: number, ramp: number): Move {
  const accel = V_MAX / ramp;
  const distance = Math.abs(travel);
  const peak = Math.min(speed, Math.sqrt(distance * accel));
  const tRamp = peak / accel;
  const tFlat = Math.max(0, (distance - peak * tRamp) / peak);
  const loss = accel > MOTOR_LIMIT ? Math.min(distance * 0.5, 12 * (accel / MOTOR_LIMIT - 1)) : 0;
  return { from, actualFrom, dir: Math.sign(travel), distance, accel, peak, tRamp, tFlat, t: 0, loss };
}

/** Travelled distance and speed at time t of a trapezoidal profile. */
function profile(m: Move, t: number) {
  const end = 2 * m.tRamp + m.tFlat;
  if (t >= end) return { s: m.distance, v: 0, finished: true };
  if (t < m.tRamp) return { s: 0.5 * m.accel * t * t, v: m.accel * t, finished: false };
  if (t < m.tRamp + m.tFlat) return { s: 0.5 * m.peak * m.tRamp + m.peak * (t - m.tRamp), v: m.peak, finished: false };
  const left = end - t;
  return { s: m.distance - 0.5 * m.accel * left * left, v: m.accel * left, finished: false };
}

function step(a: AxisState): AxisState {
  let next: AxisState = a;
  if (a.homing) {
    const actual = a.actual - HOME_SPEED * DT;
    next = actual <= 0 ? { ...a, actual: 0, plc: 0, v: 0, homing: false, homed: true, result: 'done' } : { ...a, actual, plc: a.plc - HOME_SPEED * DT, v: -HOME_SPEED };
  } else if (a.move) {
    const m = { ...a.move, t: a.move.t + DT };
    const { s, v, finished } = profile(m, m.t);
    const lost = m.loss * clamp(m.t / m.tRamp, 0, 1);
    next = {
      ...a,
      plc: m.from + m.dir * s,
      actual: m.actualFrom + m.dir * Math.max(0, s - lost),
      v: m.dir * v,
      move: finished ? null : m,
      result: finished ? 'done' : 'none',
    };
  }
  return { ...next, history: [...next.history.slice(1), next.v] };
}

const AX0 = 60;
const AX1 = 830;
const toX = (mm: number) => AX0 + (clamp(mm, 0, LENGTH) / LENGTH) * (AX1 - AX0);
const num = (v: number, digits = 1) => (Math.abs(v) < 0.05 ? (0).toFixed(digits) : v.toFixed(digits)).replace('-', '−');

export default function MotionAxisSimulator() {
  const [axis, setAxis] = useState<AxisState>(initialState);
  const [kind, setKind] = useState<Kind>('absolute');
  const [position, setPosition] = useState(400);
  const [distance, setDistance] = useState(100);
  const [speed, setSpeed] = useState(150);
  const [ramp, setRamp] = useState(0.5);

  useEffect(() => {
    const id = setInterval(() => setAxis(step), TICK_MS);
    return () => clearInterval(id);
  }, []);

  const { power, homed, homing, plc, actual, v, move, result, error, history } = axis;
  const busy = homing || move !== null;
  const deviation = homed ? actual - plc : 0;
  const drift = !homing && homed && Math.abs(deviation) > 0.5;
  const accel = V_MAX / ramp;
  const name = kind === 'absolute' ? 'MC_MoveAbsolute' : 'MC_MoveRelative';

  const execute = () =>
    setAxis((a) => {
      if (a.homing || a.move) return a;
      const travel = kind === 'absolute' ? position - a.plc : distance;
      const fail = (text: string): AxisState => ({ ...a, result: 'error', error: text });
      if (!a.power) return fail('The axis is not enabled. Switch on MC_Power first.');
      if (kind === 'absolute' && !a.homed) return fail('The axis is not homed, so an absolute position has no meaning yet. Start MC_Home.');
      if (a.actual + travel < -0.5 || a.actual + travel > LENGTH + 0.5) return fail('The target lies beyond the end of the axis.');
      if (Math.abs(travel) < 0.05) return { ...a, result: 'done', error: '' };
      return { ...a, move: plan(a.plc, a.actual, travel, speed, ramp), result: 'none', error: '' };
    });

  const home = () =>
    setAxis((a) => {
      if (a.homing || a.move) return a;
      if (!a.power) return { ...a, result: 'error', error: 'The axis is not enabled. Switch on MC_Power first.' };
      return { ...a, homing: true, homed: false, result: 'none', error: '' };
    });

  let status = 'The axis is ready for the next command.';
  if (result === 'error') status = error;
  else if (homing) status = 'MC_Home moves to the reference switch and sets the position to 0 there.';
  else if (move && move.t < move.tRamp) status = accel > MOTOR_LIMIT ? 'The ramp is too short. The pulse frequency rises faster than the motor can follow, so it loses steps.' : 'The pulse frequency rises along the ramp and the axis accelerates.';
  else if (move && move.t < move.tRamp + move.tFlat) status = 'The pulse frequency is constant, so the axis travels at constant speed.';
  else if (move) status = 'The pulse frequency falls along the ramp and the axis brakes to the target.';
  else if (drift) status = `The PLC reports ${num(plc)} mm, but the carriage stands at ${num(actual)} mm. Without feedback the PLC cannot notice the lost steps. Home the axis again.`;
  else if (!power) status = 'The axis is disabled. Every motion program starts with MC_Power.';
  else if (!homed) status = 'The axis is enabled, but its position is unknown until MC_Home has run.';

  const yV = (value: number) => 254 - (value / V_MAX) * 44;
  const points = history.map((h, i) => `${(AX0 + (i / (WINDOW - 1)) * (AX1 - AX0)).toFixed(1)},${yV(h).toFixed(1)}`).join(' ');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', color: INK }}>
      <Stage viewBox="0 0 1180 316" label="Linear axis with a carriage, its velocity over time and the pulse output">
        {/* Axis */}
        <rect x={AX0} y="96" width={AX1 - AX0} height="12" rx="3" fill="#cbd5e1" />
        <rect x={AX0 - 10} y="60" width="10" height="48" fill={homed ? GREEN : '#94a3b8'} />
        <text x={AX0 - 10} y="50" fontSize="13.5" fill={MUTED}>Reference switch</text>
        {[0, 100, 200, 300, 400, 500].map((mm) => (
          <g key={mm}>
            <line x1={toX(mm)} x2={toX(mm)} y1="108" y2="118" stroke={MUTED} strokeWidth="1.5" />
            <text x={toX(mm)} y="135" textAnchor="middle" fontSize="13.5" fill={MUTED}>{mm} mm</text>
          </g>
        ))}
        {kind === 'absolute' && (
          <g>
            <line x1={toX(position)} x2={toX(position)} y1="36" y2="96" stroke={BLUE} strokeWidth="2" strokeDasharray="5 4" />
            <text x={toX(position)} y="28" textAnchor="middle" fontSize="14" fontWeight="600" fill={BLUE}>Target {position}</text>
          </g>
        )}
        <g transform={`translate(${toX(actual).toFixed(1)},0)`}>
          <rect x="-34" y="62" width="68" height="34" rx="5" fill={drift ? ORANGE : NAVY} />
          <path d="M0,96 l-7,-10 h14 Z" fill="#ffffff" />
        </g>

        {/* Velocity */}
        <text x={AX0} y="180" fontSize="15" fontWeight="700" fill={INK}>Velocity, last {SPAN} s</text>
        {[-V_MAX, 0, V_MAX].map((value) => (
          <g key={value}>
            <line x1={AX0} x2={AX1} y1={yV(value)} y2={yV(value)} stroke="#e2e8f0" strokeWidth={value === 0 ? 2 : 1} />
            <text x={AX0 - 6} y={yV(value) + 5} textAnchor="end" fontSize="13" fill={MUTED}>{String(value).replace('-', '−')}</text>
          </g>
        ))}
        <polyline points={points} fill="none" stroke={BLUE} strokeWidth="2.5" strokeLinejoin="round" />
        <text x={AX1} y="314" textAnchor="end" fontSize="13" fill={MUTED}>now, in mm/s</text>

        {/* PTO */}
        <rect x="880" y="14" width="290" height="290" rx="8" fill="#ffffff" stroke={NAVY} strokeWidth="1.5" />
        <text x="1025" y="42" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>Position in the PLC</text>
        <text x="1025" y="92" textAnchor="middle" fontSize="38" fontWeight="700" fill={homed ? NAVY : MUTED} style={tabular}>{homed ? `${num(plc)} mm` : 'unknown'}</text>
        <text x="896" y="136" fontSize="14.5" fill={MUTED}>Pulses %Q0.0</text>
        <text x="1156" y="136" textAnchor="end" fontSize="16" fontWeight="700" fill={INK} style={tabular}>{(Math.abs(v) * PULSES_PER_MM).toFixed(0)} Hz</text>
        <text x="896" y="166" fontSize="14.5" fill={MUTED}>Direction %Q0.1</text>
        <text x="1156" y="166" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>{v < -0.01 ? 'backward' : 'forward'}</text>
        <line x1="896" x2="1156" y1="186" y2="186" stroke={LINE} />
        {[
          { label: 'Busy', on: busy, color: BLUE },
          { label: 'Done', on: result === 'done' && !busy, color: GREEN },
          { label: 'Error', on: result === 'error', color: ORANGE },
        ].map((f, i) => (
          <g key={f.label}>
            <circle cx="908" cy={212 + i * 32} r="9" fill={f.on ? f.color : '#ffffff'} stroke={f.on ? f.color : '#94a3b8'} strokeWidth="2" />
            <text x="928" y={217 + i * 32} fontSize="15" fontWeight={f.on ? 700 : 400} fill={f.on ? f.color : MUTED}>{f.label}</text>
          </g>
        ))}
      </Stage>

      <PanelRow>
        <Panel title="1. Prepare the axis">
          <button
            type="button"
            aria-pressed={power}
            disabled={busy}
            onClick={() => setAxis((a) => ({ ...a, power: !a.power, result: 'none', error: '' }))}
            style={{ ...buttonStyle, borderColor: power ? GREEN : LINE, background: power ? '#ecfdf3' : '#ffffff', color: power ? GREEN : INK, opacity: busy ? 0.5 : 1 }}
          >
            MC_Power: {power ? 'axis enabled' : 'axis disabled'}
          </button>
          <button type="button" disabled={busy} onClick={home} style={{ ...buttonStyle, opacity: busy ? 0.5 : 1 }}>MC_Home: find the reference</button>
          <Readings
            rows={[
              { label: 'Real position', value: `${num(actual)} mm` },
              { label: 'Difference from the PLC', value: homed ? `${num(deviation)} mm` : 'not homed', color: drift ? ORANGE : INK },
            ]}
          />
        </Panel>

        <Panel title="2. Set speed and ramp">
          <Slider label="Velocity" value={speed} display={`${speed} mm/s`} min={20} max={V_MAX} step={10} onChange={setSpeed} />
          <Slider label="Ramp time to maximum speed" value={ramp} display={`${ramp.toFixed(1)} s`} min={0.1} max={2} step={0.1} onChange={setRamp} />
          <Readings
            rows={[
              { label: 'Acceleration', value: `${accel.toFixed(0)} mm/s²`, color: accel > MOTOR_LIMIT ? ORANGE : INK },
              { label: 'This motor can follow', value: `${MOTOR_LIMIT} mm/s²` },
            ]}
          />
        </Panel>

        <Panel title="3. Move the axis">
          <Choice
            label="Instruction"
            options={[{ value: 'absolute', label: 'MoveAbsolute' }, { value: 'relative', label: 'MoveRelative' }] as const}
            value={kind}
            onChange={setKind}
          />
          {kind === 'absolute' ? (
            <Slider label="Position" value={position} display={`${position} mm`} min={0} max={LENGTH} step={10} onChange={setPosition} />
          ) : (
            <Slider label="Distance" value={distance} display={`${num(distance, 0)} mm`} min={-300} max={300} step={10} onChange={setDistance} />
          )}
          <button type="button" disabled={busy} onClick={execute} style={{ ...buttonStyle, marginTop: 'auto', background: NAVY, borderColor: NAVY, color: '#ffffff', opacity: busy ? 0.5 : 1 }}>
            Execute {name}
          </button>
        </Panel>
      </PanelRow>

      <Status>{status}</Status>
    </div>
  );
}
