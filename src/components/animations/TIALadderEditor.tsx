'use client';

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  type ContactKind,
  type CoilKind,
  type Words,
  type Sim,
  type Drag,
  type Network,
  type Sel,
  type Vals,
  type Tag,
  type TagType,
  type TagArea,
  type Project,
  type InstructionDefaults,
  BOXES,
  TIMERS,
  PLAIN_TIMERS,
  isBox,
  MATH,
  MATH_SIGN,
  CMP_OPS,
  isNum,
  isWord,
  int16,
  numVal,
  newContact,
  findSel,
  applyDrop,
  MOMENTARY,
  EXAMPLES,
  conducts,
  blockOk,
  netRlo,
  scan,
  normAddr,
  fmtAddr,
  parseAddr,
  validateTags,
  nextFreeAddress,
  nextTagName,
  defaultTags,
  defaultProject,
  getOb1,
  migrateToProject,
  maxProjectNodeId,
} from './ladderCore';
import LadderTasks from './LadderTasks';
import { compileProject, type CompileMessage } from './ladderCompile';
import { MACHINES, type Machine } from './machines';
import { acknowledgeAll, trackAlarms, type AlarmEntry } from './hmi';
import type { MachineBase } from './machineModels';

/* Ladder editor and simulator styled after the TIA Portal project view.
   Model: Project -> Tags + Blocks (M1: Main [OB1]).
   A network is a series of blocks; a block is a set of parallel branches;
   a branch is a series of contacts. All coils of a network are driven by
   the same result of logic operation (RLO). */

const STORE_KEY = 'plc-textbook-ladder';
const GREEN = '#1fa32a';
const IDLE = '#3b6fd4';
const INK = '#1b1b1b';
const BAR = '#0a6ed1';
const ROW = 88;
const WIRE_Y = 44;
const UI = '"Segoe UI", Tahoma, Arial, sans-serif';

type ActiveView = 'block' | 'tags';
/* The PLC and the machine it controls advance together, scan by scan. */
type World = Sim & { plant?: MachineBase; alarms?: AlarmEntry[]; /** Buttons let go since the last scan. */ released?: Vals };
const SCAN_MS = 100;

/* One scan of the station: read the sensors, run the program, move the machine. */
function stationScan(w: World, nets: Network[], m: Machine | null): World {
  /* A released button takes effect after this scan, so even a very short tap is seen once. */
  const letGo = w.released;
  const finish = (next: World): World => (letGo ? { ...next, vals: { ...next.vals, ...letGo } } : next);
  if (!m) return finish(scan(w, nets, SCAN_MS));
  const before = w.plant ?? m.init();
  const { bits, words } = m.read(before);
  const plc = scan({ ...w, vals: { ...w.vals, ...bits }, words: { ...w.words, ...words } }, nets, SCAN_MS);
  const plant = m.step(before, plc.vals, SCAN_MS);
  const alarms = m.alarms ? trackAlarms(w.alarms ?? [], m.alarms, plc.vals, plant.t) : undefined;
  return finish({ ...plc, plant, alarms });
}
/* After a pause (hidden tab, slow machine) catch up at most this many scans. */
const MAX_CATCH_UP = 20;

function rewireNetworks(nets: Network[], fromAddr: string, toAddr: string, type: TagType): Network[] {
  return nets.map(n => ({
    ...n,
    blocks: n.blocks.map(bl =>
      bl.map(br =>
        br.map(c => {
          if (type === 'Int') {
            return {
              ...c,
              a: c.a !== undefined && normAddr(c.a) === fromAddr ? toAddr : c.a,
              b: c.b !== undefined && normAddr(c.b) === fromAddr ? toAddr : c.b,
              out: c.out !== undefined && normAddr(c.out) === fromAddr ? toAddr : c.out,
            };
          }
          return {
            ...c,
            tag: c.tag && normAddr(c.tag) === fromAddr ? toAddr : c.tag,
            tag2: c.tag2 && normAddr(c.tag2) === fromAddr ? toAddr : c.tag2,
          };
        }),
      ),
    ),
    coils: type === 'Bool'
      ? n.coils.map(c => (normAddr(c.tag) === fromAddr ? { ...c, tag: toAddr } : c))
      : n.coils,
  }));
}

/* Draws a network again only when something shown in it changed. `deps` must hold
   everything the drawing and its event handlers read; `signals` is the live state. */
const NetworkView = memo(
  function NetworkView({ draw }: { deps: readonly unknown[]; signals: string; draw: () => React.ReactNode }) {
    return <>{draw()}</>;
  },
  (a, b) => a.signals === b.signals && a.deps.length === b.deps.length && a.deps.every((d, i) => Object.is(d, b.deps[i])),
);

/* The signal states and values a network displays, as one comparable string. */
function networkSignals(n: Network, vals: Vals, st: Sim['st'], words: Words): string {
  let key = '';
  for (const c of n.blocks.flat(2)) {
    key += isNum(c.kind)
      ? `${numVal(c.a, words)},${numVal(c.b, words)},${numVal(c.out, words)},${st[c.id]?.q ? 1 : 0};`
      : isBox(c.kind)
        ? `${st[c.id]?.q ? 1 : 0},${st[c.id]?.et ?? 0},${st[c.id]?.cv ?? 0};`
        : `${vals[normAddr(c.tag)] ? 1 : 0}${st[c.id]?.q ? 1 : 0};`;
  }
  for (const c of n.coils) key += vals[normAddr(c.tag)] ? '1' : '0';
  return key;
}

function TreeFolderIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d="M1.5 3.5h4.2l1.3 1.5h7.5v8h-13v-9.5z" fill="#d8e2ec" stroke="#5b6b7c" strokeWidth="1.2" />
    </svg>
  );
}

function TreeCpuIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect x="2" y="2" width="12" height="12" rx="1.5" fill="#d9e6f5" stroke="#2f5d90" strokeWidth="1.2" />
      <rect x="4.5" y="4.5" width="7" height="4" fill="#2f5d90" />
      <circle cx="5.2" cy="11" r="1" fill="#1fa32a" />
      <circle cx="8" cy="11" r="1" fill="#5b6b7c" />
    </svg>
  );
}

function TreeBlockBadge({ kind }: { kind: string }) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: 'inline-block',
        fontSize: 9.5,
        fontWeight: 700,
        fontFamily: 'Consolas, monospace',
        padding: '0 3px',
        borderRadius: 2,
        background: '#7b4397',
        color: '#fff',
        lineHeight: '14px',
        flexShrink: 0,
      }}
    >
      {kind}
    </span>
  );
}

function TreeTagIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect x="1.5" y="2.5" width="13" height="11" rx="1" fill="#fff" stroke="#2f5d90" strokeWidth="1.2" />
      <line x1="1.5" y1="6" x2="14.5" y2="6" stroke="#2f5d90" strokeWidth="1" />
      <line x1="6.5" y1="6" x2="6.5" y2="13.5" stroke="#9fb1c3" strokeWidth="1" />
    </svg>
  );
}

export default function TIALadderEditor({ withPlant = false }: { withPlant?: boolean }) {
  const [project, setProject] = useState<Project>(defaultProject);
  const [activeView, setActiveView] = useState<ActiveView>('block');
  const [activeBlockId, setActiveBlockId] = useState<string>('OB1');
  const [treeMenuOpen, setTreeMenuOpen] = useState(false);
  const [plcOpen, setPlcOpen] = useState(true);
  const [blocksOpen, setBlocksOpen] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string>('');

  const [sim, setSim] = useState<World>({ vals: {}, st: {} });
  const vals = sim.vals;
  const st = sim.st;
  const plant = sim.plant;
  const setVals = (fn: (v: Vals) => Vals) => setSim(s0 => ({ ...s0, vals: fn(s0.vals) }));
  const words: Words = sim.words || {};
  const setWord = (tag: string, val: number) =>
    setSim(s0 => ({ ...s0, words: { ...(s0.words || {}), [normAddr(tag)]: int16(val) } }));

  const [running, setRunning] = useState(false);
  const [sel, setSel] = useState<Sel | null>(null);
  const [locked, setLocked] = useState(false);
  const [plantId, setPlantId] = useState('none');
  const [backup, setBackup] = useState<Project | null>(null);
  const [showCompile, setShowCompile] = useState(false);

  const nextId = useRef(100);
  const newId = () => { nextId.current += 1; return nextId.current; };
  const hydrated = useRef(false);
  const externalLoaded = useRef(false);
  const importInputRef = useRef<HTMLInputElement>(null);

  const [drag, setDrag] = useState<Drag | null>(null);
  const [hint, setHint] = useState<string | null>(null);

  const ob1 = getOb1(project);
  const currentBlock = project.blocks.find(b => b.id === activeBlockId) ?? ob1;
  const nets = currentBlock.networks;

  /* Derived tag lookups from project.tags (replacing fixed INPUTS/OUTPUTS/MEMORY/WORDS). */
  const tagValidation = useMemo(() => validateTags(project.tags), [project.tags]);

  const {
    namesByAddr,
    uniqueBoolTags,
    writableBoolTags,
    uniqueIntTags,
    inputTags,
    outputTags,
    memoryBoolTags,
    instDefaults,
  } = useMemo(() => {
    const namesMap: Record<string, string> = {};
    const seenBool = new Set<string>();
    const seenInt = new Set<string>();
    const boolList: Tag[] = [];
    const writableList: Tag[] = [];
    const intList: Tag[] = [];
    const inList: Tag[] = [];
    const outList: Tag[] = [];
    const memList: Tag[] = [];

    for (const t of project.tags) {
      const addr = normAddr(t.address);
      if (!addr) continue;
      if (t.name.trim() && !namesMap[addr]) namesMap[addr] = t.name.trim();
      const p = parseAddr(addr);
      if (!p || p.type !== t.type) continue;
      if (t.type === 'Bool' && !seenBool.has(addr)) {
        seenBool.add(addr);
        const normTag: Tag = { ...t, address: addr };
        boolList.push(normTag);
        if (p.area === 'I') inList.push(normTag);
        else if (p.area === 'Q') { outList.push(normTag); writableList.push(normTag); }
        else if (p.area === 'M') { memList.push(normTag); writableList.push(normTag); }
      } else if (t.type === 'Int' && !seenInt.has(addr)) {
        seenInt.add(addr);
        intList.push({ ...t, address: addr });
      }
    }

    const memInts = intList.filter(t => t.address.startsWith('MW'));
    const defs: InstructionDefaults = {
      bitIn: inList[2]?.address ?? inList[0]?.address ?? boolList[0]?.address ?? 'I0.2',
      bitReset: inList[3]?.address ?? inList[0]?.address ?? boolList[0]?.address ?? 'I0.3',
      coil: outList[2]?.address ?? outList[0]?.address ?? writableList[0]?.address ?? 'Q0.2',
      word: memInts[0]?.address ?? 'MW10',
      word2: memInts[1]?.address ?? memInts[0]?.address ?? 'MW12',
    };

    return {
      namesByAddr: namesMap,
      uniqueBoolTags: boolList,
      writableBoolTags: writableList,
      uniqueIntTags: intList,
      inputTags: inList,
      outputTags: outList,
      memoryBoolTags: memList,
      instDefaults: defs,
    };
  }, [project.tags]);

  const setBlockNets = (blockId: string, updater: (prev: Network[]) => Network[]) => {
    setProject(prev => ({
      ...prev,
      blocks: prev.blocks.map(b => (b.id === blockId ? { ...b, networks: updater(b.networks) } : b)),
    }));
  };

  const edit = (fn: (draft: Network[]) => void) => {
    setBlockNets(currentBlock.id, prev => {
      const d: Network[] = structuredClone(prev);
      fn(d);
      return d;
    });
  };

  /* Initial client load from localStorage (migrates legacy { nets, names } automatically). */
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(STORE_KEY);
        if (raw) {
          const migrated = migrateToProject(JSON.parse(raw));
          if (migrated) {
            if (externalLoaded.current) {
              setProject(curr => ({
                ...migrated,
                tags: defaultTags(),
                blocks: [
                  { ...getOb1(migrated), networks: getOb1(curr).networks },
                  ...migrated.blocks.filter(b => !(b.kind === 'OB' && b.number === 1)),
                ],
              }));
            } else {
              setProject(migrated);
              setActiveBlockId(getOb1(migrated).id);
              nextId.current = maxProjectNodeId(migrated) + 1;
            }
          }
        }
      } catch {
        /* ignore corrupted storage entry */
      }
      hydrated.current = true;
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  /* Auto-save Project to localStorage once hydrated. */
  useEffect(() => {
    if (!hydrated.current) return;
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(project));
    } catch {
      /* storage unavailable */
    }
  }, [project]);

  /* PLC scan cycle runs OB1 networks every 100 ms. */
  const ob1Nets = ob1.networks;
  const compiled = useMemo(() => compileProject(project), [project]);
  /* The CPU runs the last program that compiled: an unfinished edit does not reach it. */
  const downloaded = useRef<Network[]>(ob1Nets);
  useEffect(() => {
    if (compiled.errors === 0) downloaded.current = ob1Nets;
  }, [compiled, ob1Nets]);

  /* Scans follow real time, so a slow machine that drops ticks still gets correct timers. */
  const machine = withPlant && !locked ? MACHINES.find(m => m.id === plantId) ?? null : null;
  const plantOn = machine !== null;
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let owed = 0;
    const t = setInterval(() => {
      const now = performance.now();
      owed += now - last;
      last = now;
      const due = Math.floor((owed + SCAN_MS / 4) / SCAN_MS);
      if (due < 1) return;
      owed -= due * SCAN_MS;
      const nets1 = downloaded.current;
      const count = Math.min(due, MAX_CATCH_UP);
      setSim(s0 => {
        let w = s0;
        for (let i = 0; i < count; i++) w = stationScan(w, nets1, machine);
        return w;
      });
    }, SCAN_MS);
    return () => clearInterval(t);
  }, [running, machine]);

  const applyLoadedProject = (proj: Project, msg = '') => {
    setRunning(false);
    setSim({ vals: {}, st: {} });
    setProject(proj);
    setActiveBlockId(getOb1(proj).id);
    setSel(null);
    nextId.current = maxProjectNodeId(proj) + 1;
    setStatusMsg(msg);
  };

  const keep = () => {
    try {
      window.localStorage.setItem(STORE_KEY + '-kept', JSON.stringify(project));
      setStatusMsg('Project saved in browser.');
    } catch {
      setStatusMsg('Browser storage is unavailable.');
    }
  };

  const loadSaved = () => {
    try {
      const raw = window.localStorage.getItem(STORE_KEY + '-kept');
      if (!raw) { setStatusMsg('No saved project found in browser.'); return; }
      const migrated = migrateToProject(JSON.parse(raw));
      if (!migrated) { setStatusMsg('Saved entry could not be read.'); return; }
      applyLoadedProject(migrated, 'Opened saved project from browser.');
    } catch {
      setStatusMsg('Saved entry is damaged.');
    }
  };

  const downloadProjectJson = () => {
    try {
      const safe = (project.name.trim() || 'PLC_Project_1').replace(/[^\w.-]+/g, '_');
      const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safe}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatusMsg(`Downloaded ${safe}.json.`);
    } catch {
      setStatusMsg('Could not download project file.');
    }
  };

  const uploadProjectJson = (file: File | undefined) => {
    if (!file) return;
    file.text().then(txt => {
      try {
        const parsed = JSON.parse(txt) as unknown;
        const migrated = migrateToProject(parsed);
        if (!migrated) {
          setStatusMsg('Not a valid project file. For exam submissions, use "Review a result file".');
          return;
        }
        applyLoadedProject(migrated, `Loaded "${migrated.name}" from ${file.name}.`);
      } catch {
        setStatusMsg('Could not parse JSON file.');
      }
    });
  };

  const dragSrc = (payload: Drag) => ({
    draggable: true,
    onDragStart: (e: React.DragEvent) => {
      e.stopPropagation();
      e.dataTransfer.setData('text/plain', 'lad');
      e.dataTransfer.effectAllowed = 'move';
      setDrag(payload);
    },
    onDragEnd: () => { setDrag(null); setHint(null); },
  });

  const dropAt = (t: Sel) => {
    if (!drag) return;
    const r = applyDrop(nets, drag, t, drag.id === undefined ? newId() : 0, instDefaults);
    setDrag(null);
    setHint(null);
    if (!r) return;
    setBlockNets(currentBlock.id, () => r.nets);
    setSel(findSel(r.nets, r.id));
  };

  const dropZone = (accept: Drag['type'] | 'any', where: (e: React.DragEvent) => { t: Sel; key: string }) => ({
    onDragOver: (e: React.DragEvent) => {
      if (!drag || (accept !== 'any' && drag.type !== accept)) return;
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = 'move';
      setHint(where(e).key);
    },
    onDrop: (e: React.DragEvent) => {
      if (!drag || (accept !== 'any' && drag.type !== accept)) return;
      e.preventDefault();
      e.stopPropagation();
      dropAt(where(e).t);
    },
  });

  const wire = (on: boolean) => (running ? (on ? GREEN : IDLE) : INK);
  const dash = (on: boolean) => (running && !on ? '4 3' : undefined);
  const targetNet = () => (sel ? sel.net : nets.length - 1);

  const addContact = (kind: ContactKind) => {
    const n = targetNet();
    if (n < 0) return;
    const c = newContact(kind, newId(), instDefaults);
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
    const n = targetNet();
    if (n < 0) return;
    const i = nets[n].coils.length;
    edit(d => { d[n].coils.push({ id: newId(), kind, tag: instDefaults.coil ?? 'Q0.2' }); });
    setSel({ net: n, coil: i });
  };

  const addNetwork = () => {
    edit(d => { d.push({ id: newId(), title: '', blocks: [], coils: [] }); });
    setSel({ net: nets.length });
  };

  const removeSelected = () => {
    if (!sel) return;
    edit(d => {
      const n = d[sel.net];
      if (!n) return;
      if (sel.coil !== undefined) { n.coils.splice(sel.coil, 1); return; }
      if (sel.block === undefined || sel.branch === undefined) { d.splice(sel.net, 1); return; }
      const bl = n.blocks[sel.block];
      if (sel.el !== undefined) bl[sel.branch].splice(sel.el, 1);
      else bl.splice(sel.branch, 1);
      for (let i = bl.length - 1; i >= 0; i--) {
        if (bl[i].length === 0 && (sel.el !== undefined || bl.length > 1)) bl.splice(i, 1);
      }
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
    if (key === 'a' || key === 'b') {
      const trimmed = val.trim();
      const byName = uniqueIntTags.find(t => t.name.toLowerCase() === trimmed.toLowerCase());
      const na = normAddr(trimmed);
      c[key] = byName ? byName.address : isWord(na) ? na : String(int16(parseInt(trimmed, 10) || 0));
    } else {
      c[key] = key === 'out' ? normAddr(val) : val;
    }
  });

  const opd = (x?: string) => {
    if (!isWord(x)) return String(numVal(x, {}));
    const na = normAddr(x);
    return namesByAddr[na] || na;
  };

  const setSelNum = (key: 'pt' | 'pv', val: number) => edit(d => {
    if (selContact) d[sel!.net].blocks[sel!.block!][sel!.branch!][sel!.el!][key] = key === 'pt'
      ? Math.max(0.1, Math.min(999, Math.round(val * 10) / 10 || 0.1))
      : Math.max(1, Math.min(999, Math.round(val) || 1));
  });

  const setSelKind = (k: string) => edit(d => {
    if (selContact) d[sel!.net].blocks[sel!.block!][sel!.branch!][sel!.el!].kind = k as ContactKind;
    if (selCoil) d[sel!.net].coils[sel!.coil!].kind = k as CoilKind;
  });

  const goTo = (m: CompileMessage) => {
    if (!m.blockId || !m.sel) { setActiveView('tags'); return; }
    const net = m.sel.net;
    setActiveBlockId(m.blockId);
    setActiveView('block');
    setSel(m.sel);
    window.requestAnimationFrame(() => document.getElementById(`lad-net-${net}`)?.scrollIntoView({ block: 'center' }));
  };

  /* Put the tags of the virtual machine in the tag table, with an empty or a finished program. */
  const setUpPlant = (m: Machine, nets1: Network[], msg: string) => {
    setBackup(b => b ?? project);
    applyLoadedProject({
      name: m.project,
      tags: m.tags.map(t => ({ ...t })),
      blocks: project.blocks.map(b => (b.id === ob1.id ? { ...b, networks: nets1 } : b)),
    }, msg);
    setActiveView('block');
  };
  /* A new machine starts from rest: the old one's state must never reach it. */
  const pickMachine = (id: string) => {
    setRunning(false);
    setSim({ vals: {}, st: {} });
    setPlantId(id);
  };
  const actOnMachine = (m: Machine, act: (s: MachineBase) => MachineBase) =>
    setSim(s0 => ({ ...s0, plant: act(s0.plant ?? m.init()) }));

  const restoreBackup = () => {
    if (!backup) return;
    applyLoadedProject(backup, 'Your own program is back.');
    setBackup(null);
  };

  const toggleRun = () => {
    if (!running) {
      setShowCompile(true);
      if (compiled.errors > 0) return;
      /* A fresh start of the machine; buttons wired normally closed give 1 at rest. */
      const rest = Object.fromEntries([...(machine?.closed ?? []), ...(machine?.latched ?? [])].map(a => [a, true]));
      setSim(s0 => ({ ...s0, vals: { ...s0.vals, ...rest }, plant: undefined, alarms: undefined, released: undefined }));
    }
    if (running) {
      setSim(s0 => {
        const o = { ...s0.vals };
        for (const key of Object.keys(o)) {
          if (/^Q\d+\.[0-7]$/.test(normAddr(key))) o[key] = false;
        }
        outputTags.forEach(t => { o[t.address] = false; });
        return { vals: o, st: {}, plant: s0.plant, alarms: s0.alarms };
      });
    }
    setRunning(r => !r);
  };

  const setInput = (tag: string, on: boolean) => setVals(v => ({ ...v, [normAddr(tag)]: on }));
  /* Push buttons: pressing works at once, letting go waits for the next scan. */
  const pushButton = (tag: string, down: boolean, closed = false) => {
    const a = normAddr(tag);
    if (down || !running) {
      setSim(s0 => {
        const released = { ...s0.released };
        delete released[a];
        return { ...s0, vals: { ...s0.vals, [a]: down !== closed }, released };
      });
    } else setSim(s0 => ({ ...s0, released: { ...s0.released, [a]: closed } }));
  };

  /* Called by LadderTasks for exercises, timed tests and reviewing student result files. */
  const loadProgram = (program: Network[]) => {
    externalLoaded.current = true;
    setRunning(false);
    setSim({ vals: {}, st: {} });
    setSel(null);
    setActiveView('block');
    setProject(prev => {
      const targetOb1 = getOb1(prev);
      const existingAddrs = new Set(prev.tags.map(t => normAddr(t.address)));
      const mergedTags = [...prev.tags];
      for (const dt of defaultTags()) {
        if (!existingAddrs.has(dt.address)) mergedTags.push(dt);
      }
      return {
        ...prev,
        tags: mergedTags,
        blocks: prev.blocks.map(b => (b.id === targetOb1.id ? { ...b, networks: program } : b)),
      };
    });
    setActiveBlockId(ob1.id);
    nextId.current = Math.max(
      100,
      ...program.flatMap(n => [n.id, ...n.coils.map(c => c.id), ...n.blocks.flat(2).map(c => c.id)]),
    ) + 1;
  };

  const handleLock = (isLocked: boolean) => {
    if (isLocked) externalLoaded.current = true;
    setLocked(isLocked);
  };

  const loadExample = (i: number) => {
    const ex = EXAMPLES[i];
    if (!ex) return;
    const built = ex.build();
    setRunning(false);
    setSim({ vals: {}, st: {} });
    setSel(null);
    setActiveView('block');
    setProject(prev => {
      const targetOb1 = getOb1(prev);
      return {
        ...prev,
        tags: defaultTags(),
        blocks: prev.blocks.map(b => (b.id === targetOb1.id ? { ...b, networks: built } : b)),
      };
    });
    setActiveBlockId(ob1.id);
    nextId.current = Math.max(
      100,
      ...built.flatMap(n => [n.id, ...n.coils.map(c => c.id), ...n.blocks.flat(2).map(c => c.id)]),
    ) + 1;
    setStatusMsg(`Loaded example: ${ex.name}`);
  };

  /* ── PLC Tag Table mutations ── */
  const addNewTag = (area: TagArea) => {
    setProject(prev => {
      const address = nextFreeAddress(prev.tags, area);
      const name = nextTagName(prev.tags, area);
      const type: TagType = area === 'MW' || area === 'IW' ? 'Int' : 'Bool';
      return { ...prev, tags: [...prev.tags, { name, address, type }] };
    });
  };

  const updateTagName = (idx: number, rawName: string) => {
    const cleaned = rawName.replace(/\s+/g, '_');
    setProject(prev => ({
      ...prev,
      tags: prev.tags.map((t, i) => (i === idx ? { ...t, name: cleaned } : t)),
    }));
  };

  const updateTagAddrAndType = (idx: number, nextAddrRaw: string, nextType: TagType) => {
    const nextAddr = normAddr(nextAddrRaw);
    setProject(prev => {
      const oldTag = prev.tags[idx];
      if (!oldTag) return prev;
      const oldAddr = normAddr(oldTag.address);
      const oldParsed = parseAddr(oldAddr);
      const nextParsed = parseAddr(nextAddr);
      const oldWasUnique =
        !!oldParsed &&
        oldParsed.type === oldTag.type &&
        prev.tags.filter(t => normAddr(t.address) === oldAddr).length === 1;
      const nextIsFreeAndSameType =
        !!nextParsed &&
        nextParsed.type === nextType &&
        nextType === oldTag.type &&
        !prev.tags.some((t, i) => i !== idx && normAddr(t.address) === nextAddr);

      const nextTags = prev.tags.map((t, i) =>
        i === idx ? { ...t, address: nextAddr, type: nextType } : t,
      );
      const nextBlocks =
        oldWasUnique && nextIsFreeAndSameType && oldAddr !== nextAddr
          ? prev.blocks.map(bl => ({ ...bl, networks: rewireNetworks(bl.networks, oldAddr, nextAddr, nextType) }))
          : prev.blocks;

      return { ...prev, tags: nextTags, blocks: nextBlocks };
    });
  };

  const handleTagTypeChange = (idx: number, nextType: TagType) => {
    const curr = project.tags[idx];
    if (!curr || curr.type === nextType) return;
    const p = parseAddr(curr.address);
    if (nextType === 'Int') {
      const nextAddr = p?.type === 'Int' ? normAddr(curr.address) : nextFreeAddress(project.tags, 'MW');
      updateTagAddrAndType(idx, nextAddr, 'Int');
    } else {
      const nextAddr = p && p.type === 'Bool' ? normAddr(curr.address) : nextFreeAddress(project.tags, 'M');
      updateTagAddrAndType(idx, nextAddr, 'Bool');
    }
  };

  const handleTagAreaChange = (idx: number, nextArea: TagArea) => {
    const curr = project.tags[idx];
    if (!curr) return;
    const p = parseAddr(curr.address);
    if (nextArea === 'MW' || nextArea === 'IW') {
      const nextAddr = p?.area === nextArea ? normAddr(curr.address) : nextFreeAddress(project.tags, nextArea);
      updateTagAddrAndType(idx, nextAddr, 'Int');
    } else {
      const nextAddr = p && p.type === 'Bool'
        ? `${nextArea}${p.byte}.${p.bit ?? 0}`
        : nextFreeAddress(project.tags, nextArea);
      updateTagAddrAndType(idx, nextAddr, 'Bool');
    }
  };

  const removeTag = (idx: number) => {
    setProject(prev => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== idx),
    }));
  };

  const resetTagsToDefault = () => {
    setProject(prev => ({ ...prev, tags: defaultTags() }));
    setStatusMsg('Reset PLC tags to default S7-1200 table.');
  };

  const withFallbackTag = (list: Tag[], currentAddr: string | undefined, type: TagType): Tag[] => {
    const na = normAddr(currentAddr);
    if (!na || list.some(t => t.address === na)) return list;
    return [{ name: `${na} (unassigned)`, address: na, type }, ...list];
  };

  const label = (tag: string) => {
    const na = normAddr(tag);
    return (
      <>
        <text x={48} y={12} textAnchor="middle" fontSize={11} fill="#0a4fb3" fontFamily={UI}>{fmtAddr(na)}</text>
        <text x={48} y={25} textAnchor="middle" fontSize={11} fill={INK} fontFamily={UI}>&quot;{namesByAddr[na] || na}&quot;</text>
      </>
    );
  };
  const selBox = (on: boolean) => on && <rect x={1} y={1} width={94} height={ROW - 2} fill="rgba(10,110,209,0.08)" stroke="#0a6ed1" strokeDasharray="3 2" />;

  const toolBtn: React.CSSProperties = { border: '1px solid #b8c2cc', background: '#fdfdfd', borderRadius: 2, padding: '3px 9px', fontSize: 12.5, fontFamily: 'Consolas, monospace', cursor: 'pointer', color: INK, whiteSpace: 'nowrap' };
  const uiBtn: React.CSSProperties = { ...toolBtn, fontFamily: UI };
  const th: React.CSSProperties = { textAlign: 'left', padding: '5px 8px', background: '#dfe6ee', borderBottom: '1px solid #b8c2cc', fontWeight: 600 };
  const td: React.CSSProperties = { padding: '4px 8px', borderBottom: '1px solid #e6eaee', verticalAlign: 'top' };

  const renderProjectTree = (isMobileMenu: boolean) => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '5px 8px', background: '#dfe6ee', borderBottom: '1px solid #b8c2cc', fontWeight: 700, fontSize: 11.5, color: '#334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>Project tree</span>
        {isMobileMenu && (
          <button
            type="button"
            onClick={() => setTreeMenuOpen(false)}
            style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 12, fontWeight: 700, color: '#334155', padding: '0 4px' }}
            aria-label="Close project tree menu"
          >
            Close ×
          </button>
        )}
      </div>

      <div style={{ padding: '6px 6px 8px', flex: 1 }}>
        {/* Project root */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '3px 4px', fontWeight: 700 }}>
          <span style={{ fontSize: 10, width: 10, textAlign: 'center' }}>▾</span>
          <TreeFolderIcon />
          <input
            aria-label="Project name"
            title="Click to rename project"
            value={project.name}
            disabled={locked}
            onChange={e => setProject(p => ({ ...p, name: e.target.value }))}
            style={{
              width: '100%',
              minWidth: 0,
              border: '1px solid transparent',
              borderRadius: 2,
              background: 'transparent',
              fontFamily: UI,
              fontSize: 12,
              fontWeight: 700,
              color: INK,
              padding: '1px 3px',
              outline: 'none',
              userSelect: 'text',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = '#0a6ed1'; e.currentTarget.style.background = '#fff'; }}
            onBlur={e => {
              e.currentTarget.style.borderColor = 'transparent';
              e.currentTarget.style.background = 'transparent';
              if (!e.currentTarget.value.trim()) setProject(p => ({ ...p, name: 'PLC_Project_1' }));
            }}
          />
        </div>

        {/* PLC_1 */}
        <div style={{ paddingLeft: 12 }}>
          <button
            type="button"
            onClick={() => setPlcOpen(o => !o)}
            style={{ display: 'flex', alignItems: 'center', gap: 5, width: '100%', border: 'none', background: 'transparent', padding: '3px 4px', cursor: 'pointer', fontFamily: UI, fontSize: 12, fontWeight: 600, color: INK, textAlign: 'left' }}
          >
            <span style={{ fontSize: 10, width: 10, textAlign: 'center' }}>{plcOpen ? '▾' : '▸'}</span>
            <TreeCpuIcon />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>PLC_1 [CPU 1214C]</span>
          </button>

          {plcOpen && (
            <div style={{ paddingLeft: 14 }}>
              {/* Program blocks */}
              <button
                type="button"
                onClick={() => setBlocksOpen(o => !o)}
                style={{ display: 'flex', alignItems: 'center', gap: 5, width: '100%', border: 'none', background: 'transparent', padding: '3px 4px', cursor: 'pointer', fontFamily: UI, fontSize: 12, color: INK, textAlign: 'left' }}
              >
                <span style={{ fontSize: 10, width: 10, textAlign: 'center' }}>{blocksOpen ? '▾' : '▸'}</span>
                <TreeFolderIcon />
                <span>Program blocks</span>
              </button>

              {blocksOpen && (
                <div style={{ paddingLeft: 15, display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 2 }}>
                  {project.blocks.map(bl => {
                    const isAct = activeView === 'block' && currentBlock.id === bl.id;
                    return (
                      <button
                        key={bl.id}
                        type="button"
                        onClick={() => {
                          setActiveBlockId(bl.id);
                          setActiveView('block');
                          if (isMobileMenu) setTreeMenuOpen(false);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 5,
                          width: '100%',
                          border: 'none',
                          borderLeft: isAct ? `3px solid ${BAR}` : '3px solid transparent',
                          borderRadius: 2,
                          background: isAct ? '#cfe2f7' : 'transparent',
                          padding: '4px 6px',
                          cursor: 'pointer',
                          fontFamily: UI,
                          fontSize: 12,
                          fontWeight: isAct ? 700 : 400,
                          color: INK,
                          textAlign: 'left',
                        }}
                      >
                        <TreeBlockBadge kind={`${bl.kind}${bl.number}`} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                          {bl.name} [{bl.kind}{bl.number}]
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* PLC tags */}
              <button
                type="button"
                onClick={() => {
                  setActiveView('tags');
                  if (isMobileMenu) setTreeMenuOpen(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  width: '100%',
                  border: 'none',
                  borderLeft: activeView === 'tags' ? `3px solid ${BAR}` : '3px solid transparent',
                  borderRadius: 2,
                  background: activeView === 'tags' ? '#cfe2f7' : 'transparent',
                  padding: '4px 6px',
                  marginLeft: 10,
                  maxWidth: 'calc(100% - 10px)',
                  cursor: 'pointer',
                  fontFamily: UI,
                  fontSize: 12,
                  fontWeight: activeView === 'tags' ? 700 : 400,
                  color: INK,
                  textAlign: 'left',
                }}
              >
                <TreeTagIcon />
                <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  PLC tags ({project.tags.length})
                </span>
                {tagValidation.errors.length > 0 && (
                  <span
                    title={`${tagValidation.errors.length} tag error(s)`}
                    style={{
                      background: '#c0392b',
                      color: '#fff',
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '0 5px',
                      borderRadius: 8,
                      lineHeight: '15px',
                    }}
                  >
                    {tagValidation.errors.length}
                  </span>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Project file actions */}
      <div style={{ padding: '8px', borderTop: '1px solid #cfd6dd', background: '#e4eaf0', display: 'flex', flexDirection: 'column', gap: 5 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>Project file (.json)</div>
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          <button type="button" style={{ ...uiBtn, flex: 1, padding: '3px 6px', fontSize: 11.5 }} onClick={downloadProjectJson} title="Download project as .json file">
            Download .json
          </button>
          {!locked && (
            <button type="button" style={{ ...uiBtn, flex: 1, padding: '3px 6px', fontSize: 11.5 }} onClick={() => importInputRef.current?.click()} title="Open a project .json file from disk">
              Upload .json
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div data-fit="off" style={{ border: '1px solid #8b99a8', fontFamily: UI, fontSize: 12.5, color: INK, background: '#f0f3f6', userSelect: 'none' }}>
      <style>{`
        .tia-tree-aside {
          width: 210px;
          flex-shrink: 0;
          background: #eef2f6;
          border-right: 1px solid #b8c2cc;
          display: flex;
          flex-direction: column;
        }
        .tia-tree-menu-btn {
          display: none;
        }
        .tia-tree-mobile-panel {
          display: none;
        }
        @media (max-width: 759px) {
          .tia-tree-aside {
            display: none;
          }
          .tia-tree-menu-btn {
            display: inline-flex;
          }
          .tia-tree-mobile-panel[data-open="true"] {
            display: block;
            background: #eef2f6;
            border-bottom: 1px solid #b8c2cc;
          }
        }
      `}</style>

      <input
        ref={importInputRef}
        type="file"
        accept=".json,application/json"
        style={{ display: 'none' }}
        onChange={e => {
          uploadProjectJson(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Title bar */}
      <div style={{ background: '#4a5a6a', color: '#fff', padding: '6px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 12.5 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="tia-tree-menu-btn"
            aria-expanded={treeMenuOpen}
            aria-controls="tia-mobile-project-tree"
            onClick={() => setTreeMenuOpen(o => !o)}
            style={{
              alignItems: 'center',
              gap: 5,
              border: '1px solid rgba(255,255,255,0.45)',
              background: treeMenuOpen ? '#344250' : 'rgba(255,255,255,0.12)',
              color: '#fff',
              borderRadius: 3,
              padding: '2px 8px',
              fontFamily: UI,
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <line x1="2" y1="4" x2="14" y2="4" stroke="currentColor" strokeWidth="1.6" />
              <line x1="2" y1="8" x2="14" y2="8" stroke="currentColor" strokeWidth="1.6" />
              <line x1="2" y1="12" x2="14" y2="12" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            <span>Project</span>
            {tagValidation.errors.length > 0 && (
              <span style={{ background: '#e74c3c', color: '#fff', borderRadius: 8, padding: '0 5px', fontSize: 10, fontWeight: 700 }}>
                {tagValidation.errors.length}
              </span>
            )}
          </button>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
            <strong>{project.name}</strong> &nbsp;▸&nbsp; PLC_1 [CPU 1214C DC/DC/DC] &nbsp;▸&nbsp;{' '}
            {activeView === 'tags' ? (
              <strong>PLC tags</strong>
            ) : (
              <>Program blocks &nbsp;▸&nbsp; <strong>{currentBlock.name} [{currentBlock.kind}{currentBlock.number}]</strong></>
            )}
          </span>
        </div>

        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {statusMsg && (
            <span style={{ fontSize: 11.5, color: '#dbe9f8', background: 'rgba(0,0,0,0.2)', padding: '1px 7px', borderRadius: 3 }}>
              {statusMsg}
            </span>
          )}
          <span style={{ width: 10, height: 10, borderRadius: 5, background: running ? '#3adb4a' : '#f2b01e', display: 'inline-block' }} />
          {running ? 'RUN — monitoring on' : 'STOP — offline'}
        </span>
      </div>

      {/* Collapsible Project tree menu on screens < 760px */}
      <div id="tia-mobile-project-tree" className="tia-tree-mobile-panel" data-open={treeMenuOpen ? 'true' : 'false'}>
        {renderProjectTree(true)}
      </div>

      <LadderTasks nets={ob1.networks} onLoad={loadProgram} onLock={handleLock} />

      {/* Main TIA Portal body: Left Project tree + Center Editor */}
      <div style={{ display: 'flex', alignItems: 'stretch', minWidth: 0 }}>
        <aside className="tia-tree-aside" aria-label="Project tree">
          {renderProjectTree(false)}
        </aside>

        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', background: '#fff' }}>
          {activeView === 'block' ? (
            <>
              {/* Toolbar: instructions ("bảng lệnh như hiện tại") + save/open/json/run */}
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
                <button style={uiBtn} onClick={addNetwork}>+ Network</button>
                <button style={{ ...uiBtn, opacity: sel ? 1 : 0.45 }} onClick={removeSelected}>Delete</button>
                {!locked && (
                  <select
                    style={{ ...uiBtn, maxWidth: 145 }}
                    value=""
                    title="Replace OB1 with a ready-made example"
                    aria-label="Load an example program"
                    onChange={e => { if (e.target.value !== '') loadExample(Number(e.target.value)); }}
                  >
                    <option value="">↺ Examples…</option>
                    {EXAMPLES.map((ex, i) => <option key={ex.name} value={i}>{ex.name}</option>)}
                  </select>
                )}
                <button style={uiBtn} title="Save this project in the browser" onClick={keep}>Save</button>
                {!locked && <button style={uiBtn} title="Open the project saved in this browser" onClick={loadSaved}>Open saved</button>}
                <button style={uiBtn} title="Download project as a .json file" onClick={downloadProjectJson}>Export .json</button>
                {!locked && <button style={uiBtn} title="Upload a project .json file" onClick={() => importInputRef.current?.click()}>Import .json</button>}
                <span style={{ flex: 1 }} />
                <button type="button" style={{ ...uiBtn, fontWeight: 600 }} title="Check the program for errors without running it" onClick={() => setShowCompile(true)}>Compile</button>
                <button onClick={toggleRun} style={{ ...uiBtn, fontWeight: 700, color: '#fff', border: 'none', padding: '5px 14px', background: running ? '#c0392b' : '#1f8f2e' }}>
                  {running ? '■ STOP' : '▶ Download and RUN'}
                </button>
              </div>

              {/* Tag validation alert bar inside Ladder view if tags have conflicts */}
              {tagValidation.errors.length > 0 && (
                <div role="alert" style={{ padding: '5px 10px', background: '#fff5f5', borderBottom: '1px solid #e0b4b4', color: '#a4262c', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <span>
                    <strong>Tag table warning ({tagValidation.errors.length}):</strong> {tagValidation.errors[0]}
                  </span>
                  <button type="button" style={{ ...uiBtn, borderColor: '#d98880', color: '#a4262c', fontSize: 11.5 }} onClick={() => setActiveView('tags')}>
                    Fix in PLC tags
                  </button>
                </div>
              )}

              {/* Properties of the selected instruction */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 10px', alignItems: 'center', padding: '5px 10px', background: '#f7f9fb', borderBottom: '1px solid #cfd6dd', minHeight: 30 }}>
                {selContact && isNum(selContact.kind) ? (
                  <>
                    <datalist id="lad-words">
                      {uniqueIntTags.map(t => <option key={t.address} value={t.address}>{t.name}</option>)}
                    </datalist>
                    <strong>{selContact.kind === 'CMP' ? 'Compare (Int)' : selContact.kind === 'MOVE' ? 'MOVE' : 'Math (Int)'}</strong>
                    <label>
                      {selContact.kind === 'MOVE' ? 'IN' : 'IN1'}&nbsp;
                      <input
                        key={`a${selContact.id}${selContact.a}`}
                        list="lad-words"
                        defaultValue={selContact.a}
                        onBlur={e => setSelField('a', e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
                        style={{ width: 78 }}
                      />
                    </label>
                    {selContact.kind === 'CMP' && (
                      <select aria-label="Comparison" value={selContact.op || '=='} onChange={e => setSelField('op', e.target.value)}>
                        {CMP_OPS.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    )}
                    {MATH.includes(selContact.kind) && (
                      <select aria-label="Operation" value={selContact.kind} onChange={e => setSelKind(e.target.value)}>
                        {MATH.map(k => <option key={k} value={k}>{k}</option>)}
                      </select>
                    )}
                    {selContact.kind !== 'MOVE' && (
                      <label>
                        IN2&nbsp;
                        <input
                          key={`b${selContact.id}${selContact.b}`}
                          list="lad-words"
                          defaultValue={selContact.b}
                          onBlur={e => setSelField('b', e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
                          style={{ width: 78 }}
                        />
                      </label>
                    )}
                    {selContact.kind !== 'CMP' && (
                      <label>
                        OUT&nbsp;
                        <select value={normAddr(selContact.out || instDefaults.word || 'MW10')} onChange={e => setSelField('out', e.target.value)}>
                          {withFallbackTag(uniqueIntTags.filter(t => t.address.startsWith('MW')), selContact.out || instDefaults.word || 'MW10', 'Int').map(t => (
                            <option key={t.address} value={t.address}>{fmtAddr(t.address)} &quot;{t.name}&quot;</option>
                          ))}
                        </select>
                      </label>
                    )}
                    <span style={{ color: '#5b6875' }}>Type a word tag (e.g. MW10) or a number.</span>
                  </>
                ) : (selContact || selCoil) ? (() => {
                  const activeItem = (selContact || selCoil)!;
                  const activeAddr = normAddr(activeItem.tag);
                  const activeKind = activeItem.kind;
                  return (
                    <>
                      <strong>{selCoil ? 'Coil' : isBox(selContact!.kind) ? 'Box' : 'Contact'}</strong>
                      {!(selContact && PLAIN_TIMERS.includes(selContact.kind)) && (
                        <label>
                          {selContact?.kind === 'CTD' ? 'Load (LD)' : selContact && isBox(selContact.kind) ? 'Reset (R)' : 'Operand'}&nbsp;
                          <select value={activeAddr} onChange={e => setSelTag(e.target.value)}>
                            {withFallbackTag(
                              selContact ? uniqueBoolTags : writableBoolTags,
                              activeItem.tag,
                              'Bool',
                            ).map(t => (
                              <option key={t.address} value={t.address}>{fmtAddr(t.address)} &quot;{t.name}&quot;</option>
                            ))}
                          </select>
                        </label>
                      )}
                      <label>
                        Type&nbsp;
                        <select value={activeKind} onChange={e => setSelKind(e.target.value)}>
                          {selCoil
                            ? [<option key="=" value="=">Assignment ( )</option>, <option key="S" value="S">Set (S)</option>, <option key="R" value="R">Reset (R)</option>]
                            : isBox(selContact!.kind)
                              ? BOXES.map(k => <option key={k} value={k}>{k}</option>)
                              : [<option key="NO" value="NO">Normally open</option>, <option key="NC" value="NC">Normally closed</option>, <option key="P" value="P">Positive edge (P)</option>, <option key="N" value="N">Negative edge (N)</option>]}
                        </select>
                      </label>
                      {selContact && TIMERS.includes(selContact.kind) && (
                        <label>
                          PT (s)&nbsp;
                          <input type="number" min={0.1} max={999} step={0.1} value={selContact.pt ?? 3} onChange={e => setSelNum('pt', Number(e.target.value))} style={{ width: 60 }} />
                        </label>
                      )}
                      {selContact?.kind === 'CTUD' && (
                        <label>
                          Count down (CD)&nbsp;
                          <select value={normAddr(selContact.tag2 || instDefaults.bitIn || 'I0.2')} onChange={e => setSelTag2(e.target.value)}>
                            {withFallbackTag(uniqueBoolTags, selContact.tag2 || instDefaults.bitIn || 'I0.2', 'Bool').map(t => (
                              <option key={t.address} value={t.address}>{fmtAddr(t.address)} &quot;{t.name}&quot;</option>
                            ))}
                          </select>
                        </label>
                      )}
                      {selContact && ['CTU', 'CTD', 'CTUD'].includes(selContact.kind) && (
                        <label>
                          PV&nbsp;
                          <input type="number" min={1} max={999} value={selContact.pv ?? 3} onChange={e => setSelNum('pv', Number(e.target.value))} style={{ width: 60 }} />
                        </label>
                      )}
                    </>
                  );
                })() : (
                  <span style={{ color: '#5b6875' }}>Click a contact, a coil or a branch to select it, then use the instruction buttons above.</span>
                )}
              </div>

              {/* Ladder Networks */}
              <div style={{ flex: 1, minWidth: 0, background: '#fff', ...(plantOn ? { maxHeight: 'max(260px, 48vh)', overflowY: 'auto' as const } : null) }}>
                {nets.map((n, ni) => (
                  <NetworkView
                    key={n.id}
                    deps={[project, nets, currentBlock.id, ni, sel, drag, hint, running]}
                    signals={running ? networkSignals(n, vals, st, words) : ''}
                    draw={() => {
                  const rlo = netRlo(n, vals, st);
                  let pin = true;
                  return (
                    <div
                      id={`lad-net-${ni}`}
                      style={{ borderBottom: '1px solid #cfd6dd', boxShadow: hint === `n:${ni}` ? `inset 0 0 0 2px ${BAR}` : undefined }}
                      {...dropZone('any', () => ({ t: { net: ni }, key: `n:${ni}` }))}
                    >
                      <div
                        onClick={() => setSel({ net: ni })}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '4px 8px',
                          cursor: 'pointer',
                          background: sel?.net === ni && sel.block === undefined && sel.coil === undefined ? '#cfe2f7' : '#dfe6ee',
                          borderBottom: '1px solid #cfd6dd',
                        }}
                      >
                        <span style={{ fontSize: 10 }}>▼</span>
                        <strong>Network {ni + 1}:</strong>
                        <input
                          value={n.title}
                          placeholder="Network title"
                          onClick={e => e.stopPropagation()}
                          onChange={e => edit(d => { d[ni].title = e.target.value; })}
                          style={{ flex: 1, border: 'none', background: 'transparent', fontFamily: UI, fontSize: 12.5, color: '#27496d', outline: 'none', userSelect: 'text' }}
                        />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'flex-start', padding: '8px 10px 12px', overflowX: 'auto' }}>
                        <div style={{ width: 3, flexShrink: 0, alignSelf: 'stretch', minHeight: ROW, background: running ? GREEN : INK }} />
                        {n.blocks.map((bl, bi) => {
                          const blockIn = pin;
                          const out = blockIn && blockOk(bl, vals, st);
                          pin = out;
                          return (
                            <div key={bi} style={{ display: 'flex', alignItems: 'flex-start', flexShrink: 0 }}>
                              <svg width={12} height={ROW}>
                                <line x1={0} y1={WIRE_Y} x2={12} y2={WIRE_Y} stroke={wire(blockIn)} strokeWidth={2} strokeDasharray={dash(blockIn)} />
                              </svg>
                              <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
                                {bl.length > 1 && (
                                  <>
                                    <div style={{ position: 'absolute', left: 0, top: WIRE_Y, width: 2, height: (bl.length - 1) * ROW, background: wire(blockIn) }} />
                                    <div style={{ position: 'absolute', right: 0, top: WIRE_Y, width: 2, height: (bl.length - 1) * ROW, background: wire(out) }} />
                                  </>
                                )}
                                {bl.map((br, ri) => {
                                  let p = blockIn;
                                  const brSel = sel?.net === ni && sel.block === bi && sel.branch === ri;
                                  return (
                                    <div
                                      key={ri}
                                      onClick={() => setSel({ net: ni, block: bi, branch: ri })}
                                      {...dropZone('contact', () => ({ t: { net: ni, block: bi, branch: ri, el: br.length }, key: `b:${ni}:${bi}:${ri}` }))}
                                      style={{
                                        display: 'flex',
                                        height: ROW,
                                        cursor: 'pointer',
                                        background: hint === `b:${ni}:${bi}:${ri}` ? 'rgba(10,110,209,0.16)' : brSel && sel?.el === undefined ? 'rgba(10,110,209,0.07)' : undefined,
                                      }}
                                    >
                                      {br.map((c, ei) => {
                                        const inP = p;
                                        const outP = inP && conducts(c, vals, st);
                                        p = outP;
                                        const isSel = brSel && sel?.el === ei;
                                        const pick = (e: React.MouseEvent) => { e.stopPropagation(); setSel({ net: ni, block: bi, branch: ri, el: ei }); };
                                        const side = (e: React.DragEvent) => {
                                          const r = e.currentTarget.getBoundingClientRect();
                                          return e.clientX < r.left + r.width / 2 ? 'L' : 'R';
                                        };
                                        const wrap = {
                                          ...dragSrc({ type: 'contact', id: c.id }),
                                          ...dropZone('contact', e => {
                                            const sd = side(e);
                                            return { t: { net: ni, block: bi, branch: ri, el: sd === 'L' ? ei : ei + 1 }, key: `c:${c.id}:${sd}` };
                                          }),
                                          style: {
                                            cursor: 'grab',
                                            flexShrink: 0,
                                            opacity: drag?.id === c.id ? 0.35 : 1,
                                            boxShadow: hint === `c:${c.id}:L` ? `inset 3px 0 0 ${BAR}` : hint === `c:${c.id}:R` ? `inset -3px 0 0 ${BAR}` : undefined,
                                          } as React.CSSProperties,
                                        };
                                        if (c.kind === 'CMP') {
                                          return (
                                            <div key={c.id} {...wrap}>
                                              <svg width={96} height={ROW} style={{ display: 'block' }} onClick={pick}>
                                                {selBox(isSel)}
                                                <text x={48} y={25} textAnchor="middle" fontSize={11} fill={INK} fontFamily={UI}>
                                                  {opd(c.a)}{running && isWord(c.a) ? ` (${numVal(c.a, words)})` : ''}
                                                </text>
                                                <line x1={0} y1={WIRE_Y} x2={32} y2={WIRE_Y} stroke={wire(inP)} strokeWidth={2} strokeDasharray={dash(inP)} />
                                                <line x1={32} y1={WIRE_Y - 12} x2={32} y2={WIRE_Y + 12} stroke={wire(outP)} strokeWidth={2.5} />
                                                <line x1={64} y1={WIRE_Y - 12} x2={64} y2={WIRE_Y + 12} stroke={wire(outP)} strokeWidth={2.5} />
                                                <text x={48} y={WIRE_Y} textAnchor="middle" fontSize={14} fontWeight={700} fill={wire(outP)} fontFamily="Consolas, 'Courier New', monospace">{c.op || '=='}</text>
                                                <text x={48} y={WIRE_Y + 11} textAnchor="middle" fontSize={8.5} fill="#5b6875" fontFamily={UI}>Int</text>
                                                <line x1={64} y1={WIRE_Y} x2={96} y2={WIRE_Y} stroke={wire(outP)} strokeWidth={2} strokeDasharray={dash(outP)} />
                                                <text x={48} y={WIRE_Y + 30} textAnchor="middle" fontSize={11} fill={INK} fontFamily={UI}>
                                                  {opd(c.b)}{running && isWord(c.b) ? ` (${numVal(c.b, words)})` : ''}
                                                </text>
                                              </svg>
                                            </div>
                                          );
                                        }
                                        if (isNum(c.kind)) {
                                          const expr = c.kind === 'MOVE' ? `IN  ${opd(c.a)}` : `${opd(c.a)} ${MATH_SIGN[c.kind]} ${opd(c.b)}`;
                                          return (
                                            <div key={c.id} {...wrap}>
                                              <svg width={132} height={ROW} style={{ display: 'block' }} onClick={pick}>
                                                {isSel && <rect x={1} y={1} width={130} height={ROW - 2} fill="rgba(10,110,209,0.08)" stroke="#0a6ed1" strokeDasharray="3 2" />}
                                                <line x1={0} y1={WIRE_Y} x2={18} y2={WIRE_Y} stroke={wire(inP)} strokeWidth={2} strokeDasharray={dash(inP)} />
                                                <rect x={18} y={18} width={96} height={64} fill="#f4f7fa" stroke={running && outP ? GREEN : INK} strokeWidth={1.5} />
                                                <text x={66} y={31} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={INK} fontFamily={UI}>{c.kind}{c.kind === 'MOVE' ? '' : ' Int'}</text>
                                                <text x={22} y={WIRE_Y + 4} fontSize={10} fill={INK} fontFamily={UI}>EN</text>
                                                <text x={110} y={WIRE_Y + 4} textAnchor="end" fontSize={10} fill={INK} fontFamily={UI}>ENO</text>
                                                <text x={22} y={62} fontSize={9.5} fill={INK} fontFamily={UI}>{expr}</text>
                                                <text x={22} y={76} fontSize={9.5} fill={running ? GREEN : '#0a4fb3'} fontFamily={UI}>→ {opd(c.out)}{running ? ` = ${numVal(c.out, words)}` : ''}</text>
                                                <line x1={114} y1={WIRE_Y} x2={132} y2={WIRE_Y} stroke={wire(outP)} strokeWidth={2} strokeDasharray={dash(outP)} />
                                              </svg>
                                            </div>
                                          );
                                        }
                                        if (isBox(c.kind)) {
                                          const bs = st[c.id];
                                          const timer = TIMERS.includes(c.kind);
                                          const t1 = fmtAddr(c.tag);
                                          const t2 = fmtAddr(c.tag2 || 'I0.2');
                                          const line3 = c.kind === 'TONR' ? `R ${t1}  PT ${c.pt ?? 3}s` : timer ? `PT T#${(c.pt ?? 3) % 1 ? `${Math.round((c.pt ?? 3) * 1000)}ms` : `${c.pt ?? 3}s`}` : c.kind === 'CTD' ? `LD ${t1}` : c.kind === 'CTUD' ? `CD ${t2}  R ${t1}` : `R ${t1}`;
                                          return (
                                            <div key={c.id} {...wrap}>
                                              <svg width={132} height={ROW} style={{ display: 'block' }} onClick={pick}>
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
                                              </svg>
                                            </div>
                                          );
                                        }
                                        return (
                                          <div key={c.id} {...wrap}>
                                            <svg width={96} height={ROW} style={{ display: 'block' }} onClick={pick}>
                                              {selBox(isSel)}
                                              {label(c.tag)}
                                              <line x1={0} y1={WIRE_Y} x2={38} y2={WIRE_Y} stroke={wire(inP)} strokeWidth={2} strokeDasharray={dash(inP)} />
                                              <line x1={38} y1={WIRE_Y - 12} x2={38} y2={WIRE_Y + 12} stroke={wire(outP)} strokeWidth={2.5} />
                                              <line x1={58} y1={WIRE_Y - 12} x2={58} y2={WIRE_Y + 12} stroke={wire(outP)} strokeWidth={2.5} />
                                              {c.kind === 'NC' && <line x1={42} y1={WIRE_Y + 10} x2={54} y2={WIRE_Y - 10} stroke={wire(outP)} strokeWidth={2} />}
                                              {(c.kind === 'P' || c.kind === 'N') && <text x={48} y={WIRE_Y + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={wire(outP)} fontFamily={UI}>{c.kind}</text>}
                                              <line x1={58} y1={WIRE_Y} x2={96} y2={WIRE_Y} stroke={wire(outP)} strokeWidth={2} strokeDasharray={dash(outP)} />
                                            </svg>
                                          </div>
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
                            const ct = normAddr(c.tag);
                            const col = running ? (c.kind === '=' ? (rlo ? GREEN : IDLE) : (vals[ct] ? GREEN : IDLE)) : INK;
                            return (
                              <div
                                key={c.id}
                                {...dragSrc({ type: 'coil', id: c.id })}
                                {...dropZone('coil', e => {
                                  const r = e.currentTarget.getBoundingClientRect();
                                  const top = e.clientY < r.top + r.height / 2;
                                  return { t: { net: ni, coil: top ? ci : ci + 1 }, key: `k:${c.id}:${top ? 'T' : 'B'}` };
                                })}
                                style={{
                                  cursor: 'grab',
                                  opacity: drag?.id === c.id ? 0.35 : 1,
                                  boxShadow: hint === `k:${c.id}:T` ? `inset 0 3px 0 ${BAR}` : hint === `k:${c.id}:B` ? `inset 0 -3px 0 ${BAR}` : undefined,
                                }}
                              >
                                <svg width={96} height={ROW} style={{ display: 'block' }} onClick={() => setSel({ net: ni, coil: ci })}>
                                  {selBox(isSel)}
                                  {label(c.tag)}
                                  <line x1={0} y1={WIRE_Y} x2={38} y2={WIRE_Y} stroke={wire(rlo)} strokeWidth={2} strokeDasharray={dash(rlo)} />
                                  <path d={`M44,${WIRE_Y - 12} Q34,${WIRE_Y} 44,${WIRE_Y + 12}`} fill="none" stroke={col} strokeWidth={2.5} />
                                  <path d={`M52,${WIRE_Y - 12} Q62,${WIRE_Y} 52,${WIRE_Y + 12}`} fill="none" stroke={col} strokeWidth={2.5} />
                                  {c.kind !== '=' && <text x={48} y={WIRE_Y + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={col} fontFamily={UI}>{c.kind}</text>}
                                  <line x1={58} y1={WIRE_Y} x2={96} y2={WIRE_Y} stroke={wire(rlo)} strokeWidth={2} strokeDasharray={dash(rlo)} />
                                </svg>
                              </div>
                            );
                          })}
                          {n.coils.length === 0 && <span style={{ padding: '30px 10px 0', color: '#8a96a3', fontStyle: 'italic', whiteSpace: 'nowrap' }}>no coil</span>}
                        </div>
                        <div style={{ width: 3, flexShrink: 0, alignSelf: 'stretch', minHeight: ROW, background: INK }} />
                      </div>
                    </div>
                  );
                    }}
                  />
                ))}
                {nets.length === 0 && <div style={{ padding: 20, color: '#5b6875' }}>The block is empty. Click “+ Network” to start.</div>}
              </div>
            </>
          ) : (
            /* ── PLC Tags Table View ── */
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, padding: '6px 8px', background: '#e8edf2', borderBottom: '1px solid #b8c2cc', alignItems: 'center' }}>
                <button type="button" style={uiBtn} onClick={() => addNewTag('I')}>+ Input (%I)</button>
                <button type="button" style={uiBtn} onClick={() => addNewTag('Q')}>+ Output (%Q)</button>
                <button type="button" style={uiBtn} onClick={() => addNewTag('M')}>+ Memory (%M)</button>
                <button type="button" style={uiBtn} onClick={() => addNewTag('MW')}>+ Word (%MW)</button>
                <button type="button" style={uiBtn} onClick={() => addNewTag('IW')}>+ Analog input (%IW)</button>
                {!locked && (
                  <button type="button" style={uiBtn} onClick={resetTagsToDefault} title="Restore default S7-1200 tag list">
                    Reset defaults
                  </button>
                )}
                <span style={{ width: 1, height: 20, background: '#b8c2cc', margin: '0 3px' }} />
                <button type="button" style={uiBtn} onClick={() => setActiveView('block')}>Back to {currentBlock.name} [{currentBlock.kind}{currentBlock.number}]</button>
                <button type="button" style={uiBtn} title="Save this project in the browser" onClick={keep}>Save</button>
                {!locked && <button type="button" style={uiBtn} title="Open the project saved in this browser" onClick={loadSaved}>Open saved</button>}
                <button type="button" style={uiBtn} title="Download project as a .json file" onClick={downloadProjectJson}>Export .json</button>
                {!locked && <button type="button" style={uiBtn} title="Upload a project .json file" onClick={() => importInputRef.current?.click()}>Import .json</button>}
                <span style={{ flex: 1 }} />
                <button type="button" style={{ ...uiBtn, fontWeight: 600 }} title="Check the program for errors without running it" onClick={() => setShowCompile(true)}>Compile</button>
                <button onClick={toggleRun} style={{ ...uiBtn, fontWeight: 700, color: '#fff', border: 'none', padding: '5px 14px', background: running ? '#c0392b' : '#1f8f2e' }}>
                  {running ? '■ STOP' : '▶ Download and RUN'}
                </button>
              </div>

              {tagValidation.errors.length > 0 && (
                <div role="alert" style={{ padding: '8px 12px', background: '#fff5f5', borderBottom: '1px solid #e0b4b4', color: '#a4262c' }}>
                  <strong>Tag validation errors ({tagValidation.errors.length}):</strong>
                  <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                    {tagValidation.errors.map(err => <li key={err}>{err}</li>)}
                  </ul>
                </div>
              )}

              <div style={{ overflowX: 'auto', flex: 1 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, minWidth: 540 }}>
                  <thead>
                    <tr>
                      <th style={{ ...th, width: 34 }}>#</th>
                      <th style={th}>Name</th>
                      <th style={{ ...th, width: 96 }}>Data type</th>
                      <th style={{ ...th, width: 200 }}>Address</th>
                      <th style={{ ...th, width: 125 }}>Monitor / Modify</th>
                      <th style={{ ...th, width: 68 }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {project.tags.map((t, idx) => {
                      const issue = tagValidation.byIndex[idx];
                      const parsed = parseAddr(t.address);
                      const na = normAddr(t.address);
                      const hasError = !!issue;
                      return (
                        <tr key={idx} style={{ background: hasError ? '#fff7f7' : undefined }}>
                          <td style={{ ...td, color: '#64748b', fontVariantNumeric: 'tabular-nums' }}>{idx + 1}</td>
                          <td style={td}>
                            <input
                              value={t.name}
                              aria-label={`Tag name row ${idx + 1}`}
                              aria-invalid={!!issue?.nameError}
                              placeholder="Tag_Name"
                              onChange={e => updateTagName(idx, e.target.value)}
                              style={{
                                width: '100%',
                                boxSizing: 'border-box',
                                fontFamily: UI,
                                fontSize: 12,
                                padding: '2px 5px',
                                border: `1px solid ${issue?.nameError ? '#c0392b' : '#cbd5e1'}`,
                                borderRadius: 2,
                                background: '#fff',
                                color: INK,
                                userSelect: 'text',
                              }}
                            />
                            {issue?.nameError && (
                              <div style={{ color: '#a4262c', fontSize: 11, marginTop: 2 }}>{issue.nameError}</div>
                            )}
                          </td>
                          <td style={td}>
                            <select
                              aria-label={`Data type of ${t.name || `row ${idx + 1}`}`}
                              value={t.type}
                              onChange={e => handleTagTypeChange(idx, e.target.value as TagType)}
                              style={{ width: '100%', fontFamily: UI, fontSize: 12, padding: '2px 4px', border: '1px solid #cbd5e1', borderRadius: 2, background: '#fff' }}
                            >
                              <option value="Bool">Bool</option>
                              <option value="Int">Int</option>
                            </select>
                          </td>
                          <td style={td}>
                            {parsed ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                <select
                                  aria-label={`Memory area of ${t.name || `row ${idx + 1}`}`}
                                  value={parsed.area}
                                  onChange={e => handleTagAreaChange(idx, e.target.value as TagArea)}
                                  style={{
                                    fontFamily: 'Consolas, monospace',
                                    fontSize: 12,
                                    padding: '2px 3px',
                                    border: `1px solid ${issue?.addressError ? '#c0392b' : '#cbd5e1'}`,
                                    borderRadius: 2,
                                    background: '#fff',
                                    color: '#0a4fb3',
                                    fontWeight: 600,
                                  }}
                                >
                                  <option value="I">%I</option>
                                  <option value="Q">%Q</option>
                                  <option value="M">%M</option>
                                  <option value="MW">%MW</option>
                                  <option value="IW">%IW</option>
                                </select>
                                {parsed.type === 'Bool' ? (
                                  <>
                                    <input
                                      type="number"
                                      min={0}
                                      max={999}
                                      aria-label={`Byte offset of ${t.name || `row ${idx + 1}`}`}
                                      value={parsed.byte}
                                      onChange={e => {
                                        const b = Math.max(0, Math.min(999, Math.trunc(Number(e.target.value) || 0)));
                                        updateTagAddrAndType(idx, `${parsed.area}${b}.${parsed.bit ?? 0}`, t.type);
                                      }}
                                      style={{
                                        width: 52,
                                        fontFamily: 'Consolas, monospace',
                                        fontSize: 12,
                                        padding: '2px 4px',
                                        border: `1px solid ${issue?.addressError ? '#c0392b' : '#cbd5e1'}`,
                                        borderRadius: 2,
                                      }}
                                    />
                                    <span style={{ fontWeight: 700 }}>.</span>
                                    <select
                                      aria-label={`Bit offset of ${t.name || `row ${idx + 1}`}`}
                                      value={parsed.bit ?? 0}
                                      onChange={e => {
                                        const bit = Number(e.target.value);
                                        updateTagAddrAndType(idx, `${parsed.area}${parsed.byte}.${bit}`, t.type);
                                      }}
                                      style={{
                                        fontFamily: 'Consolas, monospace',
                                        fontSize: 12,
                                        padding: '2px 3px',
                                        border: `1px solid ${issue?.addressError ? '#c0392b' : '#cbd5e1'}`,
                                        borderRadius: 2,
                                        background: '#fff',
                                      }}
                                    >
                                      {[0, 1, 2, 3, 4, 5, 6, 7].map(b => <option key={b} value={b}>{b}</option>)}
                                    </select>
                                  </>
                                ) : (
                                  <input
                                    type="number"
                                    min={0}
                                    max={999}
                                    step={2}
                                    aria-label={`Word byte offset of ${t.name || `row ${idx + 1}`}`}
                                    value={parsed.byte}
                                    onChange={e => {
                                      const b = Math.max(0, Math.min(999, Math.trunc(Number(e.target.value) || 0)));
                                      updateTagAddrAndType(idx, `${parsed.area}${b}`, t.type);
                                    }}
                                    style={{
                                      width: 68,
                                      fontFamily: 'Consolas, monospace',
                                      fontSize: 12,
                                      padding: '2px 4px',
                                      border: `1px solid ${issue?.addressError ? '#c0392b' : '#cbd5e1'}`,
                                      borderRadius: 2,
                                    }}
                                  />
                                )}
                              </div>
                            ) : (
                              <input
                                value={t.address}
                                aria-label={`Raw address of ${t.name || `row ${idx + 1}`}`}
                                placeholder="e.g. I0.0 or MW10"
                                onChange={e => updateTagAddrAndType(idx, e.target.value, t.type)}
                                style={{
                                  width: '100%',
                                  boxSizing: 'border-box',
                                  fontFamily: 'Consolas, monospace',
                                  fontSize: 12,
                                  padding: '2px 5px',
                                  border: '1px solid #c0392b',
                                  borderRadius: 2,
                                }}
                              />
                            )}
                            {issue?.addressError && (
                              <div style={{ color: '#a4262c', fontSize: 11, marginTop: 2 }}>{issue.addressError}</div>
                            )}
                          </td>
                          <td style={td}>
                            {t.type === 'Int' ? (
                              <input
                                type="number"
                                aria-label={`Value of ${t.name || na}`}
                                title="Modify word value"
                                value={words[na] ?? 0}
                                onChange={e => setWord(na, Number(e.target.value))}
                                style={{
                                  width: '100%',
                                  boxSizing: 'border-box',
                                  fontFamily: 'Consolas, monospace',
                                  fontWeight: 700,
                                  color: running ? GREEN : '#475569',
                                  border: '1px solid #cbd5e1',
                                  borderRadius: 2,
                                  padding: '2px 4px',
                                }}
                              />
                            ) : (
                              <button
                                type="button"
                                title={parsed?.area === 'Q' ? 'Output value (driven by scan when RUN)' : 'Click to toggle bit state'}
                                onClick={() => { if (na) setInput(na, !vals[na]); }}
                                style={{
                                  border: `1px solid ${vals[na] ? GREEN : '#cbd5e1'}`,
                                  background: vals[na] ? '#e6f9e8' : '#f8fafc',
                                  color: vals[na] ? GREEN : '#64748b',
                                  fontFamily: 'Consolas, monospace',
                                  fontWeight: 700,
                                  fontSize: 11.5,
                                  padding: '2px 8px',
                                  borderRadius: 2,
                                  cursor: 'pointer',
                                }}
                              >
                                {vals[na] ? 'TRUE' : 'FALSE'}
                              </button>
                            )}
                          </td>
                          <td style={td}>
                            <button
                              type="button"
                              disabled={locked}
                              onClick={() => removeTag(idx)}
                              aria-label={`Delete tag ${t.name || na}`}
                              style={{
                                ...uiBtn,
                                padding: '2px 7px',
                                fontSize: 11.5,
                                color: locked ? '#94a3b8' : '#a4262c',
                                borderColor: locked ? '#cbd5e1' : '#e0b4b4',
                              }}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {project.tags.length === 0 && (
                      <tr>
                        <td colSpan={6} style={{ padding: '18px 12px', color: '#5b6875', textAlign: 'center' }}>
                          No PLC tags defined. Use the buttons above to add %I, %Q, %M, %MW or %IW tags.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {showCompile && (
        <section aria-label="Compile result" style={{ borderTop: '1px solid #8b99a8', background: '#fff' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, padding: '4px 10px', background: '#dfe6ee', borderBottom: '1px solid #b8c2cc' }}>
            <strong>Compile</strong>
            <span role="status" style={{ color: compiled.errors ? '#a4262c' : '#17692a', fontWeight: 600 }}>
              Compiling finished (errors: {compiled.errors}; warnings: {compiled.warnings})
            </span>
            {running && compiled.errors > 0 && <span style={{ color: '#a4262c' }}>The CPU still runs the last program without errors.</span>}
            <span style={{ flex: 1 }} />
            <button type="button" style={{ ...uiBtn, padding: '1px 8px' }} onClick={() => setShowCompile(false)}>Close</button>
          </div>
          {compiled.messages.length > 0 && (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, maxHeight: 190, overflowY: 'auto' }}>
              {compiled.messages.map((m, i) => (
                <li key={i} style={{ display: 'flex', gap: 10, alignItems: 'baseline', padding: '4px 10px', borderBottom: '1px solid #e6eaee', userSelect: 'text' }}>
                  <strong style={{ flexShrink: 0, width: 54, color: m.severity === 'error' ? '#a4262c' : '#8a5a00' }}>{m.severity === 'error' ? 'Error' : 'Warning'}</strong>
                  <span style={{ flex: 1, minWidth: 0 }}><span style={{ color: '#4a5a6a' }}>{m.path}:</span> {m.text}</span>
                  <button type="button" style={{ ...uiBtn, flexShrink: 0, padding: '1px 8px' }} onClick={() => goTo(m)}>Go to</button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {withPlant && !locked && (
        <section aria-label="Virtual machine" style={{ borderTop: '1px solid #8b99a8', background: '#fff', padding: '8px 10px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <label><strong>Virtual machine</strong>&nbsp;
              <select value={plantId} onChange={e => pickMachine(e.target.value)} style={{ ...uiBtn }}>
                <option value="none">None (buttons and lamps only)</option>
                {MACHINES.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
              </select>
            </label>
            {machine && <button type="button" style={uiBtn} onClick={() => setUpPlant(machine, [{ id: 1, title: '', blocks: [], coils: [] }], 'Tags are ready. Write your own program.')}>Start my own program</button>}
            {machine && <button type="button" style={uiBtn} onClick={() => setUpPlant(machine, machine.program(), 'Loaded the sample program.')}>Load sample program</button>}
            {backup && <button type="button" style={uiBtn} onClick={restoreBackup}>Back to my previous program</button>}
          </div>
          {machine && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 18px', marginTop: 8, alignItems: 'flex-start' }}>
              <div style={{ flex: '1 1 280px', maxWidth: 440 }}>
                {machine.view(plant ?? machine.init(), vals)}
                {machine.actions.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                    {machine.actions.map(a => {
                      const active = !!plant && !!a.on?.(plant);
                      return (
                        <button key={a.label} type="button" disabled={!running} aria-pressed={a.on ? active : undefined} onClick={() => actOnMachine(machine, a.act)}
                          style={{ ...uiBtn, padding: '6px 10px', opacity: running ? 1 : 0.5, background: active ? '#fbe3e0' : '#fdfdfd', borderColor: active ? '#c0392b' : '#b8c2cc' }}>
                          {a.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              {machine.hmi && (
                <div style={{ flex: '1 1 300px', minWidth: 0, maxWidth: 440 }}>
                  {machine.hmi({
                    online: running, vals, words, alarms: sim.alarms ?? [],
                    press: (address, down) => pushButton(address, down),
                    acknowledge: () => setSim(s0 => ({ ...s0, alarms: acknowledgeAll(s0.alarms ?? []) })),
                  })}
                </div>
              )}
              <div style={{ flex: '1 1 280px', minWidth: 0, maxWidth: 640, lineHeight: 1.55, userSelect: 'text' }}>
                <p style={{ margin: '0 0 6px' }}><strong>Task.</strong> {machine.task}</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))', gap: '0 12px', borderTop: '1px solid #b8c2cc' }}>
                  {machine.tags.filter(t => !t.address.startsWith('M')).map(t => {
                    const value = t.type === 'Int' ? words[t.address] ?? 0 : vals[t.address] ? 1 : 0;
                    return (
                      <div key={t.address} style={{ display: 'flex', gap: 6, padding: '2px 0', borderBottom: '1px solid #e6eaee', color: value && t.type === 'Bool' ? GREEN : INK }}>
                        <span style={{ fontFamily: 'Consolas, monospace', width: 48, flexShrink: 0 }}>{fmtAddr(t.address)}</span>
                        <span style={{ flex: 1, minWidth: 0 }}>{t.name}</span>
                        <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{value}</strong>
                      </div>
                    );
                  })}
                </div>
                {plant && <p style={{ margin: '8px 0 0' }}>Time {(plant.t / 1000).toFixed(0)} s. {machine.status(plant)}</p>}
                {plant && (plant.faults.length > 0 ? (
                  <ul role="alert" style={{ margin: '6px 0 0', paddingLeft: 18, color: '#a4262c' }}>
                    {plant.faults.map(f => <li key={f.key}>{f.text} (at {(f.at / 1000).toFixed(1)} s)</li>)}
                  </ul>
                ) : <p style={{ margin: '4px 0 0', color: '#17692a' }}>No unsafe operation so far.</p>)}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Simulator I/O & Memory bar (driven dynamically by project.tags) */}
      <div style={{ borderTop: '1px solid #8b99a8', background: '#e8edf2', padding: '8px 10px', display: 'flex', flexWrap: 'wrap', gap: '10px 18px', alignItems: 'center' }}>
        <strong>Simulator</strong>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ color: '#5b6875' }}>Inputs</span>
          {inputTags.length > 0 ? (
            inputTags.map(t => {
              if (machine?.sensors.includes(t.address)) {
                return (
                  <span key={t.address} title="Sensor: set by the virtual machine" style={{ padding: '3px 9px', border: `1px dashed ${vals[t.address] ? GREEN : '#8b99a8'}`, borderRadius: 2, background: vals[t.address] ? '#d9f5dc' : 'transparent' }}>
                    <div style={{ fontSize: 10.5, color: '#0a4fb3' }}>{fmtAddr(t.address)} (sensor)</div>
                    <div style={{ fontWeight: 600 }}>{t.name || t.address}</div>
                  </span>
                );
              }
              const closed = !!machine?.closed.includes(t.address);
              const mom = machine ? closed || machine.push.includes(t.address) : MOMENTARY.includes(t.address);
              const press = (down: boolean) => { if (!closed || running) pushButton(t.address, down, closed); };
              const handlers = mom
                ? { onPointerDown: () => press(true), onPointerUp: () => press(false), onPointerLeave: () => press(false) }
                : { onClick: () => setInput(t.address, !vals[t.address]) };
              return (
                <button
                  key={t.address}
                  type="button"
                  {...handlers}
                  title={closed ? 'Push button, normally closed: 1 at rest, 0 while pressed' : mom ? 'Push button: on while pressed' : 'Switch: click to toggle'}
                  style={{ ...uiBtn, minWidth: 86, background: vals[t.address] ? '#d9f5dc' : '#fdfdfd', borderColor: vals[t.address] ? GREEN : '#b8c2cc', touchAction: 'none' }}
                >
                  <div style={{ fontSize: 10.5, color: '#0a4fb3' }}>{fmtAddr(t.address)} {closed ? '(push, NC)' : machine?.latched?.includes(t.address) ? '(latching, NC)' : mom ? '(push)' : '(switch)'}</div>
                  <div style={{ fontWeight: 600 }}>{t.name || t.address}</div>
                </button>
              );
            })
          ) : (
            <span style={{ color: '#7a8794', fontStyle: 'italic' }}>No %I tags</span>
          )}
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ color: '#5b6875' }}>Outputs</span>
          {outputTags.length > 0 ? (
            outputTags.map(t => (
              <span key={t.address} style={{ display: 'flex', alignItems: 'center', gap: 5 }} title={fmtAddr(t.address)}>
                <span style={{ width: 14, height: 14, borderRadius: 7, border: '1px solid #6b7783', background: vals[t.address] ? '#3adb4a' : '#c9d0d7', boxShadow: vals[t.address] ? '0 0 6px #3adb4a' : 'none' }} />
                <span>{t.name || fmtAddr(t.address)}</span>
              </span>
            ))
          ) : (
            <span style={{ color: '#7a8794', fontStyle: 'italic' }}>No %Q tags</span>
          )}
        </div>

        {(memoryBoolTags.length > 0 || uniqueIntTags.length > 0) && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ color: '#5b6875' }}>Memory</span>
            {memoryBoolTags.map(t => (
              <span key={t.address} style={{ fontSize: 11.5, padding: '2px 6px', borderRadius: 2, background: vals[t.address] ? '#d9f5dc' : '#f7f9fb', border: `1px solid ${vals[t.address] ? GREEN : '#cfd6dd'}` }}>
                <span style={{ color: '#0a4fb3' }}>{fmtAddr(t.address)}</span> {t.name}: <strong>{vals[t.address] ? '1' : '0'}</strong>
              </span>
            ))}
            {uniqueIntTags.map(t => (
              <label key={t.address} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5, padding: '1px 6px', borderRadius: 2, background: '#f7f9fb', border: '1px solid #cfd6dd' }}>
                <span style={{ color: '#0a4fb3' }}>{fmtAddr(t.address)}</span>
                <span>{t.name}</span>
                <input
                  type="number"
                  aria-label={`Modify ${t.name}`}
                  value={words[t.address] ?? 0}
                  onChange={e => setWord(t.address, Number(e.target.value))}
                  style={{ width: 54, fontFamily: 'Consolas, monospace', fontWeight: 700, fontSize: 11.5, color: running ? GREEN : '#475569', border: '1px solid #cbd5e1', borderRadius: 2, padding: '0 3px' }}
                />
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Exercises guide */}
      {!plantOn && <div style={{ borderTop: '1px solid #cfd6dd', background: '#fff', padding: '8px 12px', lineHeight: 1.6, userSelect: 'text' }}>
        <strong>Drag and drop:</strong> drag an instruction to move it within a network or to another network; drag a toolbar button onto a rung to insert it there. Open <strong>PLC tags</strong> in the project tree to add, rename or remove %I, %Q, %M and %MW tags. <br />
        <strong>Try it:</strong> 1) Run the example and press Start_PB, then Stop_PB. &nbsp;2) Add a network that lights Alarm_Lamp while the motor is <em>not</em> running. &nbsp;3) Let Sensor_1 start the motor as well: add a parallel branch. &nbsp;4) Rebuild network 1 with a Set coil and a Reset coil. &nbsp;5) Put a TON with PT 3 s in front of Run_Lamp. &nbsp;6) Count presses of Start_PB with a CTU and light Alarm_Lamp at 3; reset with Switch_1. &nbsp;7) Use a TONR to total the running time of the motor. &nbsp;8) Load “Count with ADD”, then remove the P contact and watch Count run away: ADD executes on every scan while its input is on.
      </div>}
    </div>
  );
}
