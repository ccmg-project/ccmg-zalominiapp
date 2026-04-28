import React from "react";
import { Box, Text } from "zmp-ui";
import { useNavigate } from "react-router-dom";

import { useTranslation } from "@/i18n";
import { useDevModal, DevModalComponent } from "@/components/common/useDevModal";
import {
  RiPencilLine,
  RiFileTextLine,
  RiTimeLine,
  RiCustomerService2Line,
  RiCloseCircleLine,
  RiBookmarkLine,
  RiFileList3Line,
  RiVipCrownLine,
  RiBookOpenLine,
} from "@remixicon/react";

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
  const { visible, showDevModal, hideDevModal } = useDevModal();

  const QUICK_ACTIONS: QuickActionItem[] = [
    {
      id: "exam",
      label: t("home.quickActions.exam"),
      icon: RiPencilLine,
      path: "/exam",
      bgColor: "#E0F2FE", // Sky 100
      iconColor: "#0369A1", // Sky 700
    },
    {
      id: "essay",
      label: t("home.quickActions.essay"),
      icon: RiFileTextLine,
      path: "/essay",
      bgColor: "#F0FDF4", // Green 100
      iconColor: "#15803D", // Green 700
    },
    {
      id: "lessons",
      label: t("home.quickActions.lessons"),
      icon: RiBookOpenLine,
      path: "/courses",
      bgColor: "#FDF2F8", // Pink 50
      iconColor: "#DB2777", // Pink 600
    },
    {
      id: "support",
      label: t("home.quickActions.support"),
      icon: RiCustomerService2Line,
      path: "/account/support",
      bgColor: "#F5F3FF", // Violet 100
      iconColor: "#6D28D9", // Violet 700
    },
    {
      id: "wrongQuestions",
      label: t("home.quickActions.wrongQuestions"),
      icon: RiCloseCircleLine,
      path: "/wrong-questions",
      bgColor: "#FFF1F2", // Rose 50
      iconColor: "#E11D48", // Rose 600
    },
    {
      id: "bookmarks",
      label: t("home.quickActions.bookmarks"),
      icon: RiBookmarkLine,
      path: "/bookmarks",
      bgColor: "#F0F9FF", // Sky 50
      iconColor: "#0284C7", // Sky 600
    },
    {
      id: "registration",
      label: t("home.quickActions.registration"),
      icon: RiFileList3Line,
      path: "/registration",
      bgColor: "#F1F5F9", // Slate 100
      iconColor: "#475569", // Slate 600
    },
    {
      id: "vip",
      label: t("home.quickActions.vip"),
      icon: RiVipCrownLine,
      path: "",
      bgColor: "#FFEDD5", // Orange 100
      iconColor: "#EA580C", // Orange 600
    },
    {
      id: "history",
      label: t("home.quickActions.history"),
      icon: RiTimeLine,
      path: "/history",
      bgColor: "#FEF9C3", // Yellow 100
      iconColor: "#CA8A04", // Yellow 600
    },
  ];

  const handleActionClick = (action: QuickActionItem) => {
    if (action.path === "") {
      showDevModal();
    } else {
      navigate(action.path);
    }
  };

  return (
    <Box id="tour-categories" className="px-4 py-6">
      <Box className="grid grid-cols-3 gap-3">
        {QUICK_ACTIONS.map((action) => {
          const IconComponent = action.icon;
          return (
            <Box
              key={action.id}
              className="flex flex-col items-center justify-center p-3 rounded-2xl active:scale-95 transition-transform"
              style={{
                backgroundColor: "white",
                boxShadow: "0 8px 24px rgba(149, 157, 165, 0.08)",
                border: "1px solid #F8FAFC",
                minHeight: "105px"
              }}
              onClick={() => handleActionClick(action)}
            >
              <Box
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-2"
                style={{ backgroundColor: action.bgColor }}
              >
                <IconComponent size={26} style={{ color: action.iconColor }} />
              </Box>
              <Text className="font-bold text-[#202244] text-[13px] text-center leading-tight">
                {action.label}
              </Text>
            </Box>
          );
        })}
      </Box>
      <DevModalComponent visible={visible} onClose={hideDevModal} />
    </Box>
  );
};

