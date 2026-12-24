'use client';

import React from 'react';

/* Colors, controls and drawing helpers shared by the topic simulations. */

export const NAVY = '#1a3a6b';
export const BLUE = '#0072BD';
export const ORANGE = '#c2410c';
export const GREEN = '#15803d';
export const INK = '#0f172a';
export const MUTED = '#475569';
export const LINE = '#cbd5e1';

export const tabular: React.CSSProperties = { fontVariantNumeric: 'tabular-nums' };

export const buttonStyle: React.CSSProperties = {
  padding: '9px 12px',
  borderRadius: '6px',
  border: `1px solid ${LINE}`,
  background: '#ffffff',
  color: INK,
  fontSize: '14px',
  fontWeight: 600,
  cursor: 'pointer',
};

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Frame around the main drawing. The drawing scrolls sideways on a phone. */
export function Stage({ viewBox, label, children }: { viewBox: string; label: string; children: React.ReactNode }) {
  return (
    <div style={{ border: `1px solid ${LINE}`, borderRadius: '8px', background: '#f8fafc', padding: '10px 14px', overflowX: 'auto' }}>
      <svg viewBox={viewBox} style={{ display: 'block', width: '100%', minWidth: '760px', height: 'auto', maxHeight: '38vh' }} role="group" aria-label={label}>
        {children}
      </svg>
    </div>
  );
}

export function PanelRow({ children }: { children: React.ReactNode }) {
  return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>{children}</div>;
}

export function Panel({ title, aside, children }: { title: string; aside?: string; children: React.ReactNode }) {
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

export function Status({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ margin: 0, minHeight: '22px', fontSize: '15px', lineHeight: 1.45, color: '#1e293b' }}>
      <strong>What is happening:</strong> {children}
    </p>
  );
}

interface SliderProps {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}

export function Slider({ label, value, display, min, max, step, onChange }: SliderProps) {
  return (
    <label style={{ display: 'block' }}>
      <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '14px', fontWeight: 600 }}>
        {label}
        <span style={{ fontSize: '18px', fontWeight: 700, ...tabular }}>{display}</span>
      </span>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(ev) => onChange(Number(ev.target.value))}
        style={{ width: '100%', margin: '6px 0 0', accentColor: BLUE }}
      />
    </label>
  );
}

interface ChoiceProps<T extends string | number> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}

/** One choice out of a few, shown as a row of buttons. */
export function Choice<T extends string | number>({ label, options, value, onChange }: ChoiceProps<T>) {
  return (
    <div role="group" aria-label={label}>
      <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '5px' }}>{label}</div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${options.length}, 1fr)`, gap: '6px' }}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(o.value)}
              style={{ ...buttonStyle, padding: '7px 6px', borderColor: on ? NAVY : LINE, background: on ? NAVY : '#ffffff', color: on ? '#ffffff' : INK }}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Label and value pairs in two columns. */
export function Readings({ rows }: { rows: { label: string; value: React.ReactNode; color?: string }[] }) {
  return (
    <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '6px 14px', fontSize: '14px', lineHeight: 1.4 }}>
      {rows.map((r) => (
        <React.Fragment key={r.label}>
          <dt style={{ color: MUTED }}>{r.label}</dt>
          <dd style={{ margin: 0, fontWeight: 700, textAlign: 'right', color: r.color ?? INK, ...tabular }}>{r.value}</dd>
        </React.Fragment>
      ))}
    </dl>
  );
}

/** SVG path of a two-level signal sampled at equal steps between x0 and x1. */
export function levelPath(values: readonly boolean[], x0: number, x1: number, yHigh: number, yLow: number): string {
  if (values.length === 0) return '';
  const dx = (x1 - x0) / values.length;
  let d = `M${x0},${values[0] ? yHigh : yLow}`;
  for (let i = 1; i < values.length; i++) {
    if (values[i] !== values[i - 1]) d += `H${(x0 + i * dx).toFixed(1)}V${values[i] ? yHigh : yLow}`;
  }
  return `${d}H${x1}`;
}
