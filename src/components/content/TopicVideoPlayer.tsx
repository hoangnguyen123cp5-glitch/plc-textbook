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
  /** Điện thoại xoay ngang: bỏ dòng thông tin dưới video để video to hơn */
  compact?: boolean;
  /** Phát ngay khi hiện, dùng khi người xem vừa chọn video trong danh sách */
  startPlaying?: boolean;
}

/** Hiện ảnh bìa trước; chỉ tải trình phát YouTube sau khi người xem bấm phát. */
export default function TopicVideoPlayer({ video, color, narrow = false, compact = false, startPlaying = false }: Props) {
  const [playing, setPlaying] = useState(startPlaying);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: narrow ? 'auto' : '100%', minHeight: 0, gap: '10px' }}>
      <div style={{ flex: narrow ? 'none' : 1, width: '100%', minHeight: 0, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', containerType: narrow ? undefined : 'size' }}>
        <div
          style={{
            position: 'relative',
            aspectRatio: '16 / 9',
            // Khung 16:9 lớn nhất vừa vùng trống, để ảnh bìa không bị cắt và video không có viền đen
            width: narrow ? '100%' : 'min(100cqw, calc(100cqh * 16 / 9))',
            borderRadius: '10px',
            overflow: 'hidden',
            border: '1px solid #cbd5e1',
            background: '#0f172a',
          }}
        >
          {playing ? (
            <iframe
              src={`${buildEmbedUrl(video, 0, !video.burnedInCaptions)}&autoplay=1`}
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
                  // Góc phải dưới: chỗ trống của thẻ mở đầu, không che tên video
                  right: '4%',
                  bottom: '6%',
                  width: narrow || compact ? 52 : 76,
                  height: narrow || compact ? 52 : 76,
                  borderRadius: '50%',
                  background: color,
                  border: '3px solid #ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg width={narrow || compact ? 22 : 30} height={narrow || compact ? 22 : 30} viewBox="0 0 24 24" fill="#fff" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </button>
          )}
        </div>
      </div>
      <div style={{ display: compact ? 'none' : 'flex', gap: '14px', fontSize: '13px', color: '#475569', flexShrink: 0 }}>
        <span>{formatTimestamp(video.durationSec)} · English subtitles</span>
        <a href={buildWatchUrl(video)} target="_blank" rel="noopener noreferrer" style={{ color, fontWeight: 600 }}>
          Watch on YouTube
        </a>
      </div>
    </div>
  );
}
