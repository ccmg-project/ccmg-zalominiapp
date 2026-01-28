import { useState } from "react";
import { Page, Box } from "zmp-ui";
import { NavigationDrawer } from "@/components/drawer";
import { HomeHeader, AnnouncementBar } from "@/components/home";
import { BannerSection, TopicSection } from "@/components/sections";
import { BottomNav } from "@/components/navigation";
import { MOCK_BANNERS } from "@/constants/mockData";
import { useAnnouncements } from "@/hooks/useAnnouncements";

const HomePage = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);

  const {announcements} = useAnnouncements();

  return (
    <Page className="bg-white relative flex flex-col h-screen">
      {/* Header */}
      <HomeHeader
        onMenuClick={() => setDrawerVisible(true)}
      />

      <AnnouncementBar data={announcements}/>

      {/* Scrollable Content Area */}
      <Box className="flex-1 overflow-y-auto pb-32 no-scrollbar">
        <BannerSection data={MOCK_BANNERS} />
        <TopicSection />
      </Box>

      {/* Bottom Navigation */}
      <BottomNav visible={!drawerVisible} />

      {/* Navigation Drawer */}
      <NavigationDrawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
      />
    </Page>
  );
};

export default HomePage;
