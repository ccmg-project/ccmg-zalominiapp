import { Header, Box, Text, Icon } from "zmp-ui";
import React from "react";

interface PageHeaderProps {
  title: string | React.ReactNode;
  showBackIcon?: boolean;
  className?: string;
  onBackClick?: () => void;
  variant?: "default" | "centered" | "custom";
  backgroundColor?: string;
  textColor?: string;
  style?: React.CSSProperties;
}

const PageHeader = ({
  title,
  showBackIcon = true,
  onBackClick,
  className = "",
  variant = "default",
  backgroundColor,
  textColor = "#1F2937",
  style,
}: PageHeaderProps) => {
  if (variant === "centered") {
    return (
      <Box
        className={`px-4 pt-6 pb-2 text-center ${className}`}
        style={{
          backgroundColor: backgroundColor || "transparent",
          ...style,
        }}
      >
        <Text.Title
          size="xLarge"
          className="font-bold"
          style={{ color: textColor }}
        >
          {title}
        </Text.Title>
      </Box>
    );
  }

  if (typeof title !== "string") {
    return (
      <Box 
        className={`flex items-center px-4 py-3 ${className}`}
        style={{ 
          backgroundColor: backgroundColor || "#FFFFFF",
          ...style 
        }}
      >
        {showBackIcon && (
          <Box onClick={onBackClick} className="mr-3">
            <Icon icon="zi-arrow-left" style={{ color: textColor }} />
          </Box>
        )}
        <Box className="flex-1">
          {title}
        </Box>
      </Box>
    );
  }

  return (
    <Header
      title={title}
      showBackIcon={showBackIcon}
      onBackClick={onBackClick}
      className={`pb-4 ${className}`}
      style={{
        backgroundColor: backgroundColor,
        ...style,
      }}
    />
  );
};

export default PageHeader;
