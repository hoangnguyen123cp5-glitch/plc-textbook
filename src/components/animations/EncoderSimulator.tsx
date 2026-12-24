'use client';

import React, { useEffect, useState } from 'react';
import { BLUE, buttonStyle, Choice, GREEN, INK, levelPath, LINE, MUTED, NAVY, ORANGE, Panel, PanelRow, Readings, Slider, Stage, Status, tabular } from './simKit';

/* ═════════════════════════════════════════════════════════════════════════
   SECTION 9.1: INCREMENTAL ENCODER
   Turn the shaft and watch tracks A, B and the index pulse Z. The counter
   follows the pulses, so a lost pulse stays as a position error until the
   next reference run.
═════════════════════════════════════════════════════════════════════════ */

const PPR = 12; // slots on the drawn disc
const REAL_PPR = 1024; // typical industrial encoder
const PITCH = 360 / PPR; // degrees per slot
const MAX_RPM = 20;
const TICK_MS = 40;
const SUB = 4; // samples per tick
const DT = TICK_MS / 1000 / SUB;
const WINDOW = 400; // samples on the chart (4 s)
const LOST = 3;

interface EncoderState {
  /** Shaft position in slot periods since the start. Whole turns are multiples of PPR. */
  p: number;
  rpm: number;
  /** Shaft position at which the counter reads zero. */
  zero: number;
  lost: number;
  homing: boolean;
  history: number[];
}

const frac = (v: number) => v - Math.floor(v);
const mod = (v: number, n: number) => ((v % n) + n) % n;

/* A slot is half a period wide. Track B is the same signal a quarter of a period later. */
const trackA = (p: number) => frac(p) < 0.5;
const trackB = (p: number) => frac(p - 0.25) < 0.5;
const trackZ = (p: number) => mod(p, PPR) < 0.5;

function initialState(): EncoderState {
  const rpm = 10;
  const p = 0.1;
  const perSample = (rpm / 60) * PPR * DT;
  return { p, rpm, zero: 0, lost: 0, homing: false, history: Array.from({ length: WINDOW }, (_, i) => p - (WINDOW - 1 - i) * perSample) };
}

function step(s: EncoderState): EncoderState {
  const dp = (s.rpm / 60) * PPR * DT;
  let { p, zero, lost, homing } = s;
  const added: number[] = [];
  for (let i = 0; i < SUB; i++) {
    const next = p + dp;
    if (homing && Math.floor(next / PPR) !== Math.floor(p / PPR)) {
      zero = Math.round(next / PPR) * PPR;
      lost = 0;
      homing = false;
    }
    p = next;
    added.push(p);
  }
  return { ...s, p, zero, lost, homing, history: [...s.history.slice(SUB), ...added] };
}

/* Ring sector on the disc, angles in degrees clockwise from the top. */
function sector(from: number, to: number, r0: number, r1: number) {
  const pt = (a: number, r: number) => `${(r * Math.sin((a * Math.PI) / 180)).toFixed(2)},${(-r * Math.cos((a * Math.PI) / 180)).toFixed(2)}`;
  return `M${pt(from, r1)}A${r1},${r1} 0 0 1 ${pt(to, r1)}L${pt(to, r0)}A${r0},${r0} 0 0 0 ${pt(from, r0)}Z`;
}

/* Sensor B sits one slot plus a quarter of a period away from sensor A. */
const SENSOR_B_ANGLE = PITCH * 1.25;

export default function EncoderSimulator() {
  const [state, setState] = useState<EncoderState>(initialState);
  const [running, setRunning] = useState(true);
  const [factor, setFactor] = useState<1 | 4>(1);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setState(step), TICK_MS);
    return () => clearInterval(id);
  }, [running]);

  const { p, rpm, zero, lost, homing, history } = state;
  const moving = running && rpm !== 0;
  const a = trackA(p);
  const b = trackB(p);
  const z = trackZ(p);

  const count = Math.floor((p - zero) * factor) + lost * factor;
  const perTurn = PPR * factor;
  const countedAngle = (mod(count, perTurn) / perTurn) * 360;
  const shaftAngle = mod(p * PITCH, 360);
  const freq = (Math.abs(rpm) / 60) * PPR;
  const realFreq = (Math.abs(rpm) / 60) * REAL_PPR;
  const errorDeg = lost * PITCH;

  let direction = 'Standstill';
  if (moving) direction = rpm > 0 ? 'Forward: A leads B' : 'Reverse: B leads A';

  let status = 'The shaft stands still. No edges arrive, so the counter keeps its value.';
  if (!running) status = 'The simulation is paused.';
  else if (homing && !moving) status = 'The reference run waits for the index pulse Z. Turn the shaft.';
  else if (homing) status = 'Reference run: the counter is set to 0 at the next index pulse Z.';
  else if (lost !== 0) status = `${Math.abs(lost)} pulses were lost, so the counted position is wrong by ${Math.abs(errorDeg)}°. The controller cannot notice this by itself.`;
  else if (moving && rpm > 0) status = 'A rises before B. The controller recognizes forward rotation and counts up.';
  else if (moving) status = 'B rises before A. The controller recognizes reverse rotation and counts down.';

  const tracks = [
    { name: 'A', now: a, color: BLUE, y: 62, values: history.map(trackA) },
    { name: 'B', now: b, color: ORANGE, y: 142, values: history.map(trackB) },
    { name: 'Z', now: z, color: GREEN, y: 222, values: history.map(trackZ) },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', color: INK }}>
      <Stage viewBox="0 0 1180 316" label="Encoder disc with sensors A, B and Z, their pulse trains, and the counter in the PLC">
        {/* Disc */}
        <g transform="translate(160,170)">
          <g transform={`rotate(${(p * PITCH).toFixed(2)})`}>
            <circle r="122" fill="#dbe3ec" stroke={NAVY} strokeWidth="1.5" />
            {Array.from({ length: PPR }, (_, i) => (
              <path key={i} d={sector(i * PITCH - PITCH / 2, i * PITCH, 86, 114)} fill="#ffffff" stroke="#94a3b8" strokeWidth="1" />
            ))}
            <path d={sector(-PITCH / 2, 0, 50, 76)} fill="#ffffff" stroke={GREEN} strokeWidth="2" />
            <circle r="20" fill={NAVY} />
            <rect x="-4" y="-20" width="8" height="12" fill="#ffffff" />
          </g>
          <SensorDot x={0} y={-100} on={a} color={BLUE} name="A" lx={0} ly={-132} />
          <SensorDot
            x={100 * Math.sin((SENSOR_B_ANGLE * Math.PI) / 180)}
            y={-100 * Math.cos((SENSOR_B_ANGLE * Math.PI) / 180)}
            on={b}
            color={ORANGE}
            name="B"
            lx={138 * Math.sin((SENSOR_B_ANGLE * Math.PI) / 180)}
            ly={-138 * Math.cos((SENSOR_B_ANGLE * Math.PI) / 180) + 8}
          />
          <SensorDot x={0} y={-63} on={z} color={GREEN} name="Z" lx={-22} ly={-57} />
        </g>

        {/* Pulse trains */}
        <text x="380" y="26" fontSize="15" fontWeight="700" fill={INK}>Sensor signals, last 4 s</text>
        {tracks.map((t) => (
          <g key={t.name}>
            <text x="362" y={t.y + 32} textAnchor="end" fontSize="20" fontWeight="700" fill={t.color}>{t.name}</text>
            <line x1="380" x2="880" y1={t.y + 50} y2={t.y + 50} stroke="#e2e8f0" />
            <path d={levelPath(t.values, 380, 880, t.y, t.y + 50)} fill="none" stroke={t.color} strokeWidth="2.5" />
            <text x="894" y={t.y + 32} fontSize="18" fontWeight="700" fill={t.now ? t.color : MUTED}>{t.now ? 1 : 0}</text>
          </g>
        ))}
        <text x="880" y="300" textAnchor="end" fontSize="13.5" fill={MUTED}>now</text>
        <text x="380" y="300" fontSize="13.5" fill={MUTED}>4 s ago</text>

        {/* Counter */}
        <path d="M914,167 H944" stroke={NAVY} strokeWidth="2.5" fill="none" />
        <path d="M940,161 L952,167 L940,173 Z" fill={NAVY} />
        <rect x="954" y="42" width="216" height="250" rx="8" fill="#ffffff" stroke={NAVY} strokeWidth="1.5" />
        <text x="1062" y="74" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>High-speed counter</text>
        <text x="1062" y="95" textAnchor="middle" fontSize="13.5" fill={MUTED}>S7-1200, A/B counting {factor}x</text>
        <text x="1062" y="168" textAnchor="middle" fontSize="54" fontWeight="700" fill={lost ? ORANGE : NAVY} style={tabular}>{String(count).replace('-', '−')}</text>
        <text x="1062" y="198" textAnchor="middle" fontSize="13.5" fill={MUTED}>count value</text>
        <text x="1062" y="244" textAnchor="middle" fontSize="16" fontWeight="700" fill={moving ? (rpm > 0 ? BLUE : ORANGE) : MUTED}>{direction}</text>
        <text x="1062" y="268" textAnchor="middle" fontSize="13.5" fill={MUTED}>{moving ? (rpm > 0 ? 'counting up' : 'counting down') : 'count is held'}</text>
      </Stage>

      <PanelRow>
        <Panel title="Turn the shaft">
          <Slider
            label="Speed"
            value={rpm}
            display={`${String(rpm).replace('-', '−')} rpm`}
            min={-MAX_RPM}
            max={MAX_RPM}
            step={1}
            onChange={(v) => setState((s) => ({ ...s, rpm: v }))}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
            <button type="button" onClick={() => setState((s) => ({ ...s, rpm: -s.rpm }))} style={buttonStyle}>Reverse</button>
            <button type="button" onClick={() => setState((s) => ({ ...s, rpm: 0 }))} style={buttonStyle}>Stop</button>
            <button type="button" onClick={() => setRunning((r) => !r)} style={buttonStyle}>{running ? 'Pause' : 'Resume'}</button>
          </div>
          <Choice
            label="Edges counted per period"
            options={[{ value: 1, label: '1x: one' }, { value: 4, label: '4x: all four' }] as const}
            value={factor}
            onChange={setFactor}
          />
        </Panel>

        <Panel title="From pulses to position and speed">
          <Readings
            rows={[
              { label: 'Counts per turn', value: `${PPR} × ${factor} = ${perTurn}` },
              { label: 'Resolution', value: `${360 / perTurn}°` },
              { label: 'Pulse frequency', value: `${freq.toFixed(1)} Hz` },
              { label: 'Speed', value: `${freq.toFixed(1)} / ${PPR} × 60 = ${Math.abs(rpm)} rpm` },
            ]}
          />
          <p style={{ margin: 'auto 0 0', paddingTop: '10px', borderTop: `1px solid ${LINE}`, fontSize: '14px', lineHeight: 1.45, color: '#1e293b' }}>
            This disc has only {PPR} slots so that you can see them. An encoder with {REAL_PPR} pulses per revolution gives {realFreq.toFixed(0)} Hz at this speed.
          </p>
        </Panel>

        <Panel title="When pulses are lost">
          <Readings
            rows={[
              { label: 'Real shaft angle', value: `${shaftAngle.toFixed(0)}°` },
              { label: 'Angle from the counter', value: `${countedAngle.toFixed(0)}°`, color: lost ? ORANGE : INK },
              { label: 'Error from lost pulses', value: `${Math.abs(errorDeg)}°`, color: lost ? ORANGE : GREEN },
            ]}
          />
          <button
            type="button"
            disabled={!moving}
            onClick={() => setState((s) => ({ ...s, lost: s.lost - Math.sign(s.rpm) * LOST }))}
            style={{ ...buttonStyle, marginTop: 'auto', opacity: moving ? 1 : 0.5, cursor: moving ? 'pointer' : 'not-allowed' }}
          >
            Lose {LOST} pulses
          </button>
          <button
            type="button"
            disabled={homing}
            onClick={() => setState((s) => ({ ...s, homing: true }))}
            style={{ ...buttonStyle, background: NAVY, borderColor: NAVY, color: '#ffffff' }}
          >
            {homing ? 'Waiting for index pulse Z' : 'Start reference run'}
          </button>
        </Panel>
      </PanelRow>

      <Status>{status}</Status>
    </div>
  );
}

function SensorDot({ x, y, on, color, name, lx, ly }: { x: number; y: number; on: boolean; color: string; name: string; lx: number; ly: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="8" fill={on ? color : '#ffffff'} stroke={color} strokeWidth="3" />
      <text x={lx} y={ly} textAnchor="middle" fontSize="18" fontWeight="700" fill={color}>{name}</text>
    </g>
  );
}
