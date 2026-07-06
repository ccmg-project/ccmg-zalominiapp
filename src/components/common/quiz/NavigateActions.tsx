import React from "react";
import { Box } from "zmp-ui";

import { useTranslation } from "@/i18n";
import { designSystem } from "@/constants/designSystem";
import {
  RiBookmarkLine,
  RiBookmarkFill,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiListCheck,
  RiVolumeUpLine,
  RiVolumeMuteLine,
} from "@remixicon/react";

interface NavigateActionsProps {
  onPrev: () => void;
  onNext: () => void;
  onReview?: () => void;
  onBookmark?: () => void;
  isBookmarked?: boolean;
  isFirst: boolean;
  isLast: boolean;
  /** Ẩn nút Review (mặc định: hiển thị nếu onReview được truyền) */
  hideReview?: boolean;
  /** Ẩn nút Bookmark (mặc định: hiển thị nếu onBookmark được truyền) */
  hideBookmark?: boolean;
  isMuted?: boolean;
  onToggleMute?: () => void;
}

// Component thanh điều hướng dưới chân trang cho giao diện thi trắc nghiệm bao gồm các nút trước, sau và các tiện ích khác
export const NavigateActions: React.FC<NavigateActionsProps> = ({
  onPrev,
  onNext,
  onReview,
  onBookmark,
  isBookmarked = false,
  isFirst,
  isLast,
  hideReview = false,
  hideBookmark = false,
  isMuted = false,
  onToggleMute,
}) => {
  const { t } = useTranslation();
  const showReview = !hideReview && !!onReview;
  const showBookmark = !hideBookmark && !!onBookmark;
  const showMute = !!onToggleMute;
  const hasMiddleActions = showReview || showBookmark || showMute;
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
      {/* Previous Button */}
      <div className="flex-1 min-w-0">
        <button
          onClick={onPrev}
          disabled={isFirst}
          className="w-full h-11 px-3 rounded-xl flex flex-row items-center justify-center gap-1 shadow-sm active:scale-[0.98] transition-all"
          style={{
            backgroundColor: isFirst
              ? designSystem.colors.gray[300]
              : designSystem.colors.brand.accent,
            opacity: isFirst ? 0.45 : 1,
          }}
        >
          <RiArrowLeftSLine
            size={20}
            color={isFirst ? designSystem.colors.gray[400] : designSystem.colors.brand.primary}
          />
          <span
            className="text-sm font-bold"
            style={{ color: isFirst ? designSystem.colors.gray[400] : designSystem.colors.brand.primary }}
          >
            {t("quiz.prev")}
          </span>
        </button>
      </div>

      {/* Các nút phụ (Review / Mute / Bookmark) — chỉ render khi có */}
      {hasMiddleActions && (
        <div className="flex items-center gap-1.5 shrink-0">
          {showReview && (
            <div
              onClick={onReview}
              className="w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer active:scale-95 shadow-sm"
              style={{ backgroundColor: designSystem.colors.brand.accent }}
              title={t("quiz.viewReview")}
            >
              <RiListCheck size={20} color={designSystem.colors.brand.primary} />
            </div>
          )}

          {showMute && (
            <div
              onClick={onToggleMute}
              className="w-11 h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer active:scale-95 shadow-sm"
              style={{
                backgroundColor: isMuted ? "#FEE2E2" : designSystem.colors.brand.accent,
                border: isMuted ? "1px solid #FCA5A5" : "1px solid transparent",
              }}
            >
              {isMuted ? (
                <RiVolumeMuteLine size={20} color="#EF4444" />
              ) : (
                <RiVolumeUpLine size={20} color={designSystem.colors.brand.primary} />
              )}
            </div>
          )}

          {showBookmark && (
            <div
              onClick={onBookmark}
              className="w-11 h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer active:scale-95 shadow-sm"
              style={{
                backgroundColor: isBookmarked ? "#FEF3C7" : designSystem.colors.brand.accent,
                border: isBookmarked ? "1px solid #FDE68A" : "1px solid transparent",
              }}
            >
              {isBookmarked ? (
                <RiBookmarkFill size={18} color="#D97706" />
              ) : (
                <RiBookmarkLine size={18} color={designSystem.colors.brand.primary} />
              )}
            </div>
          )}
        </div>
      )}

      {/* Next Button */}
      <div className="flex-1 min-w-0">
        <button
          onClick={onNext}
          disabled={isLast}
          className="w-full h-11 px-3 rounded-xl flex flex-row items-center justify-center gap-1 shadow-sm active:scale-[0.98] transition-all"
          style={{
            backgroundColor: isLast
              ? designSystem.colors.gray[300]
              : designSystem.colors.brand.accent,
            opacity: isLast ? 0.45 : 1,
          }}
        >
          <span
            className="text-sm font-bold"
            style={{ color: isLast ? designSystem.colors.gray[400] : designSystem.colors.brand.primary }}
          >
            {t("quiz.next")}
          </span>
          <RiArrowRightSLine
            size={20}
            color={isLast ? designSystem.colors.gray[400] : designSystem.colors.brand.primary}
          />
        </button>
      </div>
    </Box>
  );
};
