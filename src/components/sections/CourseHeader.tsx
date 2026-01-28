import React, { useState } from 'react';
import { Box, Icon, Text } from 'zmp-ui';

interface TopicHeaderProps {
    title: string;
    searchValue?: string;
    onSearchChange?: (value: string) => void;
}

const TopicHeader: React.FC<TopicHeaderProps> = ({
    title,
    searchValue = '',
    onSearchChange
}) => {
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    const handleSearchClick = () => {
        setIsSearchOpen(!isSearchOpen);
        if (isSearchOpen && onSearchChange) {
            onSearchChange(''); // Clear search when closing
        }
    };

    return (
        <Box
            className="px-4 pt-14 pb-6 sticky top-0 z-50 h-32"
            style={{ backgroundColor: '#D4EAFA' }}
        >
            <Box className="flex items-end justify-between border-b border-gray-400 pb-2 mt-4">
                {/* Title - Hidden when search is open */}
                {!isSearchOpen && (
                    <Text.Title
                        className="text-[24px] font-bold text-[#2D3E50]"
                        style={{ lineHeight: '32px' }}
                    >
                        {title}
                    </Text.Title>
                )}

                {/* Search Input - Animated expansion */}
                {isSearchOpen && (
                    <Box
                        className="flex-1 flex items-center mr-2 "
                        style={{
                            animation: 'expandSearch 0.3s ease-out',
                        }}
                    >
                        <Icon
                            icon="zi-search"
                            size={20}
                            className="text-[#2D3E50] mr-2"
                        />
                        <input
                            type="text"
                            placeholder="Tìm kiếm khóa học..."
                            value={searchValue}
                            onChange={(e) => onSearchChange?.(e.target.value)}
                            className="flex-1 outline-none text-[18px] font-semibold text-[#2D3E50]"
                            style={{
                                border: 'none',
                                backgroundColor: 'transparent',
                            }}
                            autoFocus
                        />
                    </Box>
                )}

                {/* Search Icon / Close Button */}
                <Box className="cursor-pointer pb-1" onClick={handleSearchClick}>
                    <Icon
                        icon={isSearchOpen ? "zi-close" : "zi-search"}
                        size={24}
                        className="text-[#2D3E50]"
                    />
                </Box>
            </Box>

            {/* CSS Animation */}
            <style>{`
                @keyframes expandSearch {
                    from {
                        opacity: 0;
                        transform: translateX(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
            `}</style>
        </Box>
    );
};

export default TopicHeader;