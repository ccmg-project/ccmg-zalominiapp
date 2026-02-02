import React from 'react';
import { Box, Input } from 'zmp-ui';
import { IoSearchOutline } from 'react-icons/io5';
import { EssayGroup } from '@/types/Essay';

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
        <Box className="bg-[#D4EAFA]">
            {/* Title */}
            <Box className="px-4 pt-8 pb-3 flex justify-center">
                <h1 className="text-xl font-bold text-gray-900">Ôn thi tự luận</h1>
            </Box>

            {/* Search Bar */}
            <Box className="px-4 pb-3">
                <div className="relative">
                    <Input
                        type="text"
                        placeholder="Tìm danh mục hoặc nội dung..."
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-0 rounded-lg text-sm"
                        style={{ backgroundColor: '#F4F5F6' }}
                    />
                    <IoSearchOutline
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                        size={20}
                    />
                </div>
            </Box>

            {/* Tabs */}
            <Box className="flex">
                <button
                    onClick={() => onTabChange('Kiến thức cơ sở')}
                    className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'Kiến thức cơ sở'
                            ? 'text-blue-600 border-b-2 border-blue-600'
                            : 'text-gray-500 border-b border-gray-200'
                        }`}
                >
                    Kiến thức cơ sở
                </button>
                <button
                    onClick={() => onTabChange('Kiến thức chuyên môn')}
                    className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'Kiến thức chuyên môn'
                            ? 'text-blue-600 border-b-2 border-blue-600'
                            : 'text-gray-500 border-b border-gray-200'
                        }`}
                >
                    Kiến thức chuyên môn
                </button>
            </Box>
        </Box>
    );
};

export default EssayHeader;
