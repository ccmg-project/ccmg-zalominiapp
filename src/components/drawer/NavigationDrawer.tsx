import React from "react";
import { Sheet, Box, Text  } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { useSetAtom } from "jotai";
import { NAVIGATION_MENU_ITEMS } from "@/constants/navigationMenuItems";
import { MenuItem } from "@/types/MenuItem";
import { serviceContainer } from "@/services/ServiceContainer";
import { useZaloUser } from "@/hooks/useZaloUser";
import { completedExamIdsAtom } from "@/state/userState";
import DrawerHeader from "./DrawerHeader";
import DrawerMenuItem from "./DrawerMenuItem";
import LogoutButton from "./LogoutButton";
import { t } from "@/i18n";

interface NavigationDrawerProps {
  visible: boolean;
  onClose: () => void;
  userName?: string;
  menuItems?: MenuItem[];
}

const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  visible,
  onClose,
  userName = "Bạn",
  menuItems = NAVIGATION_MENU_ITEMS,
}) => {
  const navigate = useNavigate();
  const { zaloUser } = useZaloUser();
  const resetCompletedIds = useSetAtom(completedExamIdsAtom);

  const handleMenuClick = (path: string) => {
    navigate(path);
    onClose();
  };

  const handleLogout = async () => {
    try {
      await serviceContainer.authService.logout();
      resetCompletedIds(new Set()); // Clear exam completion state
      onClose();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      mask
      maskClosable
      swipeToClose
      height="100%" // Dùng 100% thay vì 100vh để khớp chính xác Viewport
      style={{ backgroundColor: "#F8FAFC" }}
    >
      <Box
        className="flex flex-col h-full"
        style={{
          paddingBottom: "calc(env(safe-area-inset-bottom, 16px) + 8px)",
        }}
      >
        {/* 1. Header — cố định trên cùng */}
        <Box className="flex-none">
          <DrawerHeader userName={userName} onClose={onClose} />
        </Box>

        {/* 2. Menu Items — flex-1 và min-h-0 để chỉ phần này được co giãn */}
        <Box
          className="flex-1 overflow-y-auto px-4 mt-2 pb-4 no-scrollbar"
          style={{ minHeight: 0 }}
        >
          {menuItems.map((item, index) => (
            <DrawerMenuItem key={index} item={item} onClick={handleMenuClick} />
          ))}
        </Box>

        {/* 3. Logout + Version — cố định ở dưới cùng */}
        <Box className="flex-none px-4 pb-6">
          {serviceContainer.authService.isAuthenticated() && zaloUser && (
            <Box className="mb-3">
              <LogoutButton onLogout={handleLogout} />
            </Box>
          )}
          {/* Version luôn hiển thị */}
          <Text
            className="text-center block"
            style={{ fontSize: "12px", color: "#9CA3AF" }}
          >
            {t("drawer.version")} 1.0.0
          </Text>
        </Box>
      </Box>
    </Sheet>
  );
};

export default NavigationDrawer;
