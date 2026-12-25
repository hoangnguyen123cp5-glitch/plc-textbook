'use client';

import type { FeederState, FireState, MixerState } from './machineModels';

/* Drawings of the virtual machines. Everything that moves is read from the model state. */

const INK = '#17191b';
const STEEL = '#c3c9ce';
const DARK = '#7d868e';
const ON = '#22b14c';
const font = { fontFamily: '"Segoe UI", Arial, sans-serif', fontSize: 11, fill: INK } as const;
const frame: React.CSSProperties = { display: 'block', width: '100%', border: '1px solid #8b99a8', background: '#fff' };

function Pump({ x, y, on, broken, label }: { x: number; y: number; on: boolean; broken?: boolean; label: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-13 14L-9 8H9L13 14Z" fill={DARK} stroke={INK} />
      <circle r={12} fill={on ? ON : STEEL} stroke={INK} strokeWidth={1.5} />
      <path d="M-6 -8L10 0L-6 8Z" fill="#fff" stroke={INK} />
      {broken && <path d="M-15 -15L15 15M15 -15L-15 15" stroke="#c0271a" strokeWidth={3} />}
      <text y={27} textAnchor="middle" {...font}>{label}</text>
    </g>
  );
}

function Valve({ x, y, open, label }: { x: number; y: number; open: boolean; label: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-11 -8L11 8V-8L-11 8Z" fill={open ? ON : STEEL} stroke={INK} strokeWidth={1.5} />
      <path d="M0 0V-12M-8 -12H8V-19H-8Z" fill={DARK} stroke={INK} strokeWidth={1.5} />
      <text y={21} textAnchor="middle" {...font}>{label}</text>
    </g>
  );
}

const pipe = (d: string, wet: boolean, color: string) => (
  <>
    <path d={d} fill="none" stroke={INK} strokeWidth={9} />
    <path d={d} fill="none" stroke={wet ? color : '#e8ebed'} strokeWidth={6} />
  </>
);

export function MixerView({ s }: { s: MixerState }) {
  const top = 232 - s.level * 1.5;
  const share = s.level > 0 ? Math.min(1, s.second / s.level) : 0;
  const split = 232 - (s.level - s.second) * 1.5;
  /* Yellow and blue liquids: separate layers at first, one green mix at the end. */
  const blade = s.mixer ? Math.abs(Math.cos(s.t / 130)) * 26 + 4 : 28;
  const step = { transition: 'all 100ms linear' };
  return (
    <svg viewBox="0 0 360 300" role="img" aria-label="Mixing station: tank with two pumps, heater, mixer and outlet valve" style={frame}>
      {pipe('M52 60H140V96', s.pump1, '#d9a400')}
      {pipe('M308 60H220V96', s.pump2, '#2f6fb3')}
      <path d="M110 82H250V232L190 252H170L110 232Z" fill="#fff" />
      <clipPath id="mix-tank"><path d="M112 82H248V231L190 250H170L112 231Z" /></clipPath>
      <g clipPath="url(#mix-tank)">
        <rect x={110} width={140} y={top} height={Math.max(0, 254 - top)} fill="#d9a400" style={step} />
        {share > 0 && <rect x={110} width={140} y={top} height={Math.max(0, split - top)} fill="#2f6fb3" style={step} />}
        <rect x={110} width={140} y={top} height={Math.max(0, 254 - top)} fill="#5f9a3a" opacity={s.mixed} style={step} />
      </g>
      <path d="M110 82V232L170 252H190L250 232V82" fill="none" stroke={INK} strokeWidth={3} />
      <path d="M102 82H258" stroke={INK} strokeWidth={4} />
      {[30, 60, 90].map(p => (
        <g key={p}><path d={`M250 ${232 - p * 1.5}H258`} stroke={INK} strokeWidth={1.5} /><text x={262} y={236 - p * 1.5} {...font}>{p} %</text></g>
      ))}
      <rect x={166} y={42} width={28} height={34} fill={s.mixer ? ON : STEEL} stroke={INK} strokeWidth={1.5} />
      <path d="M180 76V196" stroke={INK} strokeWidth={3} />
      <path d={`M${180 - blade} 190H${180 + blade}V198H${180 - blade}Z`} fill={STEEL} stroke={INK} />
      <text x={180} y={34} textAnchor="middle" {...font}>Mixer</text>
      <path d="M96 218H126L132 208L140 228L148 208L156 228L162 218" fill="none" stroke={s.heater ? '#e0301e' : DARK} strokeWidth={4} />
      <text x={92} y={222} textAnchor="end" {...font}>Heater</text>
      {pipe('M180 252V272H300', s.valve && s.level > 0, s.mixed > 0.5 ? '#5f9a3a' : '#d9a400')}
      <Valve x={240} y={272} open={s.valve} label="" />
      <text x={262} y={292} {...font}>Valve</text>
      <Pump x={44} y={60} on={s.pump1} broken={s.broken} label="Pump 1" />
      <Pump x={316} y={60} on={s.pump2} label="Pump 2" />
      <text x={14} y={270} {...font} fontSize={13} fontWeight={700}>{s.level.toFixed(0)} %</text>
      <text x={14} y={287} {...font} fontSize={13} fontWeight={700}>{s.temp.toFixed(0)} °C</text>
    </svg>
  );
}

export function FireView({ s }: { s: FireState }) {
  const head = (x: number, on: boolean, name: string) => (
    <g transform={`translate(${x} 58)`}>
      <path d="M-14 0H14L9 10H-9Z" fill="#f4f4f0" stroke={INK} strokeWidth={1.5} />
      <circle cy={5} r={3} fill={on ? '#ff2a1a' : '#5b1b16'} />
      <text y={-14} textAnchor="middle" {...font}>{name}</text>
    </g>
  );
  const flick = s.burning ? Math.sin(s.t / 90) * 4 : 0;
  const a = (s.t / 4) % 360;
  return (
    <svg viewBox="0 0 360 270" role="img" aria-label="Room with two smoke detectors, sprinklers, fan and two water pumps" style={frame}>
      <path d="M20 58H270V212H20Z" fill="#fbfbf8" stroke={INK} strokeWidth={4} />
      <path d="M160 176H232V210H222V186H170V210H160Z" fill="#a9794b" stroke={INK} />
      <rect x={174} y={158} width={26} height={18} fill="#d8c08f" stroke={INK} />
      {s.burning && (
        <g transform="translate(192 176)">
          <path d={`M-22 0C-30 -24 -10 -30 ${flick - 6} -56C2 -36 22 -30 18 0Z`} fill="#f26a1b" />
          <path d={`M-12 0C-14 -14 -4 -18 ${flick / 2} -32C6 -20 12 -14 9 0Z`} fill="#ffd23c" />
        </g>
      )}
      <rect x={22} y={60} width={246} height={150} fill="#4a4d50" opacity={(s.smoke / 100) * 0.8} style={{ transition: 'opacity 100ms linear' }} />
      {head(80, s.smoke > 20, 'Detector 1')}{head(226, s.smoke > 50, 'Detector 2')}
      {pipe('M153 72V22H312V170', s.flow, '#2f8fd0')}
      <path d="M145 72H161L165 79H141Z" fill={DARK} stroke={INK} />
      {s.flow && <path d="M146 82L104 176M150 82L136 200M156 82L168 150M160 82L204 150" stroke="#2f8fd0" strokeWidth={2.5} strokeDasharray="7 6" strokeDashoffset={-(s.t / 12) % 13} />}
      <g transform="translate(38 122)">
        <rect x={-18} y={-18} width={36} height={36} fill="#eef0f1" stroke={INK} strokeWidth={1.5} />
        <g transform={`rotate(${s.fan ? a * 5 : 20})`}><path d="M0 0L-4 -15H4ZM0 0L15 4V-4ZM0 0L4 15H-4ZM0 0L-15 -4V4Z" fill={s.fan ? ON : DARK} /></g>
        <text x={24} y={4} {...font}>Fan</text>
      </g>
      <g transform="translate(290 232)">
        <path d="M-10 10V0A10 10 0 0 1 10 0V10Z" fill={s.siren ? (Math.floor(s.t / 250) % 2 ? '#ff2a1a' : '#a31208') : '#7c2a24'} stroke={INK} />
        <path d="M-14 10H14V16H-14Z" fill={DARK} stroke={INK} /><text y={30} textAnchor="middle" {...font}>Siren</text>
      </g>
      <Valve x={312} y={112} open={s.valve} label="" />
      <text x={328} y={116} {...font}>Valve</text>
      {pipe('M312 170H292V188M312 170H336V188', s.flow, '#2f8fd0')}
      <Pump x={290} y={178} on={s.pump1} broken={s.broken} label="1" />
      <Pump x={338} y={178} on={s.pump2} label="2" />
      <text x={24} y={234} {...font} fontSize={13} fontWeight={700}>Smoke {s.smoke.toFixed(0)} %</text>
      <circle cx={30} cy={254} r={6} fill={s.warning ? '#ffc400' : '#5b4b14'} stroke={INK} /><text x={42} y={258} {...font}>Warning lamp</text>
    </svg>
  );
}

export function FeederView({ s }: { s: FeederState }) {
  const rod = (s.cyl / 100) * 56;
  const move = { transition: 'transform 100ms linear' };
  const sensor = (x: number, y: number, on: boolean, name: string, anchor: 'start' | 'middle' | 'end' = 'middle') => (
    <g><rect x={x - 5} y={y} width={10} height={14} fill="#26292c" stroke={INK} /><circle cx={x} cy={y + 4} r={2.5} fill={on ? '#ffb400' : '#5b4b14'} />
      <text x={x} y={y + 26} textAnchor={anchor} {...font} fontSize={10}>{name}</text></g>
  );
  const box = (x: number, y: number) => <rect x={x} y={y} width={26} height={16} fill="#c98a3d" stroke={INK} strokeWidth={1.5} />;
  return (
    <svg viewBox="0 0 360 240" role="img" aria-label="Part feeder: magazine, cylinder and conveyor belt" style={frame}>
      {/* cylinder */}
      <rect x={14} y={118} width={62} height={22} fill={STEEL} stroke={INK} strokeWidth={1.5} />
      <g style={{ ...move, transform: `translateX(${rod}px)` }}>
        <rect x={60} y={126} width={26} height={6} fill="#eef0f1" stroke={INK} />
        <rect x={84} y={118} width={6} height={22} fill={DARK} stroke={INK} />
      </g>
      <rect x={14} y={118} width={62} height={22} fill={STEEL} stroke={INK} strokeWidth={1.5} />
      <text x={45} y={110} textAnchor="middle" {...font}>Cylinder</text>
      {/* magazine */}
      {Array.from({ length: Math.max(0, s.parts) }, (_, i) => {
        /* While the cylinder is still out after a push, the stack rests on its rod. */
        const lifted = s.onBelt && s.cyl > 0;
        return <g key={i} style={i === 0 && !lifted ? { ...move, transform: `translateX(${rod}px)` } : undefined}>{box(92, 124 - (i + (lifted ? 1 : 0)) * 16)}</g>;
      })}
      <path d="M89 24V116M121 24V116" stroke={INK} strokeWidth={3} />
      <text x={105} y={16} textAnchor="middle" {...font}>Magazine ({s.parts})</text>
      <path d="M80 142H148" stroke={INK} strokeWidth={4} />
      {/* belt */}
      <rect x={148} y={141} width={160} height={18} rx={9} fill="#3c4044" stroke={INK} strokeWidth={1.5} />
      {[157, 193, 229, 265, 299].map(x => (
        <g key={x} transform={`translate(${x} 150) rotate(${s.belt ? (s.t / 3) % 360 : 0})`}><circle r={6} fill={STEEL} stroke={INK} /><path d="M-6 0H6" stroke={INK} /></g>
      ))}
      {s.onBelt && <g style={{ ...move, transform: `translateX(${(s.part / 100) * 132}px)` }}>{box(150, 124)}</g>}
      <text x={228} y={108} textAnchor="middle" {...font}>Belt</text>
      <path d="M312 168H350V206H312Z" fill="none" stroke={INK} strokeWidth={3} />
      <text x={331} y={192} textAnchor="middle" {...font} fontSize={13} fontWeight={700}>{s.done}</text>
      {/* sensors */}
      {sensor(105, 146, s.parts > 0, 'Part')}
      {sensor(24, 146, s.cyl <= 0, 'Back')}
      {sensor(64, 146, s.cyl >= 100, 'Front')}
      {sensor(290, 162, s.onBelt && s.part >= 96, 'End', 'middle')}
      {s.jam && <text x={150} y={208} {...font} fill="#c0271a" fontWeight={700}>Jam: the cylinder cannot pass half way</text>}
      <circle cx={24} cy={214} r={7} fill={s.batchLamp ? ON : '#17421f'} stroke={INK} /><text x={36} y={218} {...font}>Batch done</text>
      <circle cx={24} cy={230} r={7} fill={s.faultLamp ? '#ff2a1a' : '#5b1b16'} stroke={INK} /><text x={36} y={234} {...font}>Fault</text>
    </svg>
  );
}
