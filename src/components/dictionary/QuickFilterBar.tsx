import { Box } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { RiBookmarkFill, RiBookmarkLine } from "@remixicon/react";
import { HOT_KEYWORDS } from "@/hooks/useDictionary";

interface QuickFilterBarProps {
  selectedKeyword: string;
  setSelectedKeyword: (keyword: string) => void;
  showOnlyBookmarks: boolean;
  setShowOnlyBookmarks: (show: boolean) => void;
  t: any;
}

export const QuickFilterBar: React.FC<QuickFilterBarProps> = ({
  selectedKeyword,
  setSelectedKeyword,
  showOnlyBookmarks,
  setShowOnlyBookmarks,
  t,
}) => {
  return (
    <Box
      className="py-2.5 px-4 overflow-x-auto no-scrollbar flex gap-3 shrink-0"
      style={{
        backgroundColor: designSystem.colors.background.primary,
        borderBottom: `1px solid ${designSystem.colors.gray[100]}`,
      }}
    >
      <Box
        onClick={() => setSelectedKeyword("")}
        className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
        style={{
          backgroundColor: !selectedKeyword
            ? designSystem.colors.brand.blue
            : designSystem.colors.gray[100],
          color: !selectedKeyword
            ? designSystem.colors.text.white
            : designSystem.colors.text.primary,
        }}
      >
        {t("common.all")}
      </Box>
      <Box
        onClick={() => setShowOnlyBookmarks(!showOnlyBookmarks)}
        className="px-3 py-1.5 flex items-center justify-center gap-1 rounded-full text-xs font-semibold transition-all active:scale-95 cursor-pointer shrink-0"
        style={{
          backgroundColor: showOnlyBookmarks
            ? designSystem.colors.brand.blue
            : designSystem.colors.gray[100],
          color: showOnlyBookmarks
            ? designSystem.colors.text.white
            : designSystem.colors.text.primary,
        }}
      >
        {showOnlyBookmarks ? (
          <RiBookmarkFill size={14} />
        ) : (
          <RiBookmarkLine size={14} />
        )}
        <span>Đã lưu</span>
      </Box>
      {HOT_KEYWORDS.map((keyword) => {
        const isSelected = selectedKeyword === keyword;
        return (
          <Box
            key={keyword}
            onClick={() => setSelectedKeyword(isSelected ? "" : keyword)}
            className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
            style={{
              backgroundColor: isSelected
                ? designSystem.colors.brand.blue
                : designSystem.colors.gray[100],
              color: isSelected
                ? designSystem.colors.text.white
                : designSystem.colors.text.primary,
            }}
          >
            {keyword}
          </Box>
        );
      })}
    </Box>
  );
};
