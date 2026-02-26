import { Page, Box, Text, useNavigate, useSnackbar } from "zmp-ui";
import { IoMdShare } from "react-icons/io";

import { t } from "@/i18n";
import { PageHeader } from "@/components/common";
import { useZaloUser } from "@/hooks/useZaloUser";
import { CustomButton } from "@/components/drawer";
import { HeroSection, ReferralBox, BenefitList } from "@/components/account";
import { useZaloOA } from "@/hooks/useZaloOA";
import { serviceContainer } from "@/services/ServiceContainer";

const InviteFriend = () => {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const { zaloUser, login } = useZaloUser();
  const { handleShare } = useZaloOA();

  // Same logic as DrawerHeader: check backend token, not just Zalo identity
  const isLoggedIn = serviceContainer.authService.isAuthenticated();
  const referralCode = isLoggedIn ? zaloUser?.id || "" : "";

  // copy user id
  const handleCopy = () => {
    const textArea = document.createElement("textarea");
    textArea.value = referralCode;

    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      const successful = document.execCommand("copy");
      if (successful) {
        return;
      } else {
        throw new Error("Copy command failed");
      }
    } catch (err) {
      console.error("Fallback copy failed:", err);
      openSnackbar({
        icon: true,
        text: t("invite_friend.copy_error"),
        type: "error",
        duration: 3000,
      });
    }
    document.body.removeChild(textArea);
  };

  return (
    <Page className="bg-transparent relative flex flex-col h-screen">
      <PageHeader
        title={t("invite_friend.title")}
        showBackIcon
        onBackClick={() => navigate(-1)}
      />

      <Box className="bg-[#EEF5FA] flex-1 overflow-y-auto pt-16 pb-24 px-4 no-scrollbar">
        {/* Hero Section */}
        <HeroSection />

        {/* Referral Code Section — only when authenticated with backend */}
        {isLoggedIn ? (
          <>
            <ReferralBox code={referralCode} onClick={handleCopy} />

            {/* Share Button Footer */}
            <Box className="w-full pb-4 mt-4">
              <CustomButton
                label={t("invite_friend.share_now")}
                icon={<IoMdShare size={22} />}
                onClick={handleShare}
                className="custom-share-btn"
              />
            </Box>
          </>
        ) : (
          /* Not logged in — prompt to login */
          <Box className="bg-white rounded-2xl p-6 text-center shadow-sm mt-2 mb-4">
            <div style={{ fontSize: 40, marginBottom: 8 }}>🔒</div>
            <Text
              className="font-bold text-gray-800 mb-1"
              style={{ fontSize: 16 }}
            >
              Đăng nhập để xem mã giới thiệu
            </Text>
            <Text className="text-gray-400 mb-4" style={{ fontSize: 13 }}>
              Bạn cần đăng nhập để lấy mã giới thiệu của mình.
            </Text>
            <CustomButton
              label="Đăng nhập ngay"
              onClick={login}
              className="w-full"
            />
          </Box>
        )}

        {/* Benefits Section — always visible */}
        <BenefitList />
      </Box>
    </Page>
  );
};

export default InviteFriend;
