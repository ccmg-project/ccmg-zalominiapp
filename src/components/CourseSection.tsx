import React, { useState } from 'react';
import { Box, Text } from 'zmp-ui';

interface CourseSectionProps {
  onViewAll?: () => void;
  onTabChange?: (key: 'basis' | 'major') => void; // Callback khi đổi tab
}

const CourseSection: React.FC<CourseSectionProps> = ({onTabChange }) => {
  // State để quản lý tab đang active
  const [activeTab, setActiveTab] = useState<'basis' | 'major'>('basis');

  const handleTabClick = (tab: 'basis' | 'major') => {
    setActiveTab(tab);
    if (onTabChange) {
      onTabChange(tab);
    }
  };

  return (
    <Box className="mt-6 px-4">
      {/* 1. Phần Header: Title và Xem thêm */}
      <Box className="flex justify-between items-end mb-4">
        <Text.Title className="font-bold text-[19px] leading-none">
          Chủ Đề Của Tôi
        </Text.Title>
      </Box>

      {/* 2. Phần Tabs: Dạng Toggle Switch (Viên thuốc) */}
      <Box className="bg-[#E9EBED] p-1 rounded-full flex relative">
        {/* Tab Cơ sở */}
        <div
          onClick={() => handleTabClick('basis')}
          className={`flex-1 text-center py-2 rounded-full text-[15px] font-medium transition-all duration-200 cursor-pointer ${
            activeTab === 'basis'
              ? 'bg-white text-black shadow-sm font-bold'
              : 'text-gray-500 bg-transparent'
          }`}
        >
          Cơ sở
        </div>

        {/* Tab Chuyên Môn */}
        <div
          onClick={() => handleTabClick('major')}
          className={`flex-1 text-center py-2 rounded-full text-[15px] font-medium transition-all duration-200 cursor-pointer ${
            activeTab === 'major'
              ? 'bg-white text-black shadow-sm font-bold'
              : 'text-gray-500 bg-transparent'
          }`}
        >
          Chuyên Môn
        </div>
      </Box>

      {/* Khoảng cách dưới (nếu cần) */}
      <Box className="h-4"></Box>
    </Box>
  );
};

export default CourseSection;