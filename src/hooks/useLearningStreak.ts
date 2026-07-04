import { useState, useEffect, useCallback } from "react";
import { rankingApi, LearningStreakOverview } from "@/api/rankingApi";

// Khai báo bộ nhớ đệm (Cache) toàn cục
let cachedStreak: LearningStreakOverview | null = null;

// Lắng nghe sự kiện toàn cục để xóa sạch cache chuyên cần khi có cập nhật điểm số (kể cả khi Home unmounted)
if (typeof window !== "undefined") {
  window.addEventListener("userPointsUpdated", () => {
    cachedStreak = null;
  });
}

// Hook quản lý thông tin chuỗi ngày học chuyên cần (streak) của người dùng hiện tại
export const useLearningStreak = () => {
  const [streak, setStreak] = useState<LearningStreakOverview | null>(cachedStreak);
  const [loading, setLoading] = useState<boolean>(!cachedStreak);
  const [error, setError] = useState<any>(null);

  // Tải dữ liệu chuỗi chuyên cần từ máy chủ, hỗ trợ tham số force để tải mới bỏ qua cache
  const fetchStreak = useCallback(async (force = false) => {
    // Sử dụng lại cache nếu đã có và không có yêu cầu tải mới bắt buộc
    if (cachedStreak && !force) {
      setStreak(cachedStreak);
      setLoading(false);
      return;
    }

    try {
      if (!cachedStreak) {
        setLoading(true);
      }
      const data = await rankingApi.getLearningStreak();
      cachedStreak = data;
      setStreak(data);
      setError(null);
    } catch (err) {
      setError(err);
      console.error("Lỗi khi tải thông tin chuỗi chuyên cần học tập:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Lắng nghe sự kiện để tự động đồng bộ lại chuỗi học tập khi điểm số thay đổi khi đang mounted
  useEffect(() => {
    fetchStreak(false);

    const handleForceFetch = () => fetchStreak(true);
    window.addEventListener("userPointsUpdated", handleForceFetch);
    return () => {
      window.removeEventListener("userPointsUpdated", handleForceFetch);
    };
  }, [fetchStreak]);

  return { streak, loading, error, refetch: () => fetchStreak(true) };
};
