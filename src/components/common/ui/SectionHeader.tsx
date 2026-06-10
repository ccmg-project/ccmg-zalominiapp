import React from "react";
import { Box, Text } from "zmp-ui";

interface SectionHeaderProps {
  title: string;
  actionText?: string;
  onActionClick?: () => void;
  rightElement?: React.ReactNode;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  actionText,
  onActionClick,
  rightElement,
}) => {
  return (
    <Box className="flex justify-between items-center mb-4">
      <Text.Title className="font-bold text-[18px]">{title}</Text.Title>
      {rightElement ? (
        rightElement
      ) : actionText ? (
        <Text
          className="text-[#FF9800] text-sm font-medium cursor-pointer"
          onClick={onActionClick || (() => {})}
        >
          {actionText} →
        </Text>
      ) : null}
    </Box>
  );
};

export default SectionHeader;
