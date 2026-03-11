import { Box, Text } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";
import HeroBackground from "@/assets/images/hero-background.jpg";

const HeroSection = () => {
  return (
    <Box className="flex flex-col items-center">
      <Box className="w-full h-48 rounded-3xl mb-6 relative overflow-hidden">
        <img
          src={HeroBackground}
          className="w-full h-full object-cover"
          alt="Hero Background"
        />
      </Box>

      <Text.Title
        size="xLarge"
        className="font-bold mb-3 text-center"
        style={{ color: designSystem.colors.brand.primary }}
      >
        {t("invite_friend.hero_title")}
      </Text.Title>

      <Text
        className="text-center text-sm px-4 leading-relaxed"
        style={{ color: designSystem.colors.text.secondary }}
      >
        {t("invite_friend.hero_desc")}
      </Text>
    </Box>
  );
};

export default HeroSection;
