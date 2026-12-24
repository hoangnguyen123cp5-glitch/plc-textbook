'use client';

import { IconX } from '@/components/ui/TechnicalIcons';

interface Props {
  color: string;
  onClose: () => void;
}

/** Dải nhắc xoay ngang điện thoại, chỉ hiện khi đang cầm dọc. */
export default function RotateHint({ color, onClose }: Props) {
  return (
    <div
      role="note"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '6px 6px 6px 14px',
        background: '#fff7e6',
        borderBottom: '1px solid #f3d9a4',
        color: '#0f172a',
        fontSize: '13.5px',
        lineHeight: 1.35,
        flexShrink: 0,
      }}
    >
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
        <rect x="3" y="3" width="8" height="13" rx="1.6" />
        <path d="M11 13h8.4a1.6 1.6 0 0 1 1.6 1.6v4.8a1.6 1.6 0 0 1-1.6 1.6H9.6A1.6 1.6 0 0 1 8 19.4V19" strokeDasharray="2.4 2.4" />
        <path d="M14.5 4.5a5 5 0 0 1 4.5 4.5M17 7.6 19 9.4l1.8-2" />
      </svg>
      <span style={{ flex: 1 }}>
        <strong>Turn your phone sideways</strong> for a larger view. Rotation lock must be off.
      </span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Hide this tip"
        style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'none', color: '#475569', cursor: 'pointer', flexShrink: 0 }}
      >
        <IconX size={18} />
      </button>
    </div>
  );
}
