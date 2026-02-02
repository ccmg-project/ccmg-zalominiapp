import { Box, Text } from "zmp-ui";
import { t } from "@/i18n";
import HeroBackground from "@/assets/images/hero-background.jpg";

const HeroSection = () => {
  return (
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
  );
};

export default HeroSection;
