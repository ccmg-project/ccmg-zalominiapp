import React from "react";
import { Avatar, Box, Text } from "zmp-ui";

import { designSystem } from "@/constants/designSystem";
import { RiCheckLine } from "@remixicon/react";


interface LanguageItemProps {
  flag: string;
  name: string;
  isSelected?: boolean;
  onClick?: () => void;
}

const LanguageItem: React.FC<LanguageItemProps> = ({
  flag,
  name,
  isSelected,
  onClick,
}) => (
  <Box
    className="flex items-center justify-between p-4 bg-white active:bg-gray-50 transition-colors cursor-pointer border-b last:border-0"
    style={{ borderColor: designSystem.colors.gray[100] }}
    onClick={onClick}
  >
    <Box className="flex items-center">
      <Avatar className="mr-4" src={flag} />
      <Text.Title
        size="small"
        className="text-base font-semibold"
        style={{ color: designSystem.colors.brand.primary }}
      >
        {name}
      </Text.Title>
    </Box>
    {isSelected && (
      <RiCheckLine size={24} color={designSystem.colors.brand.secondary} />
    )}
  </Box>
);

export default LanguageItem;
