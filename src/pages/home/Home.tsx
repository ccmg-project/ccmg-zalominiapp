import { useState } from "react";
import { Page, Box } from "zmp-ui";
import { NavigationDrawer } from "@/components/drawer";
import { HomeHeader, AnnouncementBar } from "@/components/home";
import { BannerSection, CourseSection, TopicSection } from "@/components/sections";
import { MOCK_BANNERS } from "@/constants/mockData";
import { useAnnouncements } from "@/hooks/useAnnouncements";
// Import cả Hook và Component để đảm bảo tính năng hoạt động
import {
  useDevModal,
  DevModalComponent,
} from "@/components/common/useDevModal";

const HomePage = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const { announcements } = useAnnouncements();

  // SỬA TẠI ĐÂY: Lấy đúng các thuộc tính mà Hook trả về
  const { visible, showDevModal, hideDevModal } = useDevModal();

  return (
    <Page className="bg-white relative flex flex-col h-screen">
      {/* Header */}
      <HomeHeader onMenuClick={() => setDrawerVisible(true)} />

      <AnnouncementBar data={announcements} />

      {/* Scrollable Content Area */}
      <Box className="flex-1 overflow-y-auto pb-32 no-scrollbar">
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