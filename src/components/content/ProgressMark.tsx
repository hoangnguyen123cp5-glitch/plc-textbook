import React from 'react';
import { IconCheck } from '@/components/ui/TechnicalIcons';

export type ProgressState = 'done' | 'current' | 'todo';

const LABELS: Record<ProgressState, string> = {
  done: 'Done',
  current: 'Current',
  todo: 'Not started',
};

/**
 * One status mark for every progress list in the course:
 * done = check, current = filled dot, todo = empty ring.
 * Done and current take the module accent colour; todo stays neutral.
 */
export default function ProgressMark({
  state,
  color,
  size = 12,
}: {
  state: ProgressState;
  color: string;
  size?: number;
}) {
  if (state === 'done') {
    return (
      <IconCheck
        size={size}
        strokeWidth={2.5}
        role="img"
        aria-label={LABELS.done}
        style={{ color }}
      />
    );
  }

  const dot = Math.max(6, Math.round(size * 0.6));
  return (
    <span
      role="img"
      aria-label={LABELS[state]}
      style={{
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <span
        style={{
          width: dot,
          height: dot,
          borderRadius: '50%',
          boxSizing: 'border-box',
          background: state === 'current' ? color : 'transparent',
          border: `1.5px solid ${state === 'current' ? color : '#cbd5e1'}`,
        }}
      />
    </span>
  );
}
