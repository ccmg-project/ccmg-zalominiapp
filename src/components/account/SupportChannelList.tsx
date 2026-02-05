import React from "react";
import { Box, Text, Icon } from "zmp-ui";
import { IoChatbubbles, IoNotifications, IoCallOutline } from "react-icons/io5";
import { t } from "@/i18n";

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
    className={`rounded-2xl p-4 flex items-center justify-between mb-3 cursor-pointer shadow-sm active:opacity-90 transition-all ${
      primary ? "bg-[#2F5D8A] text-white" : "bg-white text-gray-800"
    }`}
    onClick={onClick}
  >
    <Box className="flex items-center">
      <Box
        className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 ${
          primary ? "bg-white/20" : "bg-blue-50 text-[#2F5D8A]"
        }`}
        style={{ fontSize: "24px" }}
      >
        {icon}
      </Box>
      <Box>
        <Text.Title
          size="small"
          className={`font-bold ${primary ? "text-white" : "text-gray-800"}`}
        >
          {label}
        </Text.Title>
        {subLabel && (
          <Text
            size="xSmall"
            className={`mt-1 ${primary ? "text-blue-100" : "text-gray-500"}`}
          >
            {subLabel}
          </Text>
        )}
      </Box>
    </Box>
    <Icon
      icon="zi-chevron-right"
      className={primary ? "text-white" : "text-gray-400"}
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
    <Box className="mt-4">
      <Text.Title className="text-[#202244] font-bold text-base mb-4">
        {t("support.main_channels")}
      </Text.Title>
      <SupportAction
        icon={<IoChatbubbles />}
        label={t("support.chat_oa")}
        subLabel={t("support.chat_oa_desc")}
        onClick={onChatOA}
        primary
      />
      {!isFollowOA && (
        <SupportAction
          icon={<IoNotifications />}
          label={t("support.follow_oa")}
          subLabel={t("support.follow_oa_desc")}
          onClick={onFollowOA}
        />
      )}
      {onLinkPhone && (
        <SupportAction
          icon={<IoCallOutline />}
          label="Liên kết số điện thoại"
          subLabel="Để nhận thông báo lịch thi quan trọng"
          onClick={onLinkPhone}
        />
      )}
    </Box>
  );
};

export default SupportChannelList;
