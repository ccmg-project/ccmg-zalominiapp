import React from "react";
import { Box, Text, Avatar } from "zmp-ui";
import { MyRankResponse, DEFAULT_AVATAR_URL } from "@/api/rankingApi";
import { useZaloUser } from "@/hooks/useZaloUser";
import { RiStarFill, RiArrowRightSLine } from "@remixicon/react";
import { designSystem } from "@/constants/designSystem";
import { TierBadge } from "./TierBadge";

// Định nghĩa màu sắc hiển thị cho từng loại nhóm bậc xếp hạng
export const getTierColor = (tier: string) => {
  const clean = (tier || "").toLowerCase();
  if (clean.includes("đồng") || clean.includes("dong"))
    return { text: "#9A3412", bg: "#FFEDD5" }; // Màu Đồng/Nâu lá cây (Bronze)
  if (clean.includes("bạch kim") || clean.includes("bach kim"))
    return { text: "#1D4ED8", bg: "#DBEAFE" }; // Màu Xanh dương ngọc (Blue Platinum)
  if (clean.includes("bạc") || clean.includes("bac"))
    return { text: "#475569", bg: "#F1F5F9" }; // Màu Bạc/Xám khiên (Silver)
  if (clean.includes("vàng") || clean.includes("vang"))
    return { text: "#CA8A04", bg: "#FEF9C3" }; // Màu Vàng kim (Gold)
  if (clean.includes("kim cương") || clean.includes("kim cuong"))
    return { text: "#6D28D9", bg: "#EDE9FE" }; // Màu Tím đậm ngọc (Dark Purple Diamond)
  if (clean.includes("cao thủ") || clean.includes("cao thu"))
    return { text: "#E11D48", bg: "#FFE4E6" }; // Màu Đỏ hồng kim/Cao Thủ (Crimson Master)
  if (clean.includes("huyền thoại") || clean.includes("huyen thoai"))
    return { text: "#0891B2", bg: "#ECFEFF" }; // Màu Bạc sáng/Huyền Thoại (Silver-Cyan Legend)
  return { text: "#1E293B", bg: "#F8FAFC" };
};

interface UserRankInfoProps {
  myRank: MyRankResponse;
  variant?: "light" | "dark";
  showProgress?: boolean;
  showArrow?: boolean;
}

// Component hiển thị thông tin thứ hạng, cấp bậc của người dùng hiện tại
export const UserRankInfo: React.FC<UserRankInfoProps> = ({
  myRank,
  variant = "light",
  showProgress = false,
  showArrow = false,
}) => {
  const isDark = variant === "dark";
  const colors = getTierColor(myRank.tier);
  const { zaloUser } = useZaloUser();

  return (
    <Box className="flex flex-col gap-3">
      {/* Hàng thông tin chính */}
      <Box className="flex items-center gap-3">
        <Box className="relative flex-shrink-0">
          <Avatar
            src={zaloUser?.avatar || DEFAULT_AVATAR_URL}
            size={48}
            className={`border ${isDark ? "border-slate-700" : "border-slate-100"}`}
          />
          <TierBadge
            tierName={myRank.tier}
            size={22}
            className="absolute -bottom-1 -right-1"
          />
        </Box>
        <Box className="flex-1 min-w-0">
          <Box className="flex items-center gap-1.5">
            <Text
              className={`font-bold leading-tight text-sm ${isDark ? "text-white" : "text-slate-900"}`}
            >
              Bạn
            </Text>
            <Box
              className="px-1.5 py-0.5 rounded font-bold text-[9px]"
              style={{
                backgroundColor: colors.bg,
                color: colors.text,
              }}
            >
              {myRank.tier}
            </Box>
          </Box>
          <Text
            className={`mt-0.5 text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}
          >
            Xếp hạng hiện tại:{" "}
            <span
              className={`font-bold ${isDark ? "text-amber-400" : "text-slate-800"}`}
            >
              #{myRank.rank}
            </span>
          </Text>
        </Box>
        <Box className="text-right flex-shrink-0 flex items-center gap-1">
          <Box>
            <Box className="flex items-center gap-0.5 justify-end">
              <RiStarFill
                size={12}
                className={isDark ? "text-amber-400" : "text-amber-500"}
              />
              <Text
                className={`font-black leading-none text-sm ${isDark ? "text-white" : "text-slate-850"}`}
              >
                {myRank.point.toLocaleString()}
              </Text>
            </Box>
            {!isDark && (
              <Text className="text-[9px] text-slate-400 font-medium">
                Tổng điểm
              </Text>
            )}
          </Box>
          {showArrow && (
            <RiArrowRightSLine size={16} className="text-slate-400 ml-1" />
          )}
        </Box>
      </Box>

      {/* Thanh tiến trình phần trăm thăng cấp */}
      {showProgress && myRank.pointsNeeded > 0 && (
        <Box className="mt-1 border-t border-slate-50 pt-2.5">
          <Text className="text-[12px] text-slate-500 mb-1.5 text-center">
            Còn{" "}
            <span className="font-bold text-amber-600">
              +{myRank.pointsNeeded.toLocaleString()} Point
            </span>{" "}
            để lên cấp
          </Text>
          <Box className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden relative">
            <Box
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${myRank.percentage}%`,
                background: `linear-gradient(90deg, ${designSystem.colors.brand.primary} 0%, ${designSystem.colors.brand.blue} 100%)`,
              }}
            />
          </Box>
          <Box className="flex justify-between items-center text-[9px] text-slate-400 mt-1">
            <Text>{myRank.tier}</Text>
            <Text className="font-semibold text-slate-500">
              {myRank.percentage}%
            </Text>
          </Box>
        </Box>
      )}
    </Box>
  );
};
