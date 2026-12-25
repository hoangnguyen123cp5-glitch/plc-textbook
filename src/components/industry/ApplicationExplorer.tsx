'use client';

import { useState } from 'react';
import Link from 'next/link';
import { INDUSTRY_APPS } from './industryApps';
import css from './industry.module.css';

export default function ApplicationExplorer() {
  const [appIndex, setAppIndex] = useState(0);
  const [caseIndex, setCaseIndex] = useState(1);
  const app = INDUSTRY_APPS[appIndex];
  const now = app.situations[caseIndex];

  return (
    <>
      <div className={css.apps} role="group" aria-label="Application">
        {INDUSTRY_APPS.map((a, i) => (
          <button
            key={a.name}
            type="button"
            aria-pressed={i === appIndex}
            onClick={() => {
              setAppIndex(i);
              setCaseIndex(1);
            }}
          >
            {a.name}
          </button>
        ))}
      </div>
      {/* The SVG comes only from constants in industryApps.ts. */}
      <div className={css.picture} dangerouslySetInnerHTML={{ __html: app.draw(now.state) }} />
      <div className={css.cases} role="group" aria-label="Situation">
        {app.situations.map((s, i) => (
          <button key={s.label} type="button" aria-pressed={i === caseIndex} onClick={() => setCaseIndex(i)}>
            {s.label}
          </button>
        ))}
      </div>
      <div className={css.now} aria-live="polite">
        <div>
          <h3>The PLC reads</h3>
          <p>{now.reads}</p>
        </div>
        <div>
          <h3>The PLC acts</h3>
          <p>{now.acts}</p>
        </div>
      </div>
      <div className={`${css.two} ${css.ruled}`}>
        <div>
          <h2>{app.heading}</h2>
          <p>{app.intro}</p>
          <h3>What must never happen</h3>
          <ul>
            {app.never.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Signals</h3>
          <table>
            <tbody>
              {app.signals.map(([signal, type]) => (
                <tr key={signal}>
                  <td>{signal}</td>
                  <td>{type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className={`${css.two} ${css.ruled}`}>
        <div>
          <h3>A real installation</h3>
          <p>{app.real}</p>
          <p>
            Source:{' '}
            {app.sources.map(([name, url], i) => (
              <span key={url}>
                {i > 0 && ', '}
                <a href={url}>{name}</a>
              </span>
            ))}
          </p>
        </div>
        <div>
          <h3>Build a small version</h3>
          <ul>
            {app.lessons.map(([name, path]) => (
              <li key={path}>
                <Link href={`/lessons/${path}`}>{name}</Link>
              </li>
            ))}
            {app.machine && (
              <li>
                In the <Link href="/simulator">PLC Compiler</Link>, choose “{app.machine}”.
              </li>
            )}
          </ul>
        </div>
      </div>
    </>
  );
}
