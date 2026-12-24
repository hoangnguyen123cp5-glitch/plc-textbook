'use client';

import { useState } from 'react';
import { asset } from '@/lib/asset';
import { buildEmbedUrl, buildWatchUrl, formatTimestamp } from '@/data/video-index';
import type { TopicVideo } from '@/data/topic-videos';

interface Props {
  video: TopicVideo;
  color: string;
  /** Màn hình hẹp: khung chạy theo chiều ngang thay vì lấp chiều cao slide */
  narrow?: boolean;
}

/** Hiện ảnh bìa trước; chỉ tải trình phát YouTube sau khi người xem bấm phát. */
export default function TopicVideoPlayer({ video, color, narrow = false }: Props) {
  const [playing, setPlaying] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: narrow ? 'auto' : '100%', minHeight: 0, gap: '10px' }}>
      <div style={{ flex: narrow ? 'none' : 1, width: '100%', minHeight: 0, display: 'flex', justifyContent: 'center' }}>
        <div
          style={{
            position: 'relative',
            aspectRatio: '16 / 9',
            width: narrow ? '100%' : undefined,
            height: narrow ? undefined : '100%',
            maxWidth: '100%',
            borderRadius: '10px',
            overflow: 'hidden',
            border: '1px solid #cbd5e1',
            background: '#0f172a',
          }}
        >
          {playing ? (
            <iframe
              src={`${buildEmbedUrl(video)}&autoplay=1`}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={`Play video: ${video.title}`}
              style={{ position: 'absolute', inset: 0, padding: 0, border: 'none', background: 'none', cursor: 'pointer' }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(video.poster)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              <span
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: 76,
                  height: 76,
                  borderRadius: '50%',
                  background: color,
                  border: '3px solid #ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg width="30" height="30" viewBox="0 0 24 24" fill="#fff" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </button>
          )}
        </div>
      </div>
      <div style={{ display: 'flex', gap: '14px', fontSize: '13px', color: '#475569', flexShrink: 0 }}>
        <span>{formatTimestamp(video.durationSec)} · English subtitles</span>
        <a href={buildWatchUrl(video)} target="_blank" rel="noopener noreferrer" style={{ color, fontWeight: 600 }}>
          Watch on YouTube
        </a>
      </div>
    </div>
  );
}
