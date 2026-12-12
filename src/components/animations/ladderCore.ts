/* Ladder model, scan cycle and example programs shared by the editor and the grading tools. */

export type ContactKind = 'NO' | 'NC' | 'P' | 'N' | 'TON' | 'TOF' | 'TP' | 'TONR' | 'CTU' | 'CTD' | 'CTUD' | 'CMP' | 'MOVE' | 'ADD' | 'SUB' | 'MUL' | 'DIV';
export type CoilKind = '=' | 'S' | 'R';
/* Numeric instructions use a, b (a word tag such as MW10, or an integer constant), out (a word tag) and op (compare operator). */
export interface Contact { id: number; kind: ContactKind; tag: string; tag2?: string; pt?: number; pv?: number; a?: string; b?: string; out?: string; op?: string }
export interface BoxState { et: number; cv: number; q: boolean; run: boolean; prev: boolean; prev2: boolean }
export type St = Record<number, BoxState>;
export type Words = Record<string, number>;
export interface Sim { vals: Vals; st: St; words?: Words }
export const BOXES: ContactKind[] = ['TON', 'TOF', 'TP', 'TONR', 'CTU', 'CTD', 'CTUD'];
export const TIMERS: ContactKind[] = ['TON', 'TOF', 'TP', 'TONR'];
export const PLAIN_TIMERS: ContactKind[] = ['TON', 'TOF', 'TP'];
export const isBox = (k: ContactKind) => BOXES.includes(k);
export const MATH: ContactKind[] = ['ADD', 'SUB', 'MUL', 'DIV'];
export const MATH_SIGN: Record<string, string> = { ADD: '+', SUB: '−', MUL: '×', DIV: '÷' };
export const CMP_OPS = ['==', '<>', '>', '>=', '<', '<='];
export const WORDS = ['MW10', 'MW12', 'MW14', 'MW16'];
export const isNum = (k: ContactKind) => k === 'CMP' || k === 'MOVE' || MATH.includes(k);
export const isWord = (x?: string) => !!x && WORDS.includes(x);
export const int16 = (x: number) => { const t = Math.trunc(Number.isFinite(x) ? x : 0); return ((((t + 32768) % 65536) + 65536) % 65536) - 32768; };
export const numVal = (x: string | undefined, w: Words) => (isWord(x) ? w[x as string] ?? 0 : int16(parseInt(x ?? '0', 10) || 0));
export const compare = (op: string | undefined, a: number, b: number) =>
  op === '<>' ? a !== b : op === '>' ? a > b : op === '>=' ? a >= b : op === '<' ? a < b : op === '<=' ? a <= b : a === b;
export type Drag = { type: 'contact'; id?: number; kind?: ContactKind } | { type: 'coil'; id?: number; kind?: CoilKind };
export const newContact = (kind: ContactKind, id: number): Contact =>
  kind === 'CMP' ? { id, kind, tag: '', op: '==', a: 'MW10', b: '0' }
    : kind === 'MOVE' ? { id, kind, tag: '', a: '0', out: 'MW10' }
      : MATH.includes(kind) ? { id, kind, tag: '', a: 'MW12', b: '1', out: 'MW12' }
        : newPlain(kind, id);
export const newPlain = (kind: ContactKind, id: number): Contact => ({ id, kind, tag: ['CTU', 'CTD', 'CTUD', 'TONR'].includes(kind) ? 'I0.3' : 'I0.2', tag2: 'I0.2', pt: 3, pv: 3 });
export const findSel = (nets: Network[], id: number): Sel | null => {
  for (let ni = 0; ni < nets.length; ni++) {
    const ci = nets[ni].coils.findIndex(c => c.id === id);
    if (ci >= 0) return { net: ni, coil: ci };
    for (let bi = 0; bi < nets[ni].blocks.length; bi++) for (let ri = 0; ri < nets[ni].blocks[bi].length; ri++) {
      const ei = nets[ni].blocks[bi][ri].findIndex(c => c.id === id);
      if (ei >= 0) return { net: ni, block: bi, branch: ri, el: ei };
    }
  }
  return null;
};
/** Move an existing instruction (drag.id) or insert a new one (drag.kind) at the target. */
export const applyDrop = (nets: Network[], drag: Drag, t: Sel, freshId: number): { nets: Network[]; id: number } | null => {
  const d: Network[] = structuredClone(nets); const n = d[t.net]; if (!n) return null;
  if (drag.type === 'coil') {
    let obj: Coil; let src: Coil[] | null = null; let si = -1;
    if (drag.id !== undefined) {
      for (const net of d) { const i = net.coils.findIndex(c => c.id === drag.id); if (i >= 0) { src = net.coils; si = i; } }
      if (!src) return null; obj = src[si];
    } else obj = { id: freshId, kind: drag.kind ?? '=', tag: 'Q0.2' };
    const at = Math.min(t.coil ?? n.coils.length, n.coils.length);
    n.coils.splice(at, 0, obj);
    if (src) src.splice(src === n.coils && at <= si ? si + 1 : si, 1);
    return { nets: d, id: obj.id };
  }
  let obj: Contact; let sArr: Contact[] | null = null; let sBlock: Contact[][] | null = null; let sNet: Network | null = null; let si = -1;
  if (drag.id !== undefined) {
    for (const net of d) for (const bl of net.blocks) for (const br of bl) {
      const i = br.findIndex(c => c.id === drag.id);
      if (i >= 0) { sArr = br; sBlock = bl; sNet = net; si = i; }
    }
    if (!sArr) return null; obj = sArr[si];
  } else obj = newContact(drag.kind ?? 'NO', freshId);
  const arr = t.block !== undefined && t.branch !== undefined ? n.blocks[t.block]?.[t.branch] : undefined;
  if (arr) {
    const at = Math.min(t.el ?? arr.length, arr.length);
    arr.splice(at, 0, obj);
    if (sArr) sArr.splice(sArr === arr && at <= si ? si + 1 : si, 1);
  } else {
    n.blocks.push([[obj]]);
    if (sArr) sArr.splice(si, 1);
  }
  if (sArr && sBlock && sNet && sArr.length === 0) {
    sBlock.splice(sBlock.indexOf(sArr), 1);
    if (sBlock.length === 0) sNet.blocks.splice(sNet.blocks.indexOf(sBlock), 1);
  }
  return { nets: d, id: obj.id };
};
export interface Coil { id: number; kind: CoilKind; tag: string }
export interface Network { id: number; title: string; blocks: Contact[][][]; coils: Coil[] }
export interface Sel { net: number; block?: number; branch?: number; el?: number; coil?: number }
export type Vals = Record<string, boolean>;

export const INPUTS = ['I0.0', 'I0.1', 'I0.2', 'I0.3'];
export const OUTPUTS = ['Q0.0', 'Q0.1', 'Q0.2', 'Q0.3'];
export const MEMORY = ['M0.0', 'M0.1'];
export const ALL_TAGS = [...INPUTS, ...OUTPUTS, ...MEMORY];
export const MOMENTARY = ['I0.0', 'I0.1'];
export const DEFAULT_NAMES: Record<string, string> = {
  'I0.0': 'Start_PB', 'I0.1': 'Stop_PB', 'I0.2': 'Sensor_1', 'I0.3': 'Switch_1',
  'Q0.0': 'Motor_Q', 'Q0.1': 'Run_Lamp', 'Q0.2': 'Valve_1', 'Q0.3': 'Alarm_Lamp',
  'M0.0': 'Aux_1', 'M0.1': 'Aux_2',
  'MW10': 'Step', 'MW12': 'Count', 'MW14': 'Value_1', 'MW16': 'Value_2',
};

export const exampleProgram = (): Network[] => [
  {
    id: 1, title: 'Motor start-stop with seal-in contact',
    blocks: [
      [[{ id: 1, kind: 'NO', tag: 'I0.0' }], [{ id: 2, kind: 'NO', tag: 'Q0.0' }]],
      [[{ id: 3, kind: 'NC', tag: 'I0.1' }]],
    ],
    coils: [{ id: 4, kind: '=', tag: 'Q0.0' }],
  },
  { id: 2, title: 'Running indicator lamp', blocks: [[[{ id: 5, kind: 'NO', tag: 'Q0.0' }]]], coils: [{ id: 6, kind: '=', tag: 'Q0.1' }] },
];

export const NO = (id: number, tag: string): Contact => ({ id, kind: 'NO', tag });
export const NC = (id: number, tag: string): Contact => ({ id, kind: 'NC', tag });
export const EXAMPLES: { name: string; build: () => Network[] }[] = [
  { name: 'Motor start-stop (seal-in)', build: exampleProgram },
  { name: 'Start-stop with Set / Reset', build: () => [
    { id: 1, title: 'Start sets the motor', blocks: [[[NO(1, 'I0.0')]]], coils: [{ id: 2, kind: 'S', tag: 'Q0.0' }] },
    { id: 3, title: 'Stop resets the motor (placed last, so Stop wins)', blocks: [[[NO(4, 'I0.1')]]], coils: [{ id: 5, kind: 'R', tag: 'Q0.0' }] },
    { id: 6, title: 'Running indicator lamp', blocks: [[[NO(7, 'Q0.0')]]], coils: [{ id: 8, kind: '=', tag: 'Q0.1' }] },
  ] },
  { name: 'Interlock: two outputs never on together', build: () => [
    { id: 1, title: 'Output A: Start_PB starts it, blocked while Valve_1 is on', blocks: [[[NO(1, 'I0.0')], [NO(2, 'Q0.0')]], [[NC(3, 'I0.1')]], [[NC(4, 'Q0.2')]]], coils: [{ id: 5, kind: '=', tag: 'Q0.0' }] },
    { id: 6, title: 'Output B: Sensor_1 starts it, blocked while Motor_Q is on', blocks: [[[NO(7, 'I0.2')], [NO(8, 'Q0.2')]], [[NC(9, 'I0.1')]], [[NC(10, 'Q0.0')]]], coils: [{ id: 11, kind: '=', tag: 'Q0.2' }] },
  ] },
  { name: 'Delayed start with TON (3 s)', build: () => [
    { id: 1, title: 'Run request with seal-in', blocks: [[[NO(1, 'I0.0')], [NO(2, 'M0.0')]], [[NC(3, 'I0.1')]]], coils: [{ id: 4, kind: '=', tag: 'M0.0' }] },
    { id: 5, title: 'Motor starts 3 s after the request', blocks: [[[NO(6, 'M0.0'), { id: 7, kind: 'TON', tag: 'I0.2', pt: 3 }]]], coils: [{ id: 8, kind: '=', tag: 'Q0.0' }] },
    { id: 9, title: 'Lamp shows the pending request', blocks: [[[NO(10, 'M0.0')]]], coils: [{ id: 11, kind: '=', tag: 'Q0.1' }] },
  ] },
  { name: 'Count 3 products, then stop the conveyor', build: () => [
    { id: 1, title: 'Conveyor runs until the batch is complete', blocks: [[[NO(1, 'I0.0')], [NO(2, 'Q0.0')]], [[NC(3, 'I0.1')]], [[NC(4, 'M0.0')]]], coils: [{ id: 5, kind: '=', tag: 'Q0.0' }] },
    { id: 6, title: 'Sensor_1 counts products; Switch_1 resets the counter', blocks: [[[NO(7, 'I0.2'), { id: 8, kind: 'CTU', tag: 'I0.3', pv: 3 }]]], coils: [{ id: 9, kind: '=', tag: 'M0.0' }] },
    { id: 10, title: 'Batch complete', blocks: [[[NO(11, 'M0.0')]]], coils: [{ id: 12, kind: '=', tag: 'Q0.3' }] },
  ] },
  { name: 'Step sequence with MOVE and compare', build: () => [
    { id: 1, title: 'Idle (Step 0): Start_PB starts the sequence', blocks: [[[{ id: 1, kind: 'CMP', tag: '', op: '==', a: 'MW10', b: '0' }, NO(2, 'I0.0'), { id: 3, kind: 'MOVE', tag: '', a: '1', out: 'MW10' }]]], coils: [] },
    { id: 4, title: 'Step 1 lasts 3 s, then Step 2', blocks: [[[{ id: 5, kind: 'CMP', tag: '', op: '==', a: 'MW10', b: '1' }, { id: 6, kind: 'TON', tag: 'I0.2', pt: 3 }, { id: 7, kind: 'MOVE', tag: '', a: '2', out: 'MW10' }]]], coils: [] },
    { id: 8, title: 'Step 2 lasts 3 s, then back to idle', blocks: [[[{ id: 9, kind: 'CMP', tag: '', op: '==', a: 'MW10', b: '2' }, { id: 10, kind: 'TON', tag: 'I0.2', pt: 3 }, { id: 11, kind: 'MOVE', tag: '', a: '0', out: 'MW10' }]]], coils: [] },
    { id: 12, title: 'Stop_PB aborts the sequence', blocks: [[[NO(13, 'I0.1'), { id: 14, kind: 'MOVE', tag: '', a: '0', out: 'MW10' }]]], coils: [] },
    { id: 15, title: 'Step 1 output', blocks: [[[{ id: 16, kind: 'CMP', tag: '', op: '==', a: 'MW10', b: '1' }]]], coils: [{ id: 17, kind: '=', tag: 'Q0.0' }] },
    { id: 18, title: 'Step 2 output', blocks: [[[{ id: 19, kind: 'CMP', tag: '', op: '==', a: 'MW10', b: '2' }]]], coils: [{ id: 20, kind: '=', tag: 'Q0.2' }] },
  ] },
  { name: 'Count with ADD, alarm with compare', build: () => [
    { id: 1, title: 'Each rising edge of Sensor_1 adds 1 to Count', blocks: [[[{ id: 1, kind: 'P', tag: 'I0.2' }, { id: 2, kind: 'ADD', tag: '', a: 'MW12', b: '1', out: 'MW12' }]]], coils: [] },
    { id: 3, title: 'Alarm when Count reaches 5', blocks: [[[{ id: 4, kind: 'CMP', tag: '', op: '>=', a: 'MW12', b: '5' }]]], coils: [{ id: 5, kind: '=', tag: 'Q0.3' }] },
    { id: 6, title: 'Switch_1 clears Count', blocks: [[[NO(7, 'I0.3'), { id: 8, kind: 'MOVE', tag: '', a: '0', out: 'MW12' }]]], coils: [] },
  ] },
];

export const conducts = (c: Contact, v: Vals, st: St) =>
  c.kind === 'NO' ? !!v[c.tag] : c.kind === 'NC' ? !v[c.tag] : !!st[c.id]?.q;
export const branchOk = (br: Contact[], v: Vals, st: St) => br.length > 0 && br.every(c => conducts(c, v, st));
export const blockOk = (bl: Contact[][], v: Vals, st: St) => bl.some(br => branchOk(br, v, st));
export const netRlo = (n: Network, v: Vals, st: St) => n.blocks.every(bl => blockOk(bl, v, st));

/* One scan. Timers, counters and edge contacts are updated with the signal
   state that reaches them, then their output Q passes the signal on. */
export function scan(prev: Sim, nets: Network[], dt: number): Sim {
  const img: Vals = { ...prev.vals };
  const w: Words = { ...(prev.words || {}) };
  const st: St = {};
  for (const n of nets) {
    let pin = true;
    for (const bl of n.blocks) {
      let any = false;
      for (const br of bl) {
        let p: boolean = pin && br.length > 0;
        for (const c of br) {
          if (c.kind === 'NO') p = p && !!img[c.tag];
          else if (c.kind === 'NC') p = p && !img[c.tag];
          else {
            const o = prev.st[c.id] || { et: 0, cv: 0, q: false, run: false, prev: false, prev2: false };
            const b: BoxState = { ...o };
            const pt = (c.pt ?? 3) * 1000;
            if (c.kind === 'CMP') b.q = p && compare(c.op, numVal(c.a, w), numVal(c.b, w));
            else if (c.kind === 'MOVE') { if (p && isWord(c.out)) w[c.out as string] = numVal(c.a, w); b.q = p; }
            else if (MATH.includes(c.kind)) {
              const x = numVal(c.a, w); const y = numVal(c.b, w);
              const ok = !(c.kind === 'DIV' && y === 0);
              if (p && ok && isWord(c.out)) w[c.out as string] = int16(c.kind === 'ADD' ? x + y : c.kind === 'SUB' ? x - y : c.kind === 'MUL' ? x * y : x / y);
              b.q = p && ok;
            }
            else if (c.kind === 'P') { const sig = !!img[c.tag]; b.q = p && sig && !o.prev; b.prev = sig; }
            else if (c.kind === 'N') { const sig = !!img[c.tag]; b.q = p && !sig && o.prev; b.prev = sig; }
            else if (c.kind === 'TONR') { if (p) b.et = Math.min(o.et + dt, pt); if (img[c.tag]) b.et = 0; b.q = b.et >= pt; }
            else if (c.kind === 'CTD') {
              if (p && !o.prev) b.cv = o.cv - 1;
              if (img[c.tag]) b.cv = c.pv ?? 3;
              b.q = b.cv <= 0; b.prev = p;
            } else if (c.kind === 'CTUD') {
              const cd = !!img[c.tag2 || 'I0.2'];
              if (p && !o.prev) b.cv = b.cv + 1;
              if (cd && !o.prev2) b.cv = b.cv - 1;
              if (img[c.tag]) b.cv = 0;
              b.q = b.cv >= (c.pv ?? 3); b.prev = p; b.prev2 = cd;
            }
            else if (c.kind === 'TON') { if (p) { b.et = Math.min(o.et + dt, pt); b.q = b.et >= pt; } else { b.et = 0; b.q = false; } }
            else if (c.kind === 'TOF') { if (p) { b.q = true; b.et = 0; } else if (o.q) { b.et = Math.min(o.et + dt, pt); b.q = b.et < pt; } else b.et = 0; }
            else if (c.kind === 'TP') {
              if (!o.run && p && !o.prev) { b.run = true; b.et = 0; }
              if (b.run) { b.et = Math.min(b.et + dt, pt); if (b.et >= pt) b.run = false; }
              else if (!p) b.et = 0;
              b.q = b.run; b.prev = p;
            } else if (c.kind === 'CTU') {
              if (p && !o.prev) b.cv = o.cv + 1;
              if (img[c.tag]) b.cv = 0;
              b.q = b.cv >= (c.pv ?? 3); b.prev = p;
            }
            st[c.id] = b; p = b.q;
          }
        }
        any = any || p;
      }
      pin = any;
    }
    for (const c of n.coils) {
      if (c.kind === '=') img[c.tag] = pin;
      else if (c.kind === 'S' && pin) img[c.tag] = true;
      else if (c.kind === 'R' && pin) img[c.tag] = false;
    }
  }
  return { vals: img, st, words: w };
}
