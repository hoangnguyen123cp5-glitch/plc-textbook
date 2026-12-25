/* Conveyor line: feeder -> belt 1 -> belt 2 -> silo. The example for sequence
   and interlock control: start against the flow, stop with the flow, and a
   stopped machine stops everything that delivers to it. */

import { ladderBuilder } from './ladderBuild';
import type { Contact, Network, Tag, Vals } from './ladderCore';
import type { Fault, MachineBase, Signals } from './machineModels';

export type LineMotor = 'feeder' | 'belt1' | 'belt2';
export const LINE_IO: Record<LineMotor, { name: string; out: string; fb: string; request: string; fault: string }> = {
  belt2: { name: 'Belt 2', out: 'Q0.0', fb: 'I0.4', request: 'M1.0', fault: 'M0.2' },
  belt1: { name: 'Belt 1', out: 'Q0.1', fb: 'I0.5', request: 'M1.1', fault: 'M0.3' },
  feeder: { name: 'Feeder', out: 'Q0.2', fb: 'I0.6', request: 'M1.2', fault: 'M0.4' },
};
const MOTORS: LineMotor[] = ['belt2', 'belt1', 'feeder'];

export interface LineState extends MachineBase {
  /** Lumps on each belt, 0–100 along the belt. */
  on1: number[]; on2: number[];
  silo: number; drop: number;
  /** Lumps that fell on a belt that was standing still. */
  pile1: number; pile2: number;
  run: Record<LineMotor, boolean>;
  /** Feedback contact of each contactor; it follows the output after 0.3 s. */
  fb: Record<LineMotor, number>;
  trip: Record<LineMotor, boolean>;
  /** At least one motor was switched on by the program. */
  commanded: boolean;
  horn: boolean; hornTime: number; lamp: boolean;
}
export const initLine = (): LineState => ({
  t: 0, faults: [], on1: [], on2: [], silo: 40, drop: 0, pile1: 0, pile2: 0,
  run: { feeder: false, belt1: false, belt2: false }, fb: { feeder: 0, belt1: 0, belt2: 0 },
  trip: { feeder: false, belt1: false, belt2: false }, commanded: false, horn: false, hornTime: 0, lamp: false,
});
const PULLED = 300;
/** The level switch leaves room for what is still on the belts. */
export const FULL = 75;
export const readLine = (s: LineState): Signals => ({
  bits: {
    'I0.4': s.fb.belt2 >= PULLED, 'I0.5': s.fb.belt1 >= PULLED, 'I0.6': s.fb.feeder >= PULLED,
    'I0.7': s.silo >= FULL,
  },
});
export function stepLine(prev: LineState, v: Vals, dt: number): LineState {
  const s: LineState = { ...prev, t: prev.t + dt, faults: [...prev.faults], run: { ...prev.run }, fb: { ...prev.fb } };
  const fault = (when: boolean, key: Fault['key'], text: string) => {
    if (when && !s.faults.some(f => f.key === key)) s.faults.push({ key, text, at: s.t });
  };
  for (const m of MOTORS) {
    s.run[m] = !!v[LINE_IO[m].out] && !s.trip[m];
    s.fb[m] = s.run[m] ? Math.min(PULLED, s.fb[m] + dt) : 0;
  }
  s.horn = !!v['Q0.3']; s.lamp = !!v['Q0.4'];
  /* The horn must have sounded for 2 s just before the first motor starts. */
  s.commanded = MOTORS.some(m => !!v[LINE_IO[m].out]);
  fault(s.commanded && !prev.commanded && s.hornTime < 2000, 'horn', 'The line started without a warning horn of at least 2 s.');
  s.hornTime = s.horn ? s.hornTime + dt : 0;

  const k = dt / 100;
  if (s.run.belt2) {
    const moved = s.on2.map(x => x + 3 * k);
    s.silo = Math.min(100, s.silo + moved.filter(x => x >= 100).length);
    s.on2 = moved.filter(x => x < 100);
    s.pile2 = 0;
  }
  if (s.run.belt1) {
    const moved = s.on1.map(x => x + 3 * k);
    const falling = moved.filter(x => x >= 100).length;
    s.on1 = moved.filter(x => x < 100);
    if (falling && s.run.belt2) s.on2 = [...s.on2, ...Array.from({ length: falling }, () => 0)];
    else s.pile2 = Math.min(12, s.pile2 + falling);
    s.pile1 = 0;
  }
  s.drop = s.run.feeder ? s.drop + dt : 0;
  if (s.drop >= 500) {
    s.drop -= 500;
    if (s.run.belt1) s.on1 = [...s.on1, 0]; else s.pile1 = Math.min(12, s.pile1 + 1);
  }
  /* One lump may still fall in the moment a belt trips; two mean that the interlock is missing. */
  fault(s.pile1 >= 2, 'pile1', 'Material piled up on belt 1 while it stood still.');
  fault(s.pile2 >= 2, 'pile2', 'Material piled up on belt 2 while it stood still.');
  fault(s.silo >= 100, 'silo', 'The silo ran over.');
  fault(!v['I0.2'] && MOTORS.some(m => s.run[m]), 'estop', 'A motor was still running with the emergency stop pressed.');
  return s;
}

const bit = (name: string, address: string): Tag => ({ name, address, type: 'Bool' });
export const LINE_TAGS: Tag[] = [
  bit('Start', 'I0.0'), bit('Stop', 'I0.1'), bit('EStop_OK', 'I0.2'), bit('Reset', 'I0.3'),
  bit('Belt2_Fb', 'I0.4'), bit('Belt1_Fb', 'I0.5'), bit('Feeder_Fb', 'I0.6'), bit('Silo_Full', 'I0.7'),
  bit('Belt2', 'Q0.0'), bit('Belt1', 'Q0.1'), bit('Feeder', 'Q0.2'), bit('Horn', 'Q0.3'), bit('Fault_Lamp', 'Q0.4'),
  bit('Ready', 'M0.0'), bit('Any_Fault', 'M0.1'), bit('Belt2_Fault', 'M0.2'), bit('Belt1_Fault', 'M0.3'), bit('Feeder_Fault', 'M0.4'),
  bit('Cmd_Start', 'M0.5'), bit('Cmd_Stop', 'M0.6'), bit('Cmd_Reset', 'M0.7'),
  bit('Req_Belt2', 'M1.0'), bit('Req_Belt1', 'M1.1'), bit('Req_Feeder', 'M1.2'),
  bit('HMI_Start', 'M2.0'), bit('HMI_Stop', 'M2.1'), bit('HMI_Reset', 'M2.2'),
  { name: 'State', address: 'MW10', type: 'Int' },
];
export const LINE_STATES = ['Stopped', 'Starting', 'Running', 'Stopping', 'Fault', 'Emergency stop'];
export const LINE_ALARMS = [
  { address: 'I0.2', when: false, text: 'Emergency stop pressed' },
  { address: 'M0.2', when: true, text: 'Belt 2: no feedback from the contactor' },
  { address: 'M0.3', when: true, text: 'Belt 1: no feedback from the contactor' },
  { address: 'M0.4', when: true, text: 'Feeder: no feedback from the contactor' },
  { address: 'I0.7', when: true, text: 'Silo full' },
];

export function lineProgram(): Network[] {
  const { no, nc, cmp, move, ton, net } = ladderBuilder();
  const state = (n: number) => cmp('MW10', '==', n);
  const go = (n: number) => move(n, 'MW10');
  const watch = (title: string, out: string, fb: string, fault: string) =>
    net(title, [[[no(out), nc(fb), ton(2)]]], `S ${fault}`);
  const from = (...branches: Contact[][]) => branches;
  return [
    net('Start command: button or HMI', [from([no('I0.0')], [no('M2.0')])], 'M0.5'),
    net('Stop command: button (wired normally closed) or HMI', [from([nc('I0.1')], [no('M2.1')])], 'M0.6'),
    net('Reset command: button or HMI', [from([no('I0.3')], [no('M2.2')])], 'M0.7'),
    net('Reset clears the motor faults', [[[no('M0.7'), no('I0.2')]]], 'R M0.2', 'R M0.3', 'R M0.4'),
    watch('Belt 2 fault: no feedback for 2 s', 'Q0.0', 'I0.4', 'M0.2'),
    watch('Belt 1 fault: no feedback for 2 s', 'Q0.1', 'I0.5', 'M0.3'),
    watch('Feeder fault: no feedback for 2 s', 'Q0.2', 'I0.6', 'M0.4'),
    net('Any fault', [from([no('M0.2')], [no('M0.3')], [no('M0.4')])], 'M0.1'),
    net('Ready: emergency stop released, no fault, silo not full', [[[no('I0.2'), nc('M0.1'), nc('I0.7')]]], 'M0.0'),
    net('Stopped to Starting', [[[state(0), no('M0.0'), no('M0.5'), nc('M0.6'), go(1)]]]),
    net('Starting to Running: the last machine runs', [[[state(1), no('I0.6'), go(2)]]]),
    net('Starting or Running to Stopping: stop command or silo full', [from([state(1)], [state(2)]), from([no('M0.6')], [no('I0.7')]), [[go(3)]]]),
    net('Stopping to Stopped: belt 2 is off', [[[state(3), nc('M1.0'), nc('I0.4'), go(0)]]]),
    net('Any state to Fault', [[[no('M0.1'), cmp('MW10', '<', 4), go(4)]]]),
    net('Any state to Emergency stop', [[[nc('I0.2'), go(5)]]]),
    net('Fault or Emergency stop to Stopped: only after Reset', [from([state(4)], [state(5)]), [[no('M0.7'), no('I0.2'), nc('M0.1'), go(0)]]]),
    net('Horn: warn for 3 s before anything moves', [[[state(1), nc('M1.0')]]], 'Q0.3'),
    net('Request belt 2 after the horn', [[[state(1), ton(3)]]], 'S M1.0'),
    net('Request belt 1 when belt 2 has run for 2 s', [[[state(1), no('I0.4'), ton(2)]]], 'S M1.1'),
    net('Request feeder when belt 1 has run for 2 s', [[[state(1), no('I0.5'), ton(2)]]], 'S M1.2'),
    net('Stopping, Fault, Emergency stop: feeder off at once', [[[cmp('MW10', '>=', 3)]]], 'R M1.2'),
    net('Belt 1 runs empty: off 4 s after the feeder', [[[cmp('MW10', '>=', 3), nc('I0.6'), ton(4)]]], 'R M1.1'),
    net('Belt 2 runs empty: off 4 s after belt 1', [[[cmp('MW10', '>=', 3), nc('I0.5'), ton(4)]]], 'R M1.0'),
    net('Emergency stop or Stopped: no requests left', [from([state(0)], [state(5)])], 'R M1.0', 'R M1.1', 'R M1.2'),
    net('Belt 2: request and its own interlocks', [[[no('M1.0'), no('I0.2'), nc('M0.2')]]], 'Q0.0'),
    net('Belt 1: only while belt 2 runs', [[[no('M1.1'), no('I0.2'), nc('M0.3'), no('I0.4')]]], 'Q0.1'),
    net('Feeder: only while belt 1 runs and the silo has room', [[[no('M1.2'), no('I0.2'), nc('M0.4'), no('I0.5'), nc('I0.7')]]], 'Q0.2'),
    net('Fault lamp', [[[cmp('MW10', '>=', 4)]]], 'Q0.4'),
  ];
}
