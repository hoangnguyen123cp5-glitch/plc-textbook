'use client';

import { useState } from 'react';
import { formatTimestamp } from '@/data/video-index';
import type { TopicVideo } from '@/data/topic-videos';
import TopicVideoPlayer from './TopicVideoPlayer';

interface Props {
  videos: TopicVideo[];
  color: string;
  narrow?: boolean;
  /** Điện thoại xoay ngang: dành chỗ tối đa cho video */
  compact?: boolean;
}

/** Một slide video: trình phát, kèm danh sách chọn khi slide có nhiều video. */
export default function TopicVideoGroup({ videos, color, narrow = false, compact = false }: Props) {
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState(false);
  const video = videos[active];
  // Đổi key để trình phát của video cũ bị gỡ, tránh hai video cùng chạy
  const player = <TopicVideoPlayer key={video.id} video={video} color={color} narrow={narrow} compact={compact} startPlaying={picked} />;

  if (videos.length === 1) return player;

  return (
    <div style={{ display: 'flex', flexDirection: narrow ? 'column' : 'row', gap: narrow || compact ? '14px' : '20px', height: narrow ? 'auto' : '100%', minHeight: 0 }}>
      <div style={{ flex: narrow ? 'none' : 1, minWidth: 0, minHeight: 0 }}>{player}</div>
      <ol
        aria-label="Videos on this slide"
        style={{ listStyle: 'none', margin: 0, padding: 0, width: narrow ? '100%' : compact ? '170px' : '270px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '6px', overflowY: narrow ? 'visible' : 'auto' }}
      >
        {videos.map((v, i) => {
          const current = i === active;
          return (
            <li key={v.id}>
              <button
                type="button"
                aria-current={current ? 'true' : undefined}
                onClick={() => {
                  if (current) return;
                  setActive(i);
                  setPicked(true);
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: compact ? '7px' : '10px',
                  padding: compact ? '9px 10px' : '10px 12px',
                  textAlign: 'left',
                  fontFamily: 'inherit',
                  fontSize: compact ? '13px' : '15px',
                  lineHeight: 1.35,
                  borderRadius: '8px',
                  border: `1px solid ${current ? color : '#cbd5e1'}`,
                  background: current ? `${color}12` : '#ffffff',
                  color: '#0f172a',
                  fontWeight: current ? 700 : 500,
                  cursor: current ? 'default' : 'pointer',
                }}
              >
                <span style={{ color, fontWeight: 700 }}>{i + 1}</span>
                <span style={{ flex: 1 }}>{v.title}</span>
                <span style={{ fontSize: compact ? '12px' : '13px', fontWeight: 500, color: '#475569' }}>{formatTimestamp(v.durationSec)}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
