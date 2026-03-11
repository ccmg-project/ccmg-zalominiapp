import { useState } from "react";
import { Page, Box, Text } from "zmp-ui";
import { NavigationDrawer } from "@/components/drawer";
import { HomeHeader, AnnouncementBar, QuickActions } from "@/components/home";
import { BannerSection, CourseSection } from "@/components/sections";
import { MOCK_BANNERS } from "@/constants/mockData";
import { useAnnouncements } from "@/hooks/useAnnouncements";
import { t } from "@/i18n";
import { useScrollToTop } from "@/hooks/useScrollToTop";

// Import cả Hook và Component để đảm bảo tính năng hoạt động
import {
  useDevModal,
  DevModalComponent,
} from "@/components/common/useDevModal";

const HomePage = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const { announcements } = useAnnouncements();
  const { scrollContainerRef, handleScroll } = useScrollToTop(300);

  // SỬA TẠI ĐÂY: Lấy đúng các thuộc tính mà Hook trả về
  const { visible, showDevModal, hideDevModal } = useDevModal();

  return (
    <Page className="bg-[#EEF5FA] relative flex flex-col h-screen">
      {/* Header */}
      <HomeHeader onMenuClick={() => setDrawerVisible(true)} />
      <AnnouncementBar data={announcements} />

      {/* Scrollable Content Area */}
      <Box
        ref={scrollContainerRef as any}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto pb-32 no-scrollbar"
      >
        {/* Quick Actions Grid */}
        <QuickActions />

        {/* Informational Banners */}
        <Box className="px-4 mb-2">
          <Text className="font-bold text-[#202244] text-[18px] mb-4">
            {t("home.newsTitle")}
          </Text>
        </Box>
        <BannerSection data={MOCK_BANNERS} />
        {/* SỬA TẠI ĐÂY: Dùng showDevModal thay cho showComingSoon */}
        {/* <TopicSection onTopicClick={showDevModal} /> */}
        <CourseSection onCourseClick={showDevModal} />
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