import { Page, Box, Text } from "zmp-ui";
import {
  IoLanguageSharp,
  IoDocumentTextSharp,
  IoHeadsetSharp,
  IoPeopleSharp,
  IoBulbSharp,
} from "react-icons/io5";
import { IconType } from "react-icons";
import { t } from "@/i18n";
import { designSystem } from "@/constants/designSystem";
import { isRealName } from "@/utils/checkRealName";

import { useZaloUser } from "@/hooks/useZaloUser";
import { serviceContainer } from "@/services/ServiceContainer";
import { UserInfo, AccountMenu } from "@/components/account";

interface MenuItem {
  label: string;
  icon: IconType;
  path?: string;
}

const Account = () => {
  const { zaloUser, updateProfile } = useZaloUser();

  const isLoggedIn = serviceContainer.authService.isAuthenticated();

  const menuItems: MenuItem[] = [
    {
      label: t("account.language"),
      icon: IoLanguageSharp,
      path: "/account/languages",
    },
    {
      label: t("account.terms"),
      icon: IoDocumentTextSharp,
      path: "/account/term-of-use",
    },
    {
      label: t("account.support"),
      icon: IoHeadsetSharp,
      path: "/account/support",
    },
    {
      label: t("account.invite"),
      icon: IoPeopleSharp,
      path: "/account/invite",
    },
    {
      label: t("account.contribution"),
      icon: IoBulbSharp,
      path: "/account/feedback",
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
      <Box
        className="flex-1 overflow-y-auto pb-32 no-scrollbar"
        style={{ backgroundColor: designSystem.colors.brand.background }}
      >
        {/* Header Title */}
        <Box className="pt-16 text-center">
          <Text.Title size="xLarge" className="font-bold">
            {t("account.title")}
          </Text.Title>
        </Box>

        {/* User Profile */}
        <UserInfo
          user={displayUser}
          isLoggedIn={isLoggedIn}
          hasProfile={hasProfile}
          onUpdateInfo={updateProfile}
        />

        {/* Menu List */}
        <AccountMenu items={menuItems} />
      </Box>
    </Page>
  );
};

export default Account;
