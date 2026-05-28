import React from "react";
import { Sheet, Box, Text } from "zmp-ui";
import { CustomButton } from "../drawer";
import { t } from "@/i18n";
import { designSystem } from "@/constants/designSystem";
import {
  RiUserSmileLine,
  RiShieldCheckLine,
  RiHistoryLine,
} from "@remixicon/react";

interface ZaloLinkModalProps {
  visible: boolean;
  onClose: () => void;
  onLink: () => void;
  loading?: boolean;
}

// Modal yêu cầu user liên kết tài khoản Zalo trước khi vào thi
const ZaloLinkModal: React.FC<ZaloLinkModalProps> = ({
  visible,
  onClose,
  onLink,
  loading = false,
}) => {
  // Danh sách lợi ích khi liên kết tài khoản
  const benefits = [
    {
      id: "identity",
      icon: RiUserSmileLine,
      title: t("zaloLink.benefits.identity.title"),
      description: t("zaloLink.benefits.identity.desc"),
      color: designSystem.colors.brand.primary,
    },
    {
      id: "history",
      icon: RiHistoryLine,
      title: t("zaloLink.benefits.history.title"),
      description: t("zaloLink.benefits.history.desc"),
      color: "#3B82F6",
    },
    {
      id: "security",
      icon: RiShieldCheckLine,
      title: t("zaloLink.benefits.security.title"),
      description: t("zaloLink.benefits.security.desc"),
      color: "#10B981",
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
      <Box className="p-5 flex flex-col items-center pb-10">
        {/* Icon */}
        <Box
          className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
          style={{ backgroundColor: `${designSystem.colors.brand.primary}15` }}
        >
          <RiUserSmileLine
            size={36}
            style={{ color: designSystem.colors.brand.primary }}
          />
        </Box>

        {/* Tiêu đề */}
        <Text.Title size="large" className="font-bold text-center mb-2">
          {t("zaloLink.title")}
        </Text.Title>

        {/* Mô tả */}
        <Text
          size="normal"
          className="text-center mb-6 px-2 leading-relaxed"
          style={{ color: designSystem.colors.text.secondary }}
        >
          {t("zaloLink.description")}
        </Text>

        {/* Danh sách lợi ích */}
        <Box className="w-full space-y-4 mb-8">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <Box key={benefit.id} className="flex items-start gap-4">
                <Box
                  className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${benefit.color}15` }}
                >
                  <Icon size={22} style={{ color: benefit.color }} />
                </Box>
                <Box>
                  <Text className="font-bold text-[15px] mb-0.5">
                    {benefit.title}
                  </Text>
                  <Text
                    className="text-[13px] leading-snug"
                    style={{ color: designSystem.colors.text.secondary }}
                  >
                    {benefit.description}
                  </Text>
                </Box>
              </Box>
            );
          })}
        </Box>

        {/* Nút liên kết */}
        <CustomButton
          label={t("zaloLink.confirm")}
          onClick={onLink}
          loading={loading}
          className="w-full"
        />

        {/* Nút hủy */}
        <Box
          className="mt-4 py-2 px-4 cursor-pointer"
          onClick={onClose}
        >
          <Text
            className="text-sm font-medium text-center"
            style={{ color: designSystem.colors.text.muted }}
          >
            {t("zaloLink.later")}
          </Text>
        </Box>
      </Box>
    </Sheet>
  );
};

export default ZaloLinkModal;
