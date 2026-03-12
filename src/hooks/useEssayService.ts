import { useState, useEffect } from "react";
import { atom, useAtom } from "jotai";
import { serviceContainer } from "@/services/ServiceContainer";
import { Essay, EssayGroup } from "@/types/Essay";

// Global cache for essays
const essayCacheAtom = atom<Record<string, Essay[]>>({});

interface UseEssayServiceReturn {
  essays: Essay[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useEssayService = (group?: EssayGroup): UseEssayServiceReturn => {
  const [cache, setCache] = useAtom(essayCacheAtom);
  const cacheKey = group || "all";

  // Initialize with cached data if available
  const [essays, setEssays] = useState<Essay[]>(cache[cacheKey] || []);
  const [loading, setLoading] = useState<boolean>(!cache[cacheKey]);
  const [error, setError] = useState<string | null>(null);

  const fetchEssays = async (isRefetch = false) => {
    try {
      if (isRefetch || !cache[cacheKey]) {
        setLoading(true);
      }
      setError(null);

      let data: Essay[];
      if (group) {
        data = await serviceContainer.essayService.getByGroup(group);
      } else {
        data = await serviceContainer.essayService.getAll();
      }

      setEssays(data);
      setCache((prev) => ({ ...prev, [cacheKey]: data }));
    } catch (err) {
      console.error("Error fetching essays:", err);
      setError(err instanceof Error ? err.message : "Không thể tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Only fetch if not in cache or if forced
    if (!cache[cacheKey]) {
      fetchEssays();
    } else {
      setEssays(cache[cacheKey]);
      setLoading(false);
    }
  }, [group]);

  return {
    essays,
    loading,
    error,
    refetch: () => fetchEssays(true),
  };
};
