'use client';

import { useState } from 'react';
import { LINE_SITUATIONS, drawLine } from './lineSituations';
import css from './industry.module.css';

export default function PlantLine() {
  const [index, setIndex] = useState(1);
  const now = LINE_SITUATIONS[index];
  return (
    <>
      {/* The SVG comes only from constants in lineSituations.ts. */}
      <div className={css.picture} dangerouslySetInnerHTML={{ __html: drawLine(now.state) }} />
      <div className={`${css.cases} ${css.six}`} role="group" aria-label="Situation on the line">
        {LINE_SITUATIONS.map((s, i) => (
          <button key={s.label} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>
            {s.label}
          </button>
        ))}
      </div>
      <div className={css.now} aria-live="polite">
        <div>
          <h3>What happens</h3>
          <p>{now.happens}</p>
        </div>
        <div>
          <h3>Why</h3>
          <p>{now.why}</p>
        </div>
      </div>
    </>
  );
}
