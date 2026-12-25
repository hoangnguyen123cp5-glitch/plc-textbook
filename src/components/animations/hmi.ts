/* What an operator panel exchanges with the CPU: it reads tags, writes its own
   memory bits and keeps the alarm list. */

import { normAddr, type Vals, type Words } from './ladderCore';

export interface AlarmTag { address: string; /** Value that means "alarm". */ when: boolean; text: string }
export interface AlarmEntry { address: string; text: string; came: number; gone?: number; ack: boolean }

export interface HmiIo {
  /** False while the CPU is in STOP: the panel has no connection. */
  online: boolean;
  vals: Vals;
  words: Words;
  /** Write a memory bit: true while the key is pressed. */
  press: (address: string, down: boolean) => void;
  alarms: AlarmEntry[];
  acknowledge: () => void;
}

const KEEP = 30;
/** Newest first. Gives the same array back when nothing changed. */
export function trackAlarms(list: AlarmEntry[], tags: AlarmTag[], vals: Vals, t: number): AlarmEntry[] {
  let next = list;
  for (const a of tags) {
    const active = !!vals[normAddr(a.address)] === a.when;
    const open = next.findIndex(e => e.address === a.address && e.gone === undefined);
    if (active && open < 0) next = [{ address: a.address, text: a.text, came: t, ack: false }, ...next].slice(0, KEEP);
    else if (!active && open >= 0) next = next.map((e, i) => (i === open ? { ...e, gone: t } : e));
  }
  return next;
}
export const acknowledgeAll = (list: AlarmEntry[]) => list.map(e => (e.ack ? e : { ...e, ack: true }));
