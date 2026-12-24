'use client';

import React, { useState } from 'react';
import { BLUE, buttonStyle, Choice, GREEN, INK, LINE, MUTED, NAVY, ORANGE, Panel, PanelRow, Readings, Slider, Stage, Status } from './simKit';

/* ═════════════════════════════════════════════════════════════════════════
   SECTION 4.3: SHIFT, ROTATE, MOVE AND ROUND
   Every bit of the input word is drawn with its way to the output word.
═════════════════════════════════════════════════════════════════════════ */

const BITS = 16;
const START = 0x0015;

const OPS = [
  { value: 'SHL', label: 'SHL', text: 'Shift left', dir: 1, rotate: false },
  { value: 'SHR', label: 'SHR', text: 'Shift right', dir: -1, rotate: false },
  { value: 'ROL', label: 'ROL', text: 'Rotate left', dir: 1, rotate: true },
  { value: 'ROR', label: 'ROR', text: 'Rotate right', dir: -1, rotate: true },
] as const;

type OpName = (typeof OPS)[number]['value'];

const bitOf = (word: number, i: number) => (word >> i) & 1;
const hex = (v: number, digits: number) => v.toString(16).toUpperCase().padStart(digits, '0');

/** Destination of bit i, or null when it is pushed out of the word. */
function target(i: number, dir: number, rotate: boolean, n: number): number | null {
  const to = i + dir * n;
  if (rotate) return ((to % BITS) + BITS) % BITS;
  return to >= 0 && to < BITS ? to : null;
}

/** ROUND of the S7-1200: to the nearest integer, a tie goes to the even one. */
function roundEven(v: number) {
  const floor = Math.floor(v);
  const rest = Math.round((v - floor) * 1e6) / 1e6;
  if (rest === 0.5) return floor % 2 === 0 ? floor : floor + 1;
  return Math.round(v);
}

const SOURCES = [
  { value: 0x00003456, label: '16#0000_3456' },
  { value: 0x00123456, label: '16#0012_3456' },
];

const W = 60;
const X0 = 170;
const xOf = (bit: number) => X0 + (BITS - 1 - bit) * W;

export default function ShiftRotateSimulator() {
  const [word, setWord] = useState(START);
  const [opName, setOpName] = useState<OpName>('SHL');
  const [n, setN] = useState(2);
  const [source, setSource] = useState(SOURCES[1].value);
  const [real, setReal] = useState(23.9);

  const op = OPS.find((o) => o.value === opName) ?? OPS[0];
  const targets = Array.from({ length: BITS }, (_, i) => target(i, op.dir, op.rotate, n));
  const out = targets.reduce<number>((acc, to, i) => (to !== null && bitOf(word, i) ? acc | (1 << to) : acc), 0);
  const filled = new Set(Array.from({ length: BITS }, (_, i) => i).filter((i) => !targets.includes(i)));
  const lostOnes = targets.filter((to, i) => to === null && bitOf(word, i)).length;
  const low = source & 0xffff;
  const cut = low !== source;

  let status: string;
  if (n === 0) status = 'N is 0, so IN is copied to OUT without any shift.';
  else if (op.rotate) status = `${op.value} moves every bit ${n} place${n > 1 ? 's' : ''} to the ${op.dir > 0 ? 'left' : 'right'}. Bits that leave at one end come back at the other, so nothing is lost.`;
  else {
    status = `${op.value} moves every bit ${n} place${n > 1 ? 's' : ''} to the ${op.dir > 0 ? 'left' : 'right'} and fills the free places with 0. `;
    if (lostOnes && op.dir > 0) status += `Ones pushed out: ${lostOnes}. The result is no longer the multiplied value.`;
    else if (lostOnes) status += `The value is divided by ${2 ** n}, and the remainder is lost.`;
    else status += op.dir > 0 ? `The value is multiplied by ${2 ** n}.` : `The value is divided by ${2 ** n}.`;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', color: INK }}>
      <style>{`
        .sr-bit { cursor: pointer; outline: none; }
        .sr-bit:hover rect, .sr-bit:focus-visible rect { stroke: ${BLUE}; stroke-width: 3; }
      `}</style>
      <Stage viewBox="0 0 1180 300" label="Input word, the way of every bit, and the output word">
        <text x="14" y="62" fontSize="18" fontWeight="700" fill={INK}>IN</text>
        <text x="14" y="84" fontSize="14.5" fontWeight="600" fill={BLUE}>16#{hex(word, 4)}</text>
        <text x="14" y="246" fontSize="18" fontWeight="700" fill={INK}>OUT</text>
        <text x="14" y="268" fontSize="14.5" fontWeight="600" fill={GREEN}>16#{hex(out, 4)}</text>
        <text x="14" y="154" fontSize="16" fontWeight="700" fill={NAVY}>{op.value}, N = {n}</text>

        {targets.map((to, i) => {
          const one = bitOf(word, i) === 1;
          const x = xOf(i) + W / 2;
          if (to === null) {
            const out1 = op.dir > 0 ? x - 26 : x + 26;
            return (
              <g key={i}>
                <path d={`M${x},92 L${out1},130`} stroke={one ? ORANGE : '#cbd5e1'} strokeWidth={one ? 3 : 1.5} fill="none" />
                <path d={`M${out1 - 6},128 l12,12 m0,-12 l-12,12`} stroke={one ? ORANGE : '#cbd5e1'} strokeWidth="2.5" fill="none" />
              </g>
            );
          }
          const xt = xOf(to) + W / 2;
          return <path key={i} d={`M${x},92 C${x},150 ${xt},150 ${xt},210`} stroke={one ? BLUE : '#cbd5e1'} strokeWidth={one ? 3 : 1.5} fill="none" />;
        })}

        {Array.from({ length: BITS }, (_, i) => {
          const v = bitOf(word, i);
          return (
            <g
              key={i}
              className="sr-bit"
              role="button"
              tabIndex={0}
              aria-label={`Bit ${i} is ${v}. Change it.`}
              onClick={() => setWord((w) => w ^ (1 << i))}
              onKeyDown={(ev) => {
                if (ev.key !== 'Enter' && ev.key !== ' ') return;
                ev.preventDefault();
                ev.stopPropagation(); // Space would otherwise move to the next slide.
                setWord((w) => w ^ (1 << i));
              }}
            >
              <text x={xOf(i) + W / 2} y="30" textAnchor="middle" fontSize="13.5" fill={MUTED}>{i}</text>
              <rect x={xOf(i) + 3} y="40" width={W - 6} height="50" rx="5" fill={v ? '#e8f1f9' : '#ffffff'} stroke={v ? BLUE : '#94a3b8'} strokeWidth="1.5" />
              <text x={xOf(i) + W / 2} y="73" textAnchor="middle" fontSize="24" fontWeight="700" fill={v ? BLUE : MUTED}>{v}</text>
            </g>
          );
        })}
        {Array.from({ length: BITS }, (_, i) => {
          const v = bitOf(out, i);
          const zero = filled.has(i);
          return (
            <g key={i}>
              <rect x={xOf(i) + 3} y="212" width={W - 6} height="50" rx="5" fill={v ? '#ecfdf3' : zero ? '#eef2f7' : '#ffffff'} stroke={v ? GREEN : '#94a3b8'} strokeWidth="1.5" strokeDasharray={zero ? '5 4' : undefined} />
              <text x={xOf(i) + W / 2} y="245" textAnchor="middle" fontSize="24" fontWeight="700" fill={v ? GREEN : MUTED}>{v}</text>
            </g>
          );
        })}
        <text x={X0} y="288" fontSize="13.5" fill={MUTED}>Click a bit of IN to change it. Dashed boxes: places filled with 0.</text>
      </Stage>

      <PanelRow>
        <Panel title="Shift or rotate a Word">
          <Choice label={op.text} options={OPS} value={opName} onChange={setOpName} />
          <Slider label="N, number of places" value={n} display={String(n)} min={0} max={BITS} step={1} onChange={setN} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: 'auto' }}>
            <button type="button" onClick={() => setWord(out)} style={{ ...buttonStyle, background: NAVY, borderColor: NAVY, color: '#ffffff' }}>Use OUT as IN</button>
            <button type="button" onClick={() => setWord(START)} style={buttonStyle}>Reset IN</button>
          </div>
        </Panel>

        <Panel title="Read the result">
          <Readings
            rows={[
              { label: 'IN, unsigned', value: word },
              { label: 'OUT, unsigned', value: out },
              { label: 'Ones pushed out', value: lostOnes, color: lostOnes ? ORANGE : GREEN },
            ]}
          />
          <p style={{ margin: 'auto 0 0', paddingTop: '10px', borderTop: `1px solid ${LINE}`, fontSize: '14px', lineHeight: 1.45, color: '#1e293b' }}>
            If IN and OUT use the same address, the word moves on in every scan while EN is 1. Put an edge in front of EN to shift only once.
          </p>
        </Panel>

        <Panel title="MOVE and ROUND">
          <Choice label="MOVE a DWord to a Word" options={SOURCES} value={source} onChange={setSource} />
          <Readings rows={[{ label: 'Arrives in %MW20', value: `16#${hex(low, 4)}${cut ? ', high word lost' : ''}`, color: cut ? ORANGE : GREEN }]} />
          <Slider label="Real: ROUND / TRUNC" value={real} display={`${real.toFixed(1)}: ${roundEven(real)} / ${Math.trunc(real)}`} min={20} max={26} step={0.1} onChange={(v) => setReal(Math.round(v * 10) / 10)} />
        </Panel>
      </PanelRow>

      <Status>{status}</Status>
    </div>
  );
}
