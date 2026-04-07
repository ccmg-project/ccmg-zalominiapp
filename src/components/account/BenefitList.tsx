import React from "react";


import { Box, Text } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";
import { RiGiftLine, RiAwardLine } from "@remixicon/react";


interface BenefitItemProps {
  icon: React.ReactNode;
  title: string;
  desc: string;
}

const BenefitItem: React.FC<BenefitItemProps> = ({ icon, title, desc }) => (
  <Box className="bg-white rounded-3xl p-4 flex items-start shadow-sm">
    <Box
      className="w-12 h-12 rounded-full flex items-center justify-center mr-4 shrink-0 text-2xl"
      style={{
        backgroundColor: designSystem.colors.brand.accent,
        color: designSystem.colors.brand.secondary,
      }}
    >
      {icon}
    </Box>
    <Box>
      <Text.Title
        className="font-bold mb-1 font-lexend"
        style={{
          fontSize: designSystem.typography.body.fontSize,
          color: designSystem.colors.brand.primary,
        }}
      >
        {title}
      </Text.Title>
      <Text
        className="leading-relaxed font-lexend"
        style={{
          fontSize: designSystem.typography.bodyXs.fontSize,
          color: designSystem.colors.text.muted,
        }}
      >
        {desc}
      </Text>
    </Box>
  </Box>
);

const BenefitList = () => {
  return (
    <Box className="mt-8">
      <Text.Title
        className="font-bold text-base mb-4 font-lexend"
        style={{ color: designSystem.colors.brand.primary }}
      >
        {t("invite_friend.benefits_title")}
      </Text.Title>

      <Box className="space-y-4">
        {/* Benefit 1 */}
        <BenefitItem
          icon={
            <RiAwardLine
              size={24}
              style={{ color: designSystem.colors.brand.secondary }}
            />
          }
          title={t("invite_friend.benefit_1_title")}
          desc={t("invite_friend.benefit_1_desc")}
        />
        <BenefitItem
          icon={
            <RiGiftLine
              size={24}
              style={{ color: designSystem.colors.brand.secondary }}
            />
          }
          title={t("invite_friend.benefit_2_title")}
          desc={t("invite_friend.benefit_2_desc")}
        />
      </Box>
    </Box>
  );
};

export default BenefitList;
