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

  // Tách biệt Top 3 học viên đứng trên bục vinh quang và danh sách còn lại
  const top3 = leaderboard.slice(0, 3);
  const remainingLeaderboard = leaderboard.slice(3);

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

          {/* Bục Vinh Quang cho Top 3 */}
          {top3.length >= 3 && (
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
                    <TierBadge tierName={top3[1].tier} size={20} className="absolute -bottom-1 -right-1 z-10" />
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
                    background:
                      "linear-gradient(180deg, #F1F5F9 0%, #CBD5E1 100%)",
                    border: "1px solid #94A3B8",
                  }}
                >
                  <Text className="text-xl font-extrabold text-slate-500">
                    2
                  </Text>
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
                    <TierBadge tierName={top3[0].tier} size={24} className="absolute -bottom-1 -right-1 z-10" />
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
                    background:
                      "linear-gradient(180deg, #FEF08A 0%, #EAB308 100%)",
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
                    <TierBadge tierName={top3[2].tier} size={20} className="absolute -bottom-1 -right-1 z-10" />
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
                    background:
                      "linear-gradient(180deg, #FFEDD5 0%, #D97706 100%)",
                    border: "1px solid #B45309",
                  }}
                >
                  <Text className="text-xl font-extrabold text-amber-900">
                    3
                  </Text>
                </Box>
              </Box>
            </Box>
          )}

          <Box className="flex flex-col">
            {remainingLeaderboard.map((item, index) => {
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
                    <TierBadge tierName={item.tier} size={20} className="absolute -bottom-1 -right-1" />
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
