import React, { useState } from 'react';
import { Modal, Box, Text, Button, Icon } from 'zmp-ui';

// FIX NHANH: Định nghĩa Component ở ĐÂY (ngoài Hook)
interface DevModalProps {
  visible: boolean;
  onClose: () => void;
}

export const DevModalComponent: React.FC<DevModalProps> = ({ visible, onClose }) => (
  <Modal
    visible={visible}
    onClose={onClose}
    maskClosable={false} 
    verticalActions
  >
    <Box className="p-4 flex flex-col items-center text-center">
      <Box className="mb-4 p-3 rounded-full bg-blue-50">
        <Icon icon="zi-notif-ring" className="text-blue-500" />
      </Box>
      <Text className="font-bold text-[18px] mb-2">Thông báo</Text>
      <Text className="mb-6 text-gray-500 text-[14px]">
        Tính năng này hiện đang trong quá trình phát triển và kiểm thử hệ thống. Vui lòng quay lại sau!
      </Text>
      <Button
        fullWidth
        onClick={onClose}
        variant="primary"
        className="rounded-xl"
      >
        Tôi đã hiểu
      </Button>
    </Box>
  </Modal>
);

// Hook bây giờ chỉ quản lý đúng State (Đúng chuẩn SRP)
export const useDevModal = () => {
  const [visible, setVisible] = useState(false);

  const showDevModal = () => setVisible(true);
  const hideDevModal = () => setVisible(false);

  return { visible, showDevModal, hideDevModal };
};