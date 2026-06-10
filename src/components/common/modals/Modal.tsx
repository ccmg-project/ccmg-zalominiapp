import React from "react";
import { Box, Text, Modal } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";

export interface ModalAction {
  text: string;
  onClick?: () => void;
  close?: boolean;
  highLight?: boolean;
  danger?: boolean;
}

export interface CustomModalProps {
  visible: boolean;
  title: string;
  message: string | React.ReactNode;
  onClose?: () => void;
  actions: ModalAction[];
  maskClosable?: boolean;
}

const CustomModal: React.FC<CustomModalProps> = ({
  visible,
  title,
  message,
  onClose = () => {},
  actions,
  maskClosable = true,
}) => {
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      title={title}
      onClose={onClose}
      actions={actions as any}
      verticalActions={false}
      maskClosable={maskClosable}
    >
      <Box className="px-2 pt-4 pb-2">
        <Text
          size="normal"
          className="text-center"
          style={{ color: designSystem.colors.text.secondary }}
        >
          {message}
        </Text>
      </Box>
    </Modal>
  );
};

export default CustomModal;
