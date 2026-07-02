import { useState, useEffect, useCallback } from "react";
import { rankingApi, MyRankResponse } from "@/api/rankingApi";
import { storage, STORAGE_KEYS } from "@/utils/storage";

// Lấy thông tin cấp bậc xếp hạng của người dùng hiện tại và tự động đồng bộ khi điểm số thay đổi
export const useMyRank = () => {
  const [myRank, setMyRank] = useState<MyRankResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<any>(null);

  // Gọi API lấy dữ liệu rank và lưu cấp bậc mới nhất vào bộ nhớ tạm
  const fetchRank = useCallback(async () => {
    try {
      const data = await rankingApi.getMyRank();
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
    fetchRank();

    window.addEventListener("userPointsUpdated", fetchRank);
    return () => {
      window.removeEventListener("userPointsUpdated", fetchRank);
    };
  }, [fetchRank]);

  return { myRank, loading, error, refetch: fetchRank };
};
