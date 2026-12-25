'use client';

import { useEffect, useState } from 'react';
import css from './industry.module.css';

type Command = 'Reset' | 'Start' | 'Hold' | 'Unhold' | 'Stop' | 'Abort' | 'Clear';
interface MachineState {
  text: string;
  on?: Partial<Record<Command, string>>;
  then?: string;
}

const COMMANDS: Command[] = ['Reset', 'Start', 'Hold', 'Unhold', 'Stop', 'Abort', 'Clear'];

/* Shortened PackML model. `then` is the state that follows by itself. */
const STATES: Record<string, MachineState> = {
  Stopped: { text: 'The machine is switched on but nothing moves.', on: { Reset: 'Resetting' } },
  Resetting: { text: 'Faults are cleared and the cylinders return home.', then: 'Idle' },
  Idle: { text: 'Ready and waiting for Start.', on: { Start: 'Starting' } },
  Starting: { text: 'Heaters and drives come up to speed.', then: 'Execute' },
  Execute: { text: 'Producing.', on: { Hold: 'Holding' } },
  Holding: { text: 'The machine stops at a point from which it can continue.', then: 'Held' },
  Held: { text: 'Waiting, for example until the operator has refilled labels.', on: { Unhold: 'Unholding' } },
  Unholding: { text: 'The machine gets back to production speed.', then: 'Execute' },
  Stopping: { text: 'A controlled stop. The current product is finished.', then: 'Stopped' },
  Aborting: { text: 'A serious fault. Everything stops as fast as is safe.', then: 'Aborted' },
  Aborted: { text: 'Waiting until the cause has been removed.', on: { Clear: 'Clearing' } },
  Clearing: { text: 'The fault is acknowledged and checked.', then: 'Stopped' },
};

function target(state: string, command: Command): string | undefined {
  const own = STATES[state].on?.[command];
  if (own) return own;
  if (command === 'Stop' && !/^(Stop|Abort|Clear)/.test(state)) return 'Stopping';
  if (command === 'Abort' && !/^Abort/.test(state)) return 'Aborting';
  return undefined;
}

export default function MachineStates() {
  const [state, setState] = useState('Execute');
  const { text, then } = STATES[state];

  useEffect(() => {
    if (!then) return;
    const timer = setTimeout(() => setState(then), 2200);
    return () => clearTimeout(timer);
  }, [then]);

  return (
    <div className={css.states}>
      <div aria-live="polite">
        <strong>{state}</strong>
        <p>{text}</p>
      </div>
      <div>
        {COMMANDS.map((c) => {
          const next = target(state, c);
          return (
            <button key={c} type="button" disabled={!next} onClick={() => next && setState(next)}>
              {c}
            </button>
          );
        })}
        <p>{then ? `Goes to ${then} by itself when this is done.` : 'Waits here for a command.'}</p>
      </div>
    </div>
  );
}
