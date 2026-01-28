import React, { useState } from "react";
import { Page, Box, Text, Switch, Icon, useNavigate } from "zmp-ui";
import {
  IoShieldCheckmarkSharp,
  IoLockClosedSharp,
  IoNotificationsSharp,
  IoMailSharp,
  IoMoonSharp,
} from "react-icons/io5";
import { MdDeleteForever } from "react-icons/md";

import { PageHeader } from "@/components/common";

interface SettingItemProps {
  icon: React.ReactNode;
  label: string;
  hasSwitch?: boolean;
  value?: boolean;
  onToggle?: (val: boolean) => void;
  showArrow?: boolean;
  onClick?: () => void;
}

const SettingItem: React.FC<SettingItemProps> = ({
  icon,
  label,
  hasSwitch,
  value,
  onToggle,
  showArrow = true,
  onClick,
}) => (
  <Box
    className="flex items-center justify-between p-4 rounded-2xl bg-white active:bg-gray-50 transition-colors cursor-pointer"
    onClick={onClick}
  >
    <Box className="flex items-center">
      <Box className="w-10 h-10 rounded-full bg-[#EEF4F7] flex items-center justify-center mr-3 text-[#2F5D8A] text-xl">
        {icon}
      </Box>
      <Text.Title size="normal" className="font-medium text-[#202244]">
        {label}
      </Text.Title>
    </Box>
    {hasSwitch ? (
      <Box onClick={(e) => e.stopPropagation()}>
        <Switch
          checked={value}
          onChange={() => onToggle && onToggle(!value)}
          className={value ? "custom-switch-active" : ""}
        />
      </Box>
    ) : (
      showArrow && (
        <Icon icon="zi-chevron-right" className="text-gray-300" size={18} />
      )
    )}
  </Box>
);

const Settings = () => {
  const navigate = useNavigate();
  const [pushNotif, setPushNotif] = useState(true);
  const [emailNotif, setEmailNotif] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  return (
    <Page className="bg-transparent relative flex flex-col h-screen">
      <PageHeader
        title="Cài đặt"
        showBackIcon
        onBackClick={() => navigate(-1)}
      />

      <Box className="bg-[#EEF5FA] flex-1 overflow-y-auto pt-16 pb-4">
        {/* Notification Section */}
        <Box className="mt-6 px-4">
          <Text.Title
            size="small"
            className="text-[#92A9B9] mb-3 font-bold text-xs pl-2"
          >
            Thông báo
          </Text.Title>
          <Box className="overflow-hidden space-y-2">
            <SettingItem
              icon={<IoNotificationsSharp />}
              label="Thông báo đẩy"
              hasSwitch
              value={pushNotif}
              onToggle={setPushNotif}
            />
            <SettingItem
              icon={<IoMailSharp />}
              label="Thông báo email"
              hasSwitch
              value={emailNotif}
              onToggle={setEmailNotif}
            />
          </Box>
        </Box>

        {/* Appearance Section */}
        {/* <Box className="mt-6 px-4">
          <Text.Title
            size="small"
            className="text-[#92A9B9] mb-3 font-bold text-xs pl-2"
          >
            Giao diện
          </Text.Title>
          <Box className="overflow-hidden">
            <SettingItem
              icon={<IoMoonSharp />}
              label="Chế độ tối"
              hasSwitch
              value={darkMode}
              onToggle={setDarkMode}
            />
          </Box>
        </Box> */}

        {/* Delete Account */}
        <Box className="mt-8 px-4 flex justify-center">
          <Box
            className="flex items-center px-8 py-3 text-[#E67E7E] border-[#FAE5E5] rounded-full border space-x-2 active:opacity-70 cursor-pointer"
            onClick={() => {}}
          >
            <Text className="font-semibold text-[14px]">Xóa tài khoản</Text>
            <MdDeleteForever size={18} />
          </Box>
        </Box>

        <Box className="mt-4 text-center">
          <Text size="xSmall" className="text-gray-400">
            Phiên bản 2.4.0
          </Text>
        </Box>
      </Box>
    </Page>
  );
};

export default Settings;
