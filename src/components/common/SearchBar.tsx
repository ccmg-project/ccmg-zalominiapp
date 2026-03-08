import React from "react";
import { Box, Input } from "zmp-ui";
import { IoSearchOutline, IoCloseCircle } from "react-icons/io5";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

/**
 * Reusable SearchBar component
 * Standardized based on EssayPage design
 */
const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = "Tìm kiếm...",
  className = "",
}) => {
  const handleClear = () => {
    onChange("");
  };

  return (
    <Box className={`relative ${className}`}>
      <Input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full pl-6 pr-4 text-sm transition-all"
        style={{
          backgroundColor: "#FFFFFF",
          border: "1px solid #C8D9E6",
          borderRadius: "12px",
          boxShadow: "0 2px 6px rgba(0, 0, 0, 0.04)",
          height: "44px",
        }}
      />
      <IoSearchOutline
        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#7A9AB5]"
        size={20}
      />
      {value && (
        <button
          onClick={handleClear}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#7A9AB5] hover:text-[#1E3A8A] transition-colors"
          type="button"
        >
          <IoCloseCircle size={20} />
        </button>
      )}
    </Box>
  );
};

export default SearchBar;
