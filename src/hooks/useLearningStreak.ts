import { useState, useEffect, useCallback } from "react";
import { rankingApi, LearningStreakOverview } from "@/api/rankingApi";

// Hook quản lý thông tin chuỗi ngày học chuyên cần (streak) của người dùng hiện tại
export const useLearningStreak = () => {
  const [streak, setStreak] = useState<LearningStreakOverview | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<any>(null);

  // Tải dữ liệu chuỗi chuyên cần từ máy chủ
  const fetchStreak = useCallback(async () => {
    try {
      setLoading(true);
      const data = await rankingApi.getLearningStreak();
      setStreak(data);
      setError(null);
    } catch (err) {
      setError(err);
      console.error("Lỗi khi tải thông tin chuỗi chuyên cần học tập:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Lắng nghe sự kiện để tự động đồng bộ lại chuỗi học tập khi điểm số thay đổi
  useEffect(() => {
    fetchStreak();

    window.addEventListener("userPointsUpdated", fetchStreak);
    return () => {
      window.removeEventListener("userPointsUpdated", fetchStreak);
    };
  }, [fetchStreak]);

  return { streak, loading, error, refetch: fetchStreak };
};
