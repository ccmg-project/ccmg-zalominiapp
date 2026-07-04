import { useState, useEffect, useCallback } from "react";
import { rankingApi, MyRankResponse } from "@/api/rankingApi";
import { storage, STORAGE_KEYS } from "@/utils/storage";

// Khai báo bộ nhớ đệm (Cache) toàn cục
let cachedRank: MyRankResponse | null = null;

// Lắng nghe sự kiện toàn cục để xóa sạch cache kể cả khi hook không mounted (Home đang đóng)
if (typeof window !== "undefined") {
  window.addEventListener("userPointsUpdated", () => {
    cachedRank = null;
  });
}

// Lấy thông tin cấp bậc xếp hạng của người dùng hiện tại và tự động đồng bộ khi điểm số thay đổi
export const useMyRank = () => {
  const [myRank, setMyRank] = useState<MyRankResponse | null>(cachedRank);
  const [loading, setLoading] = useState<boolean>(!cachedRank);
  const [error, setError] = useState<any>(null);

  // Gọi API lấy dữ liệu rank, hỗ trợ tham số force để bắt buộc bỏ qua cache và tải mới
  const fetchRank = useCallback(async (force = false) => {
    // Sử dụng lại cache nếu có sẵn và không bắt buộc tải mới
    if (cachedRank && !force) {
      setMyRank(cachedRank);
      setLoading(false);
      return;
    }

    try {
      if (!cachedRank) {
        setLoading(true);
      }
      const data = await rankingApi.getMyRank();
      cachedRank = data;
      setMyRank(data);
      if (data && data.tier) {
        const existing = storage.getItem<string>(STORAGE_KEYS.LAST_KNOWN_TIER);
        if (!existing) {
          storage.setItem(STORAGE_KEYS.LAST_KNOWN_TIER, data.tier);
        }
      }
      setError(null);
    } catch (err) {
      setError(err);
      console.error("Lỗi khi tải thông tin cấp bậc:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Lắng nghe sự kiện thay đổi điểm số để tự động cập nhật lại thứ hạng
  useEffect(() => {
    fetchRank(false);

    const handleForceFetch = () => fetchRank(true);
    window.addEventListener("userPointsUpdated", handleForceFetch);
    return () => {
      window.removeEventListener("userPointsUpdated", handleForceFetch);
    };
  }, [fetchRank]);

  return { myRank, loading, error, refetch: () => fetchRank(true) };
};
