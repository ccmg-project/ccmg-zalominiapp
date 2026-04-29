import React from "react";
import { Sheet, Box, Text } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { getNavigationMenuItems } from "@/constants/navigationMenuItems";
import { MenuItem } from "@/types/MenuItem";
import DrawerHeader from "./DrawerHeader";
import DrawerMenuItem from "./DrawerMenuItem";
import { useTranslation } from "@/i18n";
import { designSystem } from "@/constants/designSystem";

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
  // menuItems = NAVIGATION_MENU_ITEMS,
}) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const menuItems = getNavigationMenuItems();

  const handleMenuClick = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      mask
      maskClosable
      swipeToClose
      height="100%" // Dùng 100% thay vì 100vh để khớp chính xác Viewport
      style={{ backgroundColor: designSystem.colors.background.tertiary }}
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

        {/* 3. Version & Branding — cố định ở dưới cùng */}
        <Box className="flex-none px-4 pb-8 flex flex-col items-center gap-3">
          <Text
            className="text-center block"
            style={{
              fontSize: designSystem.typography.bodyXs.fontSize,
              color: designSystem.colors.gray[400],
            }}
          >
            {t("drawer.version")} 1.0.1
          </Text>
          
          <Box 
            className="px-4 py-2 rounded-full flex items-center justify-center shadow-sm"
            style={{ backgroundColor: designSystem.colors.brand.background }}
          >
            <Text
              className="text-[11px] font-medium text-center flex items-center gap-1"
              style={{ color: designSystem.colors.brand.primary }}
            >
              <span className="opacity-70">Powered by</span>
              <span className="font-bold tracking-wider">Automationland.vn</span>
            </Text>
          </Box>
        </Box>
      </Box>
    </Sheet>
  );
};

export default NavigationDrawer;
