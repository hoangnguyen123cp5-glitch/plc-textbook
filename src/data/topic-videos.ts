/**
 * Video ngắn gắn vào từng chuyên đề, mỗi nhóm video thành một slide trong bộ slide.
 *
 * Khác với video-index.ts (một video dài cho cả bài, chia theo mốc thời gian):
 * ở đây mỗi video là một clip YouTube riêng, một slide có thể chứa nhiều clip.
 *
 * Thêm video: thêm một mục vào nhóm của chuyên đề. Khoá là '<slug bài>/<slug chuyên đề>'.
 * Chỉ thêm video đã ở chế độ Không công khai hoặc Công khai; video Riêng tư không phát được trên web.
 */
export interface TopicVideo {
  /** ID video YouTube, không phải URL đầy đủ */
  id: string;
  title: string;
  durationSec: number;
  /** Ảnh bìa trong public/, hiện trước khi bấm phát */
  poster: string;
  /** Phụ đề đã in sẵn trong hình: không bật thêm phụ đề YouTube */
  burnedInCaptions?: boolean;
}

export interface TopicVideoGroup {
  /** Tiêu đề slide khi nhóm có nhiều video; nhóm một video dùng tên của video đó */
  title: string;
  /** Chèn sau slide nội dung thứ mấy (đếm từ 1) */
  afterSlide: number;
  videos: TopicVideo[];
}

const clip = (id: string, title: string, durationSec: number, poster: string): TopicVideo => ({
  id,
  title,
  durationSec,
  poster: `/images/videos/${poster}.jpg`,
});

const topicVideos: Record<string, TopicVideoGroup[]> = {
  '02-s7-1200-tia-portal/install-tia': [
    {
      title: 'Install TIA Portal',
      afterSlide: 4,
      videos: [clip('tTBMqpWU1fs', 'Install TIA Portal', 101, 'install-tia-portal')],
    },
  ],
  '02-s7-1200-tia-portal/using-tia': [
    {
      title: 'Watch: find your way around TIA Portal',
      afterSlide: 1,
      videos: [
        clip('YQ5rhissz2M', 'A quick tour of the interface', 59, 'a-quick-tour-of-the-interface'),
        clip('qn5AqG-1XWU', 'Look closer in Device view', 68, 'look-closer-in-device-view'),
        clip('V39YsSw0A0o', 'Network view and Program blocks', 55, 'network-view-and-program-blocks'),
      ],
    },
  ],
  '02-s7-1200-tia-portal/program-processing': [
    {
      title: 'Watch: set up the PLC',
      afterSlide: 1,
      videos: [
        { ...clip('CnZdl4Hve2w', 'Add a PLC to the project', 57, 'add-a-plc-to-the-project'), burnedInCaptions: true },
        clip('Y750Y0NkYhE', 'Configure the CPU', 79, 'configure-the-cpu'),
        clip('ZdCcebahCmk', 'Name the PLC', 45, 'name-the-plc'),
      ],
    },
    {
      title: 'Watch: tags and memory',
      afterSlide: 4,
      videos: [clip('Y1kWvq71Cdo', 'Create a PLC tag table', 47, 'create-a-plc-tag-table')],
    },
    {
      title: 'Watch: set up the network',
      afterSlide: 5,
      videos: [
        clip('f2X1HwPqlHs', 'Create a subnet', 48, 'create-a-subnet'),
        clip('mlyoxTrIP5U', 'Check the network in Network view', 51, 'check-the-network-in-network-view'),
      ],
    },
  ],
};

export function getTopicVideos(lessonSlug: string, topicSlug: string): TopicVideoGroup[] {
  return topicVideos[`${lessonSlug}/${topicSlug}`] ?? [];
}
