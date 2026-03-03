import React from "react";
import { Box, Text, Icon } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";

interface LogoutButtonProps {
  onLogout: () => void;
}

const LogoutButton: React.FC<LogoutButtonProps> = ({ onLogout }) => {
  return (
    <Box
      className="rounded-2xl cursor-pointer active:opacity-80"
      style={{
        backgroundColor: "#FEE2E2",
        padding: "16px",
      }}
      onClick={onLogout}
    >
      <Box className="flex items-center justify-center">
        <Icon
          icon="zi-arrow-left"
          size={20}
          style={{
            color: designSystem.colors.error,
            marginRight: "8px",
          }}
        />
        <Text
          className="font-semibold"
          style={{
            fontSize: "14px",
            color: designSystem.colors.error,
          }}
        >
          {t("drawer.logout")}
        </Text>
      </Box>
    </Box>
  );
};

export default LogoutButton;
