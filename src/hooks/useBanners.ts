import { useState, useEffect, useCallback } from "react";
import { useAtom } from "jotai";
import { bannerApi } from "@/api/bannerApi";
import { Banner } from "@/types/Banner";
import { bannersAtom } from "@/state/bannerState";

/**
 * Hook quản lý state và tải danh sách Banner từ backend API
 * @param position Vị trí hiển thị Banner (Mặc định: "HOME")
 */
export const useBanners = (position: string = "HOME") => {
  const [banners, setBanners] = useAtom(bannersAtom);
  const [loading, setLoading] = useState<boolean>(banners.length === 0);
  const [error, setError] = useState<Error | null>(null);

  const fetchBanners = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await bannerApi.getActiveBanners(position);
      console.log(data);
      
      setBanners(data);
    } catch (err) {
      console.error(`[useBanners] Failed to load banners for ${position}:`, err);
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }, [position]);

  useEffect(() => {
    fetchBanners();
  }, [fetchBanners]);

  return {
    banners,
    loading,
    error,
    refresh: fetchBanners,
  };
};
