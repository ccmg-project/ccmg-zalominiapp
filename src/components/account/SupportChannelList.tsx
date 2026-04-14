import React from "react";
import { Box, Text } from "zmp-ui";

import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";
import {
  RiArrowRightSLine,
  RiMessage2Line,
  RiNotification3Line,
  RiPhoneLine,
} from "@remixicon/react";

interface SupportActionProps {
  icon: React.ReactNode;
  label: string;
  subLabel?: string;
  onClick?: () => void;
  primary?: boolean;
}

const SupportAction: React.FC<SupportActionProps> = ({
  icon,
  label,
  subLabel,
  onClick,
  primary = false,
}) => (
  <Box
    className="rounded-2xl p-4 flex items-center justify-between mb-3 cursor-pointer shadow-sm active:opacity-90 transition-all border"
    style={{
      backgroundColor: primary
        ? designSystem.colors.bottomNav.selectedIcon
        : designSystem.colors.text.white,
      borderColor: primary
        ? designSystem.colors.bottomNav.selectedIcon
        : designSystem.colors.gray[100],
    }}
    onClick={onClick}
  >
    <Box className="flex items-center">
      <Box
        className="w-12 h-12 rounded-full flex items-center justify-center mr-4"
        style={{
          fontSize: designSystem.icon.medium,
          backgroundColor: primary
            ? "rgba(255, 255, 255, 0.2)"
            : `${designSystem.colors.bottomNav.selectedIcon}1A`, // 1A is 10% alpha
          color: primary
            ? designSystem.colors.text.white
            : designSystem.colors.bottomNav.selectedIcon,
        }}
      >
        {icon}
      </Box>
      <Box>
        <Text.Title
          size="small"
          className="font-bold font-lexend"
          style={{
            color: primary
              ? designSystem.colors.text.white
              : designSystem.colors.text.primary,
          }}
        >
          {label}
        </Text.Title>
        {subLabel && (
          <Text
            size="xSmall"
            className="mt-1 font-lexend"
            style={{
              color: primary
                ? "rgba(255, 255, 255, 0.8)"
                : designSystem.colors.text.secondary,
            }}
          >
            {subLabel}
          </Text>
        )}
      </Box>
    </Box>
    <RiArrowRightSLine
      size={20}
      style={{
        color: primary
          ? designSystem.colors.text.white
          : designSystem.colors.gray[400],
      }}
    />
  </Box>
);

interface SupportChannelListProps {
  onChatOA: () => void;
  onFollowOA: () => void;
  isFollowOA?: boolean;
  onLinkPhone?: () => void;
}

const SupportChannelList: React.FC<SupportChannelListProps> = ({
  onChatOA,
  onFollowOA,
  isFollowOA,
  onLinkPhone,
}) => {
  return (
    <Box>
      <Text.Title
        className="font-bold text-base mb-4 font-lexend"
        style={{ color: designSystem.colors.brand.primary }}
      >
        {t("support.main_channels")}
      </Text.Title>
      <SupportAction
        icon={<RiMessage2Line />}
        label={t("support.chat_oa")}
        subLabel={t("support.chat_oa_desc")}
        onClick={onChatOA}
        primary
      />
      {!isFollowOA && (
        <SupportAction
          icon={<RiNotification3Line />}
          label={t("support.follow_oa")}
          subLabel={t("support.follow_oa_desc")}
          onClick={onFollowOA}
        />
      )}
      {onLinkPhone && (
        <SupportAction
          icon={<RiPhoneLine />}
          label={t("support.link_phone")}
          subLabel={t("support.link_phone_desc")}
          onClick={onLinkPhone}
        />
      )}
    </Box>
  );
};

export default SupportChannelList;
