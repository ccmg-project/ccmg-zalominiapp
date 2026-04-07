import { Page, Box, useNavigate } from "zmp-ui";


import { t } from "@/i18n";
import { PageHeader } from "@/components/common";
import { useZaloUser } from "@/hooks/useZaloUser";
import { CustomButton } from "@/components/drawer";
import { HeroSection, ReferralBox, BenefitList } from "@/components/account";
import { useZaloOA } from "@/hooks/useZaloOA";
import { copyToClipboard } from "@/utils";
import { designSystem } from "@/constants/designSystem";
import { RiShareForwardLine } from "@remixicon/react";


const InviteFriend = () => {
  const navigate = useNavigate();
  const { zaloUser } = useZaloUser();
  const { handleShare } = useZaloOA();

  const referralCode = zaloUser?.id || "";

  return (
    <Page className="bg-transparent relative flex flex-col h-screen">
      <PageHeader
        title={t("invite_friend.title")}
        showBackIcon
        onBackClick={() => navigate(-1)}
      />

      <Box
        className="flex-1 overflow-y-auto pb-24 px-4 no-scrollbar"
        style={{
          paddingTop: "16px",
          backgroundColor: designSystem.colors.brand.background,
        }}
      >
        {/* Hero Section */}
        <HeroSection />

        {/* Referral Code Section — Always visible due to silent auth */}
        {/* <ReferralBox
          code={referralCode || "..."}
          onClick={async () => await copyToClipboard(referralCode)}
        /> */}

        {/* Share Button Footer */}
        <Box className="w-full pb-4 mt-4">
          <CustomButton
            label={t("invite_friend.share_now")}
            icon={<RiShareForwardLine size={22} />}
            onClick={handleShare}
            className="custom-share-btn"
          />
        </Box>

        {/* Benefits Section — always visible */}
        {/* <BenefitList /> */}
      </Box>
    </Page>
  );
};

export default InviteFriend;
