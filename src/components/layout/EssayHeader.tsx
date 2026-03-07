import React from "react";
import { Box } from "zmp-ui";
import { EssayGroup } from "@/types/Essay";
import PageHeader from "@/components/common/PageHeader";
import TabBar, { TabItem } from "@/components/common/TabBar";
import SearchBar from "@/components/common/SearchBar";

interface EssayHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeTab: EssayGroup;
  onTabChange: (tab: EssayGroup) => void;
}

const ESSAY_TABS: TabItem<EssayGroup>[] = [
  { key: "Kiến thức cơ sở", label: "Kiến thức cơ sở" },
  { key: "Kiến thức chuyên môn", label: "Kiến thức chuyên môn" },
];

const EssayHeader: React.FC<EssayHeaderProps> = ({
  searchQuery,
  onSearchChange,
  activeTab,
  onTabChange,
}) => {
  return (
    <Box className="bg-white sticky top-0 z-50 shadow-sm pt-safe-4">
      {/* Title */}
      <PageHeader
        title="Ôn thi tự luận"
        variant="centered"
        showBackIcon={false}
        backgroundColor="#FFFFFF"
        textColor="#1F2937"
      />

      {/* Search Bar */}
      <Box className="px-4 pb-4">
        <SearchBar
          value={searchQuery}
          onChange={onSearchChange}
          placeholder="Tìm danh mục hoặc nội dung..."
        />
      </Box>

      {/* Tabs */}
      <TabBar
        tabs={ESSAY_TABS}
        activeTab={activeTab}
        onTabChange={onTabChange}
        sticky={false}
      />
    </Box>
  );
};

export default EssayHeader;
