import React from 'react';
import { Box, Icon } from 'zmp-ui';

interface SearchBarProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}

/**
 * Reusable SearchBar component
 * Follows SRP - Single responsibility: handle search input
 */
const SearchBar: React.FC<SearchBarProps> = ({
    value,
    onChange,
    placeholder = 'Tìm kiếm...'
}) => {
    return (
        <Box
            className="flex items-center px-3 py-2 rounded-lg"
            style={{ backgroundColor: '#FFFFFF' }}
        >
            <Icon
                icon="zi-search"
                size={20}
                style={{ color: '#94A3B8', marginRight: '8px' }}
            />
            <input
                type="text"
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="flex-1 outline-none text-sm"
                style={{
                    border: 'none',
                    backgroundColor: 'transparent',
                    color: '#000000'
                }}
            />
        </Box>
    );
};

export default SearchBar;
