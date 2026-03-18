import React from "react";
import { Box, Text } from "zmp-ui";
import { AiOutlineMenu } from "react-icons/ai";
import { useZaloUser } from "@/hooks/useZaloUser";
import { serviceContainer } from "@/services/ServiceContainer";

import { t } from "@/i18n";
import { isRealName } from "@/utils/checkRealName";

interface HomeHeaderProps {
  onMenuClick: () => void;
}

const HomeHeader: React.FC<HomeHeaderProps> = ({ onMenuClick }) => {
  const { zaloUser, loading } = useZaloUser();
  const isLoggedIn = serviceContainer.authService.isAuthenticated();

  const displayUserName = loading
    ? "..."
    : isLoggedIn
      ? isRealName(zaloUser?.name)
        ? zaloUser!.name
        : t("auth.guest")
      : t("auth.guest");

  return (
    <Box className="bg-[#D4EAFA] px-4 pt-14 pb-4 sticky top-0 z-50 min-h-[128px] h-auto">
      {/* Container chính dùng flex-row để xếp Icon và Text ngang hàng */}
      <Box className="flex items-start gap-7">
        <Box id="tour-menu-icon" className="mt-4" onClick={onMenuClick}>
          <AiOutlineMenu className="text-black cursor-pointer" size={25} />
        </Box>

        <Box className="flex-1 min-w-0">
          <Text.Title
            size="large"
            className="font-bold text-xl leading-tight mb-1 w-[220px] line-clamp-2"
          >
            {isLoggedIn && isRealName(zaloUser?.name)
              ? `${t("home.greeting")}, ${zaloUser!.name}`
              : `${t("home.greeting")}, ${displayUserName}`}
          </Text.Title>
          <Text className="font-bold text-[#6B7C8A] text-[13px] leading-snug">
            {t("home.question")} <br /> {t("home.subQuestion")}
          </Text>
        </Box>
      </Box>
    </Box>
  );
};

export default HomeHeader;
