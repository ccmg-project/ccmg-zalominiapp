import { Page, Box, Text, Avatar, Icon } from "zmp-ui";
import {
  IoLanguageSharp,
  IoDocumentTextSharp,
  IoHeadsetSharp,
  IoPeopleSharp,
} from "react-icons/io5";
import { IconType } from "react-icons";
import { t } from "@/i18n";

import { useZaloUser } from "@/hooks/useZaloUser";
import { serviceContainer } from "@/services/ServiceContainer";
import { UserInfo, AccountMenu } from "@/components/account";

interface MenuItem {
  label: string;
  icon: IconType;
  path?: string;
}

const Account = () => {
  const { zaloUser, loading, login } = useZaloUser();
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
  ];

  const displayUser = {
    name: zaloUser?.name || "",
    avatar: zaloUser?.avatar || "",
    id: zaloUser?.id || "",
  };

  if (loading) {
    return (
      <Page className="flex items-center justify-center bg-[#EEF5FA]">
        <Text>{t("account.loading_info")}</Text>
      </Page>
    );
  }

  return (
    <Page className="relative flex flex-col h-screen">
      <Box className="flex-1 overflow-y-auto pb-32 no-scrollbar bg-[#EEF5FA]">
        {/* Header Title */}
        <Box className="pt-16 text-center">
          <Text.Title size="xLarge" className="font-bold">
            {t("account.title")}
          </Text.Title>
        </Box>

        {/* User Profile */}
        <UserInfo user={displayUser} isLoggedIn={isLoggedIn} onLogin={login} />

        {/* Menu List */}
        <AccountMenu items={menuItems} />
      </Box>
    </Page>
  );
};

export default Account;
