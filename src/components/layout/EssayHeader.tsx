import React from "react";
import { Box, Input } from "zmp-ui";
import { IoSearchOutline } from "react-icons/io5";
import { EssayGroup } from "@/types/Essay";
import PageHeader from "@/components/common/PageHeader";
import TabBar, { TabItem } from "@/components/common/TabBar";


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
    <Box className="bg-white sticky top-0 z-50 shadow-sm pt-10">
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
        <div className="relative">
          <Input
            type="text"
            placeholder="Tìm danh mục hoặc nội dung..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-6 pr-4 text-sm transition-all"
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #C8D9E6",
              borderRadius: "12px",
              boxShadow: "0 2px 6px rgba(0, 0, 0, 0.04)",
            }}
          />
          <IoSearchOutline
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#7A9AB5]"
            size={20}
          />
        </div>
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
