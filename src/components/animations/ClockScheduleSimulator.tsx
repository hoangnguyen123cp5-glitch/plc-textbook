'use client';

import React, { useEffect, useState } from 'react';
import { BLUE, buttonStyle, Choice, GREEN, INK, LINE, MUTED, NAVY, ORANGE, Panel, PanelRow, Slider, Stage, Status, tabular } from './simKit';

/* ═════════════════════════════════════════════════════════════════════════
   SECTION 4.5: REAL-TIME CLOCK AND DAILY SCHEDULE
   System time and local time as DTL values, and a lamp that follows a
   schedule built from the hour and the minute.
═════════════════════════════════════════════════════════════════════════ */

const MIN = 60_000;
const DAY = 1440;
const TICK_MS = 100;
const STEP_MIN = 3; // simulated minutes per tick, one day in 48 s
const START = Date.UTC(2026, 0, 5, 9, 30); // Monday
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const ZONES = [
  { value: 7, label: 'Hanoi +7' },
  { value: 1, label: 'Berlin +1' },
  { value: -5, label: 'New York −5' },
];

const two = (v: number) => String(v).padStart(2, '0');
const clock = (minutes: number) => `${two(Math.floor(minutes / 60) % 24)}:${two(minutes % 60)}`;

/** The elements of a DTL value. Weekday 1 is Sunday. */
function dtl(ms: number) {
  const d = new Date(ms);
  return [
    { name: 'YEAR', type: 'UInt', value: String(d.getUTCFullYear()) },
    { name: 'MONTH', type: 'USInt', value: String(d.getUTCMonth() + 1) },
    { name: 'DAY', type: 'USInt', value: String(d.getUTCDate()) },
    { name: 'WEEKDAY', type: 'USInt', value: String(d.getUTCDay() + 1) },
    { name: 'HOUR', type: 'USInt', value: String(d.getUTCHours()) },
    { name: 'MINUTE', type: 'USInt', value: String(d.getUTCMinutes()) },
    { name: 'SECOND', type: 'USInt', value: String(d.getUTCSeconds()) },
    { name: 'NANOSECOND', type: 'UDInt', value: '0' },
  ];
}

const minuteOfDay = (ms: number) => {
  const d = new Date(ms);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
};

const isOn = (t: number, on: number, off: number) => (on <= off ? t >= on && t < off : t >= on || t < off);

const X0 = 40;
const X1 = 940;
const xOf = (minutes: number) => X0 + (minutes / DAY) * (X1 - X0);

export default function ClockScheduleSimulator() {
  const [system, setSystem] = useState(START);
  const [running, setRunning] = useState(true);
  const [zone, setZone] = useState(7);
  const [source, setSource] = useState<'local' | 'system'>('local');
  const [on, setOn] = useState(18 * 60);
  const [off, setOff] = useState(6 * 60);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSystem((s) => s + STEP_MIN * MIN), TICK_MS);
    return () => clearInterval(id);
  }, [running]);

  const local = system + zone * 60 * MIN;
  const localMin = minuteOfDay(local);
  const usedMin = source === 'local' ? localMin : minuteOfDay(system);
  const lamp = isOn(usedMin, on, off);
  const wanted = isOn(localMin, on, off);
  const overnight = on > off;
  const weekday = new Date(local).getUTCDay();

  const spans = on === off ? [] : overnight ? [[0, off], [on, DAY]] : [[on, off]];

  let status = `Local time ${clock(localMin)} lies ${lamp ? 'inside' : 'outside'} the schedule from ${clock(on)} to ${clock(off)}, so the lamp is ${lamp ? 'on' : 'off'}.`;
  if (on === off) status = 'Both times are equal, so the lamp never switches on.';
  else if (lamp !== wanted) status = `The wall clock shows ${clock(localMin)}, but the program compares the system time ${clock(usedMin)}. The lamp is ${lamp ? 'on although it should be off' : 'off although it should be on'}.`;

  const rows = [
    { name: 'RD_SYS_T', sub: 'system time', y: 58, values: dtl(system), used: source === 'system' },
    { name: 'RD_LOC_T', sub: 'local time', y: 118, values: dtl(local), used: source === 'local' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', color: INK }}>
      <Stage viewBox="0 0 1180 316" label="System time and local time as DTL values, and the daily schedule of a lamp">
        {rows[0].values.map((f, i) => (
          <g key={f.name}>
            <text x={216 + i * 122} y="24" textAnchor="middle" fontSize="14" fontWeight="700" fill={INK}>{f.name}</text>
            <text x={216 + i * 122} y="43" textAnchor="middle" fontSize="13" fill={MUTED}>{f.type}</text>
          </g>
        ))}
        {rows.map((r) => (
          <g key={r.name}>
            <text x="14" y={r.y + 20} fontSize="16" fontWeight="700" fill={r.used ? BLUE : INK}>{r.name}</text>
            <text x="14" y={r.y + 39} fontSize="13.5" fill={MUTED}>{r.sub}</text>
            {r.values.map((f, i) => {
              const compared = r.used && (f.name === 'HOUR' || f.name === 'MINUTE');
              return (
                <g key={f.name}>
                  <rect x={158 + i * 122} y={r.y} width="116" height="48" rx="5" fill={compared ? '#e8f1f9' : '#ffffff'} stroke={compared ? BLUE : '#94a3b8'} strokeWidth={compared ? 3 : 1.5} />
                  <text x={216 + i * 122} y={r.y + 32} textAnchor="middle" fontSize="21" fontWeight="700" fill={compared ? BLUE : INK} style={tabular}>{f.value}</text>
                </g>
              );
            })}
          </g>
        ))}

        <text x={X0} y="204" fontSize="15" fontWeight="700" fill={INK}>Daily schedule, local time</text>
        <rect x={X0} y="224" width={X1 - X0} height="32" rx="4" fill="#e2e8f0" />
        {spans.map(([a, b]) => (
          <rect key={a} x={xOf(a)} y="224" width={xOf(b) - xOf(a)} height="32" fill="#fde68a" />
        ))}
        {[0, 6, 12, 18, 24].map((h) => (
          <g key={h}>
            <line x1={xOf(h * 60)} x2={xOf(h * 60)} y1="256" y2="264" stroke={MUTED} />
            <text x={xOf(h * 60)} y="282" textAnchor="middle" fontSize="13.5" fill={MUTED}>{two(h)}:00</text>
          </g>
        ))}
        <line x1={xOf(localMin)} x2={xOf(localMin)} y1="214" y2="264" stroke={NAVY} strokeWidth="3" />
        <text x={Math.min(Math.max(xOf(localMin), 300), X1 - 10)} y="206" textAnchor="middle" fontSize="16" fontWeight="700" fill={NAVY} style={tabular}>{clock(localMin)}</text>
        <text x={X0} y="308" fontSize="13.5" fill={MUTED}>Yellow: the lamp should be on. Blue frame above: the values the program compares.</text>

        <circle cx="1062" cy="226" r="38" fill={lamp ? '#fde047' : '#ffffff'} stroke={lamp !== wanted ? ORANGE : lamp ? '#ca8a04' : '#94a3b8'} strokeWidth="4" />
        <text x="1062" y="233" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>{lamp ? 'ON' : 'OFF'}</text>
        <text x="1062" y="288" textAnchor="middle" fontSize="15" fontWeight="600" fill={lamp !== wanted ? ORANGE : INK}>{lamp !== wanted ? 'Lamp %Q0.0, wrong' : 'Lamp %Q0.0'}</text>
      </Stage>

      <PanelRow>
        <Panel title="Set the clock" aside={WEEKDAYS[weekday]}>
          <Slider
            label="Local time"
            value={localMin}
            display={clock(localMin)}
            min={0}
            max={DAY - 1}
            step={1}
            onChange={(v) => { setRunning(false); setSystem((s) => s + (v - minuteOfDay(s + zone * 60 * MIN)) * MIN); }}
          />
          <Choice label="Time zone in the CPU properties" options={ZONES} value={zone} onChange={setZone} />
          <button type="button" onClick={() => setRunning((r) => !r)} style={{ ...buttonStyle, marginTop: 'auto' }}>{running ? 'Stop the clock' : 'Run the clock, one day in 48 s'}</button>
        </Panel>

        <Panel title="Set the schedule">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Slider label="Switch on at" value={on} display={clock(on)} min={0} max={DAY - 30} step={30} onChange={setOn} />
            <Slider label="Switch off at" value={off} display={clock(off)} min={0} max={DAY - 30} step={30} onChange={setOff} />
          </div>
          <Choice
            label="Clock the program reads"
            options={[{ value: 'local', label: 'RD_LOC_T' }, { value: 'system', label: 'RD_SYS_T' }] as const}
            value={source}
            onChange={setSource}
          />
        </Panel>

        <Panel title="Comparison in the program">
          <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.45 }}>T = HOUR × 60 + MINUTE = <strong style={tabular}>{usedMin}</strong></p>
          <div style={{ padding: '10px 12px', border: `1px solid ${LINE}`, borderRadius: '6px', background: '#f8fafc', fontSize: '14.5px', lineHeight: 1.7, ...tabular }}>
            <Condition text={`T >= ${on}`} value={usedMin >= on} />
            <div style={{ fontWeight: 700, color: NAVY }}>{overnight ? 'OR' : 'AND'}</div>
            <Condition text={`T < ${off}`} value={usedMin < off} />
          </div>
          <p style={{ margin: 'auto 0 0', fontSize: '14px', lineHeight: 1.45, color: '#1e293b' }}>
            {overnight ? 'This schedule runs past midnight, so the two compares are in parallel (OR). In series they could never both be true.' : 'Both times are on the same day, so the two compares are in series (AND).'}
          </p>
        </Panel>
      </PanelRow>

      <Status>{status}</Status>
    </div>
  );
}

function Condition({ text, value }: { text: string; value: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <span>{text}</span>
      <strong style={{ color: value ? GREEN : MUTED }}>{value ? 'TRUE' : 'FALSE'}</strong>
    </div>
  );
}
