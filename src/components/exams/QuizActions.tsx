import { Box, Icon } from "zmp-ui";

import { t } from "@/i18n";
import CustomButton from "@/components/drawer/CustomButton";
import { designSystem } from "@/constants/designSystem";
import { RiBookmarkLine, RiBookmarkFill } from "@remixicon/react";

interface QuizActionsProps {
  onPrev: () => void;
  onNext: () => void;
  onReview?: () => void;
  onBookmark?: () => void;
  isBookmarked?: boolean;
  isFirst: boolean;
  isLast: boolean;
}

export const QuizActions: React.FC<QuizActionsProps> = ({
  onPrev,
  onNext,
  onReview,
  onBookmark,
  isBookmarked = false,
  isFirst,
  isLast,
}) => {
  return (
    <Box
      className="fixed bottom-0 left-0 right-0 py-3 px-2 flex items-center justify-between gap-1.5"
      style={{
        paddingBottom: "calc(16px + env(safe-area-inset-bottom))",
        boxShadow: designSystem.elevation.bottomNav,
        zIndex: 10,
        borderTop: `1px solid ${designSystem.colors.gray[200]}`,
        backgroundColor: designSystem.colors.background.secondary,
      }}
    >
      {/* Previous Button - CustomButton */}
      <div className="flex-1 min-w-0">
        <CustomButton
          label="Prev"
          onClick={onPrev}
          disabled={isFirst}
          iconPosition="start"
          className={`!h-11 !px-2 !rounded-xl !shadow-sm ${
            isFirst ? "opacity-30" : "!text-[#202244]"
          }`}
          style={{
            backgroundColor: isFirst
              ? designSystem.colors.gray[300]
              : designSystem.colors.brand.accent,
          }}
          icon={
            <Icon
              icon="zi-arrow-left"
              size={20}
              className="mr-1.5"
              style={{
                color: isFirst
                  ? designSystem.colors.gray[400]
                  : designSystem.colors.brand.primary,
              }}
            />
          }
        >
          <span className="text-sm font-bold truncate">Prev</span>
        </CustomButton>
      </div>

      {/* Secondary Actions Group */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Review Button - Compact */}
        <div
          onClick={onReview}
          className="w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer active:scale-95 shadow-sm"
          style={{ backgroundColor: designSystem.colors.brand.accent }}
          title={t("quiz.viewReview")}
        >
          <Icon
            icon="zi-list-1"
            size={20}
            style={{ color: designSystem.colors.brand.primary }}
          />
        </div>

        {/* Bookmark Button - Compact */}
        <div
          onClick={onBookmark}
          className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer active:scale-95 shadow-sm ${
            isBookmarked ? "bg-amber-100 border border-amber-200" : ""
          }`}
          style={{
            backgroundColor: isBookmarked ? "#FEF3C7" : designSystem.colors.brand.accent,
            borderColor: isBookmarked ? "#FDE68A" : "transparent",
          }}
        >
          {isBookmarked ? (
            <RiBookmarkFill size={18} color="#D97706" />
          ) : (
            <RiBookmarkLine size={18} color={designSystem.colors.brand.primary} />
          )}
        </div>
      </div>

      {/* Next Button - CustomButton */}
      <div className="flex-1 min-w-0">
        <CustomButton
          label="Next"
          onClick={onNext}
          disabled={isLast}
          className={`!h-11 !px-2 !rounded-xl !shadow-sm ${
            isLast ? "opacity-30" : "!text-[#202244]"
          }`}
          style={{
            backgroundColor: isLast
              ? designSystem.colors.gray[300]
              : designSystem.colors.brand.accent,
          }}
          icon={
            <Icon
              icon="zi-arrow-right"
              size={20}
              className="ml-1.5"
              style={{
                color: isLast
                  ? designSystem.colors.gray[400]
                  : designSystem.colors.brand.primary,
              }}
            />
          }
        >
          <span className="text-sm font-bold truncate">Next</span>
        </CustomButton>
      </div>
    </Box>
  );
};
