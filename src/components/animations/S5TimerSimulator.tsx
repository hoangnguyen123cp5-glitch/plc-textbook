'use client';

import React, { useEffect, useState } from 'react';
import { BLUE, buttonStyle, clamp, GREEN, INK, levelPath, LINE, MUTED, NAVY, ORANGE, Panel, PanelRow, Readings, Slider, Stage, Status, tabular } from './simKit';

/* ═════════════════════════════════════════════════════════════════════════
   SECTION 8.1: THE FIVE S5 TIMERS
   One start signal S and one reset R drive SD, SS, SP, SE and SF together,
   so the timing diagrams can be compared line by line.
═════════════════════════════════════════════════════════════════════════ */

const TICK_MS = 50;
const DT = TICK_MS / 1000;
const SPAN = 14; // s on the chart
const WINDOW = SPAN / DT;

type TimerId = 'SD' | 'SS' | 'SP' | 'SE' | 'SF';

const TIMERS: { id: TimerId; name: string; iec: string; desc: string }[] = [
  { id: 'SD', name: 'On-delay', iec: 'TON', desc: 'The bit goes to 1 when S has been 1 for the whole delay. It goes back to 0 at once when S goes to 0.' },
  { id: 'SS', name: 'Retentive on-delay', iec: 'No direct one', desc: 'A short pulse at S is enough. The delay runs to its end, and the bit then stays 1 until a reset.' },
  { id: 'SP', name: 'Pulse', iec: 'No direct one', desc: 'The bit is 1 at once, for the length of the delay at most. If S goes to 0 earlier, the pulse ends earlier.' },
  { id: 'SE', name: 'Extended pulse', iec: 'TP', desc: 'The bit is 1 for the whole delay, even if S is only a short pulse. A new edge at S starts the delay again, which TP does not do.' },
  { id: 'SF', name: 'Off-delay', iec: 'TOF', desc: 'The bit goes to 1 together with S. After S goes to 0, the bit stays 1 for the delay.' },
];

interface Sample {
  s: boolean;
  r: boolean;
  bits: Record<TimerId, boolean>;
}

interface TimerState {
  s: boolean;
  r: boolean;
  pv: number;
  /** Time left while a timer runs, 0 when it does not run. */
  left: Record<TimerId, number>;
  /** SD and SS: the delay has elapsed. */
  done: { SD: boolean; SS: boolean };
  /** Time until the test pulse at S ends, or null for the manual switch. */
  pulse: number | null;
  history: Sample[];
}

const NONE: Record<TimerId, number> = { SD: 0, SS: 0, SP: 0, SE: 0, SF: 0 };
const ALL_OFF: Record<TimerId, boolean> = { SD: false, SS: false, SP: false, SE: false, SF: false };

function initialState(): TimerState {
  return {
    s: false,
    r: false,
    pv: 3,
    left: NONE,
    done: { SD: false, SS: false },
    pulse: null,
    history: Array.from({ length: WINDOW }, () => ({ s: false, r: false, bits: ALL_OFF })),
  };
}

function step(st: TimerState): TimerState {
  let { s, pulse } = st;
  if (pulse !== null) {
    pulse -= DT;
    if (pulse <= 1e-9) {
      s = false;
      pulse = null;
    }
  }
  const before = st.history[WINDOW - 1].s;
  const rising = s && !before;
  const falling = !s && before;

  let left = { ...st.left };
  const done = { ...st.done };
  const run = (t: number) => (t - DT > 1e-9 ? t - DT : 0);

  if (st.r) {
    left = { ...NONE };
    done.SD = false;
    done.SS = false;
  } else {
    // SD: runs only while S is 1.
    if (rising) left.SD = st.pv;
    else if (!s) { left.SD = 0; done.SD = false; }
    else if (left.SD > 0) { left.SD = run(left.SD); done.SD = left.SD === 0; }

    // SS: runs on without S and holds its bit until the reset.
    if (rising && !done.SS) left.SS = st.pv;
    else if (left.SS > 0) { left.SS = run(left.SS); done.SS = left.SS === 0; }

    // SP: stops with S.
    if (rising) left.SP = st.pv;
    else left.SP = s ? run(left.SP) : 0;

    // SE: every rising edge starts the full time again.
    left.SE = rising ? st.pv : run(left.SE);

    // SF: starts on the falling edge, cleared by a new rising edge.
    if (falling) left.SF = st.pv;
    else left.SF = s ? 0 : run(left.SF);
  }

  const bits: Record<TimerId, boolean> = {
    SD: done.SD,
    SS: done.SS,
    SP: left.SP > 0,
    SE: left.SE > 0,
    SF: !st.r && (s || left.SF > 0),
  };
  return { ...st, s, pulse, left, done, history: [...st.history.slice(1), { s, r: st.r, bits }] };
}

/** S5TIME word for a delay, using the finest time base that reaches it. */
function s5time(seconds: number) {
  const ms = Math.round(seconds * 1000);
  const base = [10, 100, 1000, 10000].findIndex((b) => ms / b <= 999);
  const size = 10 ** (base + 1);
  const bcd = String(ms / size).padStart(3, '0');
  return { literal: `S5T#${Math.floor(ms / 1000)}s${ms % 1000 ? `${ms % 1000}ms` : ''}`, word: `W#16#${base}${bcd}`, count: ms / size, base: `${size} ms` };
}

/** Fresh chart with a single pulse of the given length at S. */
function pulseState(pv: number, length: number): TimerState {
  return { ...initialState(), pv, s: true, pulse: length };
}

const X0 = 210;
const X1 = 1030;
const ROW = 44;

export default function S5TimerSimulator() {
  const [state, setState] = useState<TimerState>(() => pulseState(3, 1.5));
  const [running, setRunning] = useState(true);
  const [active, setActive] = useState<TimerId>('SD');

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setState(step), TICK_MS);
    return () => clearInterval(id);
  }, [running]);

  const { s, r, pv, left, history } = state;
  const now = history[WINDOW - 1];
  const info = TIMERS.find((t) => t.id === active) ?? TIMERS[0];
  const value = s5time(pv);
  const shortPulse = pv / 2;
  const longPulse = pv + 2;

  const startPulse = (length: number) => {
    setRunning(true);
    setState((st) => pulseState(st.pv, length));
  };

  const on = TIMERS.filter((t) => now.bits[t.id]).map((t) => t.id);
  const busy = TIMERS.filter((t) => left[t.id] > 0).map((t) => t.id);
  let status = 'S is 0 and no timer runs. Send a pulse to S and compare the five lines.';
  if (!running) status = 'The simulation is paused.';
  else if (r) status = 'R is 1, so every time value and every timer bit is held at 0.';
  else if (busy.length) status = `S is ${s ? 1 : 0}. Timing now: ${busy.join(', ')}. ${on.length ? `Bit is 1: ${on.join(', ')}.` : 'No bit is 1 yet.'}`;
  else if (on.length === 1 && on[0] === 'SS') status = 'Only the bit of SS is still 1. It needs a reset.';
  else if (on.length) status = `S is ${s ? 1 : 0} and all delays have elapsed. Bit is 1: ${on.join(', ')}.`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', color: INK }}>
      <style>{`
        .s5-row { cursor: pointer; outline: none; }
        .s5-row:hover .s5-bg, .s5-row:focus-visible .s5-bg { fill: #e8f1f9; }
        .s5-row:focus-visible .s5-bg { stroke: ${BLUE}; stroke-width: 2; }
      `}</style>
      <Stage viewBox="0 0 1180 346" label="Timing diagram of the five S5 timers. Select a timer to read how it works.">
        {Array.from({ length: SPAN / 2 + 1 }, (_, i) => (
          <g key={i}>
            <line x1={X1 - (i * 2 * (X1 - X0)) / SPAN} x2={X1 - (i * 2 * (X1 - X0)) / SPAN} y1="4" y2="318" stroke="#e2e8f0" />
            <text x={X1 - (i * 2 * (X1 - X0)) / SPAN} y="336" textAnchor="middle" fontSize="13" fill={MUTED}>{i === 0 ? 'now' : `−${i * 2} s`}</text>
          </g>
        ))}

        <text x="14" y="28" fontSize="17" fontWeight="700" fill={NAVY}>S</text>
        <text x="50" y="28" fontSize="14" fill={MUTED}>Start input</text>
        <path d={levelPath(history.map((h) => h.s), X0, X1, 10, 38)} fill="none" stroke={NAVY} strokeWidth="2.5" />
        <text x="14" y="72" fontSize="17" fontWeight="700" fill={ORANGE}>R</text>
        <text x="50" y="72" fontSize="14" fill={MUTED}>Reset input</text>
        <path d={levelPath(history.map((h) => h.r), X0, X1, 54, 82)} fill="none" stroke={ORANGE} strokeWidth="2.5" />
        <line x1="6" x2="1174" y1="93" y2="93" stroke={LINE} strokeWidth="1.5" />

        {TIMERS.map((t, i) => {
          const y = 98 + i * ROW;
          const sel = t.id === active;
          return (
            <g
              key={t.id}
              className="s5-row"
              role="button"
              tabIndex={0}
              aria-pressed={sel}
              aria-label={`${t.id}, ${t.name}`}
              onClick={() => setActive(t.id)}
              onKeyDown={(ev) => {
                if (ev.key !== 'Enter' && ev.key !== ' ') return;
                ev.preventDefault();
                ev.stopPropagation(); // Space would otherwise move to the next slide.
                setActive(t.id);
              }}
            >
              <rect className="s5-bg" x="4" y={y} width="1172" height={ROW - 2} rx="5" fill={sel ? '#e8f1f9' : 'transparent'} />
              <text x="14" y={y + 27} fontSize="17" fontWeight="700" fill={sel ? BLUE : INK}>{t.id}</text>
              <text x="50" y={y + 26} fontSize="14" fill={MUTED}>{t.name}</text>
              <path d={levelPath(history.map((h) => h.bits[t.id]), X0, X1, y + 7, y + 35)} fill="none" stroke={GREEN} strokeWidth="2.5" />
              <text x="1050" y={y + 27} fontSize="17" fontWeight="700" fill={now.bits[t.id] ? GREEN : MUTED}>{now.bits[t.id] ? 1 : 0}</text>
              <text x="1166" y={y + 27} textAnchor="end" fontSize="15" fontWeight="600" fill={left[t.id] > 0 ? ORANGE : MUTED} style={tabular}>
                {left[t.id] > 0 ? `${left[t.id].toFixed(1)} s left` : ''}
              </text>
            </g>
          );
        })}
      </Stage>

      <PanelRow>
        <Panel title="Send a signal to S">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button type="button" onClick={() => startPulse(shortPulse)} style={{ ...buttonStyle, background: NAVY, borderColor: NAVY, color: '#ffffff' }}>Short pulse, {shortPulse} s</button>
            <button type="button" onClick={() => startPulse(longPulse)} style={{ ...buttonStyle, background: NAVY, borderColor: NAVY, color: '#ffffff' }}>Long pulse, {longPulse} s</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button
              type="button"
              aria-pressed={s}
              onClick={() => setState((st) => ({ ...st, s: !st.s, pulse: null }))}
              style={{ ...buttonStyle, borderColor: s ? GREEN : LINE, background: s ? '#ecfdf3' : '#ffffff', color: s ? GREEN : INK }}
            >
              Switch S (now {s ? 1 : 0})
            </button>
            <button
              type="button"
              aria-pressed={r}
              onClick={() => setState((st) => ({ ...st, r: !st.r }))}
              style={{ ...buttonStyle, borderColor: r ? ORANGE : LINE, background: r ? '#fff7ed' : '#ffffff', color: r ? ORANGE : INK }}
            >
              Reset R (now {r ? 1 : 0})
            </button>
          </div>
          <button type="button" onClick={() => setRunning((v) => !v)} style={{ ...buttonStyle, marginTop: 'auto' }}>{running ? 'Pause' : 'Resume'}</button>
        </Panel>

        <Panel title="Set the delay">
          <Slider label="Delay" value={pv} display={`${pv.toFixed(1)} s`} min={1} max={6} step={0.5} onChange={(v) => setState((st) => ({ ...st, pv: clamp(v, 1, 6) }))} />
          <Readings
            rows={[
              { label: 'Direct format', value: value.literal },
              { label: 'Stored word', value: value.word },
              { label: 'Meaning', value: `${value.count} × ${value.base}` },
            ]}
          />
          <p style={{ margin: 'auto 0 0', fontSize: '14px', lineHeight: 1.45, color: '#1e293b' }}>A new delay applies from the next start.</p>
        </Panel>

        <Panel title={`${info.id}: ${info.name}`}>
          <p style={{ margin: 0, fontSize: '14.5px', lineHeight: 1.5, color: '#1e293b' }}>{info.desc}</p>
          <Readings
            rows={[
              { label: 'Bit now', value: now.bits[info.id] ? 1 : 0, color: now.bits[info.id] ? GREEN : INK },
              { label: 'IEC timer on the S7-1200', value: info.iec },
            ]}
          />
          <button
            type="button"
            onClick={() => setActive(TIMERS[(TIMERS.indexOf(info) + 1) % TIMERS.length].id)}
            style={{ ...buttonStyle, marginTop: 'auto' }}
          >
            Next timer: {TIMERS[(TIMERS.indexOf(info) + 1) % TIMERS.length].id}
          </button>
        </Panel>
      </PanelRow>

      <Status>{status}</Status>
    </div>
  );
}
