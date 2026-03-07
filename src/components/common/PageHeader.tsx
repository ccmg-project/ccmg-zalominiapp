import { Header, Box, Text } from "zmp-ui";

interface PageHeaderProps {
  title: string;
  showBackIcon?: boolean;
  className?: string;
  onBackClick?: () => void;
  variant?: "default" | "centered";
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
