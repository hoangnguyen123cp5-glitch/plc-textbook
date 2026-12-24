'use client';

import React, { useEffect, useState } from 'react';
import { BLUE, Choice, clamp, GREEN, INK, LINE, MUTED, NAVY, ORANGE, Panel, PanelRow, Readings, Slider, Stage, Status, tabular } from './simKit';

/* ═════════════════════════════════════════════════════════════════════════
   SECTION 9.5: ANALOG VALUES IN MOTION APPLICATIONS
   One conversion chain, used twice: a speed setpoint going out to a drive,
   and a tank level coming in. A wrong MIN at SCALE_X shows its effect.
═════════════════════════════════════════════════════════════════════════ */

const RAW_MAX = 27648;
const N_MAX = 1500; // rpm at 10 V
const LEVEL_MIN = 100; // litres at 0 V
const LEVEL_MAX = 1000; // litres at 10 V
const LIMIT_HIGH = 990;
const LIMIT_LOW = 110;
const TICK_MS = 50;

type Mode = 'drive' | 'tank';

const num = (v: number, digits = 0) => {
  const text = v.toFixed(digits);
  return (Number(text) === 0 ? (0).toFixed(digits) : text).replace('-', '−');
};

export default function AnalogMotionSimulator() {
  const [mode, setMode] = useState<Mode>('drive');
  const [setpoint, setSetpoint] = useState(600);
  const [driveMin, setDriveMin] = useState(-RAW_MAX);
  const [level, setLevel] = useState(550);
  const [tankMin, setTankMin] = useState(LEVEL_MIN);
  const [angle, setAngle] = useState(0);

  // Drive: engineering value to raw value to voltage
  const driveNorm = (setpoint + N_MAX) / (2 * N_MAX);
  const driveRaw = Math.round(driveMin + driveNorm * (RAW_MAX - driveMin));
  const driveVolt = (driveRaw / RAW_MAX) * 10;
  const speed = (driveVolt / 10) * N_MAX;

  // Tank: voltage to raw value to engineering value
  const tankVolt = ((level - LEVEL_MIN) / (LEVEL_MAX - LEVEL_MIN)) * 10;
  const tankRaw = Math.round((tankVolt / 10) * RAW_MAX);
  const tankNorm = tankRaw / RAW_MAX;
  const reading = tankMin + tankNorm * (LEVEL_MAX - tankMin);
  const high = reading >= LIMIT_HIGH;
  const low = reading <= LIMIT_LOW;

  const drive = mode === 'drive';
  useEffect(() => {
    if (!drive) return;
    // The shaft is drawn 60 times slower than it turns.
    const id = setInterval(() => setAngle((a) => (a + ((speed * 6) / 60) * (TICK_MS / 1000) * 6) % 360), TICK_MS);
    return () => clearInterval(id);
  }, [drive, speed]);

  const wrong = drive ? driveMin === 0 : tankMin === 0;
  const error = drive ? speed - setpoint : reading - level;
  const bad = Math.abs(error) > 1;

  let status: string;
  if (drive) {
    if (!wrong) status = `The setpoint ${num(setpoint)} rpm becomes ${num(driveVolt, 2)} V. The sign of the voltage gives the direction, its size gives the speed.`;
    else if (setpoint === 0) status = 'The setpoint is 0 rpm, but the drive receives 5 V and turns at half speed. MIN = 0 ignores the negative half of the range.';
    else status = `With MIN = 0 the output never becomes negative. The drive turns forward at ${num(speed)} rpm instead of ${num(setpoint)} rpm.`;
  } else if (wrong && bad) status = `The tank holds ${num(level)} litres, but the program calculates ${num(reading)}. MIN = 0 forgets that 0 V already means 100 litres.`;
  else if (high) status = `The level is at or above ${LIMIT_HIGH} litres, so Tank1_max is 1.`;
  else if (low) status = `The level is at or below ${LIMIT_LOW} litres, so Tank1_min is 1.`;
  else status = `The sensor delivers ${num(tankVolt, 2)} V, and the program calculates ${num(reading)} litres. The level lies between both limits.`;

  const boxes = drive
    ? [
        { title: 'Setpoint', sub: 'in the program', value: `${num(setpoint)} rpm` },
        { title: 'NORM_X', sub: `MIN −${N_MAX}, MAX ${N_MAX}`, value: driveNorm.toFixed(3) },
        { title: 'SCALE_X', sub: `MIN ${num(driveMin)}, MAX ${RAW_MAX}`, value: num(driveRaw) },
        { title: 'Analog output', sub: '%QW96, ±10 V', value: `${num(driveVolt, 2)} V` },
      ]
    : [
        { title: 'Analog input', sub: '%IW64, 0 to 10 V', value: num(tankRaw) },
        { title: 'NORM_X', sub: `MIN 0, MAX ${RAW_MAX}`, value: tankNorm.toFixed(3) },
        { title: 'SCALE_X', sub: `MIN ${tankMin}, MAX ${LEVEL_MAX}`, value: `${num(reading)} l` },
        { title: 'Compare', sub: `>= ${LIMIT_HIGH}, <= ${LIMIT_LOW}`, value: high ? 'max' : low ? 'min' : 'normal' },
      ];
  const startX = drive ? 10 : 250;
  const scaleBox = 2;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', color: INK }}>
      <Stage viewBox="0 0 1180 300" label={drive ? 'Speed setpoint converted to a voltage for a drive' : 'Tank level converted from a voltage to litres'}>
        {boxes.map((b, i) => {
          const x = startX + i * 232;
          const mark = wrong && (drive ? i >= scaleBox : i === scaleBox);
          return (
            <g key={b.title}>
              {(i > 0 || !drive) && <Arrow x={x - 40} y={150} />}
              <rect x={x} y="86" width="190" height="128" rx="8" fill="#ffffff" stroke={mark ? ORANGE : NAVY} strokeWidth={mark ? 3 : 1.5} />
              <text x={x + 95} y="116" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>{b.title}</text>
              <text x={x + 95} y="138" textAnchor="middle" fontSize="13.5" fill={mark && i === scaleBox ? ORANGE : MUTED} fontWeight={mark && i === scaleBox ? 700 : 400}>{b.sub}</text>
              <text x={x + 95} y="186" textAnchor="middle" fontSize="26" fontWeight="700" fill={mark ? ORANGE : BLUE} style={tabular}>{b.value}</text>
            </g>
          );
        })}

        {drive ? (
          <g>
            <Arrow x={898} y={150} />
            <circle cx="1055" cy="150" r="88" fill="#dbe3ec" stroke={NAVY} strokeWidth="2" />
            <g transform={`translate(1055,150) rotate(${angle.toFixed(1)})`}>
              <circle r="56" fill="#ffffff" stroke={NAVY} strokeWidth="1.5" />
              <rect x="-6" y="-56" width="12" height="40" rx="3" fill={bad ? ORANGE : NAVY} />
            </g>
            <text x="1055" y="38" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>Motor</text>
            <text x="1055" y="274" textAnchor="middle" fontSize="20" fontWeight="700" fill={bad ? ORANGE : GREEN} style={tabular}>
              {num(speed)} rpm{Math.round(speed) === 0 ? ', stopped' : speed > 0 ? ', forward' : ', reverse'}
            </text>
          </g>
        ) : (
          <g>
            <rect x="30" y="50" width="140" height="200" rx="6" fill="#ffffff" stroke={NAVY} strokeWidth="2" />
            <rect x="32" y={248 - (level / LEVEL_MAX) * 190} width="136" height={(level / LEVEL_MAX) * 190} rx="4" fill="#7fb8de" />
            <text x="100" y="38" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>Tank 1</text>
            <text x="100" y="236" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK} style={tabular}>{level} l</text>
            <text x="100" y="278" textAnchor="middle" fontSize="16" fontWeight="600" fill={BLUE} style={tabular}>Sensor: {num(tankVolt, 2)} V</text>
            {[
              { label: 'Tank1_max %Q0.0', on: high, x: 806 },
              { label: 'Tank1_min %Q0.1', on: low, x: 996 },
            ].map((l) => (
              <g key={l.label}>
                <circle cx={l.x} cy="258" r="11" fill={l.on ? ORANGE : '#ffffff'} stroke={l.on ? ORANGE : '#94a3b8'} strokeWidth="2.5" />
                <text x={l.x + 20} y="263" fontSize="14.5" fontWeight="600" fill={l.on ? ORANGE : MUTED}>{l.label}</text>
              </g>
            ))}
          </g>
        )}
      </Stage>

      <PanelRow>
        <Panel title="1. Choose the signal">
          <Choice
            label="Application"
            options={[{ value: 'drive', label: 'Speed to a drive' }, { value: 'tank', label: 'Level of a tank' }] as const}
            value={mode}
            onChange={setMode}
          />
          {drive ? (
            <Slider label="Speed setpoint" value={setpoint} display={`${num(setpoint)} rpm`} min={-N_MAX} max={N_MAX} step={50} onChange={setSetpoint} />
          ) : (
            <Slider label="Real level in the tank" value={level} display={`${level} litres`} min={LEVEL_MIN} max={LEVEL_MAX} step={5} onChange={setLevel} />
          )}
          <p style={{ margin: 'auto 0 0', fontSize: '14px', lineHeight: 1.45, color: '#1e293b' }}>
            {drive ? '±10 V stands for −1500 to 1500 rpm. The motor is drawn much slower than it turns.' : '0 V stands for 100 litres and 10 V for 1000 litres.'}
          </p>
        </Panel>

        <Panel title="2. Set MIN of SCALE_X">
          {drive ? (
            <Choice label="MIN" options={[{ value: -RAW_MAX, label: '−27648' }, { value: 0, label: '0' }]} value={driveMin} onChange={setDriveMin} />
          ) : (
            <Choice label="MIN" options={[{ value: LEVEL_MIN, label: '100.0' }, { value: 0, label: '0.0' }]} value={tankMin} onChange={setTankMin} />
          )}
          <p style={{ margin: 0, padding: '10px 12px', borderRadius: '6px', border: `1px solid ${LINE}`, background: '#f8fafc', fontSize: '14px', lineHeight: 1.55, ...tabular }}>
            {drive ? (
              <>OUT = {num(driveMin)} + {driveNorm.toFixed(3)} × ({RAW_MAX} − {driveMin < 0 ? `(${num(driveMin)})` : driveMin}) = <strong>{num(driveRaw)}</strong></>
            ) : (
              <>OUT = {tankMin} + {tankNorm.toFixed(3)} × ({LEVEL_MAX} − {tankMin}) = <strong>{num(reading, 1)}</strong></>
            )}
          </p>
          <p style={{ margin: 'auto 0 0', fontSize: '14px', lineHeight: 1.45, color: '#1e293b' }}>
            {drive ? 'A bipolar output needs the negative end of the range as MIN.' : 'MIN is the physical value at 0 V, not always 0.'}
          </p>
        </Panel>

        <Panel title="3. Check the result">
          <Readings
            rows={
              drive
                ? [
                    { label: 'Wanted speed', value: `${num(setpoint)} rpm` },
                    { label: 'Real speed', value: `${num(speed)} rpm`, color: bad ? ORANGE : INK },
                    { label: 'Error', value: `${num(error)} rpm`, color: bad ? ORANGE : GREEN },
                  ]
                : [
                    { label: 'Real level', value: `${level} litres` },
                    { label: 'Calculated level', value: `${num(reading, 1)} litres`, color: bad ? ORANGE : INK },
                    { label: 'Error', value: `${num(error, 1)} litres`, color: bad ? ORANGE : GREEN },
                  ]
            }
          />
          <div aria-hidden style={{ marginTop: 'auto', height: '10px', borderRadius: '5px', background: '#e2e8f0', position: 'relative' }}>
            <div style={{ position: 'absolute', top: 0, bottom: 0, borderRadius: '5px', background: bad ? ORANGE : GREEN, left: drive ? `${Math.min(50, 50 + (speed / N_MAX) * 50)}%` : 0, width: drive ? `${Math.abs(speed / N_MAX) * 50}%` : `${clamp(reading / LEVEL_MAX, 0, 1) * 100}%` }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: MUTED }}>
            {(drive ? ['−1500', '0', '1500 rpm'] : ['0', '500', '1000 litres']).map((t) => <span key={t}>{t}</span>)}
          </div>
        </Panel>
      </PanelRow>

      <Status>{status}</Status>
    </div>
  );
}

function Arrow({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <line x1={x} x2={x + 30} y1={y} y2={y} stroke={NAVY} strokeWidth="2.5" />
      <path d={`M${x + 27},${y - 6} L${x + 39},${y} L${x + 27},${y + 6} Z`} fill={NAVY} />
    </g>
  );
}
