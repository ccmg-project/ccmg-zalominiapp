import React from "react";
import { Box, Text, Avatar } from "zmp-ui";
import { LeaderboardItem, DEFAULT_AVATAR_URL } from "@/api/rankingApi";
import { getTierColor } from "@/components/common";
import { TierBadge } from "@/components/common/ui/TierBadge";
import { RiStarFill } from "@remixicon/react";

interface LeaderboardListProps {
  item: LeaderboardItem;
  isMe: boolean;
}

export const LeaderboardList: React.FC<LeaderboardListProps> = ({
  item,
  isMe,
}) => {
  const colors = getTierColor(item.tier);

  return (
    <Box
      className={`flex items-center gap-3 px-4 py-3 border-b border-slate-50 transition-colors duration-200 ${
        isMe ? "bg-blue-50/70" : "active:bg-slate-50"
      }`}
    >
      {/* Cột Thứ hạng */}
      <Box className="w-8 flex justify-center flex-shrink-0">
        <Text className="w-8 text-center font-bold text-sm text-slate-500">
          #{item.rank}
        </Text>
      </Box>

      {/* Cột Avatar */}
      <Box className="relative flex-shrink-0">
        <Avatar
          src={item.avatar || DEFAULT_AVATAR_URL}
          size={44}
          className="border border-slate-100"
        />
        <TierBadge
          tierName={item.tier}
          size={20}
          className="absolute -bottom-1 -right-1"
        />
      </Box>

      {/* Cột Thông tin tên & cấp bậc */}
      <Box className="flex-1 min-w-0">
        <Text
          className={`font-bold text-sm truncate leading-tight ${isMe ? "text-blue-900" : "text-slate-850"}`}
        >
          {item.displayName} {isMe && "(Bạn)"}
        </Text>
        <Box className="flex items-center gap-1.5 mt-1">
          <Box
            className="px-1.5 py-0.2 rounded text-[9px] font-bold"
            style={{
              backgroundColor: colors.bg,
              color: colors.text,
            }}
          >
            {item.tier}
          </Box>
        </Box>
      </Box>

      {/* Cột Điểm */}
      <Box className="text-right flex-shrink-0">
        <Box className="flex items-center gap-0.5 justify-end">
          <RiStarFill size={12} className="text-amber-500" />
          <Text className="font-black text-sm text-slate-800 leading-tight">
            {item.point.toLocaleString()}
          </Text>
        </Box>
      </Box>
    </Box>
  );
};
