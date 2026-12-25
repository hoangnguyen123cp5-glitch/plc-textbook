/* Virtual machines for the PLC compiler: mixing station, fire protection and
   part feeder. Tags, steps, limits and speeds are the same as in the course
   videos (P2_Mixer.scl, P3_Fire.scl, P4_Feeder.scl). Pure functions only. */

import { ladderBuilder } from './ladderBuild';
import type { Network, Tag, Vals, Words } from './ladderCore';

export interface Fault { key: string; text: string; at: number }
export interface MachineBase { t: number; faults: Fault[] }
export interface Signals { bits?: Vals; words?: Words }

const bit = (name: string, address: string): Tag => ({ name, address, type: 'Bool' });
const int = (name: string, address: string): Tag => ({ name, address, type: 'Int' });
const clamp = (x: number) => Math.max(0, Math.min(100, x));

/** Advance the clock and give the model a way to note each kind of mistake once. */
function begin<S extends MachineBase>(prev: S, dt: number) {
  const s: S = { ...prev, t: prev.t + dt, faults: [...prev.faults] };
  const fault = (when: boolean, key: string, text: string) => {
    if (when && !s.faults.some(f => f.key === key)) s.faults.push({ key, text, at: s.t });
  };
  return { s, fault, k: dt / 100 };
}

/* ── Mixing station ───────────────────────────────────────────────────── */
/** 0–100 % or 0–100 °C arrives as 0–27648, like a 0–10 V analog input. */
export const RAW = 27648;
export const raw = (percent: number) => Math.round((percent / 100) * RAW);

export interface MixerState extends MachineBase {
  level: number; temp: number; second: number; mixed: number;
  pump1: boolean; pump2: boolean; heater: boolean; mixer: boolean; valve: boolean; broken: boolean;
}
export const initMixer = (): MixerState => ({
  t: 0, faults: [], level: 0, temp: 25, second: 0, mixed: 0,
  pump1: false, pump2: false, heater: false, mixer: false, valve: false, broken: false,
});
export const readMixer = (s: MixerState): Signals => ({
  bits: { 'I0.3': s.pump1, 'I0.4': s.pump2, 'I0.5': s.mixer },
  words: { IW64: raw(s.level), IW66: raw(s.temp) },
});
export function stepMixer(prev: MixerState, v: Vals, dt: number): MixerState {
  const { s, fault, k } = begin(prev, dt);
  s.pump1 = !!v['Q0.0'] && !s.broken;
  s.pump2 = !!v['Q0.1'];
  s.heater = !!v['Q0.2'];
  s.mixer = !!v['Q0.3'];
  s.valve = !!v['Q0.4'];
  const inflow = s.pump1 || s.pump2 ? 0.6 * k : 0;
  if (s.pump2) s.second = clamp(s.second + inflow);
  const wanted = s.level + inflow - (s.valve ? 1 * k : 0);
  s.level = clamp(wanted);
  if (s.level < 1) { s.second = 0; s.mixed = 0; }
  s.temp = s.heater ? Math.min(100, s.temp + 0.3 * k) : s.level < 1 ? 25 : s.temp;
  if (s.mixer && s.level > 1) s.mixed = Math.min(1, s.mixed + 0.01 * k);
  fault(wanted >= 100, 'overflow', 'The tank ran over.');
  fault(s.heater && s.level < 20, 'dry', 'The heater was on with less than 20 % in the tank.');
  fault(s.temp > 60, 'hot', 'The liquid went above 60 °C.');
  fault(s.mixer && s.valve, 'mixvalve', 'The valve was open while the mixer was running.');
  fault((s.pump1 || s.pump2) && s.valve, 'pumpvalve', 'A pump was running while the valve was open.');
  return s;
}
export const MIXER_TAGS: Tag[] = [
  bit('Start', 'I0.0'), bit('Stop', 'I0.1'), bit('Reset', 'I0.2'),
  bit('Pump1_Fb', 'I0.3'), bit('Pump2_Fb', 'I0.4'), bit('Mixer_Fb', 'I0.5'),
  int('Tank_Level', 'IW64'), int('Tank_Temp', 'IW66'),
  bit('Pump1', 'Q0.0'), bit('Pump2', 'Q0.1'), bit('Heater', 'Q0.2'), bit('Mixer', 'Q0.3'), bit('Valve', 'Q0.4'),
  bit('Run', 'M0.0'), bit('Motor_Fault', 'M0.1'), int('Step', 'MW10'), int('Batches', 'MW12'),
];
export function mixerProgram(): Network[] {
  const { no, nc, cmp, move, inc, ton, net } = ladderBuilder();
  const step = (n: number) => cmp('MW10', '==', n);
  const run = () => no('M0.0');
  return [
    net('Run: Start sets it; Stop (wired normally closed) or a fault ends it', [[[no('I0.0')], [run()]], [[no('I0.1'), nc('M0.1')]]], 'M0.0'),
    net('Reset clears the fault', [[[no('I0.2')]]], 'R M0.1'),
    net('Fault: a motor is on but gives no feedback for 2 s', [[
      [no('Q0.0'), nc('I0.3'), ton(2)], [no('Q0.1'), nc('I0.4'), ton(2)], [no('Q0.3'), nc('I0.5'), ton(2)],
    ]], 'S M0.1'),
    net('After power-on go to step 1', [[[cmp('MW10', '<', 1), move(1, 'MW10')]]]),
    net('Step 1, wait: running and tank empty (below 1 %)', [[[step(1), run(), cmp('IW64', '<', raw(1)), move(2, 'MW10')]]]),
    net('Step 2, fill: until 60 %', [[[step(2), cmp('IW64', '>=', raw(60)), move(3, 'MW10')]]]),
    net('Step 3, heat: until 45 °C', [[[step(3), cmp('IW66', '>=', raw(45)), move(4, 'MW10')]]]),
    net('Step 4, mix: 10 s', [[[step(4), run(), ton(10), move(5, 'MW10')]]]),
    net('Step 5, empty: until below 0.5 %, then count the batch', [[[step(5), cmp('IW64', '<', raw(0.5)), inc('MW12'), move(1, 'MW10')]]]),
    net('Pump 1: first liquid, up to 30 %', [[[run(), step(2), cmp('IW64', '<', raw(30))]]], 'Q0.0'),
    net('Pump 2: second liquid, never above 90 %', [[[run(), step(2), cmp('IW64', '>=', raw(30)), cmp('IW64', '<', raw(90))]]], 'Q0.1'),
    net('Heater: only with more than 20 % in the tank', [[[run(), step(3), cmp('IW64', '>', raw(20))]]], 'Q0.2'),
    net('Mixer: only with more than 20 % in the tank', [[[run(), step(4), cmp('IW64', '>', raw(20))]]], 'Q0.3'),
    net('Valve: only while the mixer is off', [[[run(), step(5), nc('Q0.3')]]], 'Q0.4'),
  ];
}

/* ── Fire protection ──────────────────────────────────────────────────── */
export interface FireState extends MachineBase {
  smoke: number; burning: boolean; flow: boolean; broken: boolean; both: number;
  siren: boolean; fan: boolean; valve: boolean; pump1: boolean; pump2: boolean; warning: boolean;
}
export const initFire = (): FireState => ({
  t: 0, faults: [], smoke: 0, burning: false, flow: false, broken: false, both: 0,
  siren: false, fan: false, valve: false, pump1: false, pump2: false, warning: false,
});
export const readFire = (s: FireState): Signals => ({ bits: { 'I0.0': s.smoke > 20, 'I0.1': s.smoke > 50, 'I0.3': s.flow } });
export function stepFire(prev: FireState, v: Vals, dt: number): FireState {
  const { s, fault, k } = begin(prev, dt);
  s.siren = !!v['Q0.0']; s.fan = !!v['Q0.1']; s.valve = !!v['Q0.2'];
  s.pump1 = !!v['Q0.3']; s.pump2 = !!v['Q0.4']; s.warning = !!v['Q0.5'];
  s.flow = s.valve && ((s.pump1 && !s.broken) || s.pump2);
  if (s.flow) s.smoke = clamp(s.smoke - 1 * k);
  else if (s.burning) s.smoke = clamp(s.smoke + 0.8 * k);
  if (s.flow && s.smoke < 50) s.burning = false;
  /* Time since both detectors have seen smoke. */
  s.both = s.smoke > 50 && s.burning ? s.both + dt : 0;
  fault((s.pump1 || s.pump2) && !s.valve, 'deadhead', 'A pump was running against the closed valve.');
  fault(s.both > 1000 && !s.siren, 'nosiren', 'Both detectors saw smoke, but the siren stayed off.');
  fault(s.both > 1000 && s.fan, 'fan', 'The fan kept blowing air into the fire.');
  fault(s.both > 12000, 'nowater', 'No water reached the fire within 12 s.');
  return s;
}
export const FIRE_TAGS: Tag[] = [
  bit('Smoke_1', 'I0.0'), bit('Smoke_2', 'I0.1'), bit('Call_OK', 'I0.2'), bit('Flow', 'I0.3'), bit('Reset', 'I0.4'),
  bit('Siren', 'Q0.0'), bit('Fan', 'Q0.1'), bit('Valve', 'Q0.2'), bit('Pump_1', 'Q0.3'), bit('Pump_2', 'Q0.4'), bit('Warning_Lamp', 'Q0.5'),
  bit('Alarm', 'M0.0'), bit('No_Flow', 'M0.1'), bit('Pump_Enable', 'M0.2'),
];
export function fireProgram(): Network[] {
  const { no, nc, ton, net } = ladderBuilder();
  return [
    net('Reset: only when both detectors and the call point are clear', [[[no('I0.4'), nc('I0.0'), nc('I0.1'), no('I0.2')]]], 'R M0.0', 'R M0.1'),
    net('Alarm: two detectors, or the call point (wired normally closed)', [[[no('I0.0'), no('I0.1')], [nc('I0.2')]]], 'S M0.0'),
    net('Warning: one detector is not enough for an alarm', [[[no('I0.0')], [no('I0.1')]], [[nc('M0.0')]]], 'Q0.5'),
    net('Alarm: siren on and valve open', [[[no('M0.0')]]], 'Q0.0', 'Q0.2'),
    net('The fan runs only without an alarm', [[[nc('M0.0')]]], 'Q0.1'),
    net('Pumps may start 2 s after the valve opens', [[[no('M0.0'), ton(2)]]], 'M0.2'),
    net('Pump 1 runs but there is no flow for 5 s', [[[no('Q0.3'), nc('I0.3'), ton(5)]]], 'S M0.1'),
    net('Pump 1', [[[no('M0.2'), nc('M0.1')]]], 'Q0.3'),
    net('Pump 2 takes over', [[[no('M0.2'), no('M0.1')]]], 'Q0.4'),
  ];
}

/* ── Part feeder ──────────────────────────────────────────────────────── */
export interface FeederState extends MachineBase {
  parts: number; cyl: number; part: number; onBelt: boolean; jam: boolean; belt: boolean; done: number;
  batchLamp: boolean; faultLamp: boolean;
}
export const initFeeder = (): FeederState => ({
  t: 0, faults: [], parts: 6, cyl: 0, part: 0, onBelt: false, jam: false, belt: false, done: 0, batchLamp: false, faultLamp: false,
});
export const readFeeder = (s: FeederState): Signals => ({
  bits: { 'I0.0': s.parts > 0, 'I0.1': s.cyl <= 0, 'I0.2': s.cyl >= 100, 'I0.3': s.onBelt && s.part >= 96 },
});
export function stepFeeder(prev: FeederState, v: Vals, dt: number): FeederState {
  const { s, fault, k } = begin(prev, dt);
  const push = !!v['Q0.0'];
  s.belt = !!v['Q0.1']; s.batchLamp = !!v['Q0.2']; s.faultLamp = !!v['Q0.3'];
  if (!push) s.cyl = clamp(s.cyl - 12.5 * k);
  else if (!(s.jam && s.cyl >= 50)) s.cyl = clamp(s.cyl + 12.5 * k);
  if (s.cyl >= 100 && prev.cyl < 100) {
    fault(s.onBelt, 'double', 'A part was pushed onto the belt before the last one had left.');
    fault(s.parts === 0, 'empty', 'The cylinder pushed with an empty magazine.');
    if (!s.onBelt && s.parts > 0) { s.onBelt = true; s.part = 0; s.parts -= 1; }
  }
  fault(s.belt && s.cyl > 0, 'early', 'The belt started before the cylinder was back.');
  if (s.onBelt && s.part >= 100) { s.onBelt = false; s.part = 0; s.done += 1; }
  else if (s.onBelt && (s.belt || s.part >= 96)) s.part = Math.min(100, s.part + 4 * k);
  return s;
}
export const FEEDER_TAGS: Tag[] = [
  bit('Part_Ready', 'I0.0'), bit('Cyl_Back', 'I0.1'), bit('Cyl_Front', 'I0.2'), bit('Part_At_End', 'I0.3'),
  bit('Start_Switch', 'I0.4'), bit('Reset', 'I0.5'),
  bit('Push', 'Q0.0'), bit('Belt', 'Q0.1'), bit('Batch_Done', 'Q0.2'), bit('Fault_Lamp', 'Q0.3'),
  bit('Active', 'M0.0'), int('Step', 'MW10'), int('Count', 'MW12'),
];
export function feederProgram(): Network[] {
  const { no, nc, cmp, move, inc, ton, net } = ladderBuilder();
  const step = (n: number) => cmp('MW10', '==', n);
  const ok = () => no('M0.0');
  return [
    net('After power-on go to step 1', [[[cmp('MW10', '<', 1), move(1, 'MW10')]]]),
    net('Reset after a jam: go back and try the push again', [[[no('I0.5'), no('Q0.3'), step(2), move(1, 'MW10')]]]),
    net('Reset clears the fault', [[[no('I0.5')]]], 'R Q0.3'),
    net('Active: switched on and no fault', [[[no('I0.4'), nc('Q0.3')]]], 'M0.0'),
    net('Fault: a movement takes too long (2 s, 2 s, 10 s)', [[[ok(), step(2), ton(2)], [ok(), step(3), ton(2)], [ok(), step(4), ton(10)]]], 'S Q0.3'),
    net('Step 1, wait: part ready, cylinder back, belt end free', [[[ok(), step(1), no('I0.0'), no('I0.1'), nc('I0.3'), move(2, 'MW10')]]]),
    net('Step 2, push: until the cylinder is in front', [[[ok(), step(2), no('I0.2'), move(3, 'MW10')]]]),
    net('Step 3, return: until the cylinder is back', [[[ok(), step(3), no('I0.1'), move(4, 'MW10')]]]),
    net('Step 4, carry: count the part at the end of the belt', [[[ok(), step(4), no('I0.3'), inc('MW12'), move(1, 'MW10')]]]),
    net('Five parts: batch done', [[[step(1), cmp('MW12', '>=', 5), move(5, 'MW10')]]]),
    net('Step 5, batch done: Reset starts a new batch', [[[step(5), no('I0.5'), move(0, 'MW12'), move(1, 'MW10')]]]),
    net('Cylinder', [[[ok(), step(2)]]], 'Q0.0'),
    net('Belt', [[[ok(), step(4)]]], 'Q0.1'),
    net('Batch lamp', [[[step(5)]]], 'Q0.2'),
  ];
}
