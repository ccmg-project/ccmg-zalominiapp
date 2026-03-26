import { useState, useEffect, useCallback } from "react";
import { adApi, AdVideo } from "@/api/adApi";

const SESSION_CACHE_KEY = "ad_videos_cache";

export const useAdVideo = () => {
  const [ads, setAds] = useState<AdVideo[]>([]);
  const [videoUrl, setVideoUrl] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pick a random ad from the loaded list
  const pickRandom = useCallback((adList: AdVideo[]) => {
    if (adList.length === 0) return;
    const random = adList[Math.floor(Math.random() * adList.length)];
    setVideoUrl(random.url);
  }, []);

  useEffect(() => {
    const loadAds = async () => {
      // Check session cache first
      try {
        const cached = sessionStorage.getItem(SESSION_CACHE_KEY);
        if (cached) {
          const parsed: AdVideo[] = JSON.parse(cached);
          setAds(parsed);
          pickRandom(parsed);
          setIsLoading(false);
          return;
        }
      } catch {
        // Cache corrupt, re-fetch
        sessionStorage.removeItem(SESSION_CACHE_KEY);
      }

      // Fetch from API (or mock)
      try {
        const data = await adApi.getVideoAds();
        sessionStorage.setItem(SESSION_CACHE_KEY, JSON.stringify(data));
        setAds(data);
        pickRandom(data);
      } catch (err) {
        console.error("Failed to load ad videos:", err);
        setError("Không tải được quảng cáo");
      } finally {
        setIsLoading(false);
      }
    };

    loadAds();
  }, [pickRandom]);

  // Call this to get a new random ad (e.g., each new ad show)
  const refreshAd = useCallback(() => {
    pickRandom(ads);
  }, [ads, pickRandom]);

  return { videoUrl, isLoading, error, refreshAd };
};
