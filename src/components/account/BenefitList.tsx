import React from "react";
import { IoGift, IoRibbon } from "react-icons/io5";

import { Box, Text } from "zmp-ui";
import { t } from "@/i18n";

interface BenefitItemProps {
  icon: React.ReactNode;
  title: string;
  desc: string;
}

const BenefitItem: React.FC<BenefitItemProps> = ({
  icon,
  title,
  desc,
}) => (
  <Box className="bg-white rounded-3xl p-4 flex items-start shadow-sm">
    <Box className="w-12 h-12 rounded-full bg-[#D7E4ED] flex items-center justify-center mr-4 shrink-0 text-[#4A708B] text-2xl">
      {icon}
    </Box>
    <Box>
      <Text.Title className="font-bold text-[#202244] text-[15px] mb-1 font-lexend">
        {title}
      </Text.Title>
      <Text className="text-[#8997A5] text-xs leading-relaxed font-lexend">
        {desc}
      </Text>
    </Box>
  </Box>
);

const BenefitList = () => {
  return (
    <Box className="mt-8">
      <Text.Title className="text-[#202244] font-bold text-base mb-4">
        {t("invite_friend.benefits_title")}
      </Text.Title>

      <Box className="space-y-4">
        {/* Benefit 1 */}
        <BenefitItem
          icon={<IoRibbon className="text-[#4A708B] text-2xl" />}
          title={t("invite_friend.benefit_1_title")}
          desc={t("invite_friend.benefit_1_desc")}
        />
        <BenefitItem
          icon={<IoGift className="text-[#4A708B] text-2xl" />}
          title={t("invite_friend.benefit_2_title")}
          desc={t("invite_friend.benefit_2_desc")}
        />
      </Box>
    </Box>
  );
};

export default BenefitList;
