/* Compile check for ladder projects, reported the way TIA Portal lists it in
   Inspector > Info > Compile. Errors stop the download; warnings do not. */

import {
  type Project, type Network, type Sel, type Contact,
  BOXES, MATH, isBox, isNum, isWord, normAddr, fmtAddr, parseAddr, validateTags,
} from './ladderCore';

export interface CompileMessage {
  severity: 'error' | 'warning';
  /** Where it is, e.g. "Main [OB1] ▸ Network 2" or "PLC tags". */
  path: string;
  text: string;
  blockId?: string;
  sel?: Sel;
}
export interface CompileResult { messages: CompileMessage[]; errors: number; warnings: number }

const CONTACTS = ['NO', 'NC', 'P', 'N'];
const KINDS: string[] = [...CONTACTS, ...BOXES, ...MATH, 'CMP', 'MOVE'];

/** On-board digital I/O of a CPU 1214C: %I0.0–%I1.5 and %Q0.0–%Q1.1 (analog: %IW64 and %IW66). */
const onBoard = (area: string, byte: number, bit: number) =>
  area === 'I' ? byte === 0 || (byte === 1 && bit <= 5) : byte === 0 || (byte === 1 && bit <= 1);

/** Instructions that may end a rung without a coil: they do something by themselves. */
const canEnd = (c: Contact) => isBox(c.kind) || c.kind === 'MOVE' || MATH.includes(c.kind);

export function compileProject(project: Project): CompileResult {
  const messages: CompileMessage[] = [];
  for (const e of validateTags(project.tags).errors) messages.push({ severity: 'error', path: 'PLC tags', text: e });

  const named = new Set(project.tags.map(t => normAddr(t.address)));
  const usedBits = new Set<string>();
  const usedWords = new Set<string>();
  const unnamed = new Set<string>();
  const offBoard = new Set<string>();
  const assigned = new Map<string, { path: string; blockId: string; sel: Sel; set: boolean }[]>();
  const instances = new Set<number>();

  for (const block of project.blocks) {
    if (block.kind === 'DB') continue;
    const blockPath = `${block.name} [${block.kind}${block.number}]`;
    if (!(block.kind === 'OB' && block.number === 1)) {
      messages.push({ severity: 'warning', path: blockPath, blockId: block.id, text: 'This simulator runs Main [OB1] only, so this block is never executed.' });
    }
    block.networks.forEach((n: Network, net) => {
      const path = `${blockPath} ▸ Network ${net + 1}`;
      const add = (severity: CompileMessage['severity'], text: string, sel: Sel = { net }) =>
        messages.push({ severity, path, text, blockId: block.id, sel });

      const operand = (raw: string | undefined, want: 'Bool' | 'Int', pin: string, sel: Sel) => {
        const a = normAddr(raw);
        const p = parseAddr(a);
        if (!p || p.type !== want) {
          add('error', a ? `${pin}: ${fmtAddr(a)} is not a valid ${want} operand.` : `${pin}: no operand entered.`, sel);
          return;
        }
        (want === 'Bool' ? usedBits : usedWords).add(a);
        if (!named.has(a) && !unnamed.has(a)) {
          unnamed.add(a);
          add('warning', `${fmtAddr(a)} has no name in the PLC tag table.`, sel);
        }
        if (!offBoard.has(a) && (p.area === 'IW' ? p.byte !== 64 && p.byte !== 66 : (p.area === 'I' || p.area === 'Q') && !onBoard(p.area, p.byte, p.bit ?? 0))) {
          offBoard.add(a);
          add('warning', `${fmtAddr(a)} is not on the CPU 1214C itself; a real station would need a signal module.`, sel);
        }
      };
      const value = (raw: string | undefined, pin: string, sel: Sel) => {
        if (/^-?\d+$/.test((raw ?? '').trim())) return;
        operand(raw, 'Int', pin, sel);
      };

      let last: Contact[] = [];
      n.blocks.forEach((bl, block2) => {
        last = [];
        bl.forEach((br, branch) => {
          if (br.length === 0) add('error', 'A parallel branch is empty. Put an instruction in it or delete it.', { net, block: block2, branch });
          br.forEach((c, el) => {
            const sel: Sel = { net, block: block2, branch, el };
            if (!KINDS.includes(c.kind)) { add('error', `Unknown instruction "${c.kind}".`, sel); return; }
            if (!CONTACTS.includes(c.kind) && c.kind !== 'CMP') {
              if (instances.has(c.id)) add('error', `${c.kind}: the instance %DB${c.id} is already used by another instruction.`, sel);
              instances.add(c.id);
            }
            if (isNum(c.kind)) {
              value(c.a, c.kind === 'MOVE' ? 'MOVE, IN' : `${c.kind}, IN1`, sel);
              if (c.kind !== 'MOVE') value(c.b, `${c.kind}, IN2`, sel);
              if (c.kind !== 'CMP') {
                operand(c.out, 'Int', `${c.kind}, OUT`, sel);
                if (parseAddr(c.out)?.area === 'IW') add('error', `${c.kind}, OUT: ${fmtAddr(c.out)} is an analog input and cannot be written here.`, sel);
              }
              if (c.kind === 'DIV' && !isWord(c.b) && Number(c.b) === 0) add('error', 'DIV: division by the constant 0.', sel);
            } else if (CONTACTS.includes(c.kind)) operand(c.tag, 'Bool', 'Contact', sel);
            else {
              if (['CTU', 'CTUD', 'TONR'].includes(c.kind)) operand(c.tag, 'Bool', `${c.kind}, R`, sel);
              if (c.kind === 'CTD') operand(c.tag, 'Bool', 'CTD, LD', sel);
              if (c.kind === 'CTUD') operand(c.tag2 || 'I0.2', 'Bool', 'CTUD, CD', sel);
            }
          });
          if (br.length) last.push(br[br.length - 1]);
        });
      });

      if (n.blocks.length > 0 && n.coils.length === 0 && !(last.length > 0 && last.every(canEnd))) {
        add('error', 'The rung is not finished: end it with a coil or a box such as MOVE.');
      }
      n.coils.forEach((c, coil) => {
        const sel: Sel = { net, coil };
        operand(c.tag, 'Bool', 'Coil', sel);
        const a = normAddr(c.tag);
        if (parseAddr(a)?.area === 'I') add('warning', `Coil: ${fmtAddr(a)} is an input; the next scan overwrites it with the terminal state.`, sel);
        assigned.set(a, [...(assigned.get(a) ?? []), { path, blockId: block.id, sel, set: c.kind !== '=' }]);
      });
      if (n.blocks.length === 0 && n.coils.length > 0) add('warning', 'The coil is connected straight to the power rail, so it is always energised.');
    });
  }

  /* Several "=" coils on one operand: only the last one that is scanned counts. S and R pairs are normal. */
  for (const [a, uses] of assigned) {
    if (uses.length < 2 || uses.every(u => u.set)) continue;
    const u = uses[uses.length - 1];
    const nets = [...new Set(uses.map(x => x.sel.net + 1))].join(', ');
    messages.push({ severity: 'warning', path: u.path, blockId: u.blockId, sel: u.sel, text: `${fmtAddr(a)} is written by ${uses.length} coils (network ${nets}). The last one scanned decides the result.` });
  }

  /* On a real CPU %MW10 is the same memory as %M10.0–%M11.7; here words and bits are stored apart. */
  const wordBytes = new Map<number, string>();
  for (const w of [...usedWords].filter(x => x.startsWith('MW')).sort((x, y) => parseAddr(x)!.byte - parseAddr(y)!.byte)) {
    const b = parseAddr(w)!.byte;
    const other = wordBytes.get(b);
    if (other) messages.push({ severity: 'warning', path: 'PLC tags', text: `%${other} and %${w} overlap. On a real CPU they would change each other; use even addresses.` });
    wordBytes.set(b, w); wordBytes.set(b + 1, w);
  }
  for (const bit of usedBits) {
    const p = parseAddr(bit)!;
    const w = p.area === 'M' ? wordBytes.get(p.byte) : undefined;
    if (w) messages.push({ severity: 'warning', path: 'PLC tags', text: `%${bit} lies inside %${w}. On a real CPU they would change each other.` });
  }

  const errors = messages.filter(m => m.severity === 'error').length;
  messages.sort((x, y) => Number(y.severity === 'error') - Number(x.severity === 'error'));
  return { messages, errors, warnings: messages.length - errors };
}
