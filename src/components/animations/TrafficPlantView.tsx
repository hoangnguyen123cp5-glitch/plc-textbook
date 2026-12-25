'use client';

import { memo } from 'react';
import type { Vals } from './ladderCore';
import { CAR_LEN, LAMPS, type Road, type TrafficState } from './trafficPlant';

/* Plan view of the crossroads. Vehicles are moved with a CSS transform and a
   short transition, so ten updates a second still look smooth on slow machines. */

const PAINT = ['#b3261e', '#e9e9e6', '#2b4c7e', '#3a3a3a', '#c9a227'];
/* Lane start point and heading. Traffic keeps to the right. */
const LANES = [
  { x: 178, y: 320, dx: 0, dy: -1, rot: 0 },
  { x: 142, y: 0, dx: 0, dy: 1, rot: 180 },
  { x: 0, y: 178, dx: 1, dy: 0, rot: 90 },
  { x: 320, y: 142, dx: -1, dy: 0, rot: 270 },
];

const Roads = memo(function Roads() {
  return (
    <g>
      <rect width={320} height={320} fill="#dfe3dc" />
      <path d="M120 0H200V120H320V200H200V320H120V200H0V120H120Z" fill="#5c6166" />
      <path d="M120 0V120H0M200 0V120H320M120 320V200H0M200 320V200H320" fill="none" stroke="#f4f4f0" strokeWidth={2} />
      <path d="M160 0V108M160 212V320M0 160H108M212 160H320" stroke="#f4f4f0" strokeWidth={1.5} strokeDasharray="10 8" />
      <path d="M161 209H199M121 111H159M111 161V199M209 121V159" stroke="#f4f4f0" strokeWidth={4} />
      <g fontFamily='"Segoe UI", Arial, sans-serif' fontSize={11} fill="#1b1b1b">
        <text x={104} y={16} textAnchor="end">Road A</text>
        <text x={8} y={222}>Road B</text>
      </g>
    </g>
  );
});

function Head({ x, y, road, vals }: { x: number; y: number; road: Road; vals: Vals }) {
  const l = LAMPS[road];
  const lens = (addr: string, color: string, off: string, cy: number) => (
    <circle cx={9} cy={cy} r={6} fill={vals[addr] ? color : off} stroke="#0c0c0c" />
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={18} height={48} rx={2} fill="#1d1f21" stroke="#0c0c0c" />
      {lens(l.red, '#ff3b30', '#4a1c19', 9)}{lens(l.yellow, '#ffc400', '#4a3d14', 24)}{lens(l.green, '#22d45a', '#143f22', 39)}
    </g>
  );
}

export default function TrafficPlantView({ state, vals }: { state: TrafficState; vals: Vals }) {
  return (
    <svg viewBox="0 0 320 320" role="img" aria-label="Crossroads seen from above with traffic lights and vehicles" style={{ display: 'block', width: '100%', maxWidth: 360, border: '1px solid #8b99a8' }}>
      <Roads />
      {state.cars.map(c => {
        const l = LANES[c.lane];
        const back = c.s - CAR_LEN / 2;
        return (
          <g key={c.id} style={{ transform: `translate(${l.x + l.dx * back}px, ${l.y + l.dy * back}px) rotate(${l.rot}deg)`, transition: 'transform 100ms linear' }}>
            <rect x={-7} y={-CAR_LEN / 2} width={14} height={CAR_LEN} rx={3} fill={PAINT[c.look]} stroke="#17191b" />
            <path d="M-5 -4H5L4 -7H-4ZM-5 6H5L4 8H-4Z" fill="#17191b" />
          </g>
        );
      })}
      <Head x={206} y={206} road="A" vals={vals} />
      <Head x={96} y={66} road="A" vals={vals} />
      <Head x={66} y={206} road="B" vals={vals} />
      <Head x={236} y={66} road="B" vals={vals} />
    </svg>
  );
}
