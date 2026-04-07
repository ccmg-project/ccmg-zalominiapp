import React from "react";
import { Box, Text } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";

import { t } from "@/i18n";
import { RiUserFill  , RiBookFill  , RiHammerFill  , RiGiftFill   } from "@remixicon/react";


interface TopicItemProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}

const TopicItem: React.FC<TopicItemProps> = ({ icon, label, onClick }) => (
  <Box
    className="bg-white rounded-2xl flex flex-col items-center justify-center px-4 py-6 shadow-sm active:opacity-70 transition-opacity cursor-pointer h-full"
    onClick={onClick}
  >
    <Box
      className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
      style={{
        fontSize: designSystem.icon.medium,
        backgroundColor: designSystem.colors.brand.accent,
        color: designSystem.colors.brand.secondary,
      }}
    >
      {icon}
    </Box>
    <Text.Title
      size="small"
      className="font-semibold text-center font-lexend"
      style={{ color: designSystem.colors.brand.primary }}
    >
      {label}
    </Text.Title>
  </Box>
);

interface TopicListProps {
  onAccountSupport: () => void;
  onExamGuide: () => void;
  onTechIssue: () => void;
  onOABenefits: () => void;
}

const TopicList: React.FC<TopicListProps> = ({
  onAccountSupport,
  onExamGuide,
  onTechIssue,
  onOABenefits,
}) => {
  return (
    <Box className="mt-6">
      <Text.Title
        className="font-bold text-base mb-4 font-lexend"
        style={{ color: designSystem.colors.brand.primary }}
      >
        {t("support.popular_topics")}
      </Text.Title>
      <Box className="grid grid-cols-2 gap-3">
        <TopicItem
          icon={<RiUserFill   />}
          label={t("support.account")}
          onClick={onAccountSupport}
        />
        <TopicItem
          icon={<RiBookFill   />}
          label={t("support.exam_guide")}
          onClick={onExamGuide}
        />
        <TopicItem
          icon={<RiHammerFill   />}
          label={t("support.tech_issue")}
          onClick={onTechIssue}
        />
        <TopicItem
          icon={<RiGiftFill   />}
          label={t("support.oa_benefit")}
          onClick={onOABenefits}
        />
      </Box>
    </Box>
  );
};

export default TopicList;
