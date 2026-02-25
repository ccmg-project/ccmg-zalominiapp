import React from "react";
import { Box, Text, Modal } from "zmp-ui";

export type ModalType = "none" | "incomplete" | "early" | "timeup" | "exit";

interface QuizModalProps {
  modalType: ModalType;
  onClose: () => void;
  onSubmit: () => void;
  onConfirmExit: () => void;
}

export const QuizModal: React.FC<QuizModalProps> = ({
  modalType,
  onClose,
  onSubmit,
  onConfirmExit,
}) => {
  if (modalType === "none") return null;

  const getTitle = () => {
    switch (modalType) {
      case "incomplete":
        return "Chưa hoàn thành";
      case "early":
        return "Nộp bài sớm";
      case "timeup":
        return "Hết thời gian";
      case "exit":
        return "Thoát bài thi";
      default:
        return "";
    }
  };

  const getMessage = () => {
    switch (modalType) {
      case "incomplete":
        return "Bạn vẫn chưa hoàn thành toàn bộ câu hỏi. Bạn có muốn nộp bài luôn không?";
      case "early":
        return "Vẫn còn thời gian kiểm tra. Bạn có muốn nộp bài luôn không ?";
      case "timeup":
        return "Thời gian làm bài đã kết thúc. Hãy nộp bài của bạn ngay bây giờ.";
      case "exit":
        return "Tiến độ làm bài của bạn sẽ không được lưu nếu bạn thoát bây giờ. Bạn có chắc chắn muốn dừng lại không ?";
      default:
        return "";
    }
  };

  const getActions = () => {
    if (modalType === "exit") {
      return [
        {
          text: "Hủy",
          close: true,
        },
        {
          text: "Thoát",
          danger: true,
          onClick: onConfirmExit,
        },
      ];
    }

    if (modalType === "timeup") {
      return [
        {
          text: "Nộp bài ngay",
          highLight: true,
          onClick: onSubmit,
        },
      ];
    }

    return [
      {
        text: "Làm tiếp",
        close: true,
      },
      {
        text: "Nộp bài",
        highLight: true,
        onClick: onSubmit,
      },
    ];
  };

  return (
    <Modal
      visible={true}
      title={getTitle()}
      onClose={() => modalType !== "timeup" && onClose()}
      actions={getActions()}
      verticalActions={false}
      // Không cho bấm ra ngoài để tắt khi hết giờ hoặc thoát
      maskClosable={modalType !== "timeup" && modalType !== "exit"}
    >
      <Box className="px-2 pt-4 pb-2">
        <Text size="normal" className="text-center text-gray-600">
          {getMessage()}
        </Text> 
      </Box>
    </Modal>
  );
};
