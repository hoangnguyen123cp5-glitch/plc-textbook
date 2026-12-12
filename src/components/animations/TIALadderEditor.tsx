'use client';

import { useEffect, useRef, useState } from 'react';

/* Ladder editor and simulator styled after the TIA Portal LAD editor.
   Model: a network is a series of blocks; a block is a set of parallel
   branches; a branch is a series of contacts. All coils of a network are
   driven by the same result of logic operation (RLO). */

type ContactKind = 'NO' | 'NC' | 'P' | 'N' | 'TON' | 'TOF' | 'TP' | 'TONR' | 'CTU' | 'CTD' | 'CTUD' | 'CMP' | 'MOVE' | 'ADD' | 'SUB' | 'MUL' | 'DIV';
type CoilKind = '=' | 'S' | 'R';
/* Numeric instructions use a, b (a word tag such as MW10, or an integer constant), out (a word tag) and op (compare operator). */
interface Contact { id: number; kind: ContactKind; tag: string; tag2?: string; pt?: number; pv?: number; a?: string; b?: string; out?: string; op?: string }
interface BoxState { et: number; cv: number; q: boolean; run: boolean; prev: boolean; prev2: boolean }
type St = Record<number, BoxState>;
type Words = Record<string, number>;
interface Sim { vals: Vals; st: St; words?: Words }
const BOXES: ContactKind[] = ['TON', 'TOF', 'TP', 'TONR', 'CTU', 'CTD', 'CTUD'];
const TIMERS: ContactKind[] = ['TON', 'TOF', 'TP', 'TONR'];
const PLAIN_TIMERS: ContactKind[] = ['TON', 'TOF', 'TP'];
const isBox = (k: ContactKind) => BOXES.includes(k);
const MATH: ContactKind[] = ['ADD', 'SUB', 'MUL', 'DIV'];
const MATH_SIGN: Record<string, string> = { ADD: '+', SUB: '−', MUL: '×', DIV: '÷' };
const CMP_OPS = ['==', '<>', '>', '>=', '<', '<='];
const WORDS = ['MW10', 'MW12', 'MW14', 'MW16'];
const isNum = (k: ContactKind) => k === 'CMP' || k === 'MOVE' || MATH.includes(k);
const isWord = (x?: string) => !!x && WORDS.includes(x);
const int16 = (x: number) => { const t = Math.trunc(Number.isFinite(x) ? x : 0); return ((((t + 32768) % 65536) + 65536) % 65536) - 32768; };
const numVal = (x: string | undefined, w: Words) => (isWord(x) ? w[x as string] ?? 0 : int16(parseInt(x ?? '0', 10) || 0));
const compare = (op: string | undefined, a: number, b: number) =>
  op === '<>' ? a !== b : op === '>' ? a > b : op === '>=' ? a >= b : op === '<' ? a < b : op === '<=' ? a <= b : a === b;
type Drag = { type: 'contact'; id?: number; kind?: ContactKind } | { type: 'coil'; id?: number; kind?: CoilKind };
const newContact = (kind: ContactKind, id: number): Contact =>
  kind === 'CMP' ? { id, kind, tag: '', op: '==', a: 'MW10', b: '0' }
    : kind === 'MOVE' ? { id, kind, tag: '', a: '0', out: 'MW10' }
      : MATH.includes(kind) ? { id, kind, tag: '', a: 'MW12', b: '1', out: 'MW12' }
        : newPlain(kind, id);
const newPlain = (kind: ContactKind, id: number): Contact => ({ id, kind, tag: ['CTU', 'CTD', 'CTUD', 'TONR'].includes(kind) ? 'I0.3' : 'I0.2', tag2: 'I0.2', pt: 3, pv: 3 });
const findSel = (nets: Network[], id: number): Sel | null => {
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
const applyDrop = (nets: Network[], drag: Drag, t: Sel, freshId: number): { nets: Network[]; id: number } | null => {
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
interface Coil { id: number; kind: CoilKind; tag: string }
interface Network { id: number; title: string; blocks: Contact[][][]; coils: Coil[] }
interface Sel { net: number; block?: number; branch?: number; el?: number; coil?: number }
type Vals = Record<string, boolean>;

const INPUTS = ['I0.0', 'I0.1', 'I0.2', 'I0.3'];
const OUTPUTS = ['Q0.0', 'Q0.1', 'Q0.2', 'Q0.3'];
const MEMORY = ['M0.0', 'M0.1'];
const ALL_TAGS = [...INPUTS, ...OUTPUTS, ...MEMORY];
const MOMENTARY = ['I0.0', 'I0.1'];
const DEFAULT_NAMES: Record<string, string> = {
  'I0.0': 'Start_PB', 'I0.1': 'Stop_PB', 'I0.2': 'Sensor_1', 'I0.3': 'Switch_1',
  'Q0.0': 'Motor_Q', 'Q0.1': 'Run_Lamp', 'Q0.2': 'Valve_1', 'Q0.3': 'Alarm_Lamp',
  'M0.0': 'Aux_1', 'M0.1': 'Aux_2',
  'MW10': 'Step', 'MW12': 'Count', 'MW14': 'Value_1', 'MW16': 'Value_2',
};

const exampleProgram = (): Network[] => [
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

const NO = (id: number, tag: string): Contact => ({ id, kind: 'NO', tag });
const NC = (id: number, tag: string): Contact => ({ id, kind: 'NC', tag });
const EXAMPLES: { name: string; build: () => Network[] }[] = [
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

const conducts = (c: Contact, v: Vals, st: St) =>
  c.kind === 'NO' ? !!v[c.tag] : c.kind === 'NC' ? !v[c.tag] : !!st[c.id]?.q;
const branchOk = (br: Contact[], v: Vals, st: St) => br.length > 0 && br.every(c => conducts(c, v, st));
const blockOk = (bl: Contact[][], v: Vals, st: St) => bl.some(br => branchOk(br, v, st));
const netRlo = (n: Network, v: Vals, st: St) => n.blocks.every(bl => blockOk(bl, v, st));

/* One scan. Timers, counters and edge contacts are updated with the signal
   state that reaches them, then their output Q passes the signal on. */
function scan(prev: Sim, nets: Network[], dt: number): Sim {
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

const STORE_KEY = 'plc-textbook-ladder';
const GREEN = '#1fa32a';
const IDLE = '#3b6fd4';
const INK = '#1b1b1b';
const ROW = 88;
const WIRE_Y = 44;
const UI = '"Segoe UI", Tahoma, Arial, sans-serif';

export default function TIALadderEditor() {
  const [nets, setNets] = useState<Network[]>(exampleProgram);
  const [sim, setSim] = useState<Sim>({ vals: {}, st: {} });
  const vals = sim.vals; const st = sim.st;
  const setVals = (fn: (v: Vals) => Vals) => setSim(s0 => ({ ...s0, vals: fn(s0.vals) }));
  const words: Words = sim.words || {};
  const setWord = (tag: string, val: number) => setSim(s0 => ({ ...s0, words: { ...(s0.words || {}), [tag]: int16(val) } }));
  const [names, setNames] = useState<Record<string, string>>(DEFAULT_NAMES);
  const [running, setRunning] = useState(false);
  const [sel, setSel] = useState<Sel | null>(null);
  const nextId = useRef(100);
  const newId = () => { nextId.current += 1; return nextId.current; };
  const [drag, setDrag] = useState<Drag | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const dragSrc = (payload: Drag) => ({
    draggable: true,
    onDragStart: (e: React.DragEvent) => { e.stopPropagation(); e.dataTransfer.setData('text/plain', 'lad'); e.dataTransfer.effectAllowed = 'move'; setDrag(payload); },
    onDragEnd: () => { setDrag(null); setHint(null); },
  });
  const dropAt = (t: Sel) => {
    if (!drag) return;
    const r = applyDrop(nets, drag, t, drag.id === undefined ? newId() : 0);
    setDrag(null); setHint(null);
    if (!r) return;
    setNets(r.nets); setSel(findSel(r.nets, r.id));
  };
  /** Drop zone that accepts one kind of instruction; `where` maps the pointer to a target and a hint key. */
  const dropZone = (accept: Drag['type'] | 'any', where: (e: React.DragEvent) => { t: Sel; key: string }) => ({
    onDragOver: (e: React.DragEvent) => {
      if (!drag || (accept !== 'any' && drag.type !== accept)) return;
      e.preventDefault(); e.stopPropagation(); e.dataTransfer.dropEffect = 'move';
      setHint(where(e).key);
    },
    onDrop: (e: React.DragEvent) => {
      if (!drag || (accept !== 'any' && drag.type !== accept)) return;
      e.preventDefault(); e.stopPropagation(); dropAt(where(e).t);
    },
  });
  const BAR = '#0a6ed1';

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSim(s0 => scan(s0, nets, 100)), 100);
    return () => clearInterval(t);
  }, [running, nets]);

  useEffect(() => {
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify({ nets, names })); } catch { /* storage unavailable */ }
  }, [nets, names]);
  const loadSaved = () => {
    try {
      const raw = window.localStorage.getItem(STORE_KEY + '-kept');
      if (!raw) return;
      const d = JSON.parse(raw) as { nets: Network[]; names: Record<string, string> };
      setRunning(false); setSim({ vals: {}, st: {} }); setNets(d.nets); setNames(d.names); setSel(null);
      nextId.current = Math.max(100, ...d.nets.flatMap(n => [n.id, ...n.coils.map(c => c.id), ...n.blocks.flat(2).map(c => c.id)])) + 1;
    } catch { /* ignore a damaged entry */ }
  };
  const keep = () => {
    try { window.localStorage.setItem(STORE_KEY + '-kept', JSON.stringify({ nets, names })); } catch { /* storage unavailable */ }
  };

  const wire = (on: boolean) => (running ? (on ? GREEN : IDLE) : INK);
  const dash = (on: boolean) => (running && !on ? '4 3' : undefined);
  const edit = (fn: (draft: Network[]) => void) => setNets(prev => { const d: Network[] = structuredClone(prev); fn(d); return d; });
  const targetNet = () => (sel ? sel.net : nets.length - 1);

  const addContact = (kind: ContactKind) => {
    const n = targetNet(); if (n < 0) return;
    const c = newContact(kind, newId());
    if (sel && sel.block !== undefined && sel.branch !== undefined) {
      const at = sel.el !== undefined ? sel.el + 1 : nets[n].blocks[sel.block][sel.branch].length;
      edit(d => { d[n].blocks[sel.block!][sel.branch!].splice(at, 0, c); });
      setSel({ net: n, block: sel.block, branch: sel.branch, el: at });
    } else {
      const b = nets[n].blocks.length;
      edit(d => { d[n].blocks.push([[c]]); });
      setSel({ net: n, block: b, branch: 0, el: 0 });
    }
  };
  const addBranch = () => {
    if (!sel || sel.block === undefined) return;
    const br = nets[sel.net].blocks[sel.block].length;
    edit(d => { d[sel.net].blocks[sel.block!].push([]); });
    setSel({ net: sel.net, block: sel.block, branch: br });
  };
  const addCoil = (kind: CoilKind) => {
    const n = targetNet(); if (n < 0) return;
    const i = nets[n].coils.length;
    edit(d => { d[n].coils.push({ id: newId(), kind, tag: 'Q0.2' }); });
    setSel({ net: n, coil: i });
  };
  const addNetwork = () => {
    edit(d => { d.push({ id: newId(), title: '', blocks: [], coils: [] }); });
    setSel({ net: nets.length });
  };
  const removeSelected = () => {
    if (!sel) return;
    edit(d => {
      const n = d[sel.net]; if (!n) return;
      if (sel.coil !== undefined) { n.coils.splice(sel.coil, 1); return; }
      if (sel.block === undefined || sel.branch === undefined) { d.splice(sel.net, 1); return; }
      const bl = n.blocks[sel.block];
      if (sel.el !== undefined) bl[sel.branch].splice(sel.el, 1); else bl.splice(sel.branch, 1);
      for (let i = bl.length - 1; i >= 0; i--) if (bl[i].length === 0 && (sel.el !== undefined || bl.length > 1)) bl.splice(i, 1);
      if (bl.length === 0) n.blocks.splice(sel.block, 1);
    });
    setSel(null);
  };
  const selContact = sel && sel.el !== undefined ? nets[sel.net]?.blocks[sel.block!]?.[sel.branch!]?.[sel.el] : undefined;
  const selCoil = sel && sel.coil !== undefined ? nets[sel.net]?.coils[sel.coil] : undefined;
  const setSelTag = (tag: string) => edit(d => {
    if (selContact) d[sel!.net].blocks[sel!.block!][sel!.branch!][sel!.el!].tag = tag;
    if (selCoil) d[sel!.net].coils[sel!.coil!].tag = tag;
  });
  const setSelTag2 = (tag: string) => edit(d => {
    if (selContact) d[sel!.net].blocks[sel!.block!][sel!.branch!][sel!.el!].tag2 = tag;
  });
  const setSelField = (key: 'a' | 'b' | 'out' | 'op', val: string) => edit(d => {
    if (!selContact) return;
    const c = d[sel!.net].blocks[sel!.block!][sel!.branch!][sel!.el!];
    if (key === 'a' || key === 'b') { const t = val.trim().toUpperCase(); c[key] = isWord(t) ? t : String(int16(parseInt(t, 10) || 0)); }
    else c[key] = val;
  });
  const opd = (x?: string) => (isWord(x) ? names[x as string] || (x as string) : String(numVal(x, {})));
  const setSelNum = (key: 'pt' | 'pv', val: number) => edit(d => {
    if (selContact) d[sel!.net].blocks[sel!.block!][sel!.branch!][sel!.el!][key] = Math.max(1, Math.min(999, Math.round(val) || 1));
  });
  const setSelKind = (k: string) => edit(d => {
    if (selContact) d[sel!.net].blocks[sel!.block!][sel!.branch!][sel!.el!].kind = k as ContactKind;
    if (selCoil) d[sel!.net].coils[sel!.coil!].kind = k as CoilKind;
  });
  const toggleRun = () => {
    if (running) setSim(s0 => { const o = { ...s0.vals }; OUTPUTS.forEach(q => { o[q] = false; }); return { vals: o, st: {} }; });
    setRunning(r => !r);
  };
  const setInput = (tag: string, on: boolean) => setVals(v => ({ ...v, [tag]: on }));
  const loadExample = (i: number) => { const ex = EXAMPLES[i]; if (!ex) return; setRunning(false); setSim({ vals: {}, st: {} }); setNets(ex.build()); setNames(DEFAULT_NAMES); setSel(null); };

  const label = (tag: string) => (
    <>
      <text x={48} y={12} textAnchor="middle" fontSize={11} fill="#0a4fb3" fontFamily={UI}>%{tag}</text>
      <text x={48} y={25} textAnchor="middle" fontSize={11} fill={INK} fontFamily={UI}>&quot;{names[tag] || tag}&quot;</text>
    </>
  );
  const selBox = (on: boolean) => on && <rect x={1} y={1} width={94} height={ROW - 2} fill="rgba(10,110,209,0.08)" stroke="#0a6ed1" strokeDasharray="3 2" />;

  const toolBtn: React.CSSProperties = { border: '1px solid #b8c2cc', background: '#fdfdfd', borderRadius: 2, padding: '3px 9px', fontSize: 12.5, fontFamily: 'Consolas, monospace', cursor: 'pointer', color: INK, whiteSpace: 'nowrap' };
  const th: React.CSSProperties = { textAlign: 'left', padding: '4px 6px', background: '#dfe6ee', borderBottom: '1px solid #b8c2cc', fontWeight: 600 };
  const td: React.CSSProperties = { padding: '3px 6px', borderBottom: '1px solid #e6eaee' };

  return (
    <div style={{ border: '1px solid #8b99a8', fontFamily: UI, fontSize: 12.5, color: INK, background: '#f0f3f6', userSelect: 'none' }}>
      {/* Title bar */}
      <div style={{ background: '#4a5a6a', color: '#fff', padding: '6px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5 }}>
        <span>PLC_1 [CPU 1214C DC/DC/DC] &nbsp;▸&nbsp; Program blocks &nbsp;▸&nbsp; <strong>Main [OB1]</strong></span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 10, height: 10, borderRadius: 5, background: running ? '#3adb4a' : '#f2b01e', display: 'inline-block' }} />
          {running ? 'RUN — monitoring on' : 'STOP — offline'}
        </span>
      </div>

      {/* Toolbar: instructions */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, padding: '6px 8px', background: '#e8edf2', borderBottom: '1px solid #b8c2cc', alignItems: 'center' }}>
        <button style={toolBtn} title="Normally open contact" {...dragSrc({ type: 'contact', kind: 'NO' })} onClick={() => addContact('NO')}>─┤ ├─</button>
        <button style={toolBtn} title="Normally closed contact" {...dragSrc({ type: 'contact', kind: 'NC' })} onClick={() => addContact('NC')}>─┤/├─</button>
        <button style={toolBtn} title="Positive edge: on for one scan when the operand changes from 0 to 1" {...dragSrc({ type: 'contact', kind: 'P' })} onClick={() => addContact('P')}>─┤P├─</button>
        <button style={toolBtn} title="Negative edge: on for one scan when the operand changes from 1 to 0" {...dragSrc({ type: 'contact', kind: 'N' })} onClick={() => addContact('N')}>─┤N├─</button>
        <button style={toolBtn} title="On-delay timer" {...dragSrc({ type: 'contact', kind: 'TON' })} onClick={() => addContact('TON')}>TON</button>
        <button style={toolBtn} title="Off-delay timer" {...dragSrc({ type: 'contact', kind: 'TOF' })} onClick={() => addContact('TOF')}>TOF</button>
        <button style={toolBtn} title="Pulse timer" {...dragSrc({ type: 'contact', kind: 'TP' })} onClick={() => addContact('TP')}>TP</button>
        <button style={toolBtn} title="Retentive on-delay timer: time accumulates until reset" {...dragSrc({ type: 'contact', kind: 'TONR' })} onClick={() => addContact('TONR')}>TONR</button>
        <button style={toolBtn} title="Up counter" {...dragSrc({ type: 'contact', kind: 'CTU' })} onClick={() => addContact('CTU')}>CTU</button>
        <button style={toolBtn} title="Down counter" {...dragSrc({ type: 'contact', kind: 'CTD' })} onClick={() => addContact('CTD')}>CTD</button>
        <button style={toolBtn} title="Up-down counter" {...dragSrc({ type: 'contact', kind: 'CTUD' })} onClick={() => addContact('CTUD')}>CTUD</button>
        <button style={toolBtn} title="Compare two integers; conducts when the comparison is true" {...dragSrc({ type: 'contact', kind: 'CMP' })} onClick={() => addContact('CMP')}>CMP</button>
        <button style={toolBtn} title="Copy a value to a word tag while the input is on" {...dragSrc({ type: 'contact', kind: 'MOVE' })} onClick={() => addContact('MOVE')}>MOVE</button>
        <button style={toolBtn} title="Add two integers" {...dragSrc({ type: 'contact', kind: 'ADD' })} onClick={() => addContact('ADD')}>ADD</button>
        <button style={toolBtn} title="Subtract" {...dragSrc({ type: 'contact', kind: 'SUB' })} onClick={() => addContact('SUB')}>SUB</button>
        <button style={toolBtn} title="Multiply" {...dragSrc({ type: 'contact', kind: 'MUL' })} onClick={() => addContact('MUL')}>MUL</button>
        <button style={toolBtn} title="Divide (integer division; no result when dividing by zero)" {...dragSrc({ type: 'contact', kind: 'DIV' })} onClick={() => addContact('DIV')}>DIV</button>
        <button style={toolBtn} title="Assignment (output coil)" {...dragSrc({ type: 'coil', kind: '=' })} onClick={() => addCoil('=')}>─( )─</button>
        <button style={toolBtn} title="Set output" {...dragSrc({ type: 'coil', kind: 'S' })} onClick={() => addCoil('S')}>─(S)─</button>
        <button style={toolBtn} title="Reset output" {...dragSrc({ type: 'coil', kind: 'R' })} onClick={() => addCoil('R')}>─(R)─</button>
        <button style={{ ...toolBtn, opacity: sel && sel.block !== undefined ? 1 : 0.45 }} title="Open a parallel branch in the selected block" onClick={addBranch}>↳ Branch</button>
        <span style={{ width: 1, height: 20, background: '#b8c2cc', margin: '0 3px' }} />
        <button style={toolBtn} onClick={addNetwork}>+ Network</button>
        <button style={{ ...toolBtn, opacity: sel ? 1 : 0.45 }} onClick={removeSelected}>✕ Delete</button>
        <select style={{ ...toolBtn, maxWidth: 150 }} value="" title="Replace the program with a ready-made example" aria-label="Load an example program"
          onChange={e => { if (e.target.value !== '') loadExample(Number(e.target.value)); }}>
          <option value="">↺ Examples…</option>
          {EXAMPLES.map((ex, i) => <option key={ex.name} value={i}>{ex.name}</option>)}
        </select>
        <button style={toolBtn} title="Save this program in the browser" onClick={keep}>💾 Save</button>
        <button style={toolBtn} title="Open the program saved in this browser" onClick={loadSaved}>📂 Open saved</button>
        <span style={{ flex: 1 }} />
        <button onClick={toggleRun} style={{ ...toolBtn, fontFamily: UI, fontWeight: 700, color: '#fff', border: 'none', padding: '5px 14px', background: running ? '#c0392b' : '#1f8f2e' }}>
          {running ? '■ STOP' : '▶ Download and RUN'}
        </button>
      </div>

      {/* Properties of the selected instruction */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 10px', alignItems: 'center', padding: '5px 10px', background: '#f7f9fb', borderBottom: '1px solid #cfd6dd', minHeight: 30 }}>
        {selContact && isNum(selContact.kind) ? (
          <>
            <datalist id="lad-words">{WORDS.map(t => <option key={t} value={t}>{names[t]}</option>)}</datalist>
            <strong>{selContact.kind === 'CMP' ? 'Compare (Int)' : selContact.kind === 'MOVE' ? 'MOVE' : 'Math (Int)'}</strong>
            <label>{selContact.kind === 'MOVE' ? 'IN' : 'IN1'}&nbsp;<input key={`a${selContact.id}${selContact.a}`} list="lad-words" defaultValue={selContact.a} onBlur={e => setSelField('a', e.target.value)} onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }} style={{ width: 70 }} /></label>
            {selContact.kind === 'CMP' && (
              <select aria-label="Comparison" value={selContact.op || '=='} onChange={e => setSelField('op', e.target.value)}>{CMP_OPS.map(o => <option key={o} value={o}>{o}</option>)}</select>
            )}
            {MATH.includes(selContact.kind) && (
              <select aria-label="Operation" value={selContact.kind} onChange={e => setSelKind(e.target.value)}>{MATH.map(k => <option key={k} value={k}>{k}</option>)}</select>
            )}
            {selContact.kind !== 'MOVE' && (
              <label>IN2&nbsp;<input key={`b${selContact.id}${selContact.b}`} list="lad-words" defaultValue={selContact.b} onBlur={e => setSelField('b', e.target.value)} onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }} style={{ width: 70 }} /></label>
            )}
            {selContact.kind !== 'CMP' && (
              <label>OUT&nbsp;<select value={selContact.out || 'MW10'} onChange={e => setSelField('out', e.target.value)}>{WORDS.map(t => <option key={t} value={t}>%{t} &quot;{names[t]}&quot;</option>)}</select></label>
            )}
            <span style={{ color: '#5b6875' }}>Type a word tag (MW10–MW16) or a number.</span>
          </>
        ) : selContact || selCoil ? (
          <>
            <strong>{selCoil ? 'Coil' : isBox(selContact!.kind) ? 'Box' : 'Contact'}</strong>
            {!(selContact && PLAIN_TIMERS.includes(selContact.kind)) && (
              <label>{selContact?.kind === 'CTD' ? 'Load (LD)' : selContact && isBox(selContact.kind) ? 'Reset (R)' : 'Operand'}&nbsp;
                <select value={(selContact || selCoil)!.tag} onChange={e => setSelTag(e.target.value)}>
                  {(selContact ? ALL_TAGS : [...OUTPUTS, ...MEMORY]).map(t => <option key={t} value={t}>%{t} &quot;{names[t]}&quot;</option>)}
                </select>
              </label>
            )}
            <label>Type&nbsp;
              <select value={(selContact || selCoil)!.kind} onChange={e => setSelKind(e.target.value)}>
                {selCoil
                  ? [<option key="=" value="=">Assignment ( )</option>, <option key="S" value="S">Set (S)</option>, <option key="R" value="R">Reset (R)</option>]
                  : isBox(selContact!.kind)
                    ? BOXES.map(k => <option key={k} value={k}>{k}</option>)
                    : [<option key="NO" value="NO">Normally open</option>, <option key="NC" value="NC">Normally closed</option>, <option key="P" value="P">Positive edge (P)</option>, <option key="N" value="N">Negative edge (N)</option>]}
              </select>
            </label>
            {selContact && TIMERS.includes(selContact.kind) && (
              <label>PT (s)&nbsp;<input type="number" min={1} max={999} value={selContact.pt ?? 3} onChange={e => setSelNum('pt', Number(e.target.value))} style={{ width: 60 }} /></label>
            )}
            {selContact?.kind === 'CTUD' && (
              <label>Count down (CD)&nbsp;
                <select value={selContact.tag2 || 'I0.2'} onChange={e => setSelTag2(e.target.value)}>
                  {ALL_TAGS.map(t => <option key={t} value={t}>%{t} &quot;{names[t]}&quot;</option>)}
                </select>
              </label>
            )}
            {selContact && ['CTU', 'CTD', 'CTUD'].includes(selContact.kind) && (
              <label>PV&nbsp;<input type="number" min={1} max={999} value={selContact.pv ?? 3} onChange={e => setSelNum('pv', Number(e.target.value))} style={{ width: 60 }} /></label>
            )}
          </>
        ) : (
          <span style={{ color: '#5b6875' }}>Click a contact, a coil or a branch to select it, then use the instruction buttons above.</span>
        )}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'stretch' }}>
        {/* Networks */}
        <div style={{ flex: '4 1 430px', minWidth: 0, background: '#fff', borderRight: '1px solid #cfd6dd' }}>
          {nets.map((n, ni) => {
            const rlo = netRlo(n, vals, st);
            let pin = true;
            return (
              <div key={n.id} style={{ borderBottom: '1px solid #cfd6dd', boxShadow: hint === `n:${ni}` ? `inset 0 0 0 2px ${BAR}` : undefined }}
                {...dropZone('any', () => ({ t: { net: ni }, key: `n:${ni}` }))}>
                <div onClick={() => setSel({ net: ni })} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 8px', cursor: 'pointer', background: sel?.net === ni && sel.block === undefined && sel.coil === undefined ? '#cfe2f7' : '#dfe6ee', borderBottom: '1px solid #cfd6dd' }}>
                  <span style={{ fontSize: 10 }}>▼</span>
                  <strong>Network {ni + 1}:</strong>
                  <input value={n.title} placeholder="Network title" onClick={e => e.stopPropagation()} onChange={e => edit(d => { d[ni].title = e.target.value; })}
                    style={{ flex: 1, border: 'none', background: 'transparent', fontFamily: UI, fontSize: 12.5, color: '#27496d', outline: 'none', userSelect: 'text' }} />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', padding: '8px 10px 12px', overflowX: 'auto' }}>
                  <div style={{ width: 3, flexShrink: 0, alignSelf: 'stretch', minHeight: ROW, background: running ? GREEN : INK }} />
                  {n.blocks.map((bl, bi) => {
                    const blockIn = pin; const out = blockIn && blockOk(bl, vals, st); pin = out;
                    return (
                      <div key={bi} style={{ display: 'flex', alignItems: 'flex-start', flexShrink: 0 }}>
                        <svg width={12} height={ROW}><line x1={0} y1={WIRE_Y} x2={12} y2={WIRE_Y} stroke={wire(blockIn)} strokeWidth={2} strokeDasharray={dash(blockIn)} /></svg>
                        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
                          {bl.length > 1 && <>
                            <div style={{ position: 'absolute', left: 0, top: WIRE_Y, width: 2, height: (bl.length - 1) * ROW, background: wire(blockIn) }} />
                            <div style={{ position: 'absolute', right: 0, top: WIRE_Y, width: 2, height: (bl.length - 1) * ROW, background: wire(out) }} />
                          </>}
                          {bl.map((br, ri) => {
                            let p = blockIn;
                            const brSel = sel?.net === ni && sel.block === bi && sel.branch === ri;
                            return (
                              <div key={ri} onClick={() => setSel({ net: ni, block: bi, branch: ri })}
                                {...dropZone('contact', () => ({ t: { net: ni, block: bi, branch: ri, el: br.length }, key: `b:${ni}:${bi}:${ri}` }))}
                                style={{ display: 'flex', height: ROW, cursor: 'pointer', background: hint === `b:${ni}:${bi}:${ri}` ? 'rgba(10,110,209,0.16)' : brSel && sel?.el === undefined ? 'rgba(10,110,209,0.07)' : undefined }}>
                                {br.map((c, ei) => {
                                  const inP = p; const outP = inP && conducts(c, vals, st); p = outP;
                                  const isSel = brSel && sel?.el === ei;
                                  const pick = (e: React.MouseEvent) => { e.stopPropagation(); setSel({ net: ni, block: bi, branch: ri, el: ei }); };
                                  const side = (e: React.DragEvent) => { const r = e.currentTarget.getBoundingClientRect(); return e.clientX < r.left + r.width / 2 ? 'L' : 'R'; };
                                  const wrap = {
                                    ...dragSrc({ type: 'contact', id: c.id }),
                                    ...dropZone('contact', e => { const sd = side(e); return { t: { net: ni, block: bi, branch: ri, el: sd === 'L' ? ei : ei + 1 }, key: `c:${c.id}:${sd}` }; }),
                                    style: {
                                      cursor: 'grab', flexShrink: 0, opacity: drag?.id === c.id ? 0.35 : 1,
                                      boxShadow: hint === `c:${c.id}:L` ? `inset 3px 0 0 ${BAR}` : hint === `c:${c.id}:R` ? `inset -3px 0 0 ${BAR}` : undefined,
                                    } as React.CSSProperties,
                                  };
                                  if (c.kind === 'CMP') {
                                    return (
                                      <div key={c.id} {...wrap}><svg width={96} height={ROW} style={{ display: 'block' }} onClick={pick}>
                                        {selBox(isSel)}
                                        <text x={48} y={25} textAnchor="middle" fontSize={11} fill={INK} fontFamily={UI}>{opd(c.a)}{running && isWord(c.a) ? ` (${numVal(c.a, words)})` : ''}</text>
                                        <line x1={0} y1={WIRE_Y} x2={32} y2={WIRE_Y} stroke={wire(inP)} strokeWidth={2} strokeDasharray={dash(inP)} />
                                        <line x1={32} y1={WIRE_Y - 12} x2={32} y2={WIRE_Y + 12} stroke={wire(outP)} strokeWidth={2.5} />
                                        <line x1={64} y1={WIRE_Y - 12} x2={64} y2={WIRE_Y + 12} stroke={wire(outP)} strokeWidth={2.5} />
                                        <text x={48} y={WIRE_Y} textAnchor="middle" fontSize={14} fontWeight={700} fill={wire(outP)} fontFamily="Consolas, 'Courier New', monospace">{c.op || '=='}</text>
                                        <text x={48} y={WIRE_Y + 11} textAnchor="middle" fontSize={8.5} fill="#5b6875" fontFamily={UI}>Int</text>
                                        <line x1={64} y1={WIRE_Y} x2={96} y2={WIRE_Y} stroke={wire(outP)} strokeWidth={2} strokeDasharray={dash(outP)} />
                                        <text x={48} y={WIRE_Y + 30} textAnchor="middle" fontSize={11} fill={INK} fontFamily={UI}>{opd(c.b)}{running && isWord(c.b) ? ` (${numVal(c.b, words)})` : ''}</text>
                                      </svg></div>
                                    );
                                  }
                                  if (isNum(c.kind)) {
                                    const expr = c.kind === 'MOVE' ? `IN  ${opd(c.a)}` : `${opd(c.a)} ${MATH_SIGN[c.kind]} ${opd(c.b)}`;
                                    return (
                                      <div key={c.id} {...wrap}><svg width={132} height={ROW} style={{ display: 'block' }} onClick={pick}>
                                        {isSel && <rect x={1} y={1} width={130} height={ROW - 2} fill="rgba(10,110,209,0.08)" stroke="#0a6ed1" strokeDasharray="3 2" />}
                                        <line x1={0} y1={WIRE_Y} x2={18} y2={WIRE_Y} stroke={wire(inP)} strokeWidth={2} strokeDasharray={dash(inP)} />
                                        <rect x={18} y={18} width={96} height={64} fill="#f4f7fa" stroke={running && outP ? GREEN : INK} strokeWidth={1.5} />
                                        <text x={66} y={31} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={INK} fontFamily={UI}>{c.kind}{c.kind === 'MOVE' ? '' : ' Int'}</text>
                                        <text x={22} y={WIRE_Y + 4} fontSize={10} fill={INK} fontFamily={UI}>EN</text>
                                        <text x={110} y={WIRE_Y + 4} textAnchor="end" fontSize={10} fill={INK} fontFamily={UI}>ENO</text>
                                        <text x={22} y={62} fontSize={9.5} fill={INK} fontFamily={UI}>{expr}</text>
                                        <text x={22} y={76} fontSize={9.5} fill={running ? GREEN : '#0a4fb3'} fontFamily={UI}>→ {opd(c.out)}{running ? ` = ${numVal(c.out, words)}` : ''}</text>
                                        <line x1={114} y1={WIRE_Y} x2={132} y2={WIRE_Y} stroke={wire(outP)} strokeWidth={2} strokeDasharray={dash(outP)} />
                                      </svg></div>
                                    );
                                  }
                                  if (isBox(c.kind)) {
                                    const bs = st[c.id];
                                    const timer = TIMERS.includes(c.kind);
                                    const line3 = c.kind === 'TONR' ? `R %${c.tag}  PT ${c.pt ?? 3}s` : timer ? `PT T#${c.pt ?? 3}s` : c.kind === 'CTD' ? `LD %${c.tag}` : c.kind === 'CTUD' ? `CD %${c.tag2 || 'I0.2'}  R %${c.tag}` : `R %${c.tag}`;
                                    return (
                                      <div key={c.id} {...wrap}><svg width={132} height={ROW} style={{ display: 'block' }} onClick={pick}>
                                        {isSel && <rect x={1} y={1} width={130} height={ROW - 2} fill="rgba(10,110,209,0.08)" stroke="#0a6ed1" strokeDasharray="3 2" />}
                                        <text x={66} y={12} textAnchor="middle" fontSize={11} fill="#0a4fb3" fontFamily={UI}>%DB{c.id}</text>
                                        <line x1={0} y1={WIRE_Y} x2={22} y2={WIRE_Y} stroke={wire(inP)} strokeWidth={2} strokeDasharray={dash(inP)} />
                                        <rect x={22} y={18} width={88} height={64} fill="#f4f7fa" stroke={running && outP ? GREEN : INK} strokeWidth={1.5} />
                                        <text x={66} y={31} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={INK} fontFamily={UI}>{c.kind}</text>
                                        <text x={27} y={WIRE_Y + 4} fontSize={10.5} fill={INK} fontFamily={UI}>{timer ? 'IN' : c.kind === 'CTD' ? 'CD' : 'CU'}</text>
                                        <text x={105} y={WIRE_Y + 4} textAnchor="end" fontSize={10.5} fill={INK} fontFamily={UI}>Q</text>
                                        <text x={27} y={62} fontSize={c.kind === 'CTUD' || c.kind === 'TONR' ? 9 : 10.5} fill={INK} fontFamily={UI}>{line3}</text>
                                        <text x={27} y={76} fontSize={10.5} fill={running ? GREEN : '#5b6875'} fontFamily="Consolas, monospace">
                                          {timer ? `ET ${(((bs?.et) ?? 0) / 1000).toFixed(1)}s` : `CV ${bs?.cv ?? 0} / PV ${c.pv ?? 3}`}
                                        </text>
                                        <line x1={110} y1={WIRE_Y} x2={132} y2={WIRE_Y} stroke={wire(outP)} strokeWidth={2} strokeDasharray={dash(outP)} />
                                      </svg></div>
                                    );
                                  }
                                  return (
                                    <div key={c.id} {...wrap}><svg width={96} height={ROW} style={{ display: 'block' }} onClick={pick}>
                                      {selBox(isSel)}
                                      {label(c.tag)}
                                      <line x1={0} y1={WIRE_Y} x2={38} y2={WIRE_Y} stroke={wire(inP)} strokeWidth={2} strokeDasharray={dash(inP)} />
                                      <line x1={38} y1={WIRE_Y - 12} x2={38} y2={WIRE_Y + 12} stroke={wire(outP)} strokeWidth={2.5} />
                                      <line x1={58} y1={WIRE_Y - 12} x2={58} y2={WIRE_Y + 12} stroke={wire(outP)} strokeWidth={2.5} />
                                      {c.kind === 'NC' && <line x1={42} y1={WIRE_Y + 10} x2={54} y2={WIRE_Y - 10} stroke={wire(outP)} strokeWidth={2} />}
                                      {(c.kind === 'P' || c.kind === 'N') && <text x={48} y={WIRE_Y + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={wire(outP)} fontFamily={UI}>{c.kind}</text>}
                                      <line x1={58} y1={WIRE_Y} x2={96} y2={WIRE_Y} stroke={wire(outP)} strokeWidth={2} strokeDasharray={dash(outP)} />
                                    </svg></div>
                                  );
                                })}
                                {br.length === 0 && <span style={{ alignSelf: 'center', padding: '14px 12px 0', color: '#8a96a3', fontStyle: 'italic' }}>empty branch — add a contact</span>}
                                <div style={{ flex: 1, minWidth: 8, borderTop: `2px ${running && !p ? 'dashed' : 'solid'} ${br.length ? wire(p) : '#c5ccd3'}`, marginTop: WIRE_Y - 1 }} />
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                  <div style={{ flex: 1, minWidth: 24, borderTop: `2px ${running && !rlo ? 'dashed' : 'solid'} ${wire(rlo)}`, marginTop: WIRE_Y - 1 }} />
                  <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
                    {n.coils.length > 1 && <div style={{ position: 'absolute', left: 0, top: WIRE_Y, width: 2, height: (n.coils.length - 1) * ROW, background: wire(rlo) }} />}
                    {n.coils.map((c, ci) => {
                      const isSel = sel?.net === ni && sel.coil === ci;
                      const col = running ? (c.kind === '=' ? (rlo ? GREEN : IDLE) : (vals[c.tag] ? GREEN : IDLE)) : INK;
                      return (
                        <div key={c.id} {...dragSrc({ type: 'coil', id: c.id })}
                          {...dropZone('coil', e => { const r = e.currentTarget.getBoundingClientRect(); const top = e.clientY < r.top + r.height / 2; return { t: { net: ni, coil: top ? ci : ci + 1 }, key: `k:${c.id}:${top ? 'T' : 'B'}` }; })}
                          style={{ cursor: 'grab', opacity: drag?.id === c.id ? 0.35 : 1, boxShadow: hint === `k:${c.id}:T` ? `inset 0 3px 0 ${BAR}` : hint === `k:${c.id}:B` ? `inset 0 -3px 0 ${BAR}` : undefined }}>
                        <svg width={96} height={ROW} style={{ display: 'block' }} onClick={() => setSel({ net: ni, coil: ci })}>
                          {selBox(isSel)}
                          {label(c.tag)}
                          <line x1={0} y1={WIRE_Y} x2={38} y2={WIRE_Y} stroke={wire(rlo)} strokeWidth={2} strokeDasharray={dash(rlo)} />
                          <path d={`M44,${WIRE_Y - 12} Q34,${WIRE_Y} 44,${WIRE_Y + 12}`} fill="none" stroke={col} strokeWidth={2.5} />
                          <path d={`M52,${WIRE_Y - 12} Q62,${WIRE_Y} 52,${WIRE_Y + 12}`} fill="none" stroke={col} strokeWidth={2.5} />
                          {c.kind !== '=' && <text x={48} y={WIRE_Y + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={col} fontFamily={UI}>{c.kind}</text>}
                          <line x1={58} y1={WIRE_Y} x2={96} y2={WIRE_Y} stroke={wire(rlo)} strokeWidth={2} strokeDasharray={dash(rlo)} />
                        </svg></div>
                      );
                    })}
                    {n.coils.length === 0 && <span style={{ padding: '30px 10px 0', color: '#8a96a3', fontStyle: 'italic', whiteSpace: 'nowrap' }}>no coil</span>}
                  </div>
                  <div style={{ width: 3, flexShrink: 0, alignSelf: 'stretch', minHeight: ROW, background: INK }} />
                </div>
              </div>
            );
          })}
          {nets.length === 0 && <div style={{ padding: 20, color: '#5b6875' }}>The block is empty. Click “+ Network” to start.</div>}
        </div>

        {/* PLC tags */}
        <div style={{ flex: '1 1 250px', minWidth: 0, background: '#fff' }}>
          <div style={{ padding: '5px 8px', background: '#4a5a6a', color: '#fff', fontWeight: 600 }}>PLC tags</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, tableLayout: 'fixed' }}>
            <thead><tr><th style={th}>Name</th><th style={{ ...th, width: 84 }}>Address</th><th style={{ ...th, width: 66 }}>Value</th></tr></thead>
            <tbody>
              {ALL_TAGS.map(t => (
                <tr key={t}>
                  <td style={td}><input value={names[t] || ''} onChange={e => setNames(nm => ({ ...nm, [t]: e.target.value.replace(/\s/g, '_') }))} style={{ width: '100%', border: 'none', background: 'transparent', fontFamily: UI, fontSize: 12, outline: 'none', userSelect: 'text' }} /></td>
                  <td style={{ ...td, color: '#0a4fb3' }}>%{t}</td>
                  <td style={{ ...td, fontFamily: 'Consolas, monospace', fontWeight: 700, color: vals[t] ? GREEN : '#7a8794' }}>{vals[t] ? 'TRUE' : 'FALSE'}</td>
                </tr>
              ))}
              {WORDS.map(t => (
                <tr key={t}>
                  <td style={td}><input value={names[t] || ''} aria-label={`Name of ${t}`} onChange={e => setNames(nm => ({ ...nm, [t]: e.target.value.replace(/\s/g, '_') }))} style={{ width: '100%', border: 'none', background: 'transparent', fontFamily: UI, fontSize: 12, color: INK, outline: 'none' }} /></td>
                  <td style={{ ...td, color: '#0a4fb3' }}>%{t} <span style={{ color: '#7a8794' }}>Int</span></td>
                  <td style={td}><input type="number" aria-label={`Value of ${t}`} title="Modify value" value={words[t] ?? 0} onChange={e => setWord(t, Number(e.target.value))} style={{ width: '100%', boxSizing: 'border-box', fontFamily: 'Consolas, monospace', fontWeight: 700, color: running ? GREEN : '#7a8794', border: '1px solid #d0d7de', borderRadius: 2, padding: '0 3px' }} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Simulator */}
      <div style={{ borderTop: '1px solid #8b99a8', background: '#e8edf2', padding: '8px 10px', display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center' }}>
        <strong>Simulator</strong>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ color: '#5b6875' }}>Inputs</span>
          {INPUTS.map(t => {
            const mom = MOMENTARY.includes(t);
            const handlers = mom
              ? { onPointerDown: () => setInput(t, true), onPointerUp: () => setInput(t, false), onPointerLeave: () => setInput(t, false) }
              : { onClick: () => setInput(t, !vals[t]) };
            return (
              <button key={t} {...handlers} title={mom ? 'Push button: on while pressed' : 'Switch: click to toggle'}
                style={{ ...toolBtn, fontFamily: UI, minWidth: 86, background: vals[t] ? '#d9f5dc' : '#fdfdfd', borderColor: vals[t] ? GREEN : '#b8c2cc', touchAction: 'none' }}>
                <div style={{ fontSize: 10.5, color: '#0a4fb3' }}>%{t} {mom ? '(push)' : '(switch)'}</div>
                <div style={{ fontWeight: 600 }}>{names[t]}</div>
              </button>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ color: '#5b6875' }}>Outputs</span>
          {OUTPUTS.map(t => (
            <span key={t} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 14, height: 14, borderRadius: 7, border: '1px solid #6b7783', background: vals[t] ? '#3adb4a' : '#c9d0d7', boxShadow: vals[t] ? '0 0 6px #3adb4a' : 'none' }} />
              <span>{names[t]}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Exercises */}
      <div style={{ borderTop: '1px solid #cfd6dd', background: '#fff', padding: '8px 12px', lineHeight: 1.6, userSelect: 'text' }}>
        <strong>Drag and drop:</strong> drag an instruction to move it within a network or to another network; drag a toolbar button onto a rung to insert it there. <br /><strong>Try it:</strong>  1) Run the example and press Start_PB, then Stop_PB. &nbsp;2) Add a network that lights Alarm_Lamp while the motor is <em>not</em> running. &nbsp;3) Let Sensor_1 start the motor as well: add a parallel branch. &nbsp;4) Rebuild network 1 with a Set coil and a Reset coil. &nbsp;5) Put a TON with PT 3 s in front of Run_Lamp. &nbsp;6) Count presses of Start_PB with a CTU and light Alarm_Lamp at 3; reset with Switch_1. &nbsp;7) Use a TONR to total the running time of the motor. &nbsp;8) Load “Count with ADD”, then remove the P contact and watch Count run away: ADD executes on every scan while its input is on.
      </div>
    </div>
  );
}
