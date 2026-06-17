import React from "react";
import { t } from "@/i18n";
import { CustomModal } from "@/components/common";

export type ModalType = "none" | "incomplete" | "early" | "submit" | "timeup" | "exit" | "resume";

interface QuizModalProps {
  modalType: ModalType;
  onClose: () => void;
  onSubmit: () => void;
  onConfirmExit?: () => void;
  onResume?: () => void;
  onStartFresh?: () => void;
  isSubmitting?: boolean;
}

export const QuizModal: React.FC<QuizModalProps> = ({
  modalType,
  onClose,
  onSubmit,
  onConfirmExit,
  onResume,
  onStartFresh,
  isSubmitting = false,
}) => {
  // Nếu đang trong quá trình nộp bài thi, hiển thị trạng thái loading ngay trên modal để tránh giật màn hình
  if (isSubmitting) {
    return (
      <CustomModal
        visible={true}
        title={t("quiz.modals.submitting.title")}
        message={t("quiz.modals.submitting.message")}
        onClose={() => {}}
        actions={[]}
        maskClosable={false}
      />
    );
  }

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
    <CustomModal
      visible={true}
      title={getTitle()}
      message={getMessage()}
      onClose={() => modalType !== "timeup" && modalType !== "resume" && onClose()}
      actions={getActions() as any}
      maskClosable={modalType !== "timeup" && modalType !== "exit" && modalType !== "resume"}
    />
  );
};
