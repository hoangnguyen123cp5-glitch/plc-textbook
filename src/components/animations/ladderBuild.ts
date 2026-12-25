/* Short helpers for writing sample programs. Ids are given in order, so a program is always built the same way. */

import { NO, NC, type Contact, type ContactKind, type Network } from './ladderCore';

export function ladderBuilder() {
  let id = 0;
  const next = () => { id += 1; return id; };
  const num = (kind: ContactKind, rest: Partial<Contact>): Contact => ({ id: next(), kind, tag: '', ...rest });
  return {
    no: (tag: string) => NO(next(), tag),
    nc: (tag: string) => NC(next(), tag),
    cmp: (a: string, op: string, b: number) => num('CMP', { a, op, b: String(b) }),
    move: (value: number, out: string) => num('MOVE', { a: String(value), out }),
    inc: (out: string) => num('ADD', { a: out, b: '1', out }),
    ton: (pt: number) => num('TON', { pt }),
    /** Coils are written "Q0.0", "S M0.0" or "R M0.0". */
    net: (title: string, blocks: Contact[][][], ...coils: string[]): Network => ({
      id: next(), title, blocks,
      coils: coils.map(c => {
        const [kind, tag] = c.includes(' ') ? c.split(' ') : ['=', c];
        return { id: next(), kind: kind as '=' | 'S' | 'R', tag };
      }),
    }),
  };
}
