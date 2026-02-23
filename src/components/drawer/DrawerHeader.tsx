import React from "react";
import { Box, Text, Icon, Avatar } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { useZaloUser } from "@/hooks/useZaloUser";
import { serviceContainer } from "@/services/ServiceContainer";

interface DrawerHeaderProps {
  userName?: string;
  onClose: () => void;
}

const DrawerHeader: React.FC<DrawerHeaderProps> = ({ onClose }) => {
  const { zaloUser, loading, login } = useZaloUser();

  // isLoggedIn đã kiểm tra Backend Token thông qua AuthService.isAuthenticated()
  const isLoggedIn = serviceContainer.authService.isAuthenticated();

  // CHỈ hiển thị tên nếu đã đăng nhập Backend THÀNH CÔNG
  const displayUserName = loading
    ? "..."
    : isLoggedIn
      ? zaloUser?.name
      : "Khách";
  const userAvatar = isLoggedIn ? zaloUser?.avatar : null;

  const handleLogin = async () => {
    await login();
  };

  return (
    <Box className="pt-12 pb-6 px-4">
      {/* Back Button */}
      <Box
        onClick={onClose}
        className="cursor-pointer mb-6"
        style={{ width: "fit-content" }}
      >
        <Icon
          icon="zi-chevron-left"
          size={24}
          style={{ color: designSystem.colors.gray[600] }}
        />
      </Box>

      {/* User Avatar and Name */}
      <Box className="flex flex-col items-center">
        <Box
          className="w-20 h-20 rounded-full flex items-center justify-center mb-3"
          style={{ backgroundColor: "#DBEAFE" }}
        >
          {isLoggedIn && userAvatar ? (
            <Avatar src={userAvatar} className="w-full h-full object-cover" />
          ) : (
            <Icon
              icon="zi-user"
              size={32}
              style={{ color: designSystem.colors.primary }}
            />
          )}
        </Box>

        {isLoggedIn ? (
          /* Logged-in: show name */
          <Text
            className="font-semibold"
            style={{
              fontSize: "15px",
              color: designSystem.colors.primary,
            }}
          >
            Chào, {displayUserName}
          </Text>
        ) : (
          /* Not logged-in: show login button */
          <Box className="flex flex-col items-center gap-2">
            <Text
              style={{
                fontSize: "14px",
                color: designSystem.colors.gray[500],
              }}
            >
              Chưa đăng nhập
            </Text>
            <Box
              onClick={handleLogin}
              className="cursor-pointer active:opacity-70 px-6 py-2 rounded-full"
              style={{ backgroundColor: designSystem.colors.primary }}
            >
              <Text
                className="font-semibold"
                style={{ fontSize: "14px", color: "#FFFFFF" }}
              >
                Đăng nhập
              </Text>
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default DrawerHeader;
