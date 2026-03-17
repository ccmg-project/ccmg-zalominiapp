import React from "react";
import { Box } from "zmp-ui";
import { CustomButton } from "@/components/drawer";
import useBottomNavHeight from "@/hooks/useBottomNavHeight";
import { t } from "@/i18n";
import { designSystem } from "@/constants/designSystem";

interface ResultActionsProps {
  onViewHistory: () => void;
  onRetry: () => void;
  onShareFeed?: () => void;
  passed?: boolean;
  loading?: boolean;
}

export const ResultActions: React.FC<ResultActionsProps> = ({
  onViewHistory,
  onRetry,
  onShareFeed,
  passed,
  loading = false,
}) => {
  const navHeight = useBottomNavHeight();

  return (
    <Box
      className="fixed left-0 right-0 flex flex-col gap-3 px-4 pt-4"
      style={{
        bottom: navHeight,
        paddingBottom: "calc(24px + var(--zaui-safe-area-inset-bottom, 24px))",
        boxShadow: designSystem.elevation.bottomNav,
        backgroundColor: designSystem.colors.background.secondary,
      }}
    >
      {onShareFeed ? (
        <>
          {/* Nút khoe thành tích nổi bật nhất */}
          <CustomButton
            label={t("quiz.result.actions.share") + " 🎉"}
            onClick={onShareFeed}
            loading={loading}
            className="!font-bold !text-base shadow-md h-12 !text-white hover:!brightness-110"
            style={{
              backgroundColor: designSystem.colors.brand.answer.selectedBorder,
              borderRadius: designSystem.borderRadius.md,
            }}
          />

          {/* Nhóm nút phụ */}
          <Box className="flex gap-3 mt-1 w-full flex-row">
            <CustomButton
              label={t("quiz.result.actions.viewReview")}
              onClick={onViewHistory}
              className="flex-1 !bg-white border"
              style={{
                color: designSystem.colors.text.primary,
                borderColor: designSystem.colors.brand.accent,
                borderRadius: designSystem.borderRadius.md,
              }}
            />
            <CustomButton
              label={t("quiz.result.actions.retry")}
              onClick={onRetry}
              className="flex-1"
              style={{
                borderRadius: designSystem.borderRadius.md,
              }}
            />
          </Box>
        </>
      ) : (
        <Box className="flex gap-3 mt-1 w-full flex-row">
          <CustomButton
            label={t("quiz.result.actions.viewReview")}
            onClick={onViewHistory}
            className="flex-1 !bg-white border"
            style={{
              color: designSystem.colors.text.primary,
              borderColor: designSystem.colors.brand.accent,
              borderRadius: designSystem.borderRadius.md,
            }}
          />
          <CustomButton
            label={t("quiz.result.actions.retry")}
            onClick={onRetry}
            className="flex-1"
            style={{
              borderRadius: designSystem.borderRadius.md,
            }}
          />
        </Box>
      )}
    </Box>
  );
};
