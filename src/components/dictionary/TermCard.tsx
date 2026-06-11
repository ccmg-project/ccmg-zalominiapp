import { IDictionaryTerm } from "@/api/dictionaryApi";
import { designSystem } from "@/constants/designSystem";
import { RiBookmarkFill, RiBookmarkLine } from "@remixicon/react";
import React from "react";
import { Box, Text } from "zmp-ui";

interface TermCardProps {
  term: IDictionaryTerm;
  isBookmarked: boolean;
  onToggleBookmark: (id: string, e: React.MouseEvent) => void;
  onClick: () => void;
}

// Thẻ hiển thị một thuật ngữ riêng biệt
export const TermCard: React.FC<TermCardProps> = React.memo(
  ({ term, isBookmarked, onToggleBookmark, onClick }) => {
    return (
      <Box
        onClick={onClick}
        className="p-4 mb-3 rounded-2xl flex flex-col justify-between active:scale-[0.99] transition-all cursor-pointer"
        style={{
          backgroundColor: designSystem.colors.background.primary,
          boxShadow: designSystem.elevation.sm,
          border: `1px solid ${designSystem.colors.brand.accent}40`,
        }}
      >
        <Box className="flex items-start justify-between mb-2">
          <Box className="flex-1 pr-2">
            <Text
              className="font-bold text-[16px] leading-snug"
              style={{ color: designSystem.colors.text.primary }}
            >
              {term.term}
            </Text>
          </Box>
          <Box
            onClick={(e) => onToggleBookmark(term._id, e)}
            className="p-1 -mr-1 rounded-full active:opacity-60 transition-opacity"
          >
            {isBookmarked ? (
              <RiBookmarkFill
                size={20}
                style={{ color: designSystem.colors.brand.star }}
              />
            ) : (
              <RiBookmarkLine
                size={20}
                style={{ color: designSystem.colors.gray[400] }}
              />
            )}
          </Box>
        </Box>

        <Text
          className="text-[13px] leading-relaxed line-clamp-2"
          style={{ color: designSystem.colors.text.secondary }}
        >
          {term.definition}
        </Text>
      </Box>
    );
  },
);
