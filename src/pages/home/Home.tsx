import { useState, useEffect, useRef } from "react";
import { Page, Box } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { NavigationDrawer } from "@/components/drawer";
import {
  HomeHeader,
  AnnouncementBar,
  QuickActions,
  DailyStreakBoard,
} from "@/components/home";
import { BannerSection, CourseSection } from "@/components/sections";
// import { mockBanners } from "@/mock/data";
import { useAnnouncements } from "@/hooks/useAnnouncements";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { designSystem } from "@/constants/designSystem";
import { TourService } from "@/services/TourService";

import {
  useDevModal,
  DevModalComponent,
} from "@/components/common/modals/useDevModal";
import { useScrollRestoration } from "@/hooks/useScrollRestoration";
import { DesignedBy } from "@/components/common";
import { useBanners } from "@/hooks/useBanners";
import { UserRankInfo } from "@/components/common";
import { useMyRank } from "@/hooks/useMyRank";
import LevelUpModal from "@/components/common/modals/LevelUpModal";
import { storage, STORAGE_KEYS } from "@/utils/storage";
// Trang chủ hiển thị thông tin học tập, bảng xếp hạng và các khóa học của người dùng
const HomePage = () => {
  const navigate = useNavigate();
  const [drawerVisible, setDrawerVisible] = useState(false);
  const { announcements } = useAnnouncements();
  const { scrollContainerRef, handleScroll } = useScrollToTop(300);
  const { myRank,loading:myRankLoading } = useMyRank();
  const [levelUpInfo, setLevelUpInfo] = useState<{
    visible: boolean;
    tier: string;
  }>({
    visible: false,
    tier: "",
  });

  // Cờ theo dõi: chỉ kích hoạt kiểm tra thăng cấp sau khi sự kiện userPointsUpdated được gửi ít nhất 1 lần
  const isPointsUpdatedRef = useRef(false);

  // Lắng nghe sự kiện cập nhật điểm để đánh dấu sẵn sàng kiểm tra thăng cấp
  useEffect(() => {
    const handlePointsUpdated = () => {
      isPointsUpdatedRef.current = true;
    };
    window.addEventListener("userPointsUpdated", handlePointsUpdated);
    return () =>
      window.removeEventListener("userPointsUpdated", handlePointsUpdated);
  }, []);

  // So sánh cấp bậc để hiển thị modal thăng cấp, chỉ chạy sau khi điểm đã được cập nhật qua login
  useEffect(() => {
    if (!myRank || !myRank.tier) return;

    const oldTier = storage.getItem<string>(STORAGE_KEYS.LAST_KNOWN_TIER);

    if (isPointsUpdatedRef.current && oldTier && oldTier !== myRank.tier) {
      setLevelUpInfo({ visible: true, tier: myRank.tier });
    }

    storage.setItem(STORAGE_KEYS.LAST_KNOWN_TIER, myRank.tier);
  }, [myRank]);

  // Tải động danh sách banner từ MongoDB
  const { banners, loading: bannersLoading } = useBanners("HOME");

  // Start Tour
  useEffect(() => {
    TourService.start("home");
  }, []);

  // Preload banners - Theo dõi sự thay đổi của banners thật từ API
  useEffect(() => {
    if (banners && banners.length > 0) {
      banners.forEach((banner) => {
        const img = new Image();
        img.src = banner.imageUrl;
      });
    }
  }, [banners]);

  // SỬA TẠI ĐÂY: Lấy đúng các thuộc tính mà Hook trả về
  const { visible, showDevModal, hideDevModal } = useDevModal();

  const isReady = !bannersLoading && !myRankLoading;

  const { savePosition } = useScrollRestoration(
    "home_page_scroll",
    scrollContainerRef as React.RefObject<HTMLElement>,
    isReady,
  );

  const onScroll = (e: any) => {
    handleScroll(e);
    savePosition();
  };

  return (
    <Page
      className="relative flex flex-col h-screen"
      style={{ backgroundColor: designSystem.colors.brand.background }}
    >
      {/* Header */}
      <HomeHeader onMenuClick={() => setDrawerVisible(true)} />
      <AnnouncementBar data={announcements} />
      {/* Scrollable Content Area */}
      <Box
        ref={scrollContainerRef as any}
        onScroll={onScroll}
        className="flex-1 overflow-y-auto pb-20 no-scrollbar"
      >
        {/* Informational Banners - Hiển thị Skeleton mượt mà khi tải */}
        <BannerSection data={banners as any} loading={bannersLoading} />

        <QuickActions />
        {myRank && (
          <Box
            onClick={() => navigate("/leaderboard")}
            className="mx-4 my-3 p-4 rounded-2xl bg-white shadow-sm active:scale-[0.99] transition-transform duration-150 cursor-pointer"
          >
            <UserRankInfo myRank={myRank} showProgress showArrow />
          </Box>
        )}
        {/* Hiển thị bảng chuyên cần học tập chuyên nghiệp */}
        <DailyStreakBoard />
        {/* SỬA TẠI ĐÂY: Dùng showDevModal thay cho showComingSoon */}
        {/* <TopicSection onTopicClick={showDevModal} /> */}
        <CourseSection
          onCourseClick={showDevModal}
          includeSources={["GRESA", "TREBS"]}
        />
        <DesignedBy />
      </Box>

      {/* Navigation Drawer */}
      <NavigationDrawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
      />

      {/* QUAN TRỌNG: Phải thêm Component này để Modal có thể hiển thị trên màn hình */}
      <DevModalComponent visible={visible} onClose={hideDevModal} />

      <LevelUpModal
        visible={levelUpInfo.visible}
        tierName={levelUpInfo.tier}
        onClose={() => setLevelUpInfo({ visible: false, tier: "" })}
      />
    </Page>
  );
};

export default HomePage;
