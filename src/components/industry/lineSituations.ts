/* Drawing and situations for "Many PLCs, one line": a bottling line with one PLC for each machine. */
import { BAD, DK, INK, ON, ST, cross, t } from './industryApps';

type Station = 'run' | 'blocked' | 'starved' | 'stopped' | 'fault';
interface LineState {
  stations: [Station, Station, Station];
  /** Bottles between filler and capper, and between capper and packer (0 to 5). */
  queue: [number, number];
  cut?: boolean;
  door?: boolean;
  serverDown?: boolean;
  order?: string;
}
export interface LineSituation {
  label: string;
  happens: string;
  why: string;
  state: LineState;
}

const LABEL: Record<Station, [string, string]> = {
  run: ['Running', '#157a35'],
  blocked: ['Blocked', '#8a5a00'],
  starved: ['Starved', '#8a5a00'],
  stopped: ['Stopped', INK],
  fault: ['Fault', BAD],
};
const X = [150, 450, 750];

const plc = (x: number, y: number, bad?: boolean) =>
  `<g stroke="${INK}" stroke-width="1.5"><rect x="${x - 44}" y="${y}" width="88" height="46" rx="3" fill="#e6e9ec"/><rect x="${x - 44}" y="${y}" width="88" height="10" fill="${DK}"/><rect x="${x + 12}" y="${y + 18}" width="11" height="11" fill="#fff"/><rect x="${x + 26}" y="${y + 18}" width="11" height="11" fill="#fff"/><path d="M${x - 38} ${y + 38}H${x + 38}" stroke-dasharray="3 3"/></g>` +
  `<circle cx="${x - 34}" cy="${y + 23}" r="5" fill="${bad ? BAD : ON}" stroke="${INK}"/>`;
const bottle = (x: number, cap: boolean) =>
  `<g stroke="${INK}" stroke-width="1.2"><path d="M${x - 8} 330V302q0-6 5-9V284h6v9q5 3 5 9V330Z" fill="#bfe0ee"/>${cap ? `<rect x="${x - 4}" y="280" width="8" height="6" fill="#c0271a"/>` : ''}</g>`;
const cable = (d: string, on: boolean) => `<path ${on ? 'class="flow"' : ''} d="${d}" fill="none" stroke="${on ? '#157a35' : '#9aa3ab'}" stroke-width="3"/>`;

export function drawLine(s: LineState): string {
  const run = s.stations.map((x) => x === 'run');
  const empty = s.order !== undefined;
  return (
    `<svg viewBox="0 0 900 400" role="img" aria-label="Bottling line: filler, capper and packer, each with its own PLC, connected to a line PLC and a production system">` +
    // production system: server rack
    `<g stroke="${INK}" stroke-width="1.5"><rect x="66" y="12" width="58" height="74" fill="${DK}"/>${[20, 36, 52, 68].map((y) => `<rect x="72" y="${y}" width="46" height="11" fill="#fff"/><circle cx="110" cy="${y + 5.5}" r="2.6" fill="${s.serverDown ? BAD : ON}"/>`).join('')}</g>` +
    t(136, 38, 'Production system', 'start', INK, 700) +
    t(136, 58, s.serverDown ? 'Not available' : 'Order: ' + (s.order ?? '0.5 L'), 'start', s.serverDown ? BAD : INK) +
    cable('M290 50H406', !s.serverDown) +
    (s.serverDown ? cross(348, 50, 12) : '') +
    plc(450, 26) +
    t(506, 46, 'Line PLC', 'start', INK, 700) +
    t(506, 64, 'Start, stop, speed, order', 'start') +
    cable('M450 72V108', true) +
    X.map((x, i) => cable(`M450 108H${x}V130`, !(s.cut && i === 1))).join('') +
    (s.cut ? cross(450, 119, 9) : '') +
    X.map((x, i) => plc(x, 130, s.stations[i] === 'fault')).join('') +
    ['Filler PLC', 'Capper PLC', 'Packer PLC'].map((n, i) => t(X[i] + 54, 158, n, 'start')).join('') +
    // conveyor
    `<g stroke="${INK}" stroke-width="1.5"><rect x="20" y="330" width="860" height="16" rx="8" fill="${ST}"/>${Array.from({ length: 18 }, (_, i) => `<circle cx="${38 + i * 48.5}" cy="338" r="4.5" fill="${DK}"/>`).join('')}</g>` +
    // filler: product tank with three filling valves
    `<g stroke="${INK}" stroke-width="1.5"><path d="M86 330V214M214 330V214" stroke="${DK}" stroke-width="6"/><path d="M92 206Q150 186 208 206V246H92Z" fill="#eef1f3"/><path d="M98 220H202V242H98Z" fill="#4a90c8"/>${[120, 150, 180].map((x) => `<path d="M${x - 5} 246H${x + 5}V262L${x} 272L${x - 5} 262Z" fill="${DK}"/>${run[0] ? `<path class="flow" d="M${x} 272V296" stroke="#4a90c8" stroke-width="3"/>` : ''}`).join('')}</g>` +
    (empty ? '' : [120, 150, 180].map((x) => bottle(x, false)).join('')) +
    // capper: column with a screwing head and a chute for caps
    `<g stroke="${INK}" stroke-width="1.5"><path d="M500 330V206H438" fill="none" stroke="${DK}" stroke-width="10"/><rect x="436" y="198" width="28" height="${run[1] ? 48 : 34}" fill="${ST}"/><path d="M440 ${run[1] ? 246 : 232}H460V${run[1] ? 272 : 258}H440Z" fill="${DK}"/><path d="M392 206L436 244" stroke-width="8" stroke="${ST}"/>${[400, 412, 424].map((x) => `<rect x="${x - 4}" y="${x * 0.86 - 146}" width="9" height="7" fill="#c0271a"/>`).join('')}</g>` +
    (empty ? '' : bottle(450, run[1])) +
    // bottles waiting between the machines
    Array.from({ length: s.queue[0] }, (_, i) => bottle(412 - i * 34, false)).join('') +
    Array.from({ length: s.queue[1] }, (_, i) => bottle(668 - i * 34, true)).join('') +
    // packer: carton, gripper and guard door
    `<g stroke="${INK}" stroke-width="1.5"><path d="M694 330V206H852V330" fill="none" stroke="${DK}" stroke-width="6"/><path d="M${run[2] ? 726 : 760} 209V${run[2] ? 262 : 236}" stroke-width="6"/><path d="M${(run[2] ? 726 : 760) - 14} ${run[2] ? 276 : 250}V${run[2] ? 262 : 236}h28v14" fill="none" stroke-width="3"/><path d="M776 330V286H840V330Z" fill="#c99a62"/><path d="M808 286V330" stroke="#8f6a3d"/></g>` +
    `<path transform="${s.door ? 'translate(44 -8)' : ''}" d="M790 214H848V324H790Z" fill="#dfeaf3" fill-opacity=".55" stroke="${s.door ? BAD : INK}" stroke-width="2"/>` +
    (s.door ? t(806, 200, 'Guard open', 'middle', BAD, 700) : '') +
    (run[2] ? bottle(726, true) : '') +
    ['Filler', 'Capper', 'Packer'].map((n, i) => t(X[i] - 6, 376, n + ':', 'end', INK, 700) + t(X[i], 376, LABEL[s.stations[i]][0], 'start', LABEL[s.stations[i]][1], 700)).join('') +
    `</svg>`
  );
}

export const LINE_SITUATIONS: LineSituation[] = [
  {
    label: 'Normal production',
    happens: 'Each PLC controls its own machine. The line PLC sends only a few signals: start, stop, speed and the current order.',
    why: 'If one program controlled all three machines, a change to the packer could stop the filler. Separate programs can be tested, repaired and replaced one at a time.',
    state: { stations: ['run', 'run', 'run'], queue: [2, 2] },
  },
  {
    label: 'The capper stops',
    happens:
      'Bottles collect in front of the capper until the belt is full, then the filler waits: it is blocked. The packer has no bottles left: it is starved.',
    why: 'Blocked and starved are not faults. Both machines continue by themselves when the capper runs again. The line PLC records the capper as the cause, so that the technician goes to the right machine.',
    state: { stations: ['blocked', 'fault', 'starved'], queue: [5, 0] },
  },
  {
    label: 'A network cable breaks',
    happens:
      'The life signal of the capper no longer changes. After one second its neighbours treat all of its signals as invalid. The capper finishes its bottle and stops.',
    why: 'The last received value can stay in memory and look perfectly normal. “Capper ready” may still read TRUE an hour after the cable broke. That is why the life signal is checked.',
    state: { stations: ['blocked', 'stopped', 'starved'], queue: [5, 0], cut: true },
  },
  {
    label: 'Someone opens a guard',
    happens: 'The safety circuit of the packer stops the packer at once. The capper is blocked when the belt in front of the packer is full. The filler runs on until its own belt is full too.',
    why: 'The risk assessment decides which machines belong to the same safety zone. If a stop signal must travel between PLCs, it uses fail-safe communication, never an ordinary data block.',
    state: { stations: ['run', 'blocked', 'stopped'], queue: [3, 5], door: true },
  },
  {
    label: 'The production system fails',
    happens: 'The line finishes the order that is stored in the line PLC. Counts are kept in a buffer and sent later.',
    why: 'Decide early how long a line must be able to work alone. If each bottle needs an answer from a server, every restart of that server stops the factory.',
    state: { stations: ['run', 'run', 'run'], queue: [2, 2], serverDown: true },
  },
  {
    label: 'The order changes',
    happens:
      'The line PLC lets the line run empty and sends the new order number. Each machine loads its own recipe and returns the same number. Only then does the line start.',
    why: 'If the line started after a fixed time, the filler could fill 1 litre while the packer still expects 0.5 litre bottles.',
    state: { stations: ['stopped', 'stopped', 'stopped'], queue: [0, 0], order: '1.0 L' },
  },
];
