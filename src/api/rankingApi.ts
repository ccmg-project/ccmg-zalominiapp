import { apiRequest } from "./client";
import { API_ENDPOINTS } from "./endpoints";
import { normalizeTierName } from "@/utils/normalizeTier";

export interface LeaderboardItem {
  rank: number;
  displayName: string;
  avatar: string;
  tier: string;
  point: number;
  isCurrentUser?: boolean;
}

export interface MyRankResponse {
  rank: number;
  tier: string;
  point: number;
  nextRankPoint: number;
  pointsNeeded: number;
  percentage: number;
}

// Cấu trúc dữ liệu thông tin chuỗi ngày học chuyên cần của học viên
export interface LearningStreakOverview {
  currentStreakDays: number;
  longestStreakDays: number;
  lastActivityDateKey: string | null;
  todayCompleted: boolean;
  awardedMilestones: number[];
  nextMilestone: number | null;
}

export const DEFAULT_AVATAR_URL =
  "https://d1ag5lbwvw0u26.cloudfront.net/common-images/user-default.svg";

export const rankingApi = {
  // Thực hiện gọi API để lấy danh sách bảng xếp hạng Top 100 học viên
  getLeaderboard: async (): Promise<LeaderboardItem[]> => {
    try {
      const responseData = await apiRequest<any>({
        url: API_ENDPOINTS.RANKING.LEADERBOARD,
        method: "GET",
        cache: false,
      } as any);
      const list = responseData?.data || [];
      return list.map((item: any) => {
        const rawTier =
          typeof item.tier === "object"
            ? item.tier?.name || "Đồng I"
            : item.tier || "Đồng I";
        return {
          rank: item.rank,
          displayName: item.displayName || "Người dùng Zalo",
          avatar: item.avatar || DEFAULT_AVATAR_URL,
          tier: normalizeTierName(rawTier),
          point:
            item.totalPoints !== undefined ? item.totalPoints : item.point || 0,
          isCurrentUser: item.isCurrentUser || false,
        };
      });
    } catch (error) {
      console.error("❌ Lỗi khi lấy danh sách bảng xếp hạng từ API:", error);
      return [];
    }
  },

  // Thực hiện gọi API lấy thông tin xếp hạng cá nhân của học viên hiện tại
  getMyRank: async (): Promise<MyRankResponse> => {
    try {
      const responseData = await apiRequest<any>({
        url: API_ENDPOINTS.RANKING.ME,
        method: "GET",
        cache: false,
      } as any);
      const raw = responseData?.data;
      if (!raw) {
        return {
          rank: 0,
          tier: "Đồng I",
          point: 0,
          nextRankPoint: 0,
          pointsNeeded: 0,
          percentage: 0,
        };
      }

      const progress = raw.progressToNextTier;
      const required = progress?.required || 0;
      const current = progress?.current || 0;
      const percentage =
        required > 0
          ? Math.min(100, Math.max(0, Math.round((current / required) * 100)))
          : 100;

      const rawTier =
        typeof raw.tier === "object"
          ? raw.tier?.name || "Đồng I"
          : raw.tier || "Đồng I";

      return {
        rank: typeof raw.rank === "object" ? raw.rank?.rank || 0 : raw.rank || 0,
        tier: normalizeTierName(rawTier),
        point: raw.totalPoints !== undefined ? raw.totalPoints : raw.point || 0,
        nextRankPoint:
          typeof raw.rank === "object"
            ? raw.rank?.pointsToOvertakePrevious || 0
            : 0,
        pointsNeeded: progress?.remaining || 0,
        percentage: percentage,
      };
    } catch (error) {
      console.error("❌ Lỗi khi lấy thông tin xếp hạng cá nhân từ API:", error);
      throw error;
    }
  },

  // Gọi API lấy thông tin chuỗi học tập liên tiếp (streak) của học viên
  getLearningStreak: async (): Promise<LearningStreakOverview> => {
    try {
      const responseData = await apiRequest<any>({
        url: API_ENDPOINTS.RANKING.LEARNING_STREAK,
        method: "GET",
        cache: false,
      } as any);
      return responseData?.data || {
        currentStreakDays: 0,
        longestStreakDays: 0,
        lastActivityDateKey: null,
        todayCompleted: false,
        awardedMilestones: [],
        nextMilestone: 3,
      };
    } catch (error) {
      console.error("❌ Lỗi khi lấy thông tin chuỗi chuyên cần học tập:", error);
      return {
        currentStreakDays: 0,
        longestStreakDays: 0,
        lastActivityDateKey: null,
        todayCompleted: false,
        awardedMilestones: [],
        nextMilestone: 3,
      };
    }
  },
};
