import React from "react";
import { Box } from "zmp-ui";
import { EssayGroup } from "@/types/Essay";
import PageHeader from "@/components/common/ui/PageHeader";
import TabBar, { TabItem } from "@/components/common/ui/TabBar";
import SearchBar from "@/components/common/ui/SearchBar";
import { t } from "@/i18n";
import { designSystem } from "@/constants/designSystem";

interface EssayHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeTab: EssayGroup;
  onTabChange: (tab: EssayGroup) => void;
  showBack?: boolean;
  onBack?: () => void;
}

const EssayHeader: React.FC<EssayHeaderProps> = ({
  searchQuery,
  onSearchChange,
  activeTab,
  onTabChange,
  showBack = false,
  onBack,
}) => {
  const tabs: TabItem<EssayGroup>[] = [
    { key: "Kiến thức cơ sở", label: t("essay.tabs.basic") },
    { key: "Kiến thức chuyên môn", label: t("essay.tabs.professional") },
  ];

  return (
    <Box className="bg-white sticky top-0 z-50 shadow-sm ">
      {/* Title */}
      <PageHeader
        title={t("essay.title")}
        showBackIcon={showBack}
        onBackClick={onBack}
        backgroundColor={designSystem.colors.background.primary}
        textColor={designSystem.colors.text.primary}
        sticky={false}
      />

      {/* Search Bar */}
      <Box id="tour-essay-search" className="px-4 pb-4">
        <SearchBar
          value={searchQuery}
          onChange={onSearchChange}
          placeholder={t("essay.searchPlaceholder")}
        />
      </Box>

      {/* Tabs */}
      <Box id="tour-essay-tabs">
        <TabBar
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={onTabChange}
          sticky={false}
        />
      </Box>
    </Box>
  );
};

export default EssayHeader;
