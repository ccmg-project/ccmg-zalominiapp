import { Page, Box, useNavigate, useSnackbar } from "zmp-ui";
import { IoMdShare } from "react-icons/io";

import { t } from "@/i18n";
import { PageHeader } from "@/components/common";
import { useZaloUser } from "@/hooks/useZaloUser";
import { CustomButton } from "@/components/drawer";
import { HeroSection, ReferralBox, BenefitList } from "@/components/account";
import { useZaloOA } from "@/hooks/useZaloOA";
import { copyToClipboard } from "@/utils";
import useElementHeight from "@/hooks/useElementHeight";

const InviteFriend = () => {
  const navigate = useNavigate();
  const { zaloUser } = useZaloUser();
  const { handleShare } = useZaloOA();

  const referralCode = zaloUser?.id || "";
  const [headerRef, headerHeight] = useElementHeight();

  return (
    <Page className="bg-transparent relative flex flex-col h-screen">
      <div ref={headerRef}>
        <PageHeader
          title={t("invite_friend.title")}
          showBackIcon
          onBackClick={() => navigate(-1)}
        />
      </div>

      <Box
        className="bg-[#EEF5FA] flex-1 overflow-y-auto pb-24 px-4 no-scrollbar"
        style={{ paddingTop: headerHeight }}
      >
        {/* Hero Section */}
        <HeroSection />

        {/* Referral Code Section — Always visible due to silent auth */}
        <ReferralBox
          code={referralCode || "..."}
          onClick={async () => await copyToClipboard(referralCode)}
        />

        {/* Share Button Footer */}
        <Box className="w-full pb-4">
          <CustomButton
            label={t("invite_friend.share_now")}
            icon={<IoMdShare size={22} />}
            onClick={handleShare}
            className="custom-share-btn"
          />
        </Box>

        {/* Benefits Section — always visible */}
        <BenefitList />
      </Box>
    </Page>
  );
};

export default InviteFriend;
