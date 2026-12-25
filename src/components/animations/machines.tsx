'use client';

import type { Network, Tag, Vals } from './ladderCore';
import TrafficPlantView from './TrafficPlantView';
import { TRAFFIC_TAGS, initTraffic, stepTraffic, trafficProgram } from './trafficPlant';
import {
  FEEDER_TAGS, FIRE_TAGS, MIXER_TAGS, feederProgram, fireProgram, initFeeder, initFire, initMixer, mixerProgram,
  readFeeder, readFire, readMixer, stepFeeder, stepFire, stepMixer, type MachineBase, type Signals,
} from './machineModels';
import type { AlarmTag, HmiIo } from './hmi';
import LineHmi from './LineHmi';
import LineView from './LineView';
import { LINE_ALARMS, LINE_IO, LINE_TAGS, initLine, lineProgram, readLine, stepLine } from './lineModel';
import { FeederView, FireView, MixerView } from './MachineViews';

/** What the editor knows about a virtual machine. The state itself stays opaque to it. */
export interface Machine {
  id: string;
  label: string;
  project: string;
  task: string;
  tags: Tag[];
  /** Push buttons: on while pressed. */
  push: string[];
  /** Push buttons wired normally closed: 1 at rest, 0 while pressed. */
  closed: string[];
  /** Latching switches wired normally closed, such as an emergency stop: 1 at rest. */
  latched?: string[];
  /** Inputs driven by the machine, not by the user. */
  sensors: string[];
  program: () => Network[];
  /** Operator panel and the bits it reports as alarms. */
  hmi?: (io: HmiIo) => React.ReactNode;
  alarms?: AlarmTag[];
  init: () => MachineBase;
  read: (s: MachineBase) => Signals;
  step: (s: MachineBase, vals: Vals, dt: number) => MachineBase;
  /** Things the user does to the machine itself, such as breaking a pump. */
  actions: { label: string; on?: (s: MachineBase) => boolean; act: (s: MachineBase) => MachineBase }[];
  view: (s: MachineBase, vals: Vals) => React.ReactNode;
  status: (s: MachineBase) => string;
}

interface Spec<S extends MachineBase> extends Omit<Machine, 'init' | 'read' | 'step' | 'actions' | 'view' | 'status'> {
  init: () => S;
  read?: (s: S) => Signals;
  step: (s: S, vals: Vals, dt: number) => S;
  actions?: { label: string; on?: (s: S) => boolean; act: (s: S) => S }[];
  view: (s: S, vals: Vals) => React.ReactNode;
  status: (s: S) => string;
}
/* States only ever come back to the machine that made them, so the casts are safe. */
const machine = <S extends MachineBase>(m: Spec<S>): Machine => ({
  ...m,
  read: s => m.read?.(s as S) ?? {},
  step: (s, v, dt) => m.step(s as S, v, dt),
  actions: (m.actions ?? []).map(a => ({ label: a.label, on: a.on && (s => a.on!(s as S)), act: s => a.act(s as S) })),
  view: (s, v) => m.view(s as S, v),
  status: s => m.status(s as S),
});

export const MACHINES: Machine[] = [
  machine({
    id: 'traffic', label: 'Traffic lights at a crossroads', project: 'Traffic_Light',
    task: 'With Auto_On, road A gets green for 10 s and yellow for 3 s, then both roads are red for 1 s; road B follows in the same way, and the cycle repeats. With Auto_On off or Night_Mode on, finish the current road, wait for all red, then flash yellow on both roads.',
    tags: TRAFFIC_TAGS, push: [], closed: [], sensors: [],
    program: trafficProgram, init: initTraffic, step: stepTraffic,
    view: (s, vals) => <TrafficPlantView state={s} vals={vals} />,
    status: s => `Vehicles through the junction: ${s.passed}.`,
  }),
  machine({
    id: 'mixer', label: 'Mixing station', project: 'Mixing_Station',
    task: 'After Start, fill liquid 1 to 30 % and liquid 2 to 60 %, heat to 45 °C, mix for 10 s, then empty the tank and begin the next batch. Stop ends the run at any time. If a pump or the mixer gives no feedback for 2 s, stop everything until Reset. Level and temperature arrive as 0–27648 for 0–100 % and 0–100 °C, so 30 % is 8294.',
    tags: MIXER_TAGS, push: ['I0.0', 'I0.2'], closed: ['I0.1'], sensors: ['I0.3', 'I0.4', 'I0.5', 'IW64', 'IW66'],
    program: mixerProgram, init: initMixer, read: readMixer, step: stepMixer,
    actions: [{ label: 'Break pump 1', on: s => s.broken, act: s => ({ ...s, broken: !s.broken }) }],
    view: s => <MixerView s={s} />,
    status: s => `Level ${s.level.toFixed(0)} %, temperature ${s.temp.toFixed(0)} °C.`,
  }),
  machine({
    id: 'fire', label: 'Fire protection', project: 'Fire_Protection',
    task: 'One detector gives a warning. Two detectors, or the call point, give an alarm that stays on: siren on, fan off, valve open, and pump 1 starts 2 s later. Without flow for 5 s, change to pump 2. Reset works only when both detectors and the call point are clear. This is a learning example only: a real building needs certified fire equipment.',
    tags: FIRE_TAGS, push: ['I0.4'], closed: ['I0.2'], sensors: ['I0.0', 'I0.1', 'I0.3'],
    program: fireProgram, init: initFire, read: readFire, step: stepFire,
    actions: [
      { label: 'Start a fire', on: s => s.burning, act: s => ({ ...s, burning: true }) },
      { label: 'Break pump 1', on: s => s.broken, act: s => ({ ...s, broken: !s.broken }) },
    ],
    view: s => <FireView s={s} />,
    status: s => `Smoke ${s.smoke.toFixed(0)} %${s.flow ? ', water is flowing' : ''}.`,
  }),
  machine({
    id: 'feeder', label: 'Part feeder', project: 'Part_Feeder',
    task: 'With Start_Switch on, push one part onto the belt, bring the cylinder back, then carry the part to the end and count it. After five parts stop and light Batch_Done until Reset. A push or return longer than 2 s, or a carry longer than 10 s, is a fault: stop and wait for Reset.',
    tags: FEEDER_TAGS, push: ['I0.5'], closed: [], sensors: ['I0.0', 'I0.1', 'I0.2', 'I0.3'],
    program: feederProgram, init: initFeeder, read: readFeeder, step: stepFeeder,
    actions: [
      { label: 'Jam the cylinder', on: s => s.jam, act: s => ({ ...s, jam: !s.jam }) },
      { label: 'Refill the magazine', act: s => ({ ...s, parts: 6 }) },
    ],
    view: s => <FeederView s={s} />,
    status: s => `Parts delivered: ${s.done}. In the magazine: ${s.parts}.`,
  }),
  machine({
    id: 'line', label: 'Conveyor line with interlocks and HMI', project: 'Conveyor_Line',
    task: 'After Start, sound the horn for 3 s, then start against the flow: belt 2, belt 1, feeder, 2 s apart. Stop with the flow: feeder at once, then each belt when it has run empty. A machine may run only while the next one runs, so material never piles up. A motor without feedback for 2 s is a fault. After a fault or an emergency stop, only Reset leads back to Stopped.',
    tags: LINE_TAGS, push: ['I0.0', 'I0.3'], closed: ['I0.1'], latched: ['I0.2'], sensors: ['I0.4', 'I0.5', 'I0.6', 'I0.7'],
    program: lineProgram, init: initLine, read: readLine, step: stepLine,
    hmi: io => <LineHmi io={io} />, alarms: LINE_ALARMS,
    actions: [
      ...(['belt2', 'belt1', 'feeder'] as const).map(m => ({
        label: `Trip ${LINE_IO[m].name.toLowerCase()}`, on: (s: ReturnType<typeof initLine>) => s.trip[m],
        act: (s: ReturnType<typeof initLine>) => ({ ...s, trip: { ...s.trip, [m]: !s.trip[m] } }),
      })),
      { label: 'Empty the silo', act: s => ({ ...s, silo: 20 }) },
    ],
    view: s => <LineView s={s} />,
    status: s => `Silo ${s.silo.toFixed(0)} %.`,
  }),
];
