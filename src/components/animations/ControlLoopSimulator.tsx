'use client';

import React, { useEffect, useState } from 'react';

/* ═════════════════════════════════════════════════════════════════════════
   SECTION 1.1: THE FIVE ELEMENTS OF A CONTROL SYSTEM
   A live oven temperature loop. Change SP or open the door and watch the
   signal travel through setpoint, comparator, controller, actuator, sensor.
═════════════════════════════════════════════════════════════════════════ */

const NAVY = '#1a3a6b';
const BLUE = '#0072BD';
const ORANGE = '#c2410c';
const INK = '#0f172a';
const MUTED = '#475569';
const LINE = '#cbd5e1';

/* ── Oven model: first-order heating with a PI controller ── */
const AMBIENT = 25; // °C
const HEAT_GAIN = 160; // °C above ambient at 100 % output, door closed
const TAU = 30; // s
const DOOR_LOSS = 1.8; // heat loss multiplier while the door is open
const KP = 2; // % per °C
const TI = 20; // s
const TICK_MS = 100;
const DT = 0.4; // simulated seconds per tick (4x real time)
const WINDOW = 300; // samples on the chart (120 s)

const SP_MIN = 40;
const SP_MAX = 160;
const SENSOR_RANGE = 200; // °C at 20 mA

interface Sample {
  sp: number;
  pv: number;
  u: number;
}

interface LoopState extends Sample {
  integral: number;
  door: boolean;
  history: Sample[];
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function initialState(): LoopState {
  const sp = 100;
  const u = ((sp - AMBIENT) / HEAT_GAIN) * 100;
  const steady = { sp, pv: sp, u };
  return { ...steady, integral: u, door: false, history: Array.from({ length: WINDOW }, () => steady) };
}

function step(s: LoopState): LoopState {
  const e = s.sp - s.pv;
  const nextIntegral = s.integral + (KP / TI) * e * DT;
  const raw = KP * e + nextIntegral;
  const u = clamp(raw, 0, 100);
  // Anti-windup: stop integrating while the output sits at its limit.
  const integral = raw === u ? nextIntegral : s.integral;
  const loss = (s.pv - AMBIENT) * (s.door ? DOOR_LOSS : 1);
  const pv = s.pv + ((HEAT_GAIN * u) / 100 - loss) * (DT / TAU);
  return { ...s, pv, u, integral, history: [...s.history.slice(1), { sp: s.sp, pv, u }] };
}

const ELEMENTS = [
  {
    code: '01',
    title: 'Setpoint (SP)',
    desc: 'The value the process should reach. The operator enters it on the HMI, and it stays fixed until someone changes it.',
    device: 'SIMATIC HMI KTP700 Basic',
  },
  {
    code: '02',
    title: 'Comparator',
    desc: 'Subtracts the measured value from the setpoint. The result is the control error: e\u00a0=\u00a0SP\u00a0−\u00a0PV.',
    device: 'Calculated inside the PLC program',
  },
  {
    code: '03',
    title: 'Controller',
    desc: 'Decides how strongly to act on the error. Here a PI algorithm turns e into an output u between 0 and 100 %.',
    device: 'S7-1200 CPU 1214C, PID called in OB30',
  },
  {
    code: '04',
    title: 'Actuator',
    desc: 'Turns the small control signal into real power acting on the process. Here it feeds the heating element.',
    device: 'SCR power controller and heater',
  },
  {
    code: '05',
    title: 'Sensor (PV)',
    desc: 'Measures the real temperature and sends it back to the comparator. Without it the loop is open.',
    device: 'PT100 with 4–20 mA transmitter, 0–200 °C',
  },
];

const signed = (v: number) => {
  const r = Math.round(v * 10) / 10;
  if (r === 0) return '0.0';
  return r > 0 ? `+${r.toFixed(1)}` : `−${Math.abs(r).toFixed(1)}`;
};

export default function ControlLoopSimulator() {
  const [state, setState] = useState<LoopState>(initialState);
  const [running, setRunning] = useState(true);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setState(step), TICK_MS);
    return () => clearInterval(id);
  }, [running]);

  const { sp, pv, u, door, history } = state;
  const e = sp - pv;
  const mA = 4 + (16 * clamp(pv, 0, SENSOR_RANGE)) / SENSOR_RANGE;
  const el = ELEMENTS[active];

  const readings = [
    `${sp.toFixed(0)} °C`,
    `${signed(e)} °C`,
    `${u.toFixed(0)} %`,
    `${u.toFixed(0)} % power`,
    `${pv.toFixed(1)} °C = ${mA.toFixed(1)} mA`,
  ];

  let status = 'PV is at the setpoint. The output only replaces the heat the oven loses.';
  if (u >= 99.5 && e > 1) status = 'The output is at its 100 % limit. The heater cannot give any more power.';
  else if (e > 1) status = `PV is ${e.toFixed(1)} °C too low, so the controller adds heat.`;
  else if (e < -1) status = `PV is ${Math.abs(e).toFixed(1)} °C too high, so the controller cuts the heat.`;
  else if (door) status = 'The door is still open, but the loop holds the setpoint by using more power.';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', color: INK }}>
      <style>{`
        .cls-flow { stroke-dasharray: 7 7; animation: cls-dash 0.7s linear infinite; }
        .cls-paused .cls-flow { animation-play-state: paused; }
        .cls-block { cursor: pointer; outline: none; }
        .cls-block:hover .cls-box { stroke: ${BLUE}; }
        .cls-block:focus-visible .cls-box { stroke: ${BLUE}; stroke-width: 3; }
        @keyframes cls-dash { to { stroke-dashoffset: -14; } }
        @media (prefers-reduced-motion: reduce) { .cls-flow { animation: none; } }
      `}</style>

      {/* ── Block diagram ── */}
      <div style={{ border: `1px solid ${LINE}`, borderRadius: '8px', background: '#f8fafc', padding: '10px 14px', overflowX: 'auto' }}>
        <svg
          className={running ? undefined : 'cls-paused'}
          viewBox="0 0 1180 316"
          style={{ display: 'block', width: '100%', minWidth: '760px', height: 'auto', maxHeight: '36vh' }}
          role="group"
          aria-label="Closed-loop oven temperature control. Select an element to read what it does."
        >
          <defs>
            <marker id="cls-arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto" markerUnits="userSpaceOnUse" viewBox="0 0 9 9">
              <path d="M0,0 L9,4.5 L0,9 Z" fill={NAVY} />
            </marker>
            <marker id="cls-arrow-fb" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto" markerUnits="userSpaceOnUse" viewBox="0 0 9 9">
              <path d="M0,0 L9,4.5 L0,9 Z" fill={BLUE} />
            </marker>
            <marker id="cls-arrow-dist" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto" markerUnits="userSpaceOnUse" viewBox="0 0 9 9">
              <path d="M0,0 L9,4.5 L0,9 Z" fill={door ? ORANGE : '#94a3b8'} />
            </marker>
          </defs>

          {/* Forward path */}
          <Wire d="M170,110 H236" label="SP" lx={203} ly={98} />
          <Wire d="M314,110 H384" label="e" lx={349} ly={98} />
          <Wire d="M574,110 H644" label="u" lx={609} ly={98} />
          <Wire d="M834,110 H904" label="heat" lx={869} ly={98} />

          {/* Feedback path */}
          <Wire d="M1035,162 V262 H716" label="temperature" lx={880} ly={250} feedback />
          <Wire d="M496,262 H275 V153" label="PV" lx={385} ly={250} feedback />

          {/* Disturbance */}
          <path d="M1035,30 V56" stroke={door ? ORANGE : '#94a3b8'} strokeWidth="2.5" fill="none" markerEnd="url(#cls-arrow-dist)" />
          <text x="1035" y="20" textAnchor="middle" fontSize="14" fontWeight="600" fill={door ? ORANGE : MUTED}>
            {door ? 'Disturbance: door open' : 'Disturbance: none'}
          </text>

          {/* 01 Setpoint */}
          <Block id={0} active={active} onSelect={setActive} x={10} y={58} w={160} title="01 Setpoint" sub="HMI" value={readings[0]} />

          {/* 02 Comparator: drawn as the standard summing junction */}
          <Selectable id={1} active={active} onSelect={setActive} label="02 Comparator">
            <circle className="cls-box" cx="275" cy="110" r="38" fill={active === 1 ? '#e8f1f9' : '#ffffff'} stroke={active === 1 ? BLUE : '#94a3b8'} strokeWidth={active === 1 ? 3 : 1.5} />
            <text x="275" y="116" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK} style={{ fontVariantNumeric: 'tabular-nums' }}>
              {signed(e)}
            </text>
            <text x="226" y="132" textAnchor="middle" fontSize="20" fontWeight="700" fill={NAVY}>+</text>
            <text x="292" y="169" textAnchor="middle" fontSize="22" fontWeight="700" fill={BLUE}>−</text>
            <text x="275" y="58" textAnchor="middle" fontSize="16" fontWeight="700" fill={active === 1 ? BLUE : INK}>02 Comparator</text>
          </Selectable>

          {/* 03 Controller */}
          <Block id={2} active={active} onSelect={setActive} x={384} y={58} w={190} title="03 Controller" sub="S7-1200 PLC" value={readings[2]} />

          {/* 04 Actuator */}
          <Block id={3} active={active} onSelect={setActive} x={644} y={58} w={190} title="04 Actuator" sub="Heater" value={readings[3]} />

          {/* Process: oven whose glow follows the heating power */}
          <rect x="904" y="58" width="262" height="104" rx="8" fill="#ffffff" stroke={NAVY} strokeWidth="1.5" />
          <rect x="916" y="70" width="80" height="80" rx="5" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="916" y="70" width="80" height="80" rx="5" fill="#f97316" opacity={clamp((pv - AMBIENT) / 170, 0, 1) * 0.55} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${934 + i * 22},138 q-7,-9 0,-18 t0,-18 t0,-18`} fill="none" stroke={ORANGE} strokeWidth="3" strokeLinecap="round" opacity={0.15 + (u / 100) * 0.85} />
          ))}
          {door && <path d="M996,70 L1014,80 V160 L996,150 Z" fill="#e2e8f0" stroke={ORANGE} strokeWidth="1.5" />}
          <text x="1024" y="88" fontSize="16" fontWeight="700" fill={INK}>Process</text>
          <text x="1024" y="108" fontSize="13.5" fill={MUTED}>Industrial oven</text>
          <text x="1024" y="140" fontSize="21" fontWeight="700" fill={BLUE} style={{ fontVariantNumeric: 'tabular-nums' }}>{pv.toFixed(1)} °C</text>

          {/* 05 Sensor */}
          <Block id={4} active={active} onSelect={setActive} x={496} y={210} w={220} title="05 Sensor" sub="PT100 + transmitter" value={`${mA.toFixed(1)} mA`} />
        </svg>
      </div>

      {/* ── Controls, trend, explanation ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>
        <Panel title="Try it">
          <label style={{ display: 'block' }}>
            <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '14px', fontWeight: 600 }}>
              Setpoint (SP)
              <span style={{ fontSize: '19px', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{sp} °C</span>
            </span>
            <input
              type="range"
              min={SP_MIN}
              max={SP_MAX}
              step={5}
              value={sp}
              onChange={(ev) => {
                const next = Number(ev.target.value);
                setState((s) => ({ ...s, sp: next }));
              }}
              style={{ width: '100%', margin: '8px 0 0', accentColor: BLUE }}
            />
          </label>
          <button
            type="button"
            aria-pressed={door}
            onClick={() => setState((s) => ({ ...s, door: !s.door }))}
            style={{ ...buttonStyle, width: '100%', borderColor: door ? ORANGE : LINE, background: door ? '#fff7ed' : '#ffffff', color: door ? ORANGE : INK }}
          >
            {door ? 'Close the oven door' : 'Open the oven door'}
          </button>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button type="button" onClick={() => setRunning((r) => !r)} style={buttonStyle}>
              {running ? 'Pause' : 'Resume'}
            </button>
            <button
              type="button"
              onClick={() => {
                setState(initialState());
                setRunning(true);
              }}
              style={buttonStyle}
            >
              Reset
            </button>
          </div>
        </Panel>

        <Panel title="Response, last 120 s">
          <Trend history={history} />
        </Panel>

        <Panel title={`${el.code} ${el.title}`} aside={`${active + 1} of ${ELEMENTS.length}`}>
          <p style={{ margin: 0, fontSize: '14.5px', lineHeight: 1.5, color: '#1e293b' }}>{el.desc}</p>
          <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 12px', fontSize: '13.5px', lineHeight: 1.4 }}>
            <dt style={{ color: MUTED }}>Now</dt>
            <dd style={{ margin: 0, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{readings[active]}</dd>
            <dt style={{ color: MUTED }}>Device</dt>
            <dd style={{ margin: 0 }}>{el.device}</dd>
          </dl>
          <button
            type="button"
            onClick={() => setActive((a) => (a + 1) % ELEMENTS.length)}
            style={{ ...buttonStyle, marginTop: 'auto', background: NAVY, borderColor: NAVY, color: '#ffffff' }}
          >
            Next element: {ELEMENTS[(active + 1) % ELEMENTS.length].title}
          </button>
        </Panel>
      </div>

      <p style={{ margin: 0, minHeight: '22px', fontSize: '15px', lineHeight: 1.45, color: '#1e293b' }}>
        <strong>What is happening:</strong> {status}
      </p>
    </div>
  );
}

const buttonStyle: React.CSSProperties = {
  padding: '9px 12px',
  borderRadius: '6px',
  border: `1px solid ${LINE}`,
  background: '#ffffff',
  color: INK,
  fontSize: '14px',
  fontWeight: 600,
  cursor: 'pointer',
};

function Panel({ title, aside, children }: { title: string; aside?: string; children: React.ReactNode }) {
  return (
    <section style={{ border: `1px solid ${LINE}`, borderRadius: '8px', background: '#ffffff', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '11px', minHeight: '244px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 700 }}>{title}</h3>
        {aside && <span style={{ fontSize: '13px', color: MUTED }}>{aside}</span>}
      </div>
      {children}
    </section>
  );
}

function Wire({ d, label, lx, ly, feedback }: { d: string; label: string; lx: number; ly: number; feedback?: boolean }) {
  const color = feedback ? BLUE : NAVY;
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth="2.5" opacity="0.28" />
      <path className="cls-flow" d={d} fill="none" stroke={color} strokeWidth="2.5" markerEnd={`url(#${feedback ? 'cls-arrow-fb' : 'cls-arrow'})`} />
      <text x={lx} y={ly} textAnchor="middle" fontSize="15" fontWeight="600" fontStyle={label.length === 1 ? 'italic' : undefined} fill={color}>
        {label}
      </text>
    </g>
  );
}

interface SelectProps {
  id: number;
  active: number;
  onSelect: (id: number) => void;
}

function Selectable({ id, active, onSelect, label, children }: SelectProps & { label: string; children: React.ReactNode }) {
  return (
    <g
      className="cls-block"
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={active === id}
      onClick={() => onSelect(id)}
      onKeyDown={(ev) => {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        ev.preventDefault();
        ev.stopPropagation(); // Space would otherwise move to the next slide.
        onSelect(id);
      }}
    >
      {children}
    </g>
  );
}

function Block({ id, active, onSelect, x, y, w, title, sub, value }: SelectProps & { x: number; y: number; w: number; title: string; sub: string; value: string }) {
  const on = active === id;
  const cx = x + w / 2;
  return (
    <Selectable id={id} active={active} onSelect={onSelect} label={title}>
      <rect className="cls-box" x={x} y={y} width={w} height="104" rx="8" fill={on ? '#e8f1f9' : '#ffffff'} stroke={on ? BLUE : '#94a3b8'} strokeWidth={on ? 3 : 1.5} />
      <text x={cx} y={y + 30} textAnchor="middle" fontSize="16" fontWeight="700" fill={on ? BLUE : INK}>{title}</text>
      <text x={cx} y={y + 50} textAnchor="middle" fontSize="13.5" fill={MUTED}>{sub}</text>
      <text x={cx} y={y + 84} textAnchor="middle" fontSize="21" fontWeight="700" fill={INK} style={{ fontVariantNumeric: 'tabular-nums' }}>{value}</text>
    </Selectable>
  );
}

/* Two stacked plots on one time axis: temperature on top, controller output below. */
function Trend({ history }: { history: Sample[] }) {
  const X0 = 46;
  const X1 = 392;
  const x = (i: number) => X0 + (i / (WINDOW - 1)) * (X1 - X0);
  const yT = (t: number) => 108 - (clamp(t, 20, 180) - 20) * (98 / 160);
  const yU = (v: number) => 172 - v * 0.4;
  const line = (f: (s: Sample) => number) => history.map((s, i) => `${x(i).toFixed(1)},${f(s).toFixed(1)}`).join(' ');

  return (
    <div>
      <svg viewBox="0 0 400 180" style={{ display: 'block', width: '100%', height: 'auto', maxHeight: '160px' }} role="img" aria-label="Trend of setpoint, measured temperature and controller output">
        {[20, 100, 180].map((t) => (
          <g key={t}>
            <line x1={X0} x2={X1} y1={yT(t)} y2={yT(t)} stroke="#e2e8f0" />
            <text x={X0 - 6} y={yT(t) + 4} textAnchor="end" fontSize="13" fill={MUTED}>{t}°</text>
          </g>
        ))}
        {[0, 100].map((v) => (
          <g key={v}>
            <line x1={X0} x2={X1} y1={yU(v)} y2={yU(v)} stroke="#e2e8f0" />
            <text x={X0 - 6} y={yU(v) + 4} textAnchor="end" fontSize="13" fill={MUTED}>{v}%</text>
          </g>
        ))}
        <polyline points={line((s) => yT(s.sp))} fill="none" stroke={MUTED} strokeWidth="1.8" strokeDasharray="5 4" />
        <polyline points={line((s) => yT(s.pv))} fill="none" stroke={BLUE} strokeWidth="2.5" strokeLinejoin="round" />
        <polyline points={line((s) => yU(s.u))} fill="none" stroke={ORANGE} strokeWidth="2" strokeLinejoin="round" />
      </svg>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px', fontSize: '13px', color: MUTED, marginTop: '6px' }}>
        <Key color={MUTED} dashed label="SP" />
        <Key color={BLUE} label="PV" />
        <Key color={ORANGE} label="u (output)" />
      </div>
    </div>
  );
}

function Key({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
      <span style={{ width: 18, borderTop: `2.5px ${dashed ? 'dashed' : 'solid'} ${color}` }} />
      {label}
    </span>
  );
}
