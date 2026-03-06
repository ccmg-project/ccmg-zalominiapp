import React from "react";
import { Avatar, Box, Icon, Text } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";
import { copyToClipboard } from "@/utils";

interface UserinfoProps {
  user: {
    name: string;
    avatar: string;
    id: string;
  };
  isLoggedIn: boolean;
  hasProfile?: boolean; // New prop to indicate real profile permission
  hasPhone?: boolean;
  onLinkPhone?: () => void;
  onUpdateInfo?: () => void;
}

const UserInfo: React.FC<UserinfoProps> = ({
  user,
  isLoggedIn,
  hasProfile,
  onUpdateInfo,
}) => {
  return (
    <Box className="flex flex-col items-center mb-8 px-4">
      <Box className="my-4">
        {isLoggedIn && user.avatar ? (
          <Avatar size={125} src={user.avatar} online={false} />
        ) : (
          <Box
            className="rounded-full flex items-center justify-center border-4 border-white shadow-sm"
            style={{
              width: 125,
              height: 125,
              backgroundColor: "#DBEAFE",
            }}
          >
            <Icon
              icon="zi-user"
              size={56}
              style={{ color: designSystem.colors.primary }}
            />
          </Box>
        )}
      </Box>

      {isLoggedIn ? (
        <>
          <Text.Title size="xLarge" className="font-bold text-gray-800">
            {user.name && hasProfile ? user.name : t("auth.guest")}
          </Text.Title>

          {/* copy id — chỉ hiện nếu đã có ID (đã cấp quyền profile REAL) */}
          {user.id && hasProfile && (
            <Box
              className="mt-2 flex items-center px-3 py-1 border active:opacity-70 transition-all"
              style={{
                backgroundColor: designSystem.colors.gray[50],
                borderColor: designSystem.colors.gray[200],
                borderRadius: designSystem.borderRadius.full,
              }}
              onClick={async () => {
                if (user.id) {
                  await copyToClipboard(user.id);
                }
              }}
            >
              <Text
                style={{
                  fontSize: designSystem.typography.caption.fontSize,
                  color: designSystem.colors.gray[600],
                  fontWeight: 500,
                }}
                className="mr-2"
              >
                ID: {user.id}
              </Text>

              <Icon
                icon="zi-copy"
                style={{
                  color: designSystem.colors.bottomNav.unselectedIcon,
                  cursor: "pointer",
                }}
                size={14}
              />
            </Box>
          )}

          {/* Profile update: hiện khi chưa có profile thật hoặc thiếu avatar */}
          {(!hasProfile || !user.avatar) && onUpdateInfo && (
            <Box
              onClick={onUpdateInfo}
              className="mt-4 cursor-pointer active:scale-95 transition-transform px-6 py-2 rounded-full shadow-sm hover:brightness-105"
              style={{ backgroundColor: designSystem.colors.primary }}
            >
              <Text
                className="font-semibold"
                style={{ fontSize: "14px", color: "#FFFFFF" }}
              >
                {t("drawer.linkAccount")}
              </Text>
            </Box>
          )}
        </>
      ) : (
        <Text
          className="font-semibold"
          style={{ fontSize: "15px", color: designSystem.colors.gray[400] }}
        >
          Đang tải...
        </Text>
      )}
    </Box>
  );
};

export default UserInfo;
