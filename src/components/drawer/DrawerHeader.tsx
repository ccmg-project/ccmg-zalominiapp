import React from "react";
import { Box, Text, Avatar } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { useZaloUser } from "@/hooks/useZaloUser";
import { serviceContainer } from "@/services/ServiceContainer";
import { t } from "@/i18n";
import { isRealName } from "@/utils/checkRealName";
import { RiArrowLeftSLine, RiUserLine } from "@remixicon/react";

interface DrawerHeaderProps {
  userName?: string;
  onClose: () => void;
}

const DrawerHeader: React.FC<DrawerHeaderProps> = ({ onClose }) => {
  const { zaloUser } = useZaloUser();

  // isLoggedIn đã kiểm tra Backend Token thông qua AuthService.isAuthenticated()
  const isLoggedIn = serviceContainer.authService.isAuthenticated();

  // CHỈ hiển thị tên nếu đã đăng nhập Backend THÀNH CÔNG và có tên thật
  const displayUserName =
    isLoggedIn && isRealName(zaloUser?.name) ? zaloUser!.name : t("auth.guest");
  const userAvatar = isLoggedIn && zaloUser?.avatar ? zaloUser.avatar : null;

  return (
    <Box className="pt-12 pb-6 px-4">
      {/* Back Button */}
      <Box
        onClick={onClose}
        className="cursor-pointer mb-6"
        style={{ width: "fit-content" }}
      >
        <RiArrowLeftSLine
          size={24}
          style={{ color: designSystem.colors.gray[600] }}
        />
      </Box>

      {/* User Avatar and Name */}
      <Box className="flex flex-col items-center">
        <Box
          className="w-20 h-20 rounded-full flex items-center justify-center mb-3 border-2 border-white shadow-sm"
          style={{ backgroundColor: designSystem.colors.brand.accent }}
        >
          {isLoggedIn && userAvatar ? (
            <Avatar src={userAvatar} className="w-full h-full object-cover" />
          ) : (
            <RiUserLine
              size={32}
              style={{ color: designSystem.colors.brand.secondary }}
            />
          )}
        </Box>

        {isLoggedIn ? (
          /* Logged-in: show name or generic greeting */
          <Text
            className="text-center font-semibold"
            style={{
              fontSize: designSystem.typography.body.fontSize,
              color: "#204fd8",
            }}
          >
            {isRealName(zaloUser?.name)
              ? `${t("home.greeting")}, ${zaloUser!.name}`
              : t("auth.guest")}
          </Text>
        ) : (
          /* Not logged-in — silent auth is in progress or user is guest */
          <Text
            className="text-center font-semibold"
            style={{
              fontSize: designSystem.typography.body.fontSize,
              color: designSystem.colors.gray[500],
            }}
          >
            {displayUserName}
          </Text>
        )}
      </Box>
    </Box>
  );
};

export default DrawerHeader;
