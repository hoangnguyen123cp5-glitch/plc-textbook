import React from 'react';

/**
 * Indicator lamp drawn as a plain filled circle — used in the simulators instead of
 * coloured emoji for LEDs, pilot lights and motor/pump status.
 */
export default function Lamp({
  on = true,
  color,
  size = 10,
  style,
}: {
  on?: boolean;
  color: string;
  size?: number;
  style?: React.CSSProperties;
}) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        borderRadius: '50%',
        background: on ? color : '#e2e8f0',
        border: `1px solid ${on ? color : '#cbd5e1'}`,
        verticalAlign: 'middle',
        flexShrink: 0,
        ...style,
      }}
    />
  );
}
