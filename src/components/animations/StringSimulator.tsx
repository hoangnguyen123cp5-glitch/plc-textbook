'use client';

import React, { useState } from 'react';
import { BLUE, buttonStyle, clamp, GREEN, INK, LINE, MUTED, NAVY, ORANGE, Panel, PanelRow, Readings, Slider, Stage, Status } from './simKit';

/* ═════════════════════════════════════════════════════════════════════════
   SECTION 8.2: STRING INSTRUCTIONS
   A barcode text is stored with its two header bytes. The instructions take
   it apart or change it, and S_CONV turns the result into a number.
═════════════════════════════════════════════════════════════════════════ */

const CODES = ['P205;B07;0120', 'P317;B12;0045'];
const IN_MAX = 16;
const IN2 = 'OK';

type Op = 'LEFT' | 'MID' | 'RIGHT' | 'FIND' | 'LEN' | 'DELETE' | 'INSERT' | 'REPLACE' | 'CONCAT';

const OPS: { op: Op; l: boolean; p: boolean }[] = [
  { op: 'LEFT', l: true, p: false },
  { op: 'MID', l: true, p: true },
  { op: 'RIGHT', l: true, p: false },
  { op: 'FIND', l: false, p: false },
  { op: 'LEN', l: false, p: false },
  { op: 'DELETE', l: true, p: true },
  { op: 'INSERT', l: false, p: true },
  { op: 'REPLACE', l: true, p: true },
  { op: 'CONCAT', l: false, p: false },
];

/** Text result of an instruction. Positions count from 1. */
function apply(op: Op, s: string, l: number, p: number): string {
  switch (op) {
    case 'LEFT': return s.slice(0, l);
    case 'RIGHT': return s.slice(s.length - l);
    case 'MID': return s.slice(p - 1, p - 1 + l);
    case 'DELETE': return s.slice(0, p - 1) + s.slice(p - 1 + l);
    case 'INSERT': return s.slice(0, p) + IN2 + s.slice(p);
    case 'REPLACE': return s.slice(0, p - 1) + IN2 + s.slice(p - 1 + l);
    case 'CONCAT': return s + IN2;
    default: return '';
  }
}

/** Characters of IN that the instruction uses, as 0-based limits. */
function marked(op: Op, length: number, l: number, p: number, found: number): [number, number] {
  if (op === 'LEFT') return [0, l];
  if (op === 'RIGHT') return [length - l, length];
  if (op === 'MID' || op === 'DELETE' || op === 'REPLACE') return [p - 1, p - 1 + l];
  if (op === 'FIND') return [found - 1, found];
  if (op === 'INSERT') return [p - 1, p];
  return [0, length];
}

/** S_CONV to DInt: reads digits and signs, stops at the first other character. */
function toNumber(text: string) {
  const match = /^ *([+-]?\d+)/.exec(text);
  return match ? { value: Number(match[1]), eno: true } : { value: 0, eno: false };
}

const CELL = 50;
const X0 = 134;

export default function StringSimulator() {
  const [code, setCode] = useState(0);
  const [op, setOp] = useState<Op>('MID');
  const [rawL, setL] = useState(4);
  const [rawP, setP] = useState(10);
  const [outMax, setOutMax] = useState(12);

  const text = CODES[code];
  const spec = OPS.find((o) => o.op === op) ?? OPS[0];
  const p = clamp(rawP, 1, text.length);
  const l = clamp(rawL, 1, spec.p ? text.length - p + 1 : text.length);
  const numeric = op === 'LEN' || op === 'FIND';
  const found = text.indexOf(';') + 1;
  const full = apply(op, text, l, p);
  const out = full.slice(0, outMax);
  const cut = full.length > out.length;
  const number = toNumber(out);
  const [from, to] = marked(op, text.length, l, p, found);

  const call = `${op}(IN${op === 'FIND' ? '1, IN2 = \u2018;\u2019' : ['INSERT', 'REPLACE', 'CONCAT'].includes(op) ? `1, IN2 = \u2018${IN2}\u2019` : ''}${spec.l ? `, L = ${l}` : ''}${spec.p ? `, P = ${p}` : ''})`;

  const meaning: Record<Op, string> = {
    LEFT: `LEFT returns the first ${l} characters.`,
    RIGHT: `RIGHT returns the last ${l} characters.`,
    MID: `MID returns ${l} characters starting at position ${p}.`,
    FIND: `The first separator stands at position ${found}, so the product code has ${found - 1} characters.`,
    LEN: `The current length is ${text.length}. It is read from the second header byte.`,
    DELETE: `DELETE removes ${l} characters starting at position ${p}.`,
    INSERT: `INSERT places IN2 after the character at position ${p}.`,
    REPLACE: `REPLACE overwrites ${l} characters from position ${p} with IN2.`,
    CONCAT: 'CONCAT puts IN2 behind IN1.',
  };
  const status = cut
    ? `The result has ${full.length} characters, but OUT holds only ${outMax}. The text is cut off and ENO is FALSE.`
    : meaning[op];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', color: INK }}>
      <Stage viewBox="0 0 1180 300" label="Bytes of the input string and of the result">
        <text x="14" y="30" fontSize="15" fontWeight="700" fill={INK}>IN, String[{IN_MAX}]</text>
        <text x="1166" y="30" textAnchor="end" fontSize="13.5" fill={MUTED}>Header bytes: maximum length, current length</text>
        <Bytes y={46} max={IN_MAX} content={text} highlight={(i) => i >= from && i < to} color={BLUE} />

        <text x="14" y="163" fontSize="19" fontWeight="700" fill={NAVY}>{call}</text>

        {numeric ? (
          <g>
            <text x="14" y="198" fontSize="15" fontWeight="700" fill={INK}>OUT, Int</text>
            <rect x="14" y="212" width="112" height="50" rx="5" fill="#ecfdf3" stroke={GREEN} strokeWidth="2" />
            <text x="70" y="246" textAnchor="middle" fontSize="25" fontWeight="700" fill={GREEN}>{op === 'LEN' ? text.length : found}</text>
          </g>
        ) : (
          <g>
            <text x="14" y="198" fontSize="15" fontWeight="700" fill={INK}>OUT, String[{outMax}]</text>
            <Bytes y={212} max={outMax} content={out} highlight={() => true} color={cut ? ORANGE : GREEN} hideIndex />
          </g>
        )}
      </Stage>

      <PanelRow>
        <Panel title="1. Choose the instruction">
          <div role="group" aria-label="Instruction" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
            {OPS.map((o) => {
              const on = o.op === op;
              return (
                <button key={o.op} type="button" aria-pressed={on} onClick={() => setOp(o.op)} style={{ ...buttonStyle, padding: '7px 4px', borderColor: on ? NAVY : LINE, background: on ? NAVY : '#ffffff', color: on ? '#ffffff' : INK }}>
                  {o.op}
                </button>
              );
            })}
          </div>
          <button type="button" onClick={() => setCode((c) => (c + 1) % CODES.length)} style={{ ...buttonStyle, marginTop: 'auto' }}>Scan another barcode</button>
        </Panel>

        <Panel title="2. Set the parameters">
          {(spec.p || spec.l) && (
            <div style={{ display: 'grid', gridTemplateColumns: spec.p && spec.l ? '1fr 1fr' : '1fr', gap: '16px' }}>
              {spec.p && <Slider label="P, position" value={p} display={String(p)} min={1} max={text.length} step={1} onChange={setP} />}
              {spec.l && <Slider label="L, length" value={l} display={String(l)} min={1} max={spec.p ? Math.max(1, text.length - p + 1) : text.length} step={1} onChange={setL} />}
            </div>
          )}
          {!numeric && <Slider label="Maximum length of OUT" value={outMax} display={String(outMax)} min={2} max={IN_MAX} step={1} onChange={setOutMax} />}
          {numeric && <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.45, color: '#1e293b' }}>{op === 'LEN' ? 'LEN needs only the string.' : 'FIND looks for the separator \u2018;\u2019. It would return 0 if the separator were missing.'}</p>}
        </Panel>

        <Panel title="3. Convert the result with S_CONV">
          <Readings
            rows={
              numeric
                ? [{ label: 'Result', value: 'already a number' }]
                : [
                    { label: `ENO of ${op}`, value: cut ? 'FALSE' : 'TRUE', color: cut ? ORANGE : GREEN },
                    { label: 'S_CONV to DInt', value: String(number.value).replace('-', '−') },
                    { label: 'ENO of S_CONV', value: number.eno ? 'TRUE' : 'FALSE', color: number.eno ? GREEN : ORANGE },
                  ]
            }
          />
          <p style={{ margin: 'auto 0 0', paddingTop: '10px', borderTop: `1px solid ${LINE}`, fontSize: '14px', lineHeight: 1.45, color: '#1e293b' }}>
            {numeric
              ? 'LEN and FIND deliver a number that other instructions can use as L or P.'
              : number.eno
                ? 'The text starts with digits, so S_CONV delivers a valid number.'
                : 'The text does not start with a number. OUT is 0, and only ENO shows that this 0 is not a real value.'}
          </p>
        </Panel>
      </PanelRow>

      <Status>{status}</Status>
    </div>
  );
}

function Bytes({ y, max, content, highlight, color, hideIndex }: { y: number; max: number; content: string; highlight: (i: number) => boolean; color: string; hideIndex?: boolean }) {
  return (
    <g>
      {[max, content.length].map((v, i) => (
        <g key={i}>
          <rect x={14 + i * 56} y={y} width="52" height="50" rx="5" fill="#eef2f7" stroke={NAVY} strokeWidth="1.5" />
          <text x={40 + i * 56} y={y + 33} textAnchor="middle" fontSize="21" fontWeight="700" fill={NAVY}>{v}</text>
        </g>
      ))}
      {Array.from({ length: max }, (_, i) => {
        const char = content[i];
        const on = char !== undefined && highlight(i);
        const x = X0 + i * (CELL + 4);
        return (
          <g key={i}>
            <rect x={x} y={y} width={CELL} height="50" rx="5" fill={on ? (color === BLUE ? '#e8f1f9' : color === GREEN ? '#ecfdf3' : '#fff7ed') : '#ffffff'} stroke={on ? color : '#cbd5e1'} strokeWidth={on ? 2.5 : 1.5} strokeDasharray={char === undefined ? '4 4' : undefined} />
            <text x={x + CELL / 2} y={y + 34} textAnchor="middle" fontSize="24" fontWeight="700" fill={on ? color : MUTED}>{char ?? ''}</text>
            {!hideIndex && <text x={x + CELL / 2} y={y + 70} textAnchor="middle" fontSize="13.5" fill={MUTED}>{i + 1}</text>}
          </g>
        );
      })}
    </g>
  );
}
