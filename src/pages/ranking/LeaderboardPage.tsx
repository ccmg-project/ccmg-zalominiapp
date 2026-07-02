import React, { useEffect, useState } from "react";
import { Page, Box, Text } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { designSystem } from "@/constants/designSystem";
import PageHeader from "@/components/common/ui/PageHeader";
import { rankingApi, LeaderboardItem } from "@/api/rankingApi";
import { Loading } from "@/components/common";
import { UserRankInfo } from "@/components/common";
import { RiVipCrown2Fill } from "@remixicon/react";
import {
  LeaderboardPodium,
  LeaderboardList,
  LeaderboardStickyBar,
} from "@/components/ranking";
import { useMyRank } from "@/hooks/useMyRank";

// Component trang bảng xếp hạng chính của ứng dụng
const LeaderboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState<LeaderboardItem[]>([]);
  const { myRank } = useMyRank();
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

  // Tách fetchData ra ngoài để có thể gọi lại từ event listener
  const fetchData = async () => {
    try {
      setLoading(true);
      const leaderboardData = await rankingApi.getLeaderboard();
      setLeaderboard(leaderboardData);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu bảng xếp hạng:", error);
    } finally {
      setLoading(false);
    }
  };

  // Gọi API lấy dữ liệu bảng xếp hạng và thứ hạng của tôi khi mount component
  useEffect(() => {
    fetchData();

    window.addEventListener("userPointsUpdated", fetchData);
    return () => {
      window.removeEventListener("userPointsUpdated", fetchData);
    };
  }, []);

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
          <LeaderboardPodium top3={top3} />

          {/* Danh sách cuộn từ Hạng #4 */}
          <Box className="flex flex-col">
            {remainingLeaderboard.map((item, index) => {
              const isMe = item.isCurrentUser || item.displayName === "Bạn";
              return (
                <LeaderboardList
                  key={`${item.displayName}-${index}`}
                  item={item}
                  isMe={isMe}
                />
              );
            })}
          </Box>
        </Box>
      </Box>

      {/* Sticky Bottom Bar cho tài khoản của tôi khi xếp hạng ngoài Top 100 */}
      {myRank && myRank.rank > 100 && (
        <LeaderboardStickyBar myRank={myRank} showSticky={showSticky} />
      )}
    </Page>
  );
};

export default LeaderboardPage;
