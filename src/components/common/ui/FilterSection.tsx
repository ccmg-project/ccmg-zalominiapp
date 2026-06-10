import React from "react";
import { Box, Text } from "zmp-ui";

interface FilterSectionProps {
  title: string;
  children: React.ReactNode;
  contentClassName?: string;
}

const FilterSection: React.FC<FilterSectionProps> = ({
  title,
  children,
  contentClassName = "flex flex-col gap-2",
}) => {
  return (
    <Box className="mb-6">
      <Text.Title size="small" className="mb-3 font-bold">
        {title}
      </Text.Title>
      <Box className={contentClassName}>{children}</Box>
    </Box>
  );
};

export default FilterSection;
