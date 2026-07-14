import { useState, useEffect, useCallback } from "react";
import { rankingApi, LeaderboardItem } from "@/api/rankingApi";

// Bộ nhớ đệm bảng xếp hạng toàn cục được lưu trữ bên ngoài vòng đời của hook để tránh bị xóa khi chuyển tab
let cachedLeaderboard: LeaderboardItem[] | null = null;

// Thời gian ghi nhận lần gọi API bảng xếp hạng thành công gần nhất
let lastFetchedTime = 0;

// Khoảng thời gian tồn tại tối đa của bộ nhớ đệm bảng xếp hạng (mặc định là 5 phút)
const CACHE_DURATION = 5 * 60 * 1000;

// Lắng nghe sự kiện toàn cục để xóa sạch cache bảng xếp hạng kể cả khi hook không mounted
if (typeof window !== "undefined") {
  window.addEventListener("userPointsUpdated", () => {
    cachedLeaderboard = null;
    lastFetchedTime = 0;
  });
}

// Hook lấy danh sách bảng xếp hạng có cơ chế lưu cache và revalidate thông minh
export const useLeaderboard = () => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardItem[]>(
    cachedLeaderboard || [],
  );
  const [loading, setLoading] = useState<boolean>(!cachedLeaderboard);
  const [error, setError] = useState<any>(null);

  // Thực hiện tải dữ liệu bảng xếp hạng từ API và cập nhật lại bộ nhớ đệm
  const fetchLeaderboard = useCallback(async (force = false) => {
    const now = Date.now();
    // Trả về dữ liệu từ bộ nhớ đệm nếu chưa hết hạn và không bắt buộc tải mới
    if (
      cachedLeaderboard &&
      now - lastFetchedTime < CACHE_DURATION &&
      !force
    ) {
      setLeaderboard(cachedLeaderboard);
      setLoading(false);
      return;
    }

    try {
      if (!cachedLeaderboard) {
        setLoading(true);
      }
      const data = await rankingApi.getLeaderboard();
      cachedLeaderboard = data;
      lastFetchedTime = now;
      setLeaderboard(data);
      setError(null);
    } catch (err) {
      setError(err);
      console.error("Lỗi khi tải bảng xếp hạng trong hook:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Lắng nghe các sự kiện và gọi hàm tải dữ liệu ban đầu
  useEffect(() => {
    fetchLeaderboard(false);

    // Sự kiện bắt buộc tải mới dữ liệu khi người dùng thay đổi điểm số cá nhân
    const handleForceFetch = () => fetchLeaderboard(true);
    window.addEventListener("userPointsUpdated", handleForceFetch);
    return () => {
      window.removeEventListener("userPointsUpdated", handleForceFetch);
    };
  }, [fetchLeaderboard]);

  return { leaderboard, loading, error, refetch: () => fetchLeaderboard(true) };
};
