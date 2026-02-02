import React from "react";
import { Box, Text } from "zmp-ui";
import { IoPerson, IoBook, IoHammer, IoGift } from "react-icons/io5";
import { t } from "@/i18n";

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
    <Box className="w-12 h-12 rounded-2xl bg-[#EEF4F7] flex items-center justify-center mb-3 text-[#4A708B] text-[24px]">
      {icon}
    </Box>
    <Text.Title
      size="small"
      className="font-semibold text-[#202244] text-center"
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
      <Text.Title className="text-[#202244] font-bold text-base mb-4 font-lexend">
        {t("support.popular_topics")}
      </Text.Title>
      <Box className="grid grid-cols-2 gap-3">
        <TopicItem
          icon={<IoPerson />}
          label={t("support.account")}
          onClick={onAccountSupport}
        />
        <TopicItem
          icon={<IoBook />}
          label={t("support.exam_guide")}
          onClick={onExamGuide}
        />
        <TopicItem
          icon={<IoHammer />}
          label={t("support.tech_issue")}
          onClick={onTechIssue}
        />
        <TopicItem
          icon={<IoGift />}
          label={t("support.oa_benefit")}
          onClick={onOABenefits}
        />
      </Box>
    </Box>
  );
};

export default TopicList;
