'use client';

import React, { useEffect, useState } from 'react';
import { BLUE, buttonStyle, GREEN, INK, levelPath, LINE, MUTED, NAVY, ORANGE, Panel, PanelRow, Readings, Slider, Stage, Status } from './simKit';

/* ═════════════════════════════════════════════════════════════════════════
   SECTION 8.3: HARDWARE INTERRUPT AND CYCLIC PROGRAM
   One sensor pulse is handled twice: by OB1, which reads the input once per
   scan, and by OB40, which interrupts OB1 as soon as the edge arrives.
═════════════════════════════════════════════════════════════════════════ */

const TICK_MS = 50;
const SUB = 2;
const DT = 0.5; // ms per sample, so 1 s on screen shows 20 ms
const SPAN = 120; // ms on the chart
const WINDOW = SPAN / DT;
const IO_TIME = 1; // ms for writing the outputs and reading the inputs
const OB40_TIME = 3; // ms, drawn longer than a typical short interrupt OB
const BELT = 2; // mm per ms, equal to 2 m/s

type Phase = 'io' | 'run' | 'protected' | 'paused';

interface Sample {
  sensor: boolean;
  phase: Phase;
  ob40: boolean;
  q0: boolean;
  q1: boolean;
}

interface CpuState {
  scanTime: number;
  pulse: number;
  protect: boolean;
  /** Program time already used in this scan. Stands still while OB40 runs. */
  used: number;
  sensorLeft: number;
  image: boolean;
  pending: boolean;
  ob40Left: number;
  /** Time since the sensor edge, or null before the first one. */
  since: number | null;
  seen: boolean;
  q0Image: boolean;
  q0: boolean;
  q1: boolean;
  tCyclic: number | null;
  tInterrupt: number | null;
  history: Sample[];
}

const IDLE: Sample = { sensor: false, phase: 'run', ob40: false, q0: false, q1: false };

const newEvent = { since: 0, seen: false, q0Image: false, q0: false, q1: false, tCyclic: null, tInterrupt: null };

function initialState(): CpuState {
  return { scanTime: 20, pulse: 25, protect: false, used: 8, sensorLeft: 0, image: false, pending: false, ob40Left: 0, ...newEvent, since: null, history: Array.from({ length: WINDOW }, () => IDLE) };
}

const inProtected = (s: CpuState) => s.protect && s.used >= s.scanTime * 0.35 && s.used < s.scanTime * 0.85;

function trigger(s: CpuState): CpuState {
  return { ...s, ...newEvent, sensorLeft: s.pulse, pending: true, ob40Left: 0 };
}

function step(state: CpuState): CpuState {
  const s = { ...state };
  const added: Sample[] = [];
  for (let i = 0; i < SUB; i++) {
    const sensor = s.sensorLeft > 0;

    if (s.pending && s.ob40Left <= 0 && !inProtected(s)) {
      s.pending = false;
      s.ob40Left = OB40_TIME;
      s.q1 = true; // written directly to the output with :P
      s.tInterrupt = s.since;
    }

    let phase: Phase;
    const ob40 = s.ob40Left > 0;
    if (ob40) {
      s.ob40Left -= DT;
      phase = 'paused';
    } else {
      if (s.used === 0) {
        // Start of a scan: write the outputs, then read the inputs.
        if (s.q0Image && !s.q0) {
          s.q0 = true;
          s.tCyclic = s.since;
        }
        s.image = sensor;
        if (sensor && !s.seen) {
          s.seen = true;
          s.q0Image = true;
        }
      }
      phase = s.used < IO_TIME ? 'io' : inProtected(s) ? 'protected' : 'run';
      s.used += DT;
      if (s.used >= s.scanTime) s.used = 0;
    }

    s.sensorLeft = Math.max(0, s.sensorLeft - DT);
    if (s.since !== null) s.since += DT;
    added.push({ sensor, phase, ob40, q0: s.q0, q1: s.q1 });
  }
  s.history = [...s.history.slice(SUB), ...added];
  return s;
}

/** Starts with a full chart: OB1 has already run for a while when the first part arrives. */
function firstState(): CpuState {
  let s = initialState();
  for (let i = 0; i < WINDOW / SUB; i++) s = step(s);
  return trigger(s);
}

const X0 = 200;
const X1 = 1120;
const PHASES: Record<Phase, string> = { io: NAVY, run: '#a9cbe6', protected: '#f3b98d', paused: '#ffffff' };

/** Joins equal neighbours, so that the program is drawn as a few long blocks. */
function blocks(history: Sample[]) {
  const list: { phase: Phase; from: number; to: number }[] = [];
  history.forEach((h, i) => {
    const last = list[list.length - 1];
    if (last && last.phase === h.phase) last.to = i + 1;
    else list.push({ phase: h.phase, from: i, to: i + 1 });
  });
  return list;
}

const ms = (t: number | null) => (t === null ? '' : `${t.toFixed(1)} ms`);

export default function InterruptSimulator() {
  const [cpu, setCpu] = useState<CpuState>(firstState);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setCpu(step), TICK_MS);
    return () => clearInterval(id);
  }, [running]);

  const { scanTime, pulse, protect, sensorLeft, pending, ob40Left, since, seen, q0, q1, tCyclic, tInterrupt, history } = cpu;
  const missed = since !== null && sensorLeft <= 0 && !seen;
  const x = (i: number) => X0 + (i / WINDOW) * (X1 - X0);

  let status = 'Press the button to send a sensor pulse at a new moment of the scan.';
  if (!running) status = 'The simulation is paused.';
  else if (pending) status = 'The edge arrived between DIS_AIRT and EN_AIRT. OB40 has to wait until the protected section ends.';
  else if (ob40Left > 0) status = 'OB40 runs now. OB1 stands still and continues afterwards at the same place.';
  else if (missed) status = 'The pulse ended before OB1 read the inputs again, so the cyclic program never saw it. OB40 did.';
  else if (since !== null && !seen) status = 'OB40 has already reacted. OB1 will read the input only at the start of its next scan.';
  else if (seen && !q0) status = 'OB1 has read the input. Its output is written at the start of the following scan.';
  else if (q0) status = `OB40 reacted after ${ms(tInterrupt)}, the cyclic program after ${ms(tCyclic)}. Send another pulse: the cyclic time changes with the moment of the edge.`;

  const distance = (t: number | null) => (t === null ? '' : `, ${(t * BELT).toFixed(0)} mm`);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', color: INK }}>
      <Stage viewBox="0 0 1180 316" label="Time chart of the sensor, OB1, OB40 and two outputs">
        <RowLabel y={34} title="Sensor %I0.0" sub="part arrives" color={BLUE} />
        <path d={levelPath(history.map((h) => h.sensor), X0, X1, 16, 52)} fill="none" stroke={BLUE} strokeWidth="2.5" />

        <RowLabel y={94} title="OB1" sub="cyclic program" color={INK} />
        {blocks(history).map((b) => (
          <rect key={b.from} x={x(b.from)} y="74" width={x(b.to) - x(b.from)} height="38" fill={PHASES[b.phase]} stroke={b.phase === 'paused' ? '#94a3b8' : 'none'} strokeDasharray={b.phase === 'paused' ? '3 3' : undefined} />
        ))}

        <RowLabel y={154} title="OB40" sub="hardware interrupt" color={INK} />
        <line x1={X0} x2={X1} y1="172" y2="172" stroke="#e2e8f0" strokeWidth="2" />
        {history.map((h, i) => (h.ob40 && !history[i - 1]?.ob40 ? <rect key={i} x={x(i)} y="134" width={x(Math.min(WINDOW, i + OB40_TIME / DT)) - x(i)} height="38" fill={GREEN} /> : null))}

        <RowLabel y={214} title="%Q0.1:P" sub="set in OB40" color={GREEN} />
        <path d={levelPath(history.map((h) => h.q1), X0, X1, 196, 232)} fill="none" stroke={GREEN} strokeWidth="2.5" />
        <RowLabel y={274} title="%Q0.0" sub="set in OB1" color={ORANGE} />
        <path d={levelPath(history.map((h) => h.q0), X0, X1, 256, 292)} fill="none" stroke={ORANGE} strokeWidth="2.5" />
        <text x={X1} y="311" textAnchor="end" fontSize="13.5" fill={MUTED}>now</text>
        <text x={X0} y="311" fontSize="13.5" fill={MUTED}>{SPAN} ms ago</text>
        {[
          { on: q1, y: 214, color: GREEN },
          { on: q0, y: 274, color: ORANGE },
        ].map((l) => (
          <circle key={l.y} cx="1150" cy={l.y} r="13" fill={l.on ? l.color : '#ffffff'} stroke={l.on ? l.color : '#94a3b8'} strokeWidth="2.5" />
        ))}
      </Stage>

      <PanelRow>
        <Panel title="Send a sensor pulse">
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '8px' }}>
            <button type="button" onClick={() => { setRunning(true); setCpu(trigger); }} style={{ ...buttonStyle, background: NAVY, borderColor: NAVY, color: '#ffffff' }}>Send a part past it</button>
            <button type="button" onClick={() => setRunning((r) => !r)} style={buttonStyle}>{running ? 'Pause' : 'Resume'}</button>
          </div>
          <Slider label="Pulse length" value={pulse} display={`${pulse} ms`} min={2} max={40} step={1} onChange={(v) => setCpu((s) => ({ ...s, pulse: v }))} />
          <Slider label="Scan time of OB1" value={scanTime} display={`${scanTime} ms`} min={5} max={40} step={1} onChange={(v) => setCpu((s) => ({ ...s, scanTime: v, used: s.used >= v ? 0 : s.used }))} />
        </Panel>

        <Panel title="Reaction time" aside="belt at 2 m/s">
          <Readings
            rows={[
              { label: 'OB40, %Q0.1:P', value: tInterrupt === null ? 'waiting' : `${ms(tInterrupt)}${distance(tInterrupt)}`, color: tInterrupt === null ? INK : GREEN },
              { label: 'OB1, %Q0.0', value: missed ? 'pulse missed' : tCyclic === null ? 'waiting' : `${ms(tCyclic)}${distance(tCyclic)}`, color: missed || tCyclic !== null ? ORANGE : INK },
            ]}
          />
          <p style={{ margin: 'auto 0 0', paddingTop: '10px', borderTop: `1px solid ${LINE}`, fontSize: '14px', lineHeight: 1.45, color: '#1e293b' }}>
            The distance is how far the part has moved before the output switches. A real interrupt starts within a fraction of a millisecond, drawn here as 0.
          </p>
        </Panel>

        <Panel title="Protect a section of OB1">
          <button
            type="button"
            aria-pressed={protect}
            onClick={() => setCpu((s) => ({ ...s, protect: !s.protect }))}
            style={{ ...buttonStyle, borderColor: protect ? ORANGE : LINE, background: protect ? '#fff7ed' : '#ffffff', color: protect ? ORANGE : INK }}
          >
            DIS_AIRT and EN_AIRT: {protect ? 'used' : 'not used'}
          </button>
          <div style={{ display: 'grid', gap: '7px', fontSize: '14px' }}>
            <Legend color={NAVY} text="Write outputs, read inputs" />
            <Legend color={PHASES.run} text="Program, can be interrupted" />
            <Legend color={PHASES.protected} text="Protected, interrupts wait: keep it short" />
            <Legend color={GREEN} text="Interrupt OB" />
          </div>
        </Panel>
      </PanelRow>

      <Status>{status}</Status>
    </div>
  );
}

function RowLabel({ y, title, sub, color }: { y: number; title: string; sub: string; color: string }) {
  return (
    <g>
      <text x="14" y={y} fontSize="16" fontWeight="700" fill={color}>{title}</text>
      <text x="14" y={y + 19} fontSize="13.5" fill={MUTED}>{sub}</text>
    </g>
  );
}

function Legend({ color, text }: { color: string; text: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
      <span style={{ width: 20, height: 12, borderRadius: '3px', background: color, flexShrink: 0 }} />
      {text}
    </span>
  );
}
