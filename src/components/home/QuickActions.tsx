import React from "react";
import { Box, Text } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { designSystem } from "@/constants/designSystem";
import { PiPencilSimpleLine } from "react-icons/pi";
import {
  IoDocumentTextOutline,
  IoTimeOutline,
  IoHeadsetOutline,
} from "react-icons/io5";
import { useTranslation } from "@/i18n";

interface QuickActionItem {
  id: string;
  label: string;
  icon: React.ElementType;
  path: string;
  bgColor: string;
  iconColor: string;
}

export const QuickActions: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const QUICK_ACTIONS: QuickActionItem[] = [
    {
      id: "exam",
      label: t("home.quickActions.exam"),
      icon: PiPencilSimpleLine,
      path: "/exam",
      bgColor: "#E0F2FE", // Sky 100
      iconColor: "#0369A1", // Sky 700
    },
    {
      id: "essay",
      label: t("home.quickActions.essay"),
      icon: IoDocumentTextOutline,
      path: "/essay",
      bgColor: "#F0FDF4", // Green 100
      iconColor: "#15803D", // Green 700
    },
    {
      id: "history",
      label: t("home.quickActions.history"),
      icon: IoTimeOutline,
      path: "/history",
      bgColor: "#FEF3C7", // Amber 100
      iconColor: "#B45309", // Amber 700
    },
    {
      id: "support",
      label: t("home.quickActions.support"),
      icon: IoHeadsetOutline,
      path: "/account/support",
      bgColor: "#F5F3FF", // Violet 100
      iconColor: "#6D28D9", // Violet 700
    },
  ];

  return (
    <Box className="px-4 py-6">
      <Box className="grid grid-cols-2 gap-4">
        {QUICK_ACTIONS.map((action) => {
          const IconComponent = action.icon;
          return (
            <Box
              key={action.id}
              className="flex flex-col items-center justify-center p-4 rounded-2xl active:scale-95 transition-transform"
              style={{
                backgroundColor: designSystem.colors.brand.card.background,
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                border: "1px solid #F1F5F9",
              }}
              onClick={() => navigate(action.path)}
            >
              <Box
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-3"
                style={{ backgroundColor: action.bgColor }}
              >
                <IconComponent size={28} style={{ color: action.iconColor }} />
              </Box>
              <Text className="font-bold text-[#202244] text-[15px]">
                {action.label}
              </Text>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};
