import React from "react";
import { Box, Text, Avatar } from "zmp-ui";
import { LeaderboardItem, DEFAULT_AVATAR_URL } from "@/api/rankingApi";
import { TierBadge } from "@/components/common/ui/TierBadge";
import { RiStarFill } from "@remixicon/react";

interface LeaderboardPodiumProps {
  top3: LeaderboardItem[];
}

// component bục vinh danh
export const LeaderboardPodium: React.FC<LeaderboardPodiumProps> = ({
  top3,
}) => {
  if (top3.length < 3) return null;

  return (
    <Box className="bg-gradient-to-b from-slate-50/70 to-white px-4 pt-6 pb-3 border-b border-slate-100 flex items-end justify-center gap-2">
      {/* Hạng 2 */}
      <Box className="flex flex-col items-center flex-1 min-w-0">
        <Box className="relative flex flex-col items-center mb-2">
          <Box className="relative w-fit">
            <Avatar
              src={top3[1].avatar || DEFAULT_AVATAR_URL}
              size={52}
              className="border-2 border-slate-350 shadow-sm"
            />
            <TierBadge
              tierName={top3[1].tier}
              size={20}
              className="absolute -bottom-1 -right-1 z-10"
            />
          </Box>
        </Box>
        <Text className="text-[11px] font-bold text-slate-850 truncate w-full text-center">
          {top3[1].displayName}
        </Text>
        <Box className="flex items-center gap-0.5 mt-0.5">
          <RiStarFill size={9} className="text-slate-400" />
          <Text className="text-[10px] font-black text-slate-500">
            {top3[1].point.toLocaleString()}
          </Text>
        </Box>
        <Box
          className="w-full mt-3 rounded-t-xl flex flex-col items-center justify-center py-1.5 shadow-inner"
          style={{
            height: "55px",
            background: "linear-gradient(180deg, #F1F5F9 0%, #CBD5E1 100%)",
            border: "1px solid #94A3B8",
          }}
        >
          <Text className="text-xl font-extrabold text-slate-500">2</Text>
        </Box>
      </Box>

      {/* Hạng 1 */}
      <Box className="flex flex-col items-center flex-1 min-w-0 z-10 -translate-y-2">
        <Box className="relative flex flex-col items-center mb-2">
          <Box className="relative w-fit">
            <Avatar
              src={top3[0].avatar || DEFAULT_AVATAR_URL}
              size={64}
              className="border-2 border-amber-400 shadow-md"
            />
            <TierBadge
              tierName={top3[0].tier}
              size={24}
              className="absolute -bottom-1 -right-1 z-10"
            />
          </Box>
        </Box>
        <Text className="text-[11px] font-bold text-slate-850 truncate w-full text-center">
          {top3[0].displayName}
        </Text>
        <Box className="flex items-center gap-0.5 mt-0.5">
          <RiStarFill size={10} className="text-amber-500" />
          <Text className="text-[11px] font-black text-amber-600">
            {top3[0].point.toLocaleString()}
          </Text>
        </Box>
        <Box
          className="w-full mt-3 rounded-t-2xl flex flex-col items-center justify-center py-2 shadow-md"
          style={{
            height: "75px",
            background: "linear-gradient(180deg, #FEF08A 0%, #EAB308 100%)",
            border: "1px solid #CA8A04",
          }}
        >
          <Text className="text-2xl font-black text-yellow-900">1</Text>
        </Box>
      </Box>

      {/* Hạng 3 */}
      <Box className="flex flex-col items-center flex-1 min-w-0">
        <Box className="relative flex flex-col items-center mb-2">
          <Box className="relative w-fit">
            <Avatar
              src={top3[2].avatar || DEFAULT_AVATAR_URL}
              size={52}
              className="border-2 border-amber-600 shadow-sm"
            />
            <TierBadge
              tierName={top3[2].tier}
              size={20}
              className="absolute -bottom-1 -right-1 z-10"
            />
          </Box>
        </Box>
        <Text className="text-[11px] font-bold text-slate-850 truncate w-full text-center">
          {top3[2].displayName}
        </Text>
        <Box className="flex items-center gap-0.5 mt-0.5">
          <RiStarFill size={9} className="text-orange-400" />
          <Text className="text-[10px] font-black text-orange-600">
            {top3[2].point.toLocaleString()}
          </Text>
        </Box>
        <Box
          className="w-full mt-3 rounded-t-xl flex flex-col items-center justify-center py-1.5 shadow-inner"
          style={{
            height: "42px",
            background: "linear-gradient(180deg, #FFEDD5 0%, #D97706 100%)",
            border: "1px solid #B45309",
          }}
        >
          <Text className="text-xl font-extrabold text-amber-900">3</Text>
        </Box>
      </Box>
    </Box>
  );
};
