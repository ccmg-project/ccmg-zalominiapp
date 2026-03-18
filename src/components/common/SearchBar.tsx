import React from "react";
import { Box, Input } from "zmp-ui";
import { IoSearchOutline, IoCloseCircle } from "react-icons/io5";
import { designSystem } from "@/constants/designSystem";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  id?: string;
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
  id,
}) => {
  const handleClear = () => {
    onChange("");
  };

  return (
    <Box id={id} className={`relative ${className}`}>
      <Input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full pl-6 pr-4 text-sm transition-all"
        style={{
          backgroundColor: designSystem.colors.background.primary,
          border: `1px solid ${designSystem.colors.brand.accent}`,
          borderRadius: designSystem.borderRadius.md,
          boxShadow: designSystem.elevation.sm,
          height: "44px",
        }}
      />
      <IoSearchOutline
        className="absolute left-3 top-1/2 transform -translate-y-1/2"
        style={{ color: designSystem.colors.brand.interactive }}
        size={20}
      />
      {value && (
        <button
          onClick={handleClear}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 transition-colors"
          style={{ color: designSystem.colors.brand.interactive }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.color = designSystem.colors.brand.primary)
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.color = designSystem.colors.brand.interactive)
          }
          type="button"
        >
          <IoCloseCircle size={20} />
        </button>
      )}
    </Box>
  );
};

export default SearchBar;
