'use client';

import { useState } from 'react';
import type { HmiIo } from './hmi';
import { LINE_IO, LINE_STATES, type LineMotor } from './lineModel';

/* Operator panel for the conveyor line, in the manner of a KTP700 Basic: four
   screens on the function keys. It shows only what the PLC program puts in its
   tags, so a wrong program also gives a wrong screen. */

const UI = '"Segoe UI", Tahoma, Arial, sans-serif';
const INK = '#17191b';
const GREEN = '#1e9e3e';
const RED = '#c62217';
const GREY = '#aab1b7';
const SCREENS = ['Overview', 'States', 'Interlocks', 'Alarms'];
const secs = (ms: number) => `${(ms / 1000).toFixed(1)} s`;

function Key({ io, address, label, color }: { io: HmiIo; address: string; label: string; color: string }) {
  const up = () => io.press(address, false);
  return (
    <button type="button" disabled={!io.online} onPointerDown={() => io.press(address, true)} onPointerUp={up} onPointerLeave={up} onPointerCancel={up}
      style={{ flex: 1, minHeight: 44, fontFamily: UI, fontSize: 14, fontWeight: 700, color: '#fff', background: color, border: `2px solid ${INK}`, borderRadius: 2, cursor: 'pointer', touchAction: 'none', opacity: io.online ? 1 : 0.5, filter: io.vals[address] ? 'brightness(0.75)' : undefined }}>
      {label}
    </button>
  );
}

function Overview({ io }: { io: HmiIo }) {
  const v = io.vals;
  const state = io.words.MW10 ?? 0;
  const color = (m: LineMotor) => (v[LINE_IO[m].fault] ? RED : v[LINE_IO[m].fb] ? GREEN : GREY);
  const word = (m: LineMotor) => (v[LINE_IO[m].fault] ? 'Fault' : v[LINE_IO[m].fb] ? 'Running' : v[LINE_IO[m].request] ? 'Waiting' : 'Off');
  return (
    <>
      <svg viewBox="0 0 360 150" role="img" aria-label="Overview of the line on the operator panel" style={{ display: 'block', width: '100%' }}>
        <g stroke={INK} strokeWidth={2} fontFamily={UI}>
          <path d="M20 12H76L58 44H38Z" fill={color('feeder')} />
          <rect x={30} y={62} width={130} height={14} rx={7} fill={color('belt1')} />
          <rect x={140} y={94} width={130} height={14} rx={7} fill={color('belt2')} />
          <path d="M280 88H340V134L320 144H300L280 134Z" fill={v['I0.7'] ? '#e8a200' : '#eef0f2'} />
          <path d="M48 46V58M150 78V90M262 110L284 122" fill="none" strokeDasharray="4 3" />
          <g stroke="none" fill={INK} fontSize={12}>
            <text x={84} y={24} fontWeight={700}>Feeder</text><text x={84} y={39}>{word('feeder')}</text>
            <text x={168} y={66} fontWeight={700}>Belt 1</text><text x={168} y={81}>{word('belt1')}</text>
            <text x={146} y={124} fontWeight={700}>Belt 2</text><text x={146} y={139}>{word('belt2')}</text>
            <text x={310} y={82} textAnchor="middle" fontWeight={700}>Silo{v['I0.7'] ? ' full' : ''}</text>
          </g>
        </g>
      </svg>
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <Key io={io} address="M2.0" label="Start" color={GREEN} />
        <Key io={io} address="M2.1" label="Stop" color={RED} />
        <Key io={io} address="M2.2" label="Reset" color="#2f5d90" />
      </div>
      <p style={{ margin: '8px 0 0' }}>{state >= 4 ? 'Clear the cause, then press Reset.' : state > 0 ? `${LINE_STATES[state]}.` : v['M0.0'] ? 'Ready to start.' : 'Not ready to start: see Alarms.'}</p>
    </>
  );
}

function States({ io }: { io: HmiIo }) {
  const now = io.online ? io.words.MW10 ?? 0 : -1;
  const box = (n: number, x: number, y: number) => (
    <g>
      <rect x={x} y={y} width={92} height={30} fill={now === n ? (n >= 4 ? RED : GREEN) : '#fff'} stroke={INK} strokeWidth={now === n ? 3 : 1.5} />
      <text x={x + 46} y={y + 19.5} textAnchor="middle" fontSize={n === 5 ? 11 : 12.5} fontWeight={700} fill={now === n ? '#fff' : INK}>{LINE_STATES[n]}</text>
    </g>
  );
  const note = (x: number, y: number, text: string, anchor: 'start' | 'middle' | 'end' = 'middle') => <text x={x} y={y} textAnchor={anchor} fontSize={11} fill={INK}>{text}</text>;
  return (
    <svg viewBox="0 0 360 226" role="img" aria-label="State diagram with the present state marked" fontFamily={UI} style={{ display: 'block', width: '100%' }}>
      <defs><marker id="hmi-arrow" viewBox="0 0 8 8" refX={7} refY={4} markerWidth={8} markerHeight={8} orient="auto"><path d="M0 0L8 4L0 8Z" fill={INK} /></marker></defs>
      <g fill="none" stroke={INK} strokeWidth={1.5} markerEnd="url(#hmi-arrow)">
        <path d="M116 27H256" /><path d="M306 42V82" /><path d="M258 99H118" /><path d="M68 84V44" /><path d="M262 42L118 88" />
        <path d="M108 150V166" /><path d="M252 150V166" /><path d="M62 183H8V27H20" />
      </g>
      <path d="M20 150H352" stroke={INK} strokeWidth={1.5} strokeDasharray="5 4" />
      {box(0, 22, 12)}{box(1, 260, 12)}{box(2, 260, 84)}{box(3, 22, 84)}{box(4, 62, 168)}{box(5, 206, 168)}
      {note(186, 20, 'Start, if ready')}{note(312, 66, 'All run', 'start')}{note(190, 113, 'Stop or silo full')}{note(74, 68, 'Empty', 'start')}
      {note(178, 143, 'From every state above')}{note(116, 162, 'Motor fault', 'start')}{note(260, 162, 'E-stop pressed', 'start')}
      {note(180, 218, 'Fault or emergency stop: back to Stopped only with Reset')}
    </svg>
  );
}

function Interlocks({ io }: { io: HmiIo }) {
  const v = io.vals;
  const common = (m: LineMotor): [string, boolean][] => [
    ['Requested', !!v[LINE_IO[m].request]], ['E-stop released', !!v['I0.2']], ['Motor healthy', !v[LINE_IO[m].fault]],
  ];
  const rows: Record<LineMotor, [string, boolean][]> = {
    belt2: common('belt2'),
    belt1: [...common('belt1'), ['Belt 2 is running', !!v['I0.4']]],
    feeder: [...common('feeder'), ['Belt 1 is running', !!v['I0.5']], ['Silo has room', !v['I0.7']]],
  };
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      {(['belt2', 'belt1', 'feeder'] as const).map(m => {
        const on = !!v[LINE_IO[m].out];
        return (
          <div key={m} style={{ borderTop: `2px solid ${INK}`, paddingTop: 3 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
              <span>{LINE_IO[m].name}</span><span style={{ color: on ? GREEN : INK }}>%{LINE_IO[m].out} = {on ? 1 : 0}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px 10px' }}>
              {rows[m].map(([text, ok]) => (
                <span key={text} style={{ display: 'flex', gap: 6, fontSize: 13, color: ok ? INK : RED }}>
                  <strong style={{ width: 12 }}>{ok ? '✓' : '✗'}</strong>{text}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Alarms({ io }: { io: HmiIo }) {
  return (
    <>
      <div style={{ maxHeight: 190, overflowY: 'auto', background: '#fff', border: `1px solid ${INK}` }}>
        {io.alarms.length === 0 && <p style={{ margin: 0, padding: 10 }}>No alarms.</p>}
        {io.alarms.map(a => (
          <div key={`${a.address}-${a.came}`} style={{ padding: '4px 8px', borderBottom: '1px solid #cfd6dd', color: a.gone === undefined ? '#fff' : INK, background: a.gone === undefined ? RED : a.ack ? '#fff' : '#f6dcd9' }}>
            <strong>{a.text}</strong>
            <div style={{ fontSize: 12 }}>Came {secs(a.came)}{a.gone !== undefined ? `, gone ${secs(a.gone)}` : ''}{a.ack ? ', acknowledged' : ''}</div>
          </div>
        ))}
      </div>
      <button type="button" disabled={!io.online} onClick={io.acknowledge} style={{ marginTop: 8, minHeight: 40, width: '100%', fontFamily: UI, fontSize: 14, fontWeight: 700, border: `2px solid ${INK}`, borderRadius: 2, background: '#fff', color: INK, cursor: 'pointer' }}>Acknowledge</button>
    </>
  );
}

export default function LineHmi({ io }: { io: HmiIo }) {
  const [screen, setScreen] = useState(0);
  const state = io.words.MW10 ?? 0;
  const open = io.alarms.filter(a => a.gone === undefined || !a.ack);
  return (
    <div aria-label="HMI panel" role="group" style={{ background: '#2b2f33', padding: 10, borderRadius: 6, fontFamily: UI, fontSize: 13.5, color: INK }}>
      <div style={{ background: '#dfe3e6', minHeight: 312, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '6px 10px', background: !io.online ? '#6b7278' : state >= 4 ? RED : '#174a7c', color: '#fff', fontWeight: 700 }}>
          <span>{SCREENS[screen]}</span>
          <span>{io.online ? LINE_STATES[state] ?? `State ${state}` : 'No connection to PLC'}</span>
        </div>
        <div style={{ padding: 10, flex: 1 }}>
          {screen === 0 ? <Overview io={io} /> : screen === 1 ? <States io={io} /> : screen === 2 ? <Interlocks io={io} /> : <Alarms io={io} />}
        </div>
        {open.length > 0 && screen !== 3 && (
          <div role="status" style={{ padding: '5px 10px', background: '#ffd9d4', borderTop: `2px solid ${RED}`, fontWeight: 600 }}>{open[0].text}{open.length > 1 ? ` (+${open.length - 1})` : ''}</div>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginTop: 8 }}>
        {SCREENS.map((name, i) => (
          <button key={name} type="button" aria-pressed={screen === i} onClick={() => setScreen(i)}
            style={{ minHeight: 40, padding: '2px 0', fontFamily: UI, fontSize: 12.5, fontWeight: 600, border: 'none', borderRadius: 3, cursor: 'pointer', color: screen === i ? INK : '#fff', background: screen === i ? '#fff' : '#555c62' }}>
            <span style={{ display: 'block', fontSize: 11 }}>F{i + 1}</span>{name}
          </button>
        ))}
      </div>
    </div>
  );
}
