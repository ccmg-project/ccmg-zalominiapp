import React from "react";
import { Box, Icon, Text, useNavigate } from "zmp-ui";

import { designSystem } from "@/constants/designSystem";
import { RemixiconComponentType } from "@remixicon/react";

interface MenuItem {
  label: string;
  icon: RemixiconComponentType;
  path?: string;
  onClick?: () => void;
  id?: string;
}

const AccountMenu: React.FC<{ items: MenuItem[] }> = ({ items }) => {
  const navigate = useNavigate();
  return (
    <Box className="px-[19px] space-y-3">
      {items.map((item, index) => {
        const IconComponent = item.icon;
        return (
          <Box
            key={index}
            id={item.id}
            className="bg-white rounded-full py-2 pr-4 pl-2 flex items-center justify-between shadow-sm transition-colors"
            style={{
              cursor: "pointer",
            }}
            onClick={() => {
              if (item.onClick) {
                item.onClick();
              } else if (item.path) {
                navigate(item.path);
              }
            }}
          >
            <Box
              className="w-12 h-12 rounded-full flex items-center justify-center mr-3"
              style={{ backgroundColor: designSystem.colors.brand.accent }}
            >
              <IconComponent
                style={{ color: designSystem.colors.text.primary }}
                size={22}
              />
            </Box>
            <Text.Title
              className="font-medium flex-1 text-base font-lexend"
              style={{ color: designSystem.colors.text.primary }}
            >
              {item.label}
            </Text.Title>
            <Icon
              icon="zi-chevron-right"
              style={{ color: designSystem.colors.gray[400] }}
              size={20}
            />
          </Box>
        );
      })}
    </Box>
  );
};

export default AccountMenu;
