import React from "react";
import { Avatar, Box, Text } from "zmp-ui";
import { FaCheck } from "react-icons/fa6";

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
    className="flex items-center justify-between p-4 bg-white active:bg-gray-50 transition-colors cursor-pointer border-b border-gray last:border-0"
    onClick={onClick}
  >
    <Box className="flex items-center">
      <Avatar className="mr-4" src={flag} />
      <Text.Title
        size="small"
        className="text-base font-semibold text-[#202244]"
      >
        {name}
      </Text.Title>
    </Box>
    {isSelected && <FaCheck size={24} color="#4A708B" />}
  </Box>
);

export default LanguageItem;