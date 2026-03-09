import React from "react";
import { Sheet, Box, Text } from "zmp-ui";
import {
  IoNotificationsOutline,
  IoTimeOutline,
  IoShieldCheckmarkOutline,
} from "react-icons/io5";
import { CustomButton } from "../drawer";
import { t } from "@/i18n";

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
      title: t("phone_request.reasons.notification.title"),
      description: t("phone_request.reasons.notification.desc"),
      color: "#9C27B0", // Purple
    },
    {
      id: "exam_history",
      icon: IoTimeOutline,
      title: t("phone_request.reasons.exam_history.title"),
      description: t("phone_request.reasons.exam_history.desc"),
      color: "#00D68F", // Green
    },
    {
      id: "security",
      icon: IoShieldCheckmarkOutline,
      title: t("phone_request.reasons.security.title"),
      description: t("phone_request.reasons.security.desc"),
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
          {t("phone_request.title")}
        </Text.Title>
        <Text size="normal" className="text-gray-500 text-center mb-6">
          {t("phone_request.description")}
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
          label={t("phone_request.submit")}
          onClick={onRequest}
          loading={loading}
        />

        <Box
          className="mt-4 text-gray-400 text-sm font-medium cursor-pointer"
          onClick={onClose}
        >
          {t("phone_request.later")}
        </Box>
      </Box>
    </Sheet>
  );
};

export default PhoneRequestModal;
