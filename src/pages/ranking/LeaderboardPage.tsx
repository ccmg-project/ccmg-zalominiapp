import React, { useEffect, useState } from "react";
import { Page, Box, Text, Avatar } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { designSystem } from "@/constants/designSystem";
import PageHeader from "@/components/common/ui/PageHeader";
import {
  rankingApi,
  LeaderboardItem,
  MyRankResponse,
  DEFAULT_AVATAR_URL,
} from "@/api/rankingApi";
import { BOTTOM_NAV_HEIGHT } from "@/constants/navConfig";
import { Loading } from "@/components/common";
import { UserRankInfo, getTierColor } from "@/components/common";
import { TierBadge } from "@/components/common/ui/TierBadge";

import {
  RiTrophyFill,
  RiStarFill,
  RiVipCrown2Fill,
  RiArrowRightSLine,
} from "@remixicon/react";

// Component trang bảng xếp hạng chính của ứng dụng
const LeaderboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState<LeaderboardItem[]>([]);
  const [myRank, setMyRank] = useState<MyRankResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [showSticky, setShowSticky] = useState<boolean>(false);

  // Xử lý sự kiện cuộn để ẩn/hiển thị Sticky Bottom Bar khi thẻ tóm tắt trên cùng khuất khỏi màn hình
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollTop = e.currentTarget.scrollTop;
    if (scrollTop > 120) {
      setShowSticky(true);
    } else {
      setShowSticky(false);
    }
  };

  // Gọi API lấy dữ liệu bảng xếp hạng và thứ hạng của tôi khi mount component
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [leaderboardData, myRankData] = await Promise.all([
          rankingApi.getLeaderboard(),
          rankingApi.getMyRank(),
        ]);
        setLeaderboard(leaderboardData);
        setMyRank(myRankData);
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu bảng xếp hạng:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Render huy chương hoặc số thứ hạng cho Top 3
  const renderRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <Box className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-yellow-500 flex items-center justify-center shadow-md">
          <RiTrophyFill size={18} color="white" />
        </Box>
      );
    }
    if (rank === 2) {
      return (
        <Box className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-200 via-slate-300 to-slate-400 flex items-center justify-center shadow-md">
          <RiTrophyFill size={18} color="white" />
        </Box>
      );
    }
    if (rank === 3) {
      return (
        <Box className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 via-orange-500 to-amber-600 flex items-center justify-center shadow-md">
          <RiTrophyFill size={18} color="white" />
        </Box>
      );
    }
    return (
      <Text className="w-8 text-center font-bold text-sm text-slate-500">
        #{rank}
      </Text>
    );
  };

  if (loading) {
    return (
      <Page
        className="min-h-screen flex justify-center items-center"
        style={{ backgroundColor: designSystem.colors.brand.background }}
      >
        <Loading />
      </Page>
    );
  }

  return (
    <Page
      className="relative flex flex-col h-screen"
      style={{ backgroundColor: designSystem.colors.brand.background }}
    >
      {/* Page Header */}
      <PageHeader
        title={
          <Box className="font-bold text-base leading-tight">Bảng Xếp Hạng</Box>
        }
        showBackIcon
        onBackClick={() => navigate(-1)}
        backgroundColor={designSystem.colors.background.primary}
        style={{ borderBottom: "none" }}
      />

      {/* Scrollable Content */}
      <Box
        className="flex-1 overflow-y-auto pb-36 no-scrollbar"
        onScroll={handleScroll}
      >
        {/* User Progress Header Summary Card */}
        {myRank && (
          <Box className="m-4 p-4 rounded-2xl bg-white shadow-sm">
            <UserRankInfo myRank={myRank} showProgress />
          </Box>
        )}

        {/* Danh sách Top 100 */}
        <Box className="mx-4 bg-white rounded-2xl shadow-sm overflow-hidden mb-6">
          <Box className="px-4 py-3 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
            <Text className="font-bold text-sm text-slate-800">
              Top 100 Học Viên
            </Text>
            <Box className="flex items-center gap-1">
              <RiVipCrown2Fill
                size={14}
                className="text-amber-500 animate-pulse"
              />
              <Text className="text-xs text-slate-500 font-medium">
                Bảng vàng vinh danh
              </Text>
            </Box>
          </Box>

          <Box className="flex flex-col">
            {leaderboard.map((item, index) => {
              const colors = getTierColor(item.tier);
              const isMe = item.isCurrentUser || item.displayName === "Bạn";
              return (
                <Box
                  key={`${item.displayName}-${index}`}
                  className={`flex items-center gap-3 px-4 py-3 border-b border-slate-50 transition-colors duration-200 ${
                    isMe ? "bg-blue-50/70" : "active:bg-slate-50"
                  }`}
                >
                  {/* Cột Thứ hạng */}
                  <Box className="w-8 flex justify-center flex-shrink-0">
                    {renderRankBadge(item.rank)}
                  </Box>

                  {/* Cột Avatar */}
                  <Box className="relative flex-shrink-0">
                    <Avatar
                      src={item.avatar || DEFAULT_AVATAR_URL}
                      size={44}
                      className="border border-slate-100"
                    />
                    <Box className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow flex items-center justify-center border border-slate-100">
                      <TierBadge tierName={item.tier} size={20} />
                    </Box>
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
            })}
          </Box>
        </Box>
      </Box>

      {/* Sticky Bottom Bar cho tài khoản của tôi khi xếp hạng ngoài Top 100 */}
      {myRank && myRank.rank > 100 && (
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
              Cần thêm {myRank.nextRankPoint} Point để vượt hạng #
              {myRank.rank - 1}
            </Text>
            <RiArrowRightSLine size={16} />
          </Box>
        </Box>
      )}
    </Page>
  );
};

export default LeaderboardPage;
