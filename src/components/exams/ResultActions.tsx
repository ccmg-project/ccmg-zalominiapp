import React from "react";
import { Box } from "zmp-ui";
import { CustomButton } from "@/components/drawer";
import useBottomNavHeight from "@/hooks/useBottomNavHeight";
import { t } from "@/i18n";

interface ResultActionsProps {
  onViewHistory: () => void;
  onRetry: () => void;
}

export const ResultActions: React.FC<ResultActionsProps> = ({
  onViewHistory,
  onRetry,
}) => {
  const navHeight = useBottomNavHeight();

  return (
    <Box
      className="fixed left-0 right-0 flex flex-col gap-3 px-4 pt-4 bg-[#EEF5FA]"
      style={{
        bottom: navHeight,
        paddingBottom: "calc(12px + env(safe-area-inset-bottom))",
        boxShadow: "0 -4px 12px rgba(0,0,0,0.06)",
      }}
    >
      <CustomButton
        label={t("quiz.result.actions.viewReview")}
        onClick={onViewHistory}
        className="!bg-white !text-[#000] border border-[#C8D9E6]"
      />

      {/* Làm lại */}
      <CustomButton label={t("quiz.result.actions.retry")} onClick={onRetry} />
    </Box>
  );
};
