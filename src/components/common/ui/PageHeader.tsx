import { Box, Text } from "zmp-ui";
import React from "react";
import { RiArrowLeftLine } from "@remixicon/react";

interface PageHeaderProps {
  title: string | React.ReactNode;
  showBackIcon?: boolean;
  className?: string;
  onBackClick?: () => void;
  variant?: "default" | "centered" | "custom";
  backgroundColor?: string;
  textColor?: string;
  style?: React.CSSProperties;
  right?: React.ReactNode;
  titleAlign?: "left" | "center" | "right";
  titleSize?: "small" | "normal" | "large" | "xLarge";
  titleClassName?: string;
  sticky?: boolean;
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
  right,
  titleAlign = "center",
  titleSize,
  titleClassName = "",
  sticky = true,
}: PageHeaderProps) => {
  const isCenteredVariant = variant === "centered";
  const defaultTitleSize = isCenteredVariant ? "xLarge" : "large";

  return (
    <Box
      className={`${sticky ? "sticky top-0 left-0 right-0 z-[999]" : ""} px-4 ${className}`}
      style={{
        backgroundColor:
          backgroundColor || (isCenteredVariant ? "transparent" : "#FFFFFF"),
        paddingTop: "var(--zaui-safe-area-inset-top)",
        ...style,
      }}
    >
      <Box className="relative flex items-center justify-center h-[44px]">
        {/* Back Icon */}
        {showBackIcon && !isCenteredVariant && (
          <Box
            onClick={onBackClick}
            className="absolute left-0 flex items-center justify-center w-10 h-10 z-10 cursor-pointer"
          >
            {/* <Icon
              icon="zi-arrow-left"
              style={{ color: textColor }}
              className="text-2xl"
            /> */}
            <RiArrowLeftLine
              style={{ color: textColor }}
              // className="text-2xl"
              size={25}
            />
          </Box>
        )}

        {/* Title Container */}
        <Box
          className={`flex-1 flex items-center w-full ${
            titleAlign === "center" ? "justify-center px-12" : "justify-start"
          } ${titleAlign === "left" && showBackIcon ? "pl-10  " : ""}`}
        >
          {typeof title === "string" ? (
            <Text.Title
              size={titleSize || defaultTitleSize}
              className={`font-bold truncate w-full ${
                titleAlign === "center" ? "text-center" : "text-left"
              } ${titleClassName}`}
              style={{ color: textColor }}
            >
              {title}
            </Text.Title>
          ) : (
            title
          )}
        </Box>

        {/* Right Content */}
        {right && (
          <Box className="absolute right-0 flex items-center justify-center z-10 min-w-[40px]">
            {right}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default PageHeader;
