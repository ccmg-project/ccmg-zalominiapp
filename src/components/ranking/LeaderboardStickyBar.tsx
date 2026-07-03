import React from "react";
import { Box, Text } from "zmp-ui";
import { MyRankResponse } from "@/api/rankingApi";
import { BOTTOM_NAV_HEIGHT } from "@/constants/navConfig";
import { UserRankInfo } from "@/components/common";
import { RiArrowRightSLine } from "@remixicon/react";

interface LeaderboardStickyBarProps {
  myRank: MyRankResponse;
  showSticky: boolean;
}

export const LeaderboardStickyBar: React.FC<LeaderboardStickyBarProps> = ({
  myRank,
  showSticky,
}) => {
  return (
    <Box
      className={`fixed left-0 right-0 p-4 text-white flex flex-col gap-1.5 shadow-lg border-t border-slate-800 z-50 transition-all duration-300 transform ${
        showSticky
          ? "translate-y-0 opacity-100"
          : "translate-y-full opacity-0 pointer-events-none"
      }`}
      style={{
        bottom: `calc(${BOTTOM_NAV_HEIGHT}px + var(--zaui-safe-area-inset-bottom, 0px))`,
        background: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)",
        borderTopLeftRadius: "16px",
        borderTopRightRadius: "16px",
      }}
    >
      <UserRankInfo myRank={myRank} variant="dark" />
      <Box className="border-t border-slate-800 my-1" />
      <Box className="flex items-center justify-between text-xs text-amber-300 font-semibold px-1">
        <Text>
          Cần thêm {myRank.nextRankPoint} Point để vượt hạng #{myRank.rank - 1}
        </Text>
        <RiArrowRightSLine size={16} />
      </Box>
    </Box>
  );
};
