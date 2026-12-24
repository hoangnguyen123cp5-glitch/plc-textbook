/**
 * Video ngắn gắn vào từng chuyên đề, mỗi video thành một slide trong bộ slide.
 *
 * Khác với video-index.ts (một video dài cho cả bài, chia theo mốc thời gian):
 * ở đây mỗi video là một clip YouTube riêng, một chuyên đề có thể có nhiều clip.
 *
 * Thêm video: thêm một mục vào mảng của chuyên đề. Khoá là '<slug bài>/<slug chuyên đề>'.
 */
export interface TopicVideo {
  /** ID video YouTube, không phải URL đầy đủ */
  id: string;
  title: string;
  durationSec: number;
  /** Ảnh bìa trong public/, hiện trước khi bấm phát */
  poster: string;
  /** Chèn sau slide nội dung thứ mấy (đếm từ 1) */
  afterSlide: number;
}

const topicVideos: Record<string, TopicVideo[]> = {
  '02-s7-1200-tia-portal/using-tia': [
    {
      id: 'YQ5rhissz2M',
      title: 'A quick tour of the interface',
      durationSec: 59,
      poster: '/images/videos/tour-of-the-interface.jpg',
      afterSlide: 1,
    },
  ],
};

export function getTopicVideos(lessonSlug: string, topicSlug: string): TopicVideo[] {
  return topicVideos[`${lessonSlug}/${topicSlug}`] ?? [];
}
