'use client';

import { useState, useId } from 'react';

/* ═══════════════════════════════════════════════════════════════
   S7-1200 rack, front view.

   SVG units are millimetres, so the widths are the catalogue widths
   (CPU 1214C 110 mm, SM 45 mm, CM 30 mm, PM 1207 70 mm, height 100 mm).
   Order on the rail: CM (max. 3), CPU, SM (max. 8). The PM 1207 is on the
   same rail but not on the module bus: two wires, L+ and M, go to the CPU.
═══════════════════════════════════════════════════════════════ */

type Channels = { t: string; n: number };

type Mod = {
  id: string;
  role: string;         // shown under the module
  w: number;
  label: string;
  print: string;        // printed on the housing
  print2?: string;
  order: string;        // article number
  desc: string;
  specs: string[];
  top?: Channels[];     // channel LEDs below the upper cover
  bot?: Channels[];     // channel LEDs above the lower cover
};

const RACK: Mod[] = [
  {
    id: 'cm',
    role: 'serial port',
    w: 30,
    label: 'CM 1241 — RS485',
    print: 'CM 1241',
    print2: 'RS485',
    order: '6ES7 241-1CH32-0XB0',
    desc: 'Communication module. Adds a serial RS422/RS485 port, for example for Modbus RTU or USS drives. It sits to the left of the CPU and takes its power from the CPU bus.',
    specs: [
      'Isolated RS422 / RS485',
      '300 bps – 115.2 kbps',
      'Modbus RTU · USS · Freeport',
      '9-pin D-sub female connector',
      'Max 3 CMs left of CPU',
    ],
  },
  {
    id: 'cpu',
    role: 'runs the program',
    top: [{ t: 'DI a', n: 8 }, { t: 'DI b', n: 6 }],
    bot: [{ t: 'DQ a', n: 8 }, { t: 'DQ b', n: 2 }],
    w: 110,
    label: 'CPU 1214C DC/DC/RLY',
    print: 'CPU 1214C',
    print2: 'DC/DC/RLY',
    order: '6ES7 214-1HG40-0XB0',
    desc: 'Central processing unit. Stores and runs the program, reads the inputs, sets the outputs and handles PROFINET. DC/DC/RLY means 24 V DC supply, 24 V DC inputs and relay outputs.',
    specs: [
      '14 × DI 24VDC (sink/source)',
      '10 × DQ relay 2A',
      '2 × AI 0–10V, 10-bit',
      '100 KB work memory',
      '4 MB load memory',
      'PROFINET 100 Mbps (RJ45)',
      '6 × HSC 100 kHz',
      'Max 8 SM + 3 CM + 1 SB',
    ],
  },
  {
    id: 'sm-di',
    role: 'digital inputs',
    top: [{ t: 'DI a', n: 8 }],
    w: 45,
    label: 'SM 1221 — DI',
    print: 'SM 1221',
    print2: 'DI 8×24VDC',
    order: '6ES7 221-1BF32-0XB0',
    desc: 'Digital input module. Adds 24 V DC inputs to the right of the CPU. TIA Portal assigns the addresses in the device configuration.',
    specs: [
      '8 × DI 24VDC',
      'IEC 61131-2 Type 1 sink',
      'ON threshold: 15–30 VDC',
      'OFF threshold: −3…+5 VDC',
      '500 VAC optical isolation',
      'Input filter: 0.2–12.8 ms',
    ],
      },
  {
    id: 'sm-do',
    role: 'digital outputs',
    bot: [{ t: 'DQ a', n: 8 }],
    w: 45,
    label: 'SM 1222 — DQ',
    print: 'SM 1222',
    print2: 'DQ 8×24VDC',
    order: '6ES7 222-1BF32-0XB0',
    desc: 'Digital output module. Adds outputs that switch lamps, valves and contactor coils. This one has transistor outputs; a relay version also exists.',
    specs: [
      '8 × DQ 24VDC / 0.5A',
      'Relay variant: 2A AC/DC',
      'Leakage current ≤ 10 µA',
      'No built-in overcurrent trip',
      'Flyback diode needed for inductive loads',
    ],
      },
  {
    id: 'sm-ai',
    role: 'analog inputs',
    top: [{ t: 'AI', n: 4 }],
    w: 45,
    label: 'SM 1231 — AI',
    print: 'SM 1231',
    print2: 'AI 4×13bit',
    order: '6ES7 231-4HD32-0XB0',
    desc: 'Analog input module. Turns a voltage or a current from a sensor into a number, 0 to 27648 for the nominal range.',
    specs: [
      '4 × AI, 12-bit + sign',
      '±10V / ±5V / ±2.5V / 0–20mA',
      'Raw range: 0–27648',
      'Input impedance ≥ 9 MΩ (volt)',
      'Conversion time 625 µs/channel',
      'Noise rejection 400/60/50/10 Hz',
    ],
    },
  {
    id: 'sm-ao',
    role: 'analog outputs',
    bot: [{ t: 'AQ', n: 2 }],
    w: 45,
    label: 'SM 1232 — AQ',
    print: 'SM 1232',
    print2: 'AQ 2×14bit',
    order: '6ES7 232-4HB32-0XB0',
    desc: 'Analog output module. Turns a number into a voltage or a current, for example the speed setpoint of a drive or the opening of a valve.',
    specs: [
      '2 × AQ',
      '±10V: 14-bit',
      '0–20 mA: 13-bit',
      'Raw range: 0–27648',
      'Load ≤ 1 kΩ (current) / ≥ 1 kΩ (voltage)',
      'Settling time 300 µs',
    ],
      },
];

const PSU: Mod = {
  id: 'psu',
  role: 'power supply',
  w: 70,
  label: 'PM 1207 — Power Supply 24VDC',
  print: 'PM 1207',
  print2: '24V / 2.5A',
  order: '6EP1332-1SH71',
  desc: 'Power supply. Turns mains voltage into 24 V DC for the CPU, the modules and the field devices. It is not on the module bus: two wires, L+ and M, go to the CPU.',
  specs: [
    'Input: 120/230 VAC (85–264 V)',
    'Output: 24 VDC ± 3%, 2.5 A',
    'Ripple < 150 mV pp',
    'Efficiency ~ 87%',
    'Overload / short-circuit protected',
    'Does not consume backplane slot',
  ],
};

const GAP = 16;
const PSU_X = 3;
const RACK_X = PSU_X + PSU.w + GAP;

const PLACED = (() => {
  let x = RACK_X;
  return RACK.map((m) => {
    const p = { ...m, x };
    x += m.w;
    return p;
  });
})();
const ALL: (Mod & { x: number })[] = [{ ...PSU, x: PSU_X }, ...PLACED];
const CPU_X = PLACED.find((m) => m.id === 'cpu')?.x ?? RACK_X;

const TOP = 20; // room above the modules for the wires
const H = 100;
const BOT = TOP + H;
const LABEL_Y = BOT + 28;
const VB_W = PLACED[PLACED.length - 1].x + PLACED[PLACED.length - 1].w + 3;
const VB_H = LABEL_Y + 11;

/* Heights inside a housing, from its top edge */
const RIDGE_1 = 37;
const RIDGE_2 = 61.5;
const RIDGE_H = 4;

const ACCENT = '#00578a';
const PRINT = '#dfe6ec';
const LED_OFF = '#39434d';
const LED_ON = '#5fe08a';

/** Terminal opening at the top edge of a housing, as [x, width]. */
const opening = (m: Mod): [number, number] => (m.id === 'cpu' ? [6, 98] : [m.w * 0.24, m.w * 0.7]);

function wireXs(m: Mod): number[] {
  const [x, w] = opening(m);
  if (m.id === 'cpu') return Array.from({ length: 16 }, (_, i) => x + 26 + i * 4.3);
  return Array.from({ length: 7 }, (_, i) => x + 4 + (i * (w - 8)) / 6);
}

function Channel({ groups, x0, x1, y, down, lit }: {
  groups: Channels[]; x0: number; x1: number; y: number; down: boolean; lit: (i: number) => boolean;
}) {
  const total = groups.reduce((s, g) => s + g.n, 0) + (groups.length - 1) * 0.8;
  const step = Math.min((x1 - x0) / total, 4.4);
  const starts = groups.map((_, i) => groups.slice(0, i).reduce((s, g) => s + g.n + 0.8, 0));
  const dir = down ? 1 : -1;
  return (
    <g>
      {groups.map((g, gi) => {
        const gx = x1 - (total - starts[gi]) * step;
        const n0 = Math.round(starts[gi]);
        return (
          <g key={g.t}>
            {Array.from({ length: g.n }, (_, i) => (
              <g key={i}>
                <rect x={gx + i * step + step / 2 - 0.9} y={y - 0.9} width={1.8} height={1.8} rx={0.25}
                  fill={lit(n0 + i) ? LED_ON : LED_OFF} stroke="#2b333b" strokeWidth={0.2} />
                <text x={gx + i * step + step / 2} y={y + dir * 4.4 + 0.9} fontSize={2.5} fill={PRINT} textAnchor="middle">
                  .{i}
                </text>
              </g>
            ))}
            <path d={`M${gx + 0.3} ${y + dir * 3} V${y + dir * 6.2} H${gx + g.n * step - 0.3} V${y + dir * 3}`}
              fill="none" stroke={PRINT} strokeWidth={0.22} />
            <text x={gx + 0.3} y={y + dir * 8.2 + 1.2} fontSize={3.3} fill={PRINT}>{g.t}</text>
          </g>
        );
      })}
    </g>
  );
}

/** Housing of one module, drawn from (0, 0) at its upper left corner. */
function Housing({ m, uid, running }: { m: Mod; uid: string; running: boolean }) {
  const { w } = m;
  const isCpu = m.id === 'cpu';
  const isSm = m.id.startsWith('sm');
  const [ox, ow] = opening(m);
  const input = (i: number) => [0, 3, 4, 9].includes(i);
  const output = (i: number) => running && [0, 2, 5].includes(i);

  return (
    <g>
      {/* body and terminal opening */}
      <path d={`M1.2 0 H${w - 1.2} Q${w} 0 ${w} 1.2 V${H - 3} Q${w} ${H - 2} ${w - 1} ${H - 2} H${w * 0.42} L${w * 0.3} ${H} H1.2 Q0 ${H} 0 ${H - 1.2} V1.2 Q0 0 1.2 0 Z`}
        fill={`url(#${uid}-body)`} stroke="#3d4852" strokeWidth={0.35} />
      {m.id === 'cm' ? (
        Array.from({ length: 5 }, (_, i) => (
          <rect key={i} x={5 + i * 4.3} y={1.6} width={2.6} height={2} rx={0.5} fill="#2b343c" />
        ))
      ) : (
        <g>
          <rect x={ox} y={0.5} width={ow} height={6} fill="#20262b" />
          <rect x={ox} y={0.5} width={2} height={6} fill="#1c7a4d" />
          <rect x={ox + ow - 2} y={0.5} width={2} height={6} fill="#1c7a4d" />
          {Array.from({ length: Math.floor((ow - 6) / 4.3) }, (_, i) => (
            <circle key={i} cx={ox + 5 + i * 4.3} cy={3.6} r={1.2} fill="#59636c" />
          ))}
        </g>
      )}

      {/* upper cover: its edge rises from left to right */}
      <path d={`M0.4 8.4 H${w * 0.55} C${w * 0.72} 8.4 ${w * 0.76} 4.4 ${w - 0.4} 4.4 V${RIDGE_1} H0.4 Z`}
        fill={`url(#${uid}-cover)`} />
      <path d={`M0.4 8.4 H${w * 0.55} C${w * 0.72} 8.4 ${w * 0.76} 4.4 ${w - 0.4} 4.4`} fill="none" stroke="#c3d0da" strokeWidth={0.4} opacity={0.75} />
      {/* middle panel, lower cover */}
      <rect x={0.4} y={RIDGE_1 + RIDGE_H} width={w - 0.8} height={RIDGE_2 - RIDGE_1 - RIDGE_H} fill="#6c7d8c" />
      <rect x={0.4} y={RIDGE_2 + RIDGE_H} width={w - 0.8} height={H - RIDGE_2 - RIDGE_H - 2.4} fill={`url(#${uid}-lower)`} />
      {[RIDGE_1, RIDGE_2].map((y) => (
        <rect key={y} x={0.4} y={y} width={w - 0.8} height={RIDGE_H} fill={`url(#${uid}-ridge)`} />
      ))}
      {[1.6, w - 1.6].map((x) => (
        <path key={x} d={`M${x} ${RIDGE_1 - 6} V${RIDGE_1 + RIDGE_H + 1} M${x} ${RIDGE_2 - 1} V${RIDGE_2 + RIDGE_H + 6}`}
          stroke="#2c353d" strokeWidth={0.7} strokeLinecap="round" />
      ))}
      <rect x={0} y={0} width={0.7} height={H - 1} fill="#b4c2ce" opacity={0.5} />
      <rect x={w - 0.8} y={1} width={0.8} height={H - 3.4} fill="#26303a" opacity={0.4} />

      {/* printing on the upper cover */}
      {(isCpu || m.id === 'psu') && (
        <g>
          <rect x={5} y={12} width={19} height={5.4} fill="#e8f4f3" />
          <text x={14.5} y={16.2} fontSize={3.9} fontWeight={800} fill="#009999" textAnchor="middle">SIEMENS</text>
        </g>
      )}
      {isCpu && (
        <g fontSize={4.6} fill={PRINT} textAnchor="end">
          <text x={w - 5} y={15.6}>SIMATIC</text>
          <text x={w - 5} y={20.6}>S7-1200</text>
        </g>
      )}

      {/* status LEDs */}
      {isCpu ? (
        <g>
          {['RUN / STOP', 'ERROR', 'MAINT'].map((s, i) => (
            <g key={s}>
              <rect x={5.4 + i * 4.6} y={RIDGE_1 + 0.6} width={2.8} height={2.8} rx={0.3}
                fill={i ? LED_OFF : running ? LED_ON : '#ffc933'} stroke="#2b333b" strokeWidth={0.2} />
              <text transform={`translate(${7.9 + i * 4.6} ${RIDGE_2 - 1}) rotate(-90)`} fontSize={3.1} fill={PRINT}>{s}</text>
            </g>
          ))}
          <rect x={5} y={RIDGE_1 + 0.2} width={3.6} height={3.6} rx={0.6} fill={running ? LED_ON : '#ffc933'} opacity={0.35} />
          {/* cover of the signal board slot */}
          <rect x={24} y={RIDGE_1 + 1} width={26} height={RIDGE_2 - RIDGE_1 + 2} rx={0.5} fill="#728392" stroke="#35404a" strokeWidth={0.4} />
        </g>
      ) : (
        <g>
          <rect x={5} y={RIDGE_1 + 1} width={2} height={2} rx={0.25} fill={LED_ON} stroke="#2b333b" strokeWidth={0.2} />
          <text transform={`translate(7.2 ${RIDGE_1 + (m.id === 'psu' ? 17.5 : 14)}) rotate(-90)`} fontSize={3.1} fill={PRINT}>
            {m.id === 'psu' ? '24 V OK' : 'DIAG'}
          </text>
        </g>
      )}

      {m.top && <Channel groups={m.top} x0={isCpu ? 53 : 10} x1={w - 3.5} y={RIDGE_1 + 2} down lit={isCpu || m.id === 'sm-di' ? input : () => false} />}
      {m.bot && <Channel groups={m.bot} x0={isCpu ? 53 : 10} x1={w - 3.5} y={RIDGE_2 + 2} down={false} lit={m.id === 'sm-ao' ? () => false : output} />}

      {/* sliding bus connector of a signal module */}
      {isSm && (
        <g transform={m.top ? undefined : 'translate(4.6 -9.2)'}>
          <rect x={5} y={RIDGE_1 + 15.4} width={9.6} height={4.6} rx={0.3} fill="#1e252b" />
          <rect x={8.4} y={RIDGE_1 + 15.4} width={6.2} height={4.6} rx={0.3} fill="#d5dadf" />
          <rect x={10.6} y={RIDGE_1 + 16} width={1.7} height={3.4} rx={0.3} fill="#f7f8f9" stroke="#8c969e" strokeWidth={0.2} />
        </g>
      )}

      {/* type printed on the right of the middle panel */}
      <g fill="#f1f5f8" textAnchor="end">
        <text x={w - 3.5} y={RIDGE_1 + (m.bot && !m.top ? 9.2 : isCpu ? 14.9 : 18)} fontSize={m.id === 'cm' || isCpu ? 4 : 4.4} fontWeight={600}>{m.print}</text>
        {m.print2 && !isCpu && (
          <text x={w - 3.5} y={RIDGE_1 + (m.bot && !m.top ? 13.4 : 22.2)} fontSize={3.2}>{m.print2}</text>
        )}
      </g>

      {isCpu && (
        <g>
          <text x={5} y={BOT - TOP - 14} fontSize={3.2} fill={PRINT}>PROFINET (LAN)</text>
          <rect x={6} y={H - 11} width={17} height={9} rx={0.5} fill="#1d2328" />
        </g>
      )}
    </g>
  );
}

/** Wires and cables of one module, in rack coordinates. */
function Cables({ m }: { m: Mod & { x: number } }) {
  const { x, w, id } = m;
  if (id === 'cm') {
    return (
      <g>
        <path d={`M${x + 12} ${BOT + 10} C${x + 12} ${BOT + 22} ${x + 24} ${BOT + 22} ${x + 23} ${BOT - 1}`} fill="none" stroke="#7a3fa0" strokeWidth={3.4} />
        <rect x={x + 6} y={BOT - 3} width={12} height={14} rx={0.8} fill="#2a3037" />
        <path d={`M${x + 8} ${BOT - 3} h8 l-1 3 h-6 Z`} fill="#aeb7bf" />
      </g>
    );
  }
  if (id === 'psu') {
    return (
      <g fill="none" strokeWidth={1.5} strokeLinecap="round">
        {['#7a4a21', '#2f6fb5', '#5a9e32'].map((c, i) => (
          <path key={c} d={`M${x + 24 + i * 6} ${TOP + 4} C${x + 24 + i * 6} ${TOP - 8} ${x + 21 + i * 6} ${TOP - 12} ${x + 20 + i * 6} 0`} stroke={c} />
        ))}
      </g>
    );
  }
  return (
    <g>
      {m.top && wireXs(m).map((wx, i) => (
        <path key={wx} d={`M${x + wx} ${TOP + 4} C${x + wx} ${TOP - 7 - (i % 3)} ${x + wx - 3} ${TOP - 13} ${x + wx - 4} 0`}
          fill="none" stroke={i % 5 === 4 ? '#3a434c' : '#15191d'} strokeWidth={1.2} />
      ))}
      {m.bot && Array.from({ length: id === 'cpu' ? 9 : 5 }, (_, i) => {
        const wx = x + (id === 'cpu' ? 60 + i * 4.4 : w * 0.5 + i * 3.6);
        return <path key={i} d={`M${wx} ${BOT - 3} C${wx} ${BOT + 10} ${wx + 3} ${BOT + 12} ${wx + 3} ${BOT + 17}`} fill="none" stroke="#15191d" strokeWidth={1.2} />;
      })}
      {id === 'cpu' && (
        <g>
          <path d={`M${x + 14.5} ${BOT + 6} V${BOT + 18}`} stroke="#4aa83a" strokeWidth={3.8} />
          <rect x={x + 9.5} y={BOT - 9} width={10} height={16} rx={0.7} fill="#b7bfc6" stroke="#6d7881" strokeWidth={0.3} />
          <rect x={x + 11} y={BOT - 6} width={7} height={4} fill="#8d98a1" />
        </g>
      )}
    </g>
  );
}

export default function S7RackExplorer() {
  const [selected, setSelected] = useState('cpu');
  const [running, setRunning] = useState(true);
  const uid = useId().replace(/:/g, '');
  const sel = ALL.find((m) => m.id === selected) ?? ALL[0];

  return (
    <div style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '12px 14px', marginBottom: '8px' }}>
      <style>{`
        .s7mod-${uid} { cursor: pointer; outline: none; }
        .s7mod-${uid}:hover .s7sel-${uid}, .s7mod-${uid}:focus-visible .s7sel-${uid} { stroke: ${ACCENT}; stroke-opacity: .55; }
        .s7mod-${uid}[aria-pressed="true"] .s7sel-${uid} { stroke: ${ACCENT}; stroke-opacity: 1; }
      `}</style>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', marginBottom: '8px' }}>
        <div style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>Click a module to see what it does</div>
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          aria-label="Switch the CPU between RUN and STOP"
          style={{
            display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: '4px',
            border: '1px solid #94a3b8', background: '#fff', color: '#0f172a', fontWeight: 700, fontSize: '14px', cursor: 'pointer',
          }}
        >
          <span style={{ width: 10, height: 10, borderRadius: 2, background: running ? '#22b455' : '#ffc933', border: '1px solid #475569' }} />
          CPU: {running ? 'RUN' : 'STOP'}
        </button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'stretch' }}>
        <div style={{ flex: '5 1 620px', minWidth: 0, boxSizing: 'border-box', display: 'flex', alignItems: 'center', overflowX: 'auto', background: 'linear-gradient(#f3f5f6, #dde2e6)', borderRadius: '4px' }}>
          <svg viewBox={`0 0 ${VB_W} ${VB_H}`} style={{ width: '100%', minWidth: '640px', display: 'block' }} role="group" aria-label="S7-1200 rack, front view">
            <defs>
              {([
                ['body', ['#7f909e', 0], ['#5b6b79', 1]],
                ['cover', ['#8b9caa', 0], ['#748696', 1]],
                ['lower', ['#748696', 0], ['#667786', 1]],
                ['ridge', ['#a3b3c0', 0], ['#7b8c9a', 0.45], ['#4f5e6b', 1]],
                ['rail', ['#8d959b', 0], ['#e9ecee', 0.18], ['#c3c9ce', 0.5], ['#e9ecee', 0.82], ['#838b91', 1]],
              ] as [string, ...[string, number][]][]).map(([id, ...stops]) => (
                <linearGradient key={id} id={`${uid}-${id}`} x1="0" y1="0" x2="0" y2="1">
                  {stops.map(([c, o]) => <stop key={o} offset={o} stopColor={c} />)}
                </linearGradient>
              ))}
            </defs>

            {/* 35 mm DIN rail behind the modules */}
            <rect x={0} y={TOP + 32} width={VB_W} height={35} fill={`url(#${uid}-rail)`} />
            <rect x={0} y={TOP + 39} width={VB_W} height={21} fill="#b3babf" />

            {ALL.map((m) => (
              <g
                key={m.id}
                className={`s7mod-${uid}`}
                role="button"
                tabIndex={0}
                aria-pressed={selected === m.id}
                aria-label={m.label}
                onClick={() => setSelected(m.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelected(m.id);
                  }
                }}
              >
                <rect x={m.x + 1} y={BOT - 2} width={m.w} height={3.4} rx={1.6} fill="#000" opacity={0.16} />
                <g transform={`translate(${m.x} ${TOP})`}><Housing m={m} uid={uid} running={running} /></g>
                <Cables m={m} />
                <rect className={`s7sel-${uid}`} x={m.x + 0.6} y={TOP - 0.4} width={m.w - 1.2} height={H + 0.8} rx={1.2} fill="transparent" stroke="transparent" strokeWidth={1.6} />
                <rect x={m.x} y={LABEL_Y - 8} width={m.w} height={18} fill="transparent" />
                <text x={m.x + m.w / 2} y={LABEL_Y} fontSize={7.4} fontWeight={700} textAnchor="middle" fill={selected === m.id ? ACCENT : '#111'}>{m.print}</text>
                <text x={m.x + m.w / 2} y={LABEL_Y + 7.4} fontSize={5.8} textAnchor="middle" fill="#334155">{m.role}</text>
              </g>
            ))}

            {/* 24 V from the power supply to the CPU: wires, not the module bus */}
            {[['#c8372d', 0], ['#2458a6', 3]].map(([c, o]) => (
              <path key={c} fill="none" stroke={c as string} strokeWidth={1.4} strokeLinejoin="round"
                d={`M${PSU_X + PSU.w - 14 + (o as number)} ${BOT - 3} V${BOT + 9 - (o as number)} H${RACK_X - 9 + (o as number)} V${7 + (o as number)} H${CPU_X + 14 - (o as number)} V${TOP + 4}`} />
            ))}
            <text x={RACK_X - 11} y={TOP - 4} fontSize={5.8} fontWeight={700} textAnchor="end" fill="#111">24 V: L+, M</text>
          </svg>
        </div>

        <section aria-live="polite" style={{ flex: '1 1 300px', minWidth: 0, boxSizing: 'border-box', borderTop: `3px solid ${ACCENT}`, padding: '10px 4px' }}>
          <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>{sel.label}</h3>
          <p style={{ margin: '2px 0 8px', fontSize: '13px', color: '#475569' }}>{sel.order} · {sel.w} mm wide</p>
          <p style={{ margin: '0 0 8px', fontSize: '14px', color: '#1e293b', lineHeight: 1.5 }}>{sel.desc}</p>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13.5px', color: '#1e293b', lineHeight: 1.5, listStyle: 'disc' }}>
            {sel.specs.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </section>
      </div>

      <p style={{ fontSize: '14px', color: '#475569', margin: '10px 0 0', lineHeight: 1.5 }}>
        Mounting order: <strong>CM (max. 3), CPU, SM (max. 8)</strong>. The PM 1207 stands beside them on the DIN rail and is wired to L+ and M.
      </p>
    </div>
  );
}
