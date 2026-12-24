'use client';

import React, { useEffect, useState } from 'react';
import { BLUE, buttonStyle, GREEN, INK, LINE, MUTED, NAVY, ORANGE, Panel, PanelRow, Readings, Slider, Stage, Status, tabular } from './simKit';

/* ═════════════════════════════════════════════════════════════════════════
   SECTION 4.2: COMPARE INSTRUCTIONS
   Six compare contacts and IN_RANGE / OUT_RANGE evaluate the same value.
   The third panel shows why == is unsafe on Real.
═════════════════════════════════════════════════════════════════════════ */

const COMPARATORS = [
  { op: '==', text: 'equal to', test: (a: number, b: number) => a === b },
  { op: '<>', text: 'not equal to', test: (a: number, b: number) => a !== b },
  { op: '>=', text: 'greater than or equal to', test: (a: number, b: number) => a >= b },
  { op: '<=', text: 'less than or equal to', test: (a: number, b: number) => a <= b },
  { op: '>', text: 'greater than', test: (a: number, b: number) => a > b },
  { op: '<', text: 'less than', test: (a: number, b: number) => a < b },
];

const SWEEP_MS = 100;
const EPSILON = 0.0001;

/** Adds 0.1 n times in 32-bit floating point, the format of the Real data type. */
function realSum(n: number) {
  let sum = 0;
  for (let i = 0; i < n; i++) sum = Math.fround(sum + Math.fround(0.1));
  return sum;
}

const flow = (on: boolean) => ({ stroke: on ? GREEN : '#94a3b8', strokeWidth: on ? 4 : 2, strokeDasharray: on ? undefined : '6 5', fill: 'none' });

export default function CompareSimulator() {
  const [input, setInput] = useState({ in1: 35, up: true });
  const [in2, setIn2] = useState(50);
  const [min, setMin] = useState(30);
  const [max, setMax] = useState(70);
  const [sweep, setSweep] = useState(false);
  const [adds, setAdds] = useState(0);

  useEffect(() => {
    if (!sweep) return;
    const id = setInterval(
      () =>
        setInput((s) => {
          const up = s.in1 >= 100 ? false : s.in1 <= 0 ? true : s.up;
          return { in1: s.in1 + (up ? 1 : -1), up };
        }),
      SWEEP_MS,
    );
    return () => clearInterval(id);
  }, [sweep]);

  const { in1 } = input;
  const inRange = in1 >= min && in1 <= max;
  const trueOps = COMPARATORS.filter((c) => c.test(in1, in2)).map((c) => c.op);

  const sum = realSum(adds);
  const equal = sum === 1;
  const close = Math.abs(sum - 1) <= EPSILON;

  const relation = in1 === in2 ? 'equal to' : in1 > in2 ? 'greater than' : 'less than';
  const where = inRange ? 'inside' : in1 < min ? 'below' : 'above';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', color: INK }}>
      <Stage viewBox="0 0 1180 330" label="Six compare contacts, IN_RANGE and OUT_RANGE evaluating the same value">
        {/* Compare contacts */}
        {[0, 1].map((col) => (
          <line key={col} x1={16 + col * 312} x2={16 + col * 312} y1="8" y2="322" stroke={GREEN} strokeWidth="4" />
        ))}
        {COMPARATORS.map((c, i) => (
          <CompareRung key={c.op} x={16 + (i % 2) * 312} y={56 + Math.floor(i / 2) * 108} op={c.op} text={c.text} in1={in1} in2={in2} on={c.test(in1, in2)} output={`%Q0.${i}`} />
        ))}

        {/* Range boxes */}
        <RangeBox x={650} name="IN_RANGE" min={min} val={in1} max={max} on={inRange} output="%Q0.6" />
        <RangeBox x={924} name="OUT_RANGE" min={min} val={in1} max={max} on={!inRange} output="%Q0.7" />

        {/* Number line for the window */}
        <NumberLine min={min} max={max} val={in1} inRange={inRange} />
      </Stage>

      <PanelRow>
        <Panel title="Compare IN1 with IN2">
          <Slider label="IN1 (measured value)" value={in1} display={String(in1)} min={0} max={100} step={1} onChange={(v) => { setSweep(false); setInput((s) => ({ ...s, in1: v })); }} />
          <Slider label="IN2 (constant)" value={in2} display={String(in2)} min={0} max={100} step={1} onChange={setIn2} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: 'auto' }}>
            <button type="button" aria-pressed={sweep} onClick={() => setSweep((s) => !s)} style={{ ...buttonStyle, background: NAVY, borderColor: NAVY, color: '#ffffff' }}>
              {sweep ? 'Stop IN1' : 'Move IN1 slowly'}
            </button>
            <button type="button" onClick={() => { setSweep(false); setInput((s) => ({ ...s, in1: in2 })); }} style={buttonStyle}>Set IN1 = IN2</button>
          </div>
        </Panel>

        <Panel title="Set the window">
          <Slider label="MIN" value={min} display={String(min)} min={0} max={100} step={1} onChange={(v) => { setMin(v); setMax((m) => Math.max(m, v)); }} />
          <Slider label="MAX" value={max} display={String(max)} min={0} max={100} step={1} onChange={(v) => { setMax(v); setMin((m) => Math.min(m, v)); }} />
          <p style={{ margin: 'auto 0 0', fontSize: '14px', lineHeight: 1.45, color: '#1e293b' }}>
            VAL is connected to IN1. A value exactly on MIN or MAX still counts as inside, so OUT_RANGE stays 0 there.
          </p>
        </Panel>

        <Panel title="Why == is unsafe on Real" aside={`${adds} of 10`}>
          <Readings
            rows={[
              { label: `0.1 added ${adds} times`, value: sum.toFixed(7) },
              { label: 'Sum == 1.0', value: equal ? 'TRUE' : 'FALSE', color: equal ? GREEN : adds === 10 ? ORANGE : INK },
              { label: `ABS(Sum − 1.0) <= ${EPSILON}`, value: close ? 'TRUE' : 'FALSE', color: close ? GREEN : INK },
            ]}
          />
          <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.45, color: '#1e293b' }}>
            {adds === 10
              ? 'Real stores 0.1 only approximately. The small errors add up, so test with a tolerance.'
              : 'Add 0.1 ten times. By hand the result is exactly 1.0.'}
          </p>
          <button type="button" onClick={() => setAdds((n) => (n === 10 ? 0 : n + 1))} style={{ ...buttonStyle, marginTop: 'auto' }}>
            {adds === 10 ? 'Start again' : 'Add 0.1'}
          </button>
        </Panel>
      </PanelRow>

      <Status>
        {in1} is {relation} {in2}, so the contacts {trueOps.join(', ')} pass the signal. The value is {where} the window from {min} to {max}, so {inRange ? 'IN_RANGE' : 'OUT_RANGE'} is 1.
      </Status>
    </div>
  );
}

function Coil({ x, y, on, output }: { x: number; y: number; on: boolean; output: string }) {
  return (
    <g>
      <path d={`M${x + 6},${y - 14} Q${x - 6},${y} ${x + 6},${y + 14} M${x + 22},${y - 14} Q${x + 34},${y} ${x + 22},${y + 14}`} stroke={on ? GREEN : '#64748b'} strokeWidth="3" fill="none" />
      <text x={x + 14} y={y - 22} textAnchor="middle" fontSize="13.5" fontWeight="600" fill={INK}>{output}</text>
      <text x={x + 14} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill={on ? GREEN : MUTED}>{on ? 1 : 0}</text>
    </g>
  );
}

function CompareRung({ x, y, op, text, in1, in2, on, output }: { x: number; y: number; op: string; text: string; in1: number; in2: number; on: boolean; output: string }) {
  return (
    <g>
      <title>{`IN1 ${text} IN2: ${on ? 'true' : 'false'}`}</title>
      <path d={`M${x},${y} H${x + 76}`} stroke={GREEN} strokeWidth="4" />
      <path d={`M${x + 152},${y} H${x + 236}`} {...flow(on)} />
      <rect x={x + 76} y={y - 22} width="76" height="44" fill={on ? '#ecfdf3' : '#ffffff'} />
      <path d={`M${x + 76},${y - 22} V${y + 22} M${x + 152},${y - 22} V${y + 22}`} stroke={on ? GREEN : '#64748b'} strokeWidth="3.5" />
      <text x={x + 114} y={y - 1} textAnchor="middle" fontSize="20" fontWeight="700" fill={on ? GREEN : INK}>{op}</text>
      <text x={x + 114} y={y + 16} textAnchor="middle" fontSize="13" fill={MUTED}>DInt</text>
      <text x={x + 114} y={y - 30} textAnchor="middle" fontSize="15" fontWeight="700" fill={BLUE} style={tabular}>{in1}</text>
      <text x={x + 114} y={y + 40} textAnchor="middle" fontSize="15" fontWeight="700" fill={INK} style={tabular}>{in2}</text>
      <Coil x={x + 236} y={y} on={on} output={output} />
    </g>
  );
}

function RangeBox({ x, name, min, val, max, on, output }: { x: number; name: string; min: number; val: number; max: number; on: boolean; output: string }) {
  const pins = [
    { label: 'MIN', value: min, color: INK },
    { label: 'VAL', value: val, color: BLUE },
    { label: 'MAX', value: max, color: INK },
  ];
  return (
    <g>
      <rect x={x + 46} y="20" width="126" height="160" rx="4" fill={on ? '#ecfdf3' : '#ffffff'} stroke={on ? GREEN : '#64748b'} strokeWidth="2.5" />
      <text x={x + 109} y="44" textAnchor="middle" fontSize="16" fontWeight="700" fill={on ? GREEN : INK}>{name}</text>
      <text x={x + 109} y="62" textAnchor="middle" fontSize="13" fill={MUTED}>DInt</text>
      {pins.map((pin, i) => (
        <g key={pin.label}>
          <line x1={x + 32} x2={x + 46} y1={94 + i * 32} y2={94 + i * 32} stroke="#64748b" strokeWidth="2" />
          <text x={x + 27} y={99 + i * 32} textAnchor="end" fontSize="15" fontWeight="700" fill={pin.color} style={tabular}>{pin.value}</text>
          <text x={x + 54} y={99 + i * 32} fontSize="14" fill={INK}>{pin.label}</text>
        </g>
      ))}
      <path d={`M${x + 172},94 H${x + 206}`} {...flow(on)} />
      <Coil x={x + 206} y={94} on={on} output={output} />
    </g>
  );
}

function NumberLine({ min, max, val, inRange }: { min: number; max: number; val: number; inRange: boolean }) {
  const X0 = 690;
  const X1 = 1150;
  const Y = 272;
  const x = (v: number) => X0 + (v / 100) * (X1 - X0);
  return (
    <g>
      <rect x={X0} y={Y - 9} width={X1 - X0} height="18" fill="#ffedd5" />
      <rect x={x(min)} y={Y - 9} width={Math.max(x(max) - x(min), 2)} height="18" fill="#bbf7d0" />
      <line x1={X0} x2={X1} y1={Y + 9} y2={Y + 9} stroke={LINE} strokeWidth="2" />
      {[0, 25, 50, 75, 100].map((v) => (
        <text key={v} x={x(v)} y={Y + 28} textAnchor="middle" fontSize="13" fill={MUTED}>{v}</text>
      ))}
      {[min, max].map((v, i) => (
        <line key={i} x1={x(v)} x2={x(v)} y1={Y - 14} y2={Y + 9} stroke={INK} strokeWidth="2" />
      ))}
      <path d={`M${x(val)},${Y - 4} l-9,-16 h18 Z`} fill={inRange ? GREEN : ORANGE} />
      <text x={x(val)} y={Y - 27} textAnchor="middle" fontSize="15" fontWeight="700" fill={inRange ? GREEN : ORANGE}>VAL = {val}</text>
      <text x={(X0 + X1) / 2} y={Y + 50} textAnchor="middle" fontSize="13.5" fill={MUTED}>Green: IN_RANGE is 1. Orange: OUT_RANGE is 1.</text>
    </g>
  );
}
