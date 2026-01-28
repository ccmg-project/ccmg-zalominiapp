import { Page, Box, Text, Icon, Avatar, useNavigate, Button } from "zmp-ui";
import { PageHeader } from "@/components/common";
import { IoGift, IoRibbon } from "react-icons/io5";
import { IoMdShare } from "react-icons/io";

import { t } from "@/i18n";

import HeroBackground from "@/assets/images/hero-background.jpg";

const InviteFriend = () => {
  const navigate = useNavigate();
  const referralCode = "EDUBELOW24";

  const handleCopy = () => {
    console.log("Copied:", referralCode);
  };

  return (
    <Page className="bg-transparent relative flex flex-col h-screen">
      <PageHeader
        title={t("invite_friend.title")}
        showBackIcon
        onBackClick={() => navigate(-1)}
      />

      <Box className="bg-[#EEF5FA] flex-1 overflow-y-auto pt-16 pb-24 px-4">
        {/* Hero Section */}
        <Box className="flex flex-col items-center mt-4">
          <Box className="w-full h-48 rounded-3xl mb-6 relative overflow-hidden">
            <img
              src={HeroBackground}
              className="w-full h-full object-cover"
              alt="Hero Background"
            ></img>
          </Box>

          <Text.Title
            size="xLarge"
            className="font-bold text-[#202244] mb-3 text-center"
          >
            {t("invite_friend.hero_title")}
          </Text.Title>

          <Text className="text-[#545454] text-center text-sm px-4 leading-relaxed">
            {t("invite_friend.hero_desc")}
          </Text>
        </Box>

        {/* Referral Code Section */}
        <Box className="mt-8 rounded-3xl p-6 shadow-sm flex flex-col items-center border border-[#FFFFFF]">
          <Text className="text-[#4A708B] font-semibold text-xs mb-3">
            {t("invite_friend.referral_code_label")}
          </Text>
          <Box className="w-full flex items-center justify-between border border-[#C8D9E6] rounded-2xl p-4 bg-white">
            <Text className="text-[#202244] font-bold text-xl tracking-wider">
              {referralCode}
            </Text>
            <Box
              className="flex items-center space-x-2 cursor-pointer active:opacity-60"
              onClick={handleCopy}
            >
              <Icon icon="zi-copy" className="text-[#0091FF]" size={20} />
              <Text className="text-[#0091FF] font-semibold text-[15px]">
                {t("invite_friend.copy")}
              </Text>
            </Box>
          </Box>
        </Box>

        {/* Benefits Section */}
        <Box className="mt-8">
          <Text.Title className="text-[#202244] font-bold text-base mb-4">
            {t("invite_friend.benefits_title")}
          </Text.Title>

          <Box className="space-y-4">
            {/* Benefit 1 */}
            <Box className="bg-white rounded-3xl p-4 flex items-start shadow-sm">
              <Box className="w-12 h-12 rounded-full bg-[#D7E4ED] flex items-center justify-center mr-4 shrink-0">
                <IoRibbon className="text-[#4A708B] text-2xl" />
              </Box>
              <Box>
                <Text.Title className="font-bold text-[#202244] text-[15px] mb-1">
                  {t("invite_friend.benefit_1_title")}
                </Text.Title>
                <Text className="text-[#8997A5] text-xs leading-relaxed">
                  {t("invite_friend.benefit_1_desc")}
                </Text>
              </Box>
            </Box>

            {/* Benefit 2 */}
            <Box className="bg-white rounded-3xl p-4 flex items-start shadow-sm">
              <Box className="w-12 h-12 rounded-full bg-[#D7E4ED] flex items-center justify-center mr-4 shrink-0">
                <IoGift className="text-[#4A708B] text-2xl" />
              </Box>
              <Box>
                <Text.Title className="font-bold text-[#202244] text-[15px] mb-1">
                  {t("invite_friend.benefit_2_title")}
                </Text.Title>
                <Text className="text-[#8997A5] text-xs leading-relaxed">
                  {t("invite_friend.benefit_2_desc")}
                </Text>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Share Button Footer */}
        <Box className="w-full pb-4 mt-4">
          <Button
            fullWidth
            className="custom-share-btn w-full h-[62px] rounded-full bg-[#C8D9E6] text-[#202244] shadow-none hover:opacity-90 active:opacity-80 flex items-center justify-center"
            onClick={() => {
              console.log("Share clicked");
            }}
          >
            <span className="font-bold text-base mr-2">
              {t("invite_friend.share_now")}
            </span>
            <IoMdShare size={22} />
          </Button>
        </Box>
      </Box>
    </Page>
  );
};

export default InviteFriend;
