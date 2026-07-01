import { useState, useEffect } from "react";
import { Page, Box } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { NavigationDrawer } from "@/components/drawer";
import { HomeHeader, AnnouncementBar, QuickActions } from "@/components/home";
import { BannerSection, CourseSection } from "@/components/sections";
// import { mockBanners } from "@/mock/data";
import { useAnnouncements } from "@/hooks/useAnnouncements";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { designSystem } from "@/constants/designSystem";
import { TourService } from "@/services/TourService";

// Import cả Hook và Component để đảm bảo tính năng hoạt động
import {
  useDevModal,
  DevModalComponent,
} from "@/components/common/modals/useDevModal";
import { useScrollRestoration } from "@/hooks/useScrollRestoration";
import { DesignedBy } from "@/components/common";
import { useBanners } from "@/hooks/useBanners";
import { rankingApi, MyRankResponse } from "@/api/rankingApi";
import { UserRankInfo } from "@/components/common";

const HomePage = () => {
  const navigate = useNavigate();
  const [drawerVisible, setDrawerVisible] = useState(false);
  const { announcements } = useAnnouncements();
  const { scrollContainerRef, handleScroll } = useScrollToTop(300);
  const [myRank, setMyRank] = useState<MyRankResponse | null>(null);

  // Tải thông tin cấp bậc của người dùng từ API giả lập
  useEffect(() => {
    const fetchRank = async () => {
      try {
        const data = await rankingApi.getMyRank();
        setMyRank(data);
      } catch (error) {
        console.error("Lỗi khi tải thông tin cấp bậc:", error);
      }
    };
    fetchRank();

    // Đăng ký lắng nghe sự kiện điểm số thay đổi để cập nhật giao diện
    const handlePointsUpdate = () => {
      fetchRank();
    };
    window.addEventListener("userPointsUpdated", handlePointsUpdate);
    return () => {
      window.removeEventListener("userPointsUpdated", handlePointsUpdate);
    };
  }, []);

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

  const { savePosition } = useScrollRestoration(
    "home_page_scroll",
    scrollContainerRef as React.RefObject<HTMLElement>,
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
    </Page>
  );
};

export default HomePage;
