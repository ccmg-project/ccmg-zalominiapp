import { Page, Box, Text } from "zmp-ui";
import PageHeader from "@/components/common/ui/PageHeader";

import { useEffect, useState } from "react";
import { TourService } from "@/services/TourService";
import { t } from "@/i18n";
import { storage, STORAGE_KEYS } from "@/utils/storage";
import { designSystem } from "@/constants/designSystem";
import { isRealName } from "@/utils/checkRealName";
import { rankingApi, MyRankResponse } from "@/api/rankingApi";

import { useZaloUser } from "@/hooks/useZaloUser";
import { serviceContainer } from "@/services/ServiceContainer";
import { UserInfo, AccountMenu } from "@/components/account";
import { DesignedBy } from "@/components/common";
import {
  RemixiconComponentType,
  RiGlobalLine,
  RiFileTextFill,
  RiCustomerServiceFill,
  RiGroupFill,
  RiLightbulbFill,
  RiPlayCircleFill,
} from "@remixicon/react";

interface MenuItem {
  label: string;
  icon: RemixiconComponentType;
  path?: string;
  onClick?: () => void;
  id?: string;
}

import { useNavigate } from "react-router-dom";

const Account = () => {
  const { zaloUser, updateProfile } = useZaloUser();
  const navigate = useNavigate();
  const [myRank, setMyRank] = useState<MyRankResponse | null>(null);

  useEffect(() => {
    TourService.start("account");
  }, []);

  const isLoggedIn = serviceContainer.authService.isAuthenticated();

  // Gọi API lấy thông tin cấp bậc xếp hạng của tài khoản hiện tại
  useEffect(() => {
    const fetchRank = async () => {
      try {
        const rankData = await rankingApi.getMyRank();
        setMyRank(rankData);
      } catch (error) {
        console.error("Lỗi khi tải thông tin cấp bậc:", error);
      }
    };
    if (isLoggedIn) {
      fetchRank();
    }
  }, [isLoggedIn]);

  // Secret: tap title 5 times to reset & replay all tours (for testing on device)
  // const [tapCount, setTapCount] = useState(0);
  // const handleTitleTap = useCallback(() => {
  //   setTapCount((n) => {
  //     const next = n + 1;
  //     if (next >= 5) {
  //       TourService.reset();
  //       alert("✅ Tour đã reset! Thoát trang và vào lại để xem tour.");
  //       return 0;
  //     }
  //     return next;
  //   });
  // }, []);
  const menuItems: MenuItem[] = [
    {
      label: t("account.language"),
      icon: RiGlobalLine,
      path: "/account/languages",
    },
    {
      label: t("account.terms"),
      icon: RiFileTextFill,
      path: "/account/term-of-use",
    },
    {
      label: t("account.support"),
      icon: RiCustomerServiceFill,
      path: "/account/support",
      id: "tour-btn-support",
    },
    {
      label: t("account.invite"),
      icon: RiGroupFill,
      path: "/account/invite",
    },
    {
      label: t("account.contribution"),
      icon: RiLightbulbFill,
      path: "/account/feedback",
    },
    {
      label: t("account.guide"),
      icon: RiPlayCircleFill,
      onClick: () => {
        // Enable tour mode globally and reset tracking
        storage.setItem(STORAGE_KEYS.TOUR_ENABLED, "true");
        TourService.reset();

        // Navigate to Home so the global tour process triggers
        navigate("/");
      },
    },
  ];

  const hasProfile = isRealName(zaloUser?.name); // true khi đã cấp quyền tên thật

  const displayUser = {
    name: hasProfile ? zaloUser!.name : t("auth.guest"),
    avatar: hasProfile ? zaloUser!.avatar : "",
    // Chỉ hiện ID nếu đã cấp quyền profile (có tên thật)
    id: hasProfile ? zaloUser?.id || "" : "",
  };

  return (
    <Page className="relative flex flex-col h-screen">
      <PageHeader
        title={t("account.title")}
        showBackIcon={true}
        onBackClick={() => navigate("/")}
        backgroundColor={designSystem.colors.brand.background}
        style={{ borderBottom: "none" }}
      />
      <Box
        className="flex-1 overflow-y-auto pb-20 no-scrollbar"
        style={{ backgroundColor: designSystem.colors.brand.background }}
      >
        {/* User Profile */}
        <Box id="tour-account-profile">
          <UserInfo
            user={displayUser}
            isLoggedIn={isLoggedIn}
            hasProfile={hasProfile}
            onUpdateInfo={updateProfile}
            myRank={myRank}
          />
        </Box>

        {/* Menu List */}
        <Box id="tour-account-menu">
          <AccountMenu items={menuItems} />
        </Box>
        <DesignedBy />
      </Box>
    </Page>
  );
};

export default Account;
