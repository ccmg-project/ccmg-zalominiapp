
export interface AdVideo {
  id: string;
  url: string;
  title?: string;
  durationSeconds?: number;
}

// ─── MOCK DATA ───────────────────────────────────────────────────────────── 
const MOCK_ADS: AdVideo[] = [
  {
    id: "mock-1",
    url: "https://res.cloudinary.com/djmeybzjk/video/upload/v1774497742/Download_oq8zln.mp4",
    title: "CCMG - Ôn thi trắc nghiệm",
    durationSeconds: 61,
  },
  {
    id: "mock-2",
    url: "https://res.cloudinary.com/djmeybzjk/video/upload/v1774497745/Download_1_voqpra.mp4",
    title: "CCMG - Ôn thi trắc nghiệm",
    durationSeconds: 29,
  },
  {
    id: "mock-3",
    url: "https://res.cloudinary.com/djmeybzjk/video/upload/v1774497827/Download_2_uxyijh.mp4",
    title: "CCMG - Ôn thi trắc nghiệm",
    durationSeconds: 27,
  },
];

/**
 * Fetch the list of available video ads.
 */
export const adApi = {
  getVideoAds: async (): Promise<AdVideo[]> => {
    return Promise.resolve(MOCK_ADS);
  },
};
