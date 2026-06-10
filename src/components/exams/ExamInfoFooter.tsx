import React from "react";
import { Box, Button } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import CustomButton from "@/components/common/ui/CustomButton";
import { t } from "@/i18n";

export const ExamInfoFooter: React.FC<{
  handleStartExam: () => void;
  handleResume: () => void;
  handleStartFresh: () => void;
  authLoading: boolean;
  hasSavedSession: boolean;
}> = ({
  handleStartExam,
  handleResume,
  handleStartFresh,
  authLoading,
  hasSavedSession,
}) => {
  return (
    <Box
      className="p-4 pb-safe-area mt-auto z-10"
      style={{
        backgroundColor: designSystem.colors.background.primary,
        borderTop: `1px solid ${designSystem.colors.gray[100]}`,
        boxShadow: "0 -4px 6px -1px rgba(0,0,0,0.05)",
      }}
    >
      {authLoading ? (
        <CustomButton
          label={t("quiz.info.authenticating")}
          onClick={() => {}}
        />
      ) : hasSavedSession ? (
        <Box className="flex flex-col gap-2">
          <CustomButton
            label={t("quiz.modals.resume.confirm")}
            onClick={handleResume}
          />
          <Button
            className="w-full"
            variant="tertiary"
            size="large"
            style={{
              color: designSystem.colors.text.muted,
              fontWeight: 500,
            }}
            onClick={handleStartFresh}
          >
            {t("quiz.modals.resume.cancel")}
          </Button>
        </Box>
      ) : (
        <CustomButton label={t("quiz.info.start")} onClick={handleStartExam} />
      )}
    </Box>
  );
};
