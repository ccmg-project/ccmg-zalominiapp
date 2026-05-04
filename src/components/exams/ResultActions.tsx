import React from "react";
import { Box } from "zmp-ui";
import { CustomButton } from "@/components/drawer";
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
  return (
    <Box
      className="flex flex-col gap-3 px-4 pt-4 pb-2"
      style={{
        backgroundColor: designSystem.colors.background.secondary,
        zIndex: 10,
      }}
    >
      {onShareFeed ? (
        <>
          {/* Nút khoe thành tích nổi bật nhất */}
          <CustomButton
            label=""
            onClick={loading ? undefined : onShareFeed}
            disabled={loading}
            className="!font-bold !text-base shadow-md h-12 !text-white hover:!brightness-110"
            style={{
              backgroundColor: designSystem.colors.brand.answer.selectedBorder,
              borderRadius: designSystem.borderRadius.md,
            }}
          >
            {loading ? (
              <Box className="bouncing-loader">
                <div />
                <div />
                <div />
              </Box>
            ) : (
              <span>{t("quiz.result.actions.share")} 🎉</span>
            )}
          </CustomButton>

          {/* Nhóm nút phụ */}
          <Box className="flex gap-3 mt-1 w-full flex-row">
            <CustomButton
              label={t("quiz.result.actions.retry")}
              onClick={onRetry}
              className="flex-1 !bg-white border"
              style={{
                borderRadius: designSystem.borderRadius.md,
              }}
            />
            <CustomButton
              label={t("quiz.result.actions.viewReview")}
              onClick={onViewHistory}
              className="flex-1"
              style={{
                color: designSystem.colors.text.primary,
                borderColor: designSystem.colors.brand.accent,
                borderRadius: designSystem.borderRadius.md,
              }}
            />
          </Box>
        </>
      ) : (
        <Box className="flex gap-3 mt-1 w-full flex-row">
          <CustomButton
            label={t("quiz.result.actions.retry")}
            onClick={onRetry}
            className="flex-1 !bg-white border"
            style={{
              borderRadius: designSystem.borderRadius.md,
            }}
          />
          <CustomButton
            label={t("quiz.result.actions.viewReview")}
            onClick={onViewHistory}
            className="flex-1"
            style={{
              color: designSystem.colors.text.primary,
              borderColor: designSystem.colors.brand.accent,
              borderRadius: designSystem.borderRadius.md,
            }}
          />
        </Box>
      )}
    </Box>
  );
};
