import React from "react";
import { Box, Input } from "zmp-ui";
import { IoSearchOutline } from "react-icons/io5";
import { EssayGroup } from "@/types/Essay";
import PageHeader from "@/components/common/PageHeader";

interface EssayHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeTab: EssayGroup;
  onTabChange: (tab: EssayGroup) => void;
}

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
      <Box className="flex border-b border-gray-100">
        <button
          onClick={() => onTabChange("Kiến thức cơ sở")}
          className={`flex-1 py-3 text-sm font-semibold transition-all relative ${
            activeTab === "Kiến thức cơ sở"
              ? "text-gray-900"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >
          Kiến thức cơ sở
          {activeTab === "Kiến thức cơ sở" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#7A9AB5] rounded-t-full mx-4" />
          )}
        </button>
        <button
          onClick={() => onTabChange("Kiến thức chuyên môn")}
          className={`flex-1 py-3 text-sm font-semibold transition-all relative ${
            activeTab === "Kiến thức chuyên môn"
              ? "text-gray-900"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >
          Kiến thức chuyên môn
          {activeTab === "Kiến thức chuyên môn" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#7A9AB5] rounded-t-full mx-4" />
          )}
        </button>
      </Box>
    </Box>
  );
};

export default EssayHeader;
