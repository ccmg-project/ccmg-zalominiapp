import { useState } from "react";
import { Page, Box } from "zmp-ui";
import { useZaloUser } from "@/hooks/useZaloUser";
import { NavigationDrawer } from "@/components/drawer";
import { HomeHeader, AnnouncementBar } from "@/components/home";
import { BannerSection, TopicSection } from "@/components/sections";
import { BottomNav } from "@/components/navigation";
import { MOCK_ANNOUNCEMENTS, MOCK_BANNERS } from "@/constants/mockData";

const HomePage = () => {
  const [activeTab, setActiveTab] = useState("home");
  const [drawerVisible, setDrawerVisible] = useState(false);
  const { user } = useZaloUser();

  return (
    <Page className="bg-white relative flex flex-col h-screen">
      {/* Header */}
      <HomeHeader
        userName={user?.name}
        onMenuClick={() => setDrawerVisible(true)}
      />

      <AnnouncementBar data={MOCK_ANNOUNCEMENTS} />

      {/* Scrollable Content Area */}
      <Box className="flex-1 overflow-y-auto pb-32 no-scrollbar">
        <BannerSection data={MOCK_BANNERS} />
        <TopicSection />
      </Box>

      {/* Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onChange={setActiveTab}
        visible={!drawerVisible}
      />

      {/* Navigation Drawer */}
      <NavigationDrawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        userName={user?.name}
      />
    </Page>
  );
};

export default HomePage;
