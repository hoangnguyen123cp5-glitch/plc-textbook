'use client';

import { FULL, type LineState } from './lineModel';

const INK = '#17191b';
const ON = '#22b14c';
const STEEL = '#c3c9ce';
const font = { fontFamily: '"Segoe UI", Arial, sans-serif', fontSize: 11, fill: INK } as const;

/** The real line in the hall, as opposed to its picture on the operator panel. */
export default function LineView({ s }: { s: LineState }) {
  const move = { transition: 'transform 100ms linear' };
  const belt = (x: number, y: number, on: boolean, broken: boolean, name: string) => (
    <g>
      <rect x={x} y={y} width={150} height={16} rx={8} fill="#3c4044" stroke={INK} strokeWidth={1.5} />
      {[8, 41, 75, 109, 142].map(d => (
        <g key={d} transform={`translate(${x + d} ${y + 8}) rotate(${on ? (s.t / 3) % 360 : 0})`}><circle r={5.5} fill={STEEL} stroke={INK} /><path d="M-5.5 0H5.5" stroke={INK} /></g>
      ))}
      <rect x={x + 52} y={y + 24} width={28} height={16} fill={on ? ON : STEEL} stroke={INK} strokeWidth={1.5} />
      <path d={`M${x + 66} ${y + 24}V${y + 16}`} stroke={INK} strokeWidth={2} />
      {broken && <path d={`M${x + 50} ${y + 20}L${x + 82} ${y + 44}M${x + 82} ${y + 20}L${x + 50} ${y + 44}`} stroke="#c0271a" strokeWidth={3} />}
      <text x={x + 88} y={y + 37} {...font}>{name}</text>
    </g>
  );
  const lumps = (list: number[], x: number, y: number) => list.map((p, i) => (
    <path key={list.length - i} d="M-6 0L-5 -7L1 -9L6 -5L6 0Z" fill="#8a6a3f" stroke={INK} style={{ transform: `translate(${x + p * 1.5}px, ${y}px)` }} />
  ));
  const pile = (n: number, x: number, y: number) => n > 0 && <path d={`M${x - 6 - n * 2} ${y}L${x} ${y - 6 - n * 2.5}L${x + 6 + n * 2} ${y}Z`} fill="#8a6a3f" stroke={INK} />;
  const h = s.silo * 0.8;
  return (
    <svg viewBox="0 0 360 270" role="img" aria-label="Conveyor line: feeder, two belts, silo, horn and fault lamp" style={{ display: 'block', width: '100%', border: '1px solid #8b99a8', background: '#fff' }}>
      <path d="M14 14H78L58 50V62H34V50Z" fill={STEEL} stroke={INK} strokeWidth={2} />
      <path d="M22 20H70L56 44H36Z" fill="#8a6a3f" />
      <rect x={62} y={50} width={26} height={14} fill={s.run.feeder ? ON : STEEL} stroke={INK} strokeWidth={1.5} />
      {s.trip.feeder && <path d="M60 46L90 68M90 46L60 68" stroke="#c0271a" strokeWidth={3} />}
      <text x={94} y={61} {...font}>Feeder</text>
      {belt(22, 94, s.run.belt1, s.trip.belt1, 'Belt 1')}
      {belt(162, 152, s.run.belt2, s.trip.belt2, 'Belt 2')}
      <g style={move}>{lumps(s.on1, 24, 93)}{lumps(s.on2, 164, 151)}</g>
      {pile(s.pile1, 46, 93)}{pile(s.pile2, 176, 151)}
      <clipPath id="line-silo"><path d="M292 174H352V244L332 260H312L292 244Z" /></clipPath>
      <rect x={290} y={260 - h - 6} width={64} height={h + 8} fill="#8a6a3f" clipPath="url(#line-silo)" />
      <path d="M292 174V244L312 260H332L352 244V174" fill="none" stroke={INK} strokeWidth={3} />
      <path d={`M280 ${254 - FULL * 0.8}H292`} stroke={s.silo >= FULL ? '#e08a00' : INK} strokeWidth={4} />
      <text x={276} y={274 - FULL * 0.8} textAnchor="end" {...font}>Full</text>
      <text x={284} y={256} textAnchor="end" {...font} fontSize={13} fontWeight={700}>{s.silo.toFixed(0)} %</text>
      <g transform="translate(24 214)">
        <path d="M0 -5H8L20 -13V13L8 5H0Z" fill={s.horn ? '#e8a200' : STEEL} stroke={INK} strokeWidth={1.5} />
        {s.horn && <path d="M26 -8Q31 0 26 8M32 -12Q39 0 32 12" fill="none" stroke={INK} strokeWidth={1.5} />}
        <text x={46} y={4} {...font}>Horn</text>
      </g>
      <circle cx={34} cy={246} r={8} fill={s.lamp ? '#ff2a1a' : '#5b1b16'} stroke={INK} /><text x={70} y={250} {...font}>Fault lamp</text>
    </svg>
  );
}
