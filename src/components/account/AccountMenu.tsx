import React from "react";
import { Box, Icon, Text, useNavigate } from "zmp-ui";
import { IconType } from "react-icons";

interface MenuItem {
  label: string;
  icon: IconType;
  path?: string;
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
            className="bg-white rounded-full py-2 pr-4 pl-2 flex items-center justify-between shadow-sm active:bg-gray-50 transition-colors"
            onClick={() => {
              if (item.path) {
                navigate(item.path);
              }
            }}
          >
            <Box className="w-12 h-12 rounded-full bg-[#C8D9E6] flex items-center justify-center mr-3">
              <IconComponent className="text-[#000]" size={22} />
            </Box>
            <Text.Title className="text-gray-800 font-medium flex-1">
              {item.label}
            </Text.Title>
            <Icon icon="zi-chevron-right" className="text-gray-400" size={20} />
          </Box>
        );
      })}
    </Box>
  );
};

export default AccountMenu;
