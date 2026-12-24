'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { BLUE, buttonStyle, Choice, GREEN, INK, LINE, MUTED, NAVY, ORANGE, Panel, PanelRow, Readings, Stage, Status } from './simKit';

/* ═════════════════════════════════════════════════════════════════════════
   SECTION 11.1: POINT-TO-POINT SERIAL LINK
   A field device sends characters. The PLC port samples the line with its
   own settings, so a wrong baud rate or parity really garbles the text.
═════════════════════════════════════════════════════════════════════════ */

type Parity = 'none' | 'even' | 'odd';

interface PortSettings {
  baud: number;
  parity: Parity;
}

const DEVICES = [
  { id: 'scale', label: 'Scale', text: '12.5 kg', baud: 9600, parity: 'none' },
  { id: 'reader', label: 'Barcode', text: '8934563', baud: 9600, parity: 'even' },
  { id: 'meter', label: 'Meter', text: 'PV=237', baud: 19200, parity: 'odd' },
] as const;

type DeviceId = (typeof DEVICES)[number]['id'];

const PARITY_NAME: Record<Parity, string> = { none: 'No parity', even: 'Even parity', odd: 'Odd parity' };
const settingsText = (s: PortSettings) => `${s.baud} baud, ${PARITY_NAME[s.parity].toLowerCase()}`;

interface Bit {
  role: string;
  v: 0 | 1;
}

const parityBit = (byte: number, parity: Parity): 0 | 1 => {
  const ones = byte.toString(2).split('1').length - 1;
  return (parity === 'even' ? ones % 2 : 1 - (ones % 2)) as 0 | 1;
};

/** One character on the line: start bit, 8 data bits (lowest first), parity, stop bit. */
function frame(byte: number, parity: Parity): Bit[] {
  const bits: Bit[] = [{ role: 'Start', v: 0 }];
  for (let i = 0; i < 8; i++) bits.push({ role: `D${i}`, v: ((byte >> i) & 1) as 0 | 1 });
  if (parity !== 'none') bits.push({ role: 'Parity', v: parityBit(byte, parity) });
  bits.push({ role: 'Stop', v: 1 });
  return bits;
}

interface Received {
  char: string;
  error: 'parity' | 'framing' | null;
  /** Time of the stop bit sample, in sender bit times. */
  end: number;
}

interface SamplePoint {
  t: number;
  v: 0 | 1;
}

/** A UART receiver: waits for a falling edge, then samples the middle of each expected bit. */
function receive(line: Bit[], sender: PortSettings, port: PortSettings) {
  const level = (t: number): 0 | 1 => (t < 0 || t >= line.length ? 1 : line[Math.floor(t)].v);
  const bit = sender.baud / port.baud; // one receiver bit, in sender bit times
  const chars: Received[] = [];
  const samples: SamplePoint[] = [];
  let from = 0;
  while (from < line.length) {
    let edge = Math.ceil(from - 1e-9);
    while (edge < line.length && !(level(edge) === 0 && level(edge - 0.5) === 1)) edge++;
    if (edge >= line.length) break;
    const read = (k: number) => {
      const t = edge + (k + 0.5) * bit;
      const v = level(t);
      samples.push({ t, v });
      return v;
    };
    read(0);
    let byte = 0;
    for (let i = 0; i < 8; i++) byte |= read(i + 1) << i;
    const parityOk = port.parity === 'none' || read(9) === parityBit(byte, port.parity);
    const stop = port.parity === 'none' ? 9 : 10;
    const stopOk = read(stop) === 1;
    const end = edge + (stop + 0.5) * bit;
    const printable = byte >= 32 && byte < 127;
    chars.push({ char: printable ? String.fromCharCode(byte) : `[${byte.toString(16).toUpperCase().padStart(2, '0')}]`, error: !stopOk ? 'framing' : !parityOk ? 'parity' : null, end });
    from = end;
  }
  return { chars, samples };
}

const TICK_MS = 50;
const STEP = 0.22; // sender bit times per tick, slow enough to follow
const PAUSE = 14; // idle bit times before the text is sent again
const VIEW = 12; // bit times on the chart
const X0 = 40;
const X1 = 1140;
const HIGH = 172;
const LOW = 232;

export default function SerialLinkSimulator() {
  const [deviceId, setDeviceId] = useState<DeviceId>('scale');
  const [port, setPort] = useState<PortSettings>({ baud: 9600, parity: 'none' });
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(true);

  const device = DEVICES.find((d) => d.id === deviceId) ?? DEVICES[0];
  const { line, chars, samples, length } = useMemo(() => {
    const bits = Array.from(device.text).flatMap((c) => frame(c.charCodeAt(0), device.parity));
    return { line: bits, length: bits.length / device.text.length, ...receive(bits, device, port) };
  }, [device, port]);

  useEffect(() => {
    if (!running) return;
    const total = line.length + PAUSE;
    const id = setInterval(() => setTime((t) => (t + STEP >= total ? 0 : t + STEP)), TICK_MS);
    return () => clearInterval(id);
  }, [running, line.length]);

  const index = Math.min(Math.floor(time / length), device.text.length - 1);
  const current = device.text[index];
  const byte = current.charCodeAt(0);
  const viewStart = index * length - 0.5;
  const x = (t: number) => X0 + ((t - viewStart) / VIEW) * (X1 - X0);
  const visible = line.slice(Math.max(0, Math.floor(viewStart)), Math.ceil(viewStart + VIEW));
  const firstBit = Math.max(0, Math.floor(viewStart));

  let wave = `M${X0},${viewStart < 0 || line[firstBit].v ? HIGH : LOW}`;
  let last: 0 | 1 = viewStart < 0 ? 1 : line[firstBit].v;
  for (let t = firstBit; t <= Math.ceil(viewStart + VIEW); t++) {
    const v = t < line.length ? line[t].v : 1;
    if (x(t) >= X0 && x(t) <= X1 && v !== last) wave += `H${x(t).toFixed(1)}V${v ? HIGH : LOW}`;
    if (x(t) <= X1) last = v;
  }
  wave += `H${X1}`;

  const arrived = chars.filter((c) => c.end <= time);
  const finished = time >= line.length;
  const match = port.baud === device.baud && port.parity === device.parity;
  const errors = arrived.filter((c) => c.error).length;
  const bitTime = 1e6 / device.baud;

  let status = `Both sides use ${settingsText(device)}. Every sample falls in the middle of a bit, so the text arrives correctly.`;
  if (!running) status = 'The simulation is paused.';
  else if (port.baud < device.baud) status = `The PLC samples too slowly: ${port.baud} instead of ${device.baud} baud. It skips bits and reads wrong characters.`;
  else if (port.baud > device.baud) status = `The PLC samples too fast: ${port.baud} instead of ${device.baud} baud. It reads the same bit more than once.`;
  else if (!match && port.parity === 'none') status = 'The PLC expects no parity bit, so it reads the parity bit of the device as the stop bit.';
  else if (!match && device.parity === 'none') status = 'The PLC expects a parity bit that the device never sends, so it reads the stop bit in its place.';
  else if (!match) status = 'The bits arrive correctly, but the parity check fails, so the PLC reports an error for every character.';

  const restart = () => setTime(0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', color: INK }}>
      <Stage viewBox="0 0 1180 320" label="Serial character on the line between a field device and the PLC, with the points where the PLC samples it">
        <Station x={10} title={device.label === 'Barcode' ? 'Barcode reader' : device.label === 'Meter' ? 'Power meter' : 'Scale'} settings={settingsText(device)} ok />
        <Station x={890} title="S7-1200 with CM 1241" settings={settingsText(port)} ok={match} />
        <path d="M290,52 H878" stroke={NAVY} strokeWidth="2.5" />
        <path d="M876,45 L890,52 L876,59 Z" fill={NAVY} />
        <text x="584" y="38" textAnchor="middle" fontSize="18" fontWeight="700" fill={NAVY}>
          {finished ? 'Line idle' : `Sending “${current === ' ' ? 'space' : current}” = 16#${byte.toString(16).toUpperCase()}`}
        </text>
        <text x="584" y="76" textAnchor="middle" fontSize="13.5" fill={MUTED}>character {index + 1} of {device.text.length}</text>

        {/* Bits of the current character */}
        {visible.map((b, i) => {
          const t = firstBit + i;
          const own = t >= index * length && t < (index + 1) * length;
          if (!own) return null;
          const special = !b.role.startsWith('D');
          return (
            <g key={t}>
              <rect x={x(t)} y="118" width={x(t + 1) - x(t)} height="128" fill={special ? '#eef2f7' : '#ffffff'} stroke="#e2e8f0" />
              <text x={x(t + 0.5)} y="136" textAnchor="middle" fontSize="14" fontWeight="600" fill={special ? MUTED : BLUE}>{b.role}</text>
              <text x={x(t + 0.5)} y="155" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>{b.v}</text>
            </g>
          );
        })}
        <path d={wave} fill="none" stroke={BLUE} strokeWidth="3" />

        {/* Receiver samples */}
        {samples
          .filter((s) => s.t > viewStart + 0.05 && s.t < viewStart + VIEW - 0.05)
          .map((s) => {
            const seen = s.t <= time;
            const color = match ? GREEN : ORANGE;
            return (
              <g key={s.t} opacity={seen ? 1 : 0.3}>
                <line x1={x(s.t)} x2={x(s.t)} y1={s.v ? HIGH : LOW} y2="268" stroke={color} strokeWidth="1.5" strokeDasharray="3 3" />
                <circle cx={x(s.t)} cy={s.v ? HIGH : LOW} r="6" fill={color} />
                <text x={x(s.t)} y="284" textAnchor="middle" fontSize="15" fontWeight="700" fill={color}>{s.v}</text>
              </g>
            );
          })}
        <text x={X0} y="310" fontSize="13.5" fill={MUTED}>Dots: the moments when the PLC samples the line, and the value it reads</text>
        {!finished && <line x1={x(time)} x2={x(time)} y1="112" y2="292" stroke={NAVY} strokeWidth="2" />}
      </Stage>

      <PanelRow>
        <Panel title="1. Choose the device">
          <Choice
            label="Its settings are fixed by its manual"
            options={DEVICES.map((d) => ({ value: d.id, label: d.label }))}
            value={deviceId}
            onChange={(v) => { setDeviceId(v); restart(); }}
          />
          <Readings
            rows={[
              { label: 'One bit lasts', value: `${bitTime.toFixed(1)} µs` },
              { label: 'One character', value: `${length} bits = ${((bitTime * length) / 1000).toFixed(2)} ms` },
            ]}
          />
          <button type="button" onClick={() => setRunning((r) => !r)} style={{ ...buttonStyle, marginTop: 'auto' }}>{running ? 'Pause' : 'Resume'}</button>
        </Panel>

        <Panel title="2. Set the PLC port to match">
          <Choice
            label="Baud rate"
            options={[4800, 9600, 19200].map((b) => ({ value: b, label: String(b) }))}
            value={port.baud}
            onChange={(baud) => { setPort((p) => ({ ...p, baud })); restart(); }}
          />
          <Choice
            label="Parity"
            options={(['none', 'even', 'odd'] as const).map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) }))}
            value={port.parity}
            onChange={(parity) => { setPort((p) => ({ ...p, parity })); restart(); }}
          />
          <p style={{ margin: 'auto 0 0', fontSize: '14px', lineHeight: 1.45, color: '#1e293b' }}>8 data bits and 1 stop bit on both sides.</p>
        </Panel>

        <Panel title="3. Check what arrives">
          <TextRow label="Sent" color={INK} chars={Array.from(device.text.slice(0, finished ? undefined : index + 1)).map((c) => ({ char: c, error: null }))} />
          <TextRow label="Received" color={errors || !match ? ORANGE : GREEN} chars={arrived} />
          <p style={{ margin: 'auto 0 0', fontSize: '14px', lineHeight: 1.45, color: '#1e293b' }}>
            {errors > 0
              ? `${errors} of ${arrived.length} characters have an error (underlined).`
              : 'No parity or framing error so far.'}
            {arrived.some((c) => c.char.length > 1) && ' [xx] is an unprintable character in hexadecimal.'}
          </p>
        </Panel>
      </PanelRow>

      <Status>{status}</Status>
    </div>
  );
}

function Station({ x, title, settings, ok }: { x: number; title: string; settings: string; ok: boolean }) {
  return (
    <g>
      <rect x={x} y="10" width="280" height="84" rx="8" fill="#ffffff" stroke={ok ? NAVY : ORANGE} strokeWidth={ok ? 1.5 : 3} />
      <text x={x + 140} y="44" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>{title}</text>
      <text x={x + 140} y="70" textAnchor="middle" fontSize="15" fontWeight="600" fill={ok ? BLUE : ORANGE}>{settings}</text>
    </g>
  );
}

function TextRow({ label, color, chars }: { label: string; color: string; chars: Pick<Received, 'char' | 'error'>[] }) {
  return (
    <div>
      <div style={{ fontSize: '14px', color: MUTED, marginBottom: '4px' }}>{label}</div>
      <div style={{ minHeight: '40px', padding: '6px 10px', border: `1px solid ${LINE}`, borderRadius: '6px', background: '#f8fafc', fontFamily: 'ui-monospace, Consolas, monospace', fontSize: '19px', fontWeight: 700, color, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
        {chars.map((c, i) => (
          <span key={i} style={{ textDecoration: c.error ? 'underline wavy' : undefined, textUnderlineOffset: '4px' }}>{c.char}</span>
        ))}
      </div>
    </div>
  );
}
