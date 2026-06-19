import React, { useState } from "react";
import { Sheet, Box, Text } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import {
  RiBookmarkFill,
  RiBookmarkLine,
  RiFileCopyLine,
  RiCheckLine,
} from "@remixicon/react";
import type { IDictionaryTerm } from "@/api/dictionaryApi";

interface DefinationSheetProps {
  selectedTerm: IDictionaryTerm | null;
  setSelectedTerm: (term: IDictionaryTerm | null) => void;
  handleToggleBookmark: (id: string, e: React.MouseEvent) => void;
  bookmarkedIds: Set<string>;
}

export const DefinationSheet: React.FC<DefinationSheetProps> = ({
  selectedTerm,
  setSelectedTerm,
  handleToggleBookmark,
  bookmarkedIds,
}) => {
  const [copied, setCopied] = useState(false);

  // Sao chép nội dung định nghĩa vào clipboard
  const handleCopy = () => {
    if (!selectedTerm) return;
    const content = `${selectedTerm.term}\n\n${selectedTerm.definition}`;
    navigator.clipboard.writeText(content).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <Sheet
      visible={!!selectedTerm}
      onClose={() => setSelectedTerm(null)}
      mask
      handler
      swipeToClose
      height="auto"
    >
      {selectedTerm && (
        // Container tổng với chiều cao tối đa, flex để footer luôn dính dưới
        <Box className="flex flex-col max-h-[80vh]">
          {/* Vùng nội dung có thể cuộn */}
          <Box className="flex-1 overflow-y-auto p-5 pb-4 no-scrollbar">
            {/* Thuật ngữ */}
            <Text.Title
              className="font-extrabold text-[22px] mb-3 leading-tight"
              style={{ color: designSystem.colors.text.primary }}
            >
              {selectedTerm.term}
            </Text.Title>

            {/* Định nghĩa */}
            <Box
              className="p-4 rounded-2xl"
              style={{
                backgroundColor: designSystem.colors.brand.background,
                border: `1px solid ${designSystem.colors.brand.accent}60`,
              }}
            >
              <Text
                className="text-[15px] leading-relaxed whitespace-pre-line"
                style={{ color: designSystem.colors.text.secondary }}
              >
                {selectedTerm.definition}
              </Text>
            </Box>
          </Box>

          {/* Sticky Footer - luôn hiển thị, không bị ảnh hưởng bởi cuộn */}
          <Box
            className="shrink-0 flex items-center gap-3 px-5 py-4"
            style={{
              borderTop: `1px solid ${designSystem.colors.gray[100]}`,
              backgroundColor: designSystem.colors.background.primary,
            }}
          >
            {/* Nút Sao chép */}
            <Box
              onClick={handleCopy}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl active:scale-95 transition-all cursor-pointer"
              style={{
                backgroundColor: designSystem.colors.gray[100],
                color: designSystem.colors.text.primary,
              }}
            >
              {copied ? (
                <RiCheckLine size={18} style={{ color: "#22c55e" }} />
              ) : (
                <RiFileCopyLine size={18} />
              )}
              <span className="text-[14px] font-semibold">
                {copied ? "Đã sao chép!" : "Sao chép"}
              </span>
            </Box>

            {/* Nút Lưu lại */}
            <Box
              onClick={(e) => handleToggleBookmark(selectedTerm._id, e)}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl active:scale-95 transition-all cursor-pointer"
              style={{
                backgroundColor: bookmarkedIds.has(selectedTerm._id)
                  ? designSystem.colors.brand.star + "20"
                  : designSystem.colors.gray[100],
                color: bookmarkedIds.has(selectedTerm._id)
                  ? designSystem.colors.brand.star
                  : designSystem.colors.text.primary,
              }}
            >
              {bookmarkedIds.has(selectedTerm._id) ? (
                <RiBookmarkFill size={18} />
              ) : (
                <RiBookmarkLine size={18} />
              )}
              <span className="text-[14px] font-semibold">
                {bookmarkedIds.has(selectedTerm._id) ? "Đã lưu" : "Lưu lại"}
              </span>
            </Box>
          </Box>
        </Box>
      )}
    </Sheet>
  );
};
