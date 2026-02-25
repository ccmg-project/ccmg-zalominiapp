import { Page, Box, useNavigate, useSnackbar } from "zmp-ui";
import { IoMdShare } from "react-icons/io";

import { t } from "@/i18n";
import { PageHeader } from "@/components/common";
import { useZaloUser } from "@/hooks/useZaloUser";
import { CustomButton } from "@/components/drawer";
import { HeroSection, ReferralBox, BenefitList } from "@/components/account";
import { useZaloOA } from "@/hooks/useZaloOA";

const InviteFriend = () => {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const { zaloUser } = useZaloUser();
  const { handleShare } = useZaloOA();

  const referralCode = zaloUser?.id || "CCMG2026";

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

        {/* Referral Code Section */}
        <ReferralBox code={referralCode} onClick={handleCopy} />

        {/* Benefits Section */}
        <BenefitList />

        {/* Share Button Footer */}
        <Box className="w-full pb-4 mt-4">
          <CustomButton
            label={t("invite_friend.share_now")}
            icon={<IoMdShare size={22} />}
            onClick={handleShare}
            className="custom-share-btn"
          />
        </Box>
      </Box>
    </Page>
  );
};

export default InviteFriend;
