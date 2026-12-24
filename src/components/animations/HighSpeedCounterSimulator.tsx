'use client';

import React, { useEffect, useState } from 'react';
import { BLUE, buttonStyle, Choice, GREEN, INK, levelPath, LINE, MUTED, NAVY, ORANGE, Panel, PanelRow, Readings, Slider, Stage, Status, tabular } from './simKit';

/* ═════════════════════════════════════════════════════════════════════════
   SECTION 9.2: HIGH-SPEED COUNTER
   The same pulses go to a CTU, which sees them once per scan, and to HSC1,
   which counts every edge in hardware. The lower lines compare a reaction
   in OB40 with a compare instruction in OB1.
═════════════════════════════════════════════════════════════════════════ */

const TICK_MS = 40; // one tick shows 1 ms, so the picture runs 40 times slower
const SUB = 4;
const DT = 1 / SUB; // ms per sample
const SPAN = 200; // ms on the chart
const WINDOW = SPAN / DT;

interface Sample {
  pulse: boolean;
  scan: boolean;
  q40: boolean;
  q1: boolean;
}

interface CounterState {
  freq: number;
  scanTime: number;
  reference: number;
  phase: number;
  scanLeft: number;
  seen: boolean;
  hsc: number;
  ctu: number;
  q40: boolean;
  q1: boolean;
  /** Result of the compare in OB1, written to the output at the next scan. */
  q1Image: boolean;
  /** Count when the output of the OB1 compare really switched. */
  q1At: number | null;
  history: Sample[];
}

const OFF: Sample = { pulse: false, scan: false, q40: false, q1: false };

const cleared = { hsc: 0, ctu: 0, q40: false, q1: false, q1Image: false, q1At: null };

function initialState(): CounterState {
  return { freq: 40, scanTime: 10, reference: 10, phase: 0.5, scanLeft: 0, seen: false, ...cleared, history: Array.from({ length: WINDOW }, () => OFF) };
}

function step(state: CounterState): CounterState {
  const s = { ...state };
  const added: Sample[] = [];
  for (let i = 0; i < SUB; i++) {
    const before = s.phase;
    s.phase = before + (s.freq / 1000) * DT;
    // A new pulse starts at every whole number of periods. The hardware sees each one.
    if (Math.floor(s.phase) > Math.floor(before)) {
      s.hsc += 1;
      if (s.hsc === s.reference) s.q40 = true;
    }
    const pulse = s.phase % 1 < 0.5;
    s.scanLeft -= DT;
    const scan = s.scanLeft <= 1e-9;
    if (scan) {
      s.scanLeft = s.scanTime;
      if (s.q1Image && !s.q1) {
        s.q1 = true;
        s.q1At = s.hsc;
      }
      if (pulse && !s.seen) s.ctu += 1;
      s.seen = pulse;
      s.q1Image = s.hsc >= s.reference;
    }
    added.push({ pulse, scan, q40: s.q40, q1: s.q1 });
  }
  s.history = [...s.history.slice(SUB), ...added];
  return s;
}

/** Starts with a full chart and both counters at 0. */
function firstState(): CounterState {
  let s = { ...initialState(), reference: Infinity };
  for (let i = 0; i < WINDOW / SUB; i++) s = step(s);
  return { ...s, ...cleared, reference: 10 };
}

const X0 = 200;
const X1 = 860;

export default function HighSpeedCounterSimulator() {
  const [state, setState] = useState<CounterState>(firstState);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setState(step), TICK_MS);
    return () => clearInterval(id);
  }, [running]);

  const { freq, scanTime, reference, hsc, ctu, q40, q1, q1At, history } = state;
  const pulseLength = 500 / freq;
  const tooFast = pulseLength <= scanTime;
  const missed = Math.max(0, hsc - ctu);
  const x = (i: number) => X0 + ((i + 0.5) / WINDOW) * (X1 - X0);

  let status = `Each pulse lasts ${pulseLength.toFixed(1)} ms, longer than the scan time of ${scanTime} ms. Both counters see every pulse.`;
  if (!running) status = 'The simulation is paused.';
  else if (tooFast) status = `Each pulse lasts only ${pulseLength.toFixed(1)} ms, but OB1 looks once every ${scanTime} ms. CTU misses pulses, HSC1 does not.`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', color: INK }}>
      <Stage viewBox="0 0 1180 316" label="Pulse train with the moments when OB1 reads the input, two counters and two outputs">
        <text x={X0} y="22" fontSize="15" fontWeight="700" fill={INK}>Last {SPAN} ms, shown 40 times slower</text>

        <text x="14" y="72" fontSize="16" fontWeight="700" fill={BLUE}>Pulses</text>
        <text x="14" y="91" fontSize="13.5" fill={MUTED}>input %I0.0</text>
        <path d={levelPath(history.map((h) => h.pulse), X0, X1, 48, 100)} fill="none" stroke={BLUE} strokeWidth="2.5" />
        <text x="14" y="136" fontSize="13.5" fill={MUTED}>Dots: OB1 reads the input</text>
        {history.map((h, i) =>
          h.scan ? (
            <g key={i}>
              <line x1={x(i)} x2={x(i)} y1={h.pulse ? 48 : 100} y2="140" stroke={ORANGE} strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx={x(i)} cy={h.pulse ? 48 : 100} r="5" fill={ORANGE} />
            </g>
          ) : null,
        )}

        <line x1="6" x2="870" y1="156" y2="156" stroke={LINE} strokeWidth="1.5" />
        <text x="14" y="190" fontSize="16" fontWeight="700" fill={GREEN}>%Q0.0</text>
        <text x="14" y="209" fontSize="13.5" fill={MUTED}>HSC event, OB40</text>
        <path d={levelPath(history.map((h) => h.q40), X0, X1, 174, 212)} fill="none" stroke={GREEN} strokeWidth="2.5" />
        <text x="14" y="258" fontSize="16" fontWeight="700" fill={ORANGE}>%Q0.1</text>
        <text x="14" y="277" fontSize="13.5" fill={MUTED}>compare in OB1</text>
        <path d={levelPath(history.map((h) => h.q1), X0, X1, 242, 280)} fill="none" stroke={ORANGE} strokeWidth="2.5" />
        <text x={X1} y="304" textAnchor="end" fontSize="13.5" fill={MUTED}>now</text>

        <CountBox y={16} title="HSC1" sub="hardware, %ID1000" value={hsc} color={GREEN} />
        <CountBox y={166} title="CTU" sub="in OB1, once per scan" value={ctu} color={missed > 1 ? ORANGE : NAVY} />
      </Stage>

      <PanelRow>
        <Panel title="Change the pulses and the scan">
          <Slider label="Pulse frequency" value={freq} display={`${freq} Hz`} min={10} max={400} step={10} onChange={(v) => setState((s) => ({ ...s, freq: v, ...cleared }))} />
          <Slider label="Scan time of OB1" value={scanTime} display={`${scanTime} ms`} min={2} max={40} step={1} onChange={(v) => setState((s) => ({ ...s, scanTime: v, scanLeft: Math.min(s.scanLeft, v), ...cleared }))} />
          <button type="button" onClick={() => setRunning((r) => !r)} style={{ ...buttonStyle, marginTop: 'auto' }}>{running ? 'Pause' : 'Resume'}</button>
        </Panel>

        <Panel title="Compare the counters">
          <Readings
            rows={[
              { label: 'One pulse lasts', value: `${pulseLength.toFixed(1)} ms` },
              { label: 'HSC1 counted', value: hsc },
              { label: 'CTU counted', value: ctu },
              { label: 'CTU missed', value: missed > 1 ? missed : 0, color: missed > 1 ? ORANGE : GREEN },
            ]}
          />
          <p style={{ margin: 'auto 0 0', paddingTop: '10px', borderTop: `1px solid ${LINE}`, fontSize: '14px', lineHeight: 1.45, color: '#1e293b' }}>
            A shaft at 600 rpm with a 1000-pulse encoder gives 10000 Hz, 25 times the highest frequency on this slider.
          </p>
        </Panel>

        <Panel title="React at a reference value">
          <Choice
            label="Reference value RV"
            options={[10, 20, 50].map((v) => ({ value: v, label: String(v) }))}
            value={reference}
            onChange={(v) => setState((s) => ({ ...s, reference: v, ...cleared }))}
          />
          <Readings
            rows={[
              { label: 'OB40 switched at', value: q40 ? reference : 'waiting', color: q40 ? GREEN : INK },
              { label: 'OB1 switched at', value: q1 && q1At !== null ? `${q1At}${q1At > reference ? `, ${q1At - reference} too late` : ''}` : 'waiting', color: q1At !== null && q1At > reference ? ORANGE : INK },
            ]}
          />
          <button type="button" onClick={() => setState((s) => ({ ...s, ...cleared }))} style={{ ...buttonStyle, marginTop: 'auto', background: NAVY, borderColor: NAVY, color: '#ffffff' }}>
            Set both counters to 0
          </button>
        </Panel>
      </PanelRow>

      <Status>{status}</Status>
    </div>
  );
}

function CountBox({ y, title, sub, value, color }: { y: number; title: string; sub: string; value: number; color: string }) {
  return (
    <g>
      <rect x="910" y={y} width="260" height="136" rx="8" fill="#ffffff" stroke={color} strokeWidth="2" />
      <text x="1040" y={y + 28} textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>{title}</text>
      <text x="1040" y={y + 48} textAnchor="middle" fontSize="13.5" fill={MUTED}>{sub}</text>
      <text x="1040" y={y + 110} textAnchor="middle" fontSize="50" fontWeight="700" fill={color} style={tabular}>{value}</text>
    </g>
  );
}
