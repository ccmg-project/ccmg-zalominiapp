import React from "react";
import { Sheet, Box, Text } from "zmp-ui";
import {
  IoNotificationsOutline,
  IoTimeOutline,
  IoShieldCheckmarkOutline,
} from "react-icons/io5";
import { CustomButton } from "../drawer";

interface PhoneRequestModalProps {
  visible: boolean;
  onClose: () => void;
  onRequest: () => void;
  loading?: boolean;
}

const PhoneRequestModal: React.FC<PhoneRequestModalProps> = ({
  visible,
  onClose,
  onRequest,
  loading = false,
}) => {
  // Hardcoded reasons focusing on Exam Notification
  const reasons = [
    {
      id: "notification",
      icon: IoNotificationsOutline,
      title: "Thông báo lịch thi",
      description:
        "Nhận thông báo tự động về lịch thi, ca thi và địa điểm thi để không bỏ lỡ.",
      color: "#9C27B0", // Purple
    },
    {
      id: "exam_history",
      icon: IoTimeOutline,
      title: "Lưu kết quả thi",
      description:
        "Hệ thống tự động lưu điểm số và gửi kết quả làm bài đến tin nhắn",
      color: "#00D68F", // Green
    },
    {
      id: "security",
      icon: IoShieldCheckmarkOutline,
      title: "Bảo vệ tài khoản",
      description:
        "Xác thực chính chủ giúp khôi phục khóa học khi đổi thiết bị.",
      color: "#2196F3", // Blue
    },
  ];

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      mask
      handler
      swipeToClose
      height="auto"
    >
      <Box className="p-4 flex flex-col items-center pb-10">
        <Box className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
          <IoNotificationsOutline size={32} className="text-[#9C27B0]" />
        </Box>

        <Text.Title size="large" className="font-bold text-center mb-2">
          Đăng ký nhận lịch thi
        </Text.Title>
        <Text size="normal" className="text-gray-500 text-center mb-6">
          Liên kết số điện thoại để hệ thống gửi thông báo nhắc lịch thi và kết
          quả thi cho bạn.
        </Text>

        <Box className="w-full space-y-4 mb-8">
          {reasons.map((reason) => {
            const Icon = reason.icon;
            return (
              <Box key={reason.id} className="flex items-start gap-4">
                <Box
                  className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${reason.color}20` }} // 20% opacity
                >
                  <Icon size={20} style={{ color: reason.color }} />
                </Box>
                <Box>
                  <Text className="font-bold text-[#202244] text-[15px]">
                    {reason.title}
                  </Text>
                  <Text className="text-gray-500 text-[13px]">
                    {reason.description}
                  </Text>
                </Box>
              </Box>
            );
          })}
        </Box>

        <CustomButton
          label="Liên kết số điện thoại ngay"
          onClick={onRequest}
          loading={loading}
        />

        <Box
          className="mt-4 text-gray-400 text-sm font-medium cursor-pointer"
          onClick={onClose}
        >
          Để sau
        </Box>
      </Box>
    </Sheet>
  );
};

export default PhoneRequestModal;
