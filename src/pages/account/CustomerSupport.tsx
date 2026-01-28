import React, { useState } from "react";
import { Page, Box, Text, Icon, useNavigate } from "zmp-ui";
import {
  IoPerson,
  IoWallet,
  IoHammer,
  IoDocumentText,
  IoChatbubble,
  IoCall,
} from "react-icons/io5";

import { PageHeader } from "@/components/common";

interface TopicItemProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}

const TopicItem: React.FC<TopicItemProps> = ({ icon, label, onClick }) => (
  <Box
    className="bg-white rounded-2xl flex flex-col items-center justify-center px-[20px] py-6 shadow-sm active:opacity-70 transition-opacity cursor-pointer h-full"
    onClick={onClick}
  >
    <Box className="w-14 h-14 rounded-2xl bg-[#EEF4F7] flex items-center justify-center mb-3 text-[#4A708B] text-[25px]">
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

const FAQItem = ({
  question,
  answer,
}: {
  question: string;
  answer: string;
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <Box
      className="bg-white p-4 rounded-2xl shadow-sm active:bg-gray-50 transition-all cursor-pointer overflow-hidden"
      onClick={() => setExpanded(!expanded)}
    >
      <Box className="flex items-center justify-between">
        <Text className="font-medium text-[#202244] text-[15px] font-lexend">
          {question}
        </Text>
        <Icon
          icon={expanded ? "zi-chevron-up" : "zi-chevron-down"}
          className={`text-[#2F5D8A] transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
        />
      </Box>

      <Box
        className={`overflow-hidden transition-all duration-300 ease-in-out ${expanded ? "max-h-96 opacity-100 mt-3" : "max-h-0 opacity-0"}`}
      >
        <Box className="pt-3 border-t border-gray-100">
          <Text className="text-gray-500 text-sm leading-relaxed text-justify font-lexend">
            {answer}
          </Text>
        </Box>
      </Box>
    </Box>
  );
};

import { t } from "@/i18n";

const CustomerSupport = () => {
  const navigate = useNavigate();
  return (
    <Page className="bg-transparent relative flex flex-col h-screen">
      <PageHeader
        title={t("support.title")}
        showBackIcon
        onBackClick={() => navigate(-1)}
      />

      <Box className="bg-[#EEF5FA] flex-1 overflow-y-auto pt-16 pb-24 px-4">
        {/* Popular Topics */}
        <Box className="mt-2">
          <Text.Title className="text-[#202244] font-bold text-base mb-4">
            {t("support.popular_topics")}
          </Text.Title>
          <Box className="grid grid-cols-2 gap-2">
            <TopicItem icon={<IoPerson />} label={t("support.account")} />
            <TopicItem icon={<IoWallet />} label={t("support.payment")} />
            <TopicItem icon={<IoHammer />} label={t("support.tech_issue")} />
            <TopicItem icon={<IoDocumentText />} label={t("support.guide")} />
          </Box>
        </Box>

        {/* Direct Contact */}
        <Box className="mt-8">
          <Text.Title className="text-[#202244] font-bold text-base mb-4">
            {t("support.contact_directly")}
          </Text.Title>
          <Box className="space-y-3">
            <Box
              className="bg-[#4A708B] text-white rounded-full py-4 px-6 flex items-center justify-center shadow-lg shadow-blue-100 active:opacity-90 transition-opacity cursor-pointer"
              onClick={() => {}}
            >
              <IoChatbubble className="mr-3 text-xl" />
              <Text className="font-semibold text-base">
                {t("support.send_message")}
              </Text>
            </Box>

            <Box
              className="bg-white text-[#4A708B] border border-[#4A708B] rounded-full py-4 px-6 flex items-center justify-center active:bg-blue-50 transition-colors cursor-pointer"
              onClick={() => {}}
            >
              <IoCall className="mr-3 text-xl" />
              <Text className="font-semibold text-base">
                {t("support.call_support")}
              </Text>
            </Box>
          </Box>
        </Box>

        {/* FAQ */}
        <Box className="mt-8">
          <Text.Title className="text-[#202244] font-bold text-base mb-4">
            {t("support.faq")}
          </Text.Title>
          <Box className="space-y-3">
            <FAQItem
              question={t("support.faq_1_question")}
              answer={t("support.faq_1_answer")}
            />
            <FAQItem
              question={t("support.faq_2_question")}
              answer={t("support.faq_2_answer")}
            />
          </Box>
        </Box>
      </Box>
    </Page>
  );
};

export default CustomerSupport;
