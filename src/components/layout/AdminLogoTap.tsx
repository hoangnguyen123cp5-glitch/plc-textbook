'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { isAdminCode, setAdmin, useIndustryAccess } from '@/lib/industryAccess';

const TAPS = 5;
const WINDOW_MS = 4000;

/* Kept outside React: the first click on the logo goes to the home page, which mounts a new nav. */
let taps: number[] = [];
let isOpen = false;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
function setOpen(open: boolean) {
  isOpen = open;
  listeners.forEach((l) => l());
}

/** Click handler for the logo: five quick clicks open the admin dialog. */
export function onLogoClick(e: React.MouseEvent) {
  const now = Date.now();
  taps = [...taps.filter((t) => now - t < WINDOW_MS), now];
  if (taps.length > 1) e.preventDefault();
  if (taps.length >= TAPS) {
    taps = [];
    setOpen(true);
  }
}

export function AdminDialog() {
  const open = useSyncExternalStore(
    subscribe,
    () => isOpen,
    () => false,
  );
  return open ? <Dialog /> : null;
}

const button: React.CSSProperties = {
  minHeight: '44px',
  padding: '8px 18px',
  borderRadius: '6px',
  border: '1px solid #1a3a6b',
  fontSize: '15px',
  fontWeight: 600,
  cursor: 'pointer',
};

function Dialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const { admin } = useIndustryAccess();
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => ref.current?.showModal(), []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (await isAdminCode(code.trim())) {
        setAdmin(true);
        setMessage('');
      } else {
        setMessage('This code is not correct.');
      }
    } catch {
      setMessage('The code can only be checked on the https address of the site.');
    }
    setCode('');
    setBusy(false);
  };

  return (
    <dialog
      ref={ref}
      onClose={() => setOpen(false)}
      aria-labelledby="admin-title"
      style={{
        margin: 'auto',
        width: 'min(400px, calc(100vw - 32px))',
        border: '1px solid #8b99a8',
        borderRadius: '10px',
        padding: '22px',
        color: '#17191b',
        fontSize: '15px',
        lineHeight: 1.5,
      }}
    >
      <h2 id="admin-title" style={{ fontSize: '19px', fontWeight: 700, color: '#1a3a6b', margin: '0 0 8px' }}>
        Teacher access
      </h2>
      {admin ? (
        <>
          <p style={{ margin: '0 0 16px' }}>The chapter “PLCs in industry” is open in this browser.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <button type="button" style={{ ...button, background: '#1a3a6b', color: '#fff' }} onClick={() => ref.current?.close()}>
              Close
            </button>
            <button type="button" style={{ ...button, background: '#fff', color: '#1a3a6b' }} onClick={() => setAdmin(false)}>
              Lock again
            </button>
          </div>
        </>
      ) : (
        <form onSubmit={submit}>
          <label htmlFor="admin-code" style={{ display: 'block', marginBottom: '6px' }}>
            Code
          </label>
          <input
            id="admin-code"
            type="password"
            autoComplete="off"
            autoFocus
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            style={{ width: '100%', minHeight: '44px', padding: '8px 12px', border: '1px solid #8b99a8', borderRadius: '6px', fontSize: '16px' }}
          />
          <p role="alert" style={{ minHeight: '23px', margin: '6px 0 10px', color: '#b3261e' }}>
            {message}
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="submit" disabled={busy} style={{ ...button, background: '#1a3a6b', color: '#fff' }}>
              {busy ? 'Checking' : 'Open'}
            </button>
            <button type="button" style={{ ...button, background: '#fff', color: '#1a3a6b' }} onClick={() => ref.current?.close()}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
