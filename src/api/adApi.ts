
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
    url: "https://res.cloudinary.com/dy8znt0yy/video/upload/v1774754057/Download_oq8zln_jglzsm.mp4",
    title: "CCMG - Ôn thi trắc nghiệm",
    durationSeconds: 61,
  },
  {
    id: "mock-2",
    url: "https://res.cloudinary.com/dy8znt0yy/video/upload/v1774754056/Download_2_uxyijh_oeimvp.mp4",
    title: "CCMG - Ôn thi trắc nghiệm",
    durationSeconds: 29,
  },
  {
    id: "mock-3",
    url: "https://res.cloudinary.com/dy8znt0yy/video/upload/v1774754056/Download_1_voqpra_avm4lf.mp4",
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
