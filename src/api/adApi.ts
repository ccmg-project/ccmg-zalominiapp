
export interface AdVideo {
  id: string;
  url: string;
  title?: string;
  durationSeconds?: number;
}

// MOCK DATA
const MOCK_ADS: AdVideo[] = [
  {
    id: "mock-1",
    url: "https://d1ag5lbwvw0u26.cloudfront.net/videos/Download_1_voqpra_avm4lf.mp4",
    title: "CCMG - Ôn thi trắc nghiệm",
    durationSeconds: 61,
  },
  {
    id: "mock-2",
    url: "https://d1ag5lbwvw0u26.cloudfront.net/videos/Download_2_uxyijh_oeimvp.mp4",
    title: "CCMG - Ôn thi trắc nghiệm",
    durationSeconds: 29,
  },
  {
    id: "mock-3",
    url: "https://d1ag5lbwvw0u26.cloudfront.net/videos/Download_oq8zln_jglzsm.mp4",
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
