import React from "react";
import { Box, Text, Modal } from "zmp-ui";
import { t } from "@/i18n";
import { designSystem } from "@/constants/designSystem";

export type ModalType = "none" | "incomplete" | "early" | "submit" | "timeup" | "exit" | "resume";

interface QuizModalProps {
  modalType: ModalType;
  onClose: () => void;
  onSubmit: () => void;
  onConfirmExit?: () => void;
  onResume?: () => void;
  onStartFresh?: () => void;
}

export const QuizModal: React.FC<QuizModalProps> = ({
  modalType,
  onClose,
  onSubmit,
  onConfirmExit,
  onResume,
  onStartFresh,
}) => {
  if (modalType === "none") return null;

  const getTitle = () => {
    switch (modalType) {
      case "resume":
        return t("quiz.modals.resume.title");
      case "incomplete":
        return t("quiz.modals.incomplete.title");
      case "early":
        return t("quiz.modals.early.title");
      case "submit":
        return t("quiz.modals.submit.title");
      case "timeup":
        return t("quiz.modals.timeup.title");
      case "exit":
        return t("quiz.modals.exit.title");
      default:
        return "";
    }
  };

  const getMessage = () => {
    switch (modalType) {
      case "resume":
        return t("quiz.modals.resume.message");
      case "incomplete":
        return t("quiz.modals.incomplete.message");
      case "early":
        return t("quiz.modals.early.message");
      case "submit":
        return t("quiz.modals.submit.message");
      case "timeup":
        return t("quiz.modals.timeup.message");
      case "exit":
        return t("quiz.modals.exit.message");
      default:
        return "";
    }
  };

  const getActions = () => {
    if (modalType === "resume") {
      return [
        {
          text: t("quiz.modals.resume.cancel"),
          onClick: onStartFresh,
        },
        {
          text: t("quiz.modals.resume.confirm"),
          highLight: true,
          onClick: onResume,
        },
      ];
    }

    if (modalType === "exit") {
      return [
        {
          text: t("common.cancel"),
          close: true,
        },
        {
          text: t("quiz.modals.exitAction"),
          danger: true,
          onClick: onConfirmExit,
        },
      ];
    }

    if (modalType === "timeup") {
      return [
        {
          text: t("quiz.submitNow"),
          highLight: true,
          onClick: onSubmit,
        },
      ];
    }

    return [
      {
        text: t("quiz.modals.continue"),
        close: true,
      },
      {
        text: t("common.submit"),
        highLight: true,
        onClick: onSubmit,
      },
    ];
  };

  return (
    <Modal
      visible={true}
      title={getTitle()}
      onClose={() => modalType !== "timeup" && modalType !== "resume" && onClose()}
      actions={getActions()}
      verticalActions={false}
      // Không cho bấm ra ngoài để tắt khi hết giờ hoặc thoát hoặc đang hỏi resume
      maskClosable={modalType !== "timeup" && modalType !== "exit" && modalType !== "resume"}
    >
      <Box className="px-2 pt-4 pb-2">
        <Text
          size="normal"
          className="text-center"
          style={{ color: designSystem.colors.text.secondary }}
        >
          {getMessage()}
        </Text>
      </Box>
    </Modal>
  );
};
