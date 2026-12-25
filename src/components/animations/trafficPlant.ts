/* Virtual crossroads controlled by six PLC outputs. Pure functions: the editor
   calls stepTraffic once per scan, so every scan of the program is checked. */

import { NO, NC, type Contact, type Network, type Tag, type Vals } from './ladderCore';

export type Road = 'A' | 'B';
export const LAMPS: Record<Road, { red: string; yellow: string; green: string }> = {
  A: { red: 'Q0.0', yellow: 'Q0.1', green: 'Q0.2' },
  B: { red: 'Q0.3', yellow: 'Q0.4', green: 'Q0.5' },
};

/* Lane geometry in drawing units, measured along the direction of travel. */
export const LANE_LEN = 320;
export const STOP_AT = 112;
export const CAR_LEN = 22;
const BOX_IN = 124;
const BOX_OUT = 196 + CAR_LEN;
const SPEED = 110;
const GAP = 8;

/** Lanes 0 and 1 belong to road A, 2 and 3 to road B. */
export const laneRoad = (lane: number): Road => (lane < 2 ? 'A' : 'B');
export interface Car { id: number; lane: number; s: number; look: number }
export interface TrafficState {
  t: number; nextId: number; spawnAt: number[]; cars: Car[]; passed: number;
  prevGreen: Record<Road, boolean>;
  faults: { key: string; text: string; at: number }[];
}

export const initTraffic = (): TrafficState => ({
  t: 0, nextId: 5, spawnAt: [900, 2100, 1500, 2700], passed: 0, prevGreen: { A: false, B: false }, faults: [],
  cars: [{ id: 1, lane: 0, s: 60, look: 0 }, { id: 2, lane: 1, s: 30, look: 1 }, { id: 3, lane: 2, s: 70, look: 2 }, { id: 4, lane: 3, s: 20, look: 3 }],
});

export function stepTraffic(prev: TrafficState, vals: Vals, dt: number): TrafficState {
  const t = prev.t + dt;
  const faults = [...prev.faults];
  const fault = (key: string, text: string) => { if (!faults.some(f => f.key === key)) faults.push({ key, text, at: t }); };
  const lit = (road: Road) => ({ r: !!vals[LAMPS[road].red], y: !!vals[LAMPS[road].yellow], g: !!vals[LAMPS[road].green] });
  const a = lit('A'); const b = lit('B');
  /* Flashing yellow or dark lamps on both roads: drivers give way to each other. */
  const giveWay = !a.r && !a.g && !b.r && !b.g;

  if ((a.g && (b.g || b.y)) || (b.g && a.y)) fault('conflict', 'One road is green while the other is green or yellow.');
  for (const [road, l] of [['A', a], ['B', b]] as const) {
    if (Number(l.r) + Number(l.y) + Number(l.g) > 1) fault(`multi-${road}`, `Road ${road}: more than one lamp is on.`);
    if (prev.prevGreen[road] && !l.g && !l.y) fault(`noyellow-${road}`, `Road ${road}: green ended without yellow.`);
  }

  const step = (SPEED * dt) / 1000;
  const cars: Car[] = [];
  let passed = prev.passed;
  let nextId = prev.nextId;
  const spawnAt = [...prev.spawnAt];
  for (let lane = 0; lane < 4; lane++) {
    const road = laneRoad(lane);
    const l = road === 'A' ? a : b;
    const crossing = (c: Car) => laneRoad(c.lane) !== road && c.s > STOP_AT && c.s < BOX_OUT;
    let ahead = Infinity;
    for (const c of prev.cars.filter(x => x.lane === lane).sort((a, b) => b.s - a.s)) {
      const mayPass = giveWay ? !prev.cars.some(crossing) && !cars.some(crossing) : l.g || (l.y && c.s > STOP_AT - 24);
      const limit = c.s <= STOP_AT && !mayPass ? Math.min(ahead, STOP_AT) : ahead;
      const s = Math.max(c.s, Math.min(c.s + step, limit));
      ahead = s - CAR_LEN - GAP;
      if (s > LANE_LEN + CAR_LEN) passed += 1; else cars.push({ ...c, s });
    }
    if (t >= spawnAt[lane] && ahead > 0) {
      cars.push({ id: nextId, lane, s: 0, look: nextId % 5 });
      spawnAt[lane] = t + 2200 + ((nextId * 7) % 5) * 500;
      nextId += 1;
    }
  }
  const inBox = (road: Road) => cars.some(c => laneRoad(c.lane) === road && c.s > BOX_IN && c.s < BOX_OUT);
  if (inBox('A') && inBox('B')) fault('crash', 'Vehicles from both roads are inside the junction together.');

  return { t, nextId, spawnAt, cars, passed, faults, prevGreen: { A: a.g, B: b.g } };
}

/* Tags, steps and times are the same as in the course video (P1_Traffic.scl). */
export const TRAFFIC_TAGS: Tag[] = [
  { name: 'Auto_On', address: 'I0.0', type: 'Bool' },
  { name: 'Night_Mode', address: 'I0.1', type: 'Bool' },
  { name: 'A_Red', address: 'Q0.0', type: 'Bool' },
  { name: 'A_Yellow', address: 'Q0.1', type: 'Bool' },
  { name: 'A_Green', address: 'Q0.2', type: 'Bool' },
  { name: 'B_Red', address: 'Q0.3', type: 'Bool' },
  { name: 'B_Yellow', address: 'Q0.4', type: 'Bool' },
  { name: 'B_Green', address: 'Q0.5', type: 'Bool' },
  { name: 'Cycle_On', address: 'M0.0', type: 'Bool' },
  { name: 'Flash', address: 'M0.1', type: 'Bool' },
  { name: 'Flash_End', address: 'M0.2', type: 'Bool' },
  { name: 'Step', address: 'MW10', type: 'Int' },
];
/** Both inputs are maintained switches, not push buttons. */
export const TRAFFIC_SWITCHES = ['I0.0', 'I0.1'];
export const TRAFFIC_TIMES = { green: 10, yellow: 3, allRed: 1 };

/** Steps: 0 flashing yellow, 1 A green, 2 A yellow, 3 all red, 4 B green, 5 B yellow, 6 all red. */
export function trafficProgram(): Network[] {
  let id = 0;
  const next = () => { id += 1; return id; };
  const no = (tag: string) => NO(next(), tag);
  const nc = (tag: string) => NC(next(), tag);
  const step = (n: number, op = '=='): Contact => ({ id: next(), kind: 'CMP', tag: '', op, a: 'MW10', b: String(n) });
  const move = (n: number): Contact => ({ id: next(), kind: 'MOVE', tag: '', a: String(n), out: 'MW10' });
  const ton = (pt: number): Contact => ({ id: next(), kind: 'TON', tag: '', pt });
  const net = (title: string, blocks: Contact[][][], tag?: string): Network =>
    ({ id: next(), title, blocks, coils: tag ? [{ id: next(), kind: '=', tag }] : [] });
  const { green, yellow, allRed } = TRAFFIC_TIMES;
  return [
    net('Normal cycle wanted: automatic on, night mode off', [[[no('I0.0'), nc('I0.1')]]], 'M0.0'),
    net('Flash: 0.5 s off ...', [[[nc('M0.2'), ton(0.5)]]], 'M0.1'),
    net('... and 0.5 s on', [[[no('M0.1'), ton(0.5)]]], 'M0.2'),
    net('Step 0, flashing yellow: enter the cycle through all red', [[[step(0), ton(allRed), no('M0.0'), move(6)]]]),
    net(`Step 1, road A green for ${green} s`, [[[step(1), ton(green), move(2)]]]),
    net(`Step 2, road A yellow for ${yellow} s`, [[[step(2), ton(yellow), move(3)]]]),
    net(`Step 3, all red for ${allRed} s: go on to road B`, [[[step(3), ton(allRed), no('M0.0'), move(4)]]]),
    net('Step 3: or leave the cycle', [[[step(3), ton(allRed), nc('M0.0'), move(0)]]]),
    net(`Step 4, road B green for ${green} s`, [[[step(4), ton(green), move(5)]]]),
    net(`Step 5, road B yellow for ${yellow} s`, [[[step(5), ton(yellow), move(6)]]]),
    net(`Step 6, all red for ${allRed} s: go on to road A`, [[[step(6), ton(allRed), no('M0.0'), move(1)]]]),
    net('Step 6: or leave the cycle', [[[step(6), ton(allRed), nc('M0.0'), move(0)]]]),
    net('Road A green', [[[step(1)]]], 'Q0.2'),
    net('Road A yellow', [[[step(2)], [step(0), no('M0.1')]]], 'Q0.1'),
    net('Road A red', [[[step(3, '>=')]]], 'Q0.0'),
    net('Road B green', [[[step(4)]]], 'Q0.5'),
    net('Road B yellow', [[[step(5)], [step(0), no('M0.1')]]], 'Q0.4'),
    net('Road B red', [[[step(1, '>='), step(3, '<=')], [step(6)]]], 'Q0.3'),
  ];
}
