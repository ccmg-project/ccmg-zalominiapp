import React from "react";
import { Box, Text } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { RiCheckLine } from "@remixicon/react";
import type { RemixiconComponentType } from "@remixicon/react"

interface AudioSettingItemProps {
  icon: RemixiconComponentType;
  name: string;
  isSelected?: boolean;
  onClick?: () => void;
}

const AudioSettingItem: React.FC<AudioSettingItemProps> = ({
  icon: Icon,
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
      <Box className="mr-4 flex items-center justify-center w-10 h-10 rounded-full" style={{ backgroundColor: designSystem.colors.gray[50] }}>
        <Icon size={22} color={designSystem.colors.brand.primary} />
      </Box>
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

export default AudioSettingItem;
