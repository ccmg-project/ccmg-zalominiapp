import React, { useState } from "react";
import { Page, Box, Text, Icon, useNavigate, Modal, Button } from "zmp-ui";
import {
  IoChatbubbles,
  IoNotifications,
  IoBug,
  IoMailOpen,
  IoDocumentText,
  IoShieldCheckmark,
  IoPerson,
  IoBook,
  IoHammer,
  IoGift,
} from "react-icons/io5";

import { PageHeader } from "@/components/common";
import { t } from "@/i18n";
import { openChat, followOA } from "zmp-sdk";

// Component items
const SupportAction = ({
  icon,
  label,
  subLabel,
  onClick,
  primary = false,
}: {
  icon: React.ReactNode;
  label: string;
  subLabel?: string;
  onClick?: () => void;
  primary?: boolean;
}) => (
  <Box
    className={`rounded-2xl p-4 flex items-center justify-between mb-3 cursor-pointer shadow-sm active:opacity-90 transition-all ${
      primary ? "bg-[#2F5D8A] text-white" : "bg-white text-gray-800"
    }`}
    onClick={onClick}
  >
    <Box className="flex items-center">
      <Box
        className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 ${
          primary ? "bg-white/20" : "bg-blue-50 text-[#2F5D8A]"
        }`}
        style={{ fontSize: "24px" }}
      >
        {icon}
      </Box>
      <Box>
        <Text.Title
          size="small"
          className={`font-bold ${primary ? "text-white" : "text-gray-800"}`}
        >
          {label}
        </Text.Title>
        {subLabel && (
          <Text
            size="xSmall"
            className={`mt-1 ${primary ? "text-blue-100" : "text-gray-500"}`}
          >
            {subLabel}
          </Text>
        )}
      </Box>
    </Box>
    <Icon
      icon="zi-chevron-right"
      className={primary ? "text-white" : "text-gray-400"}
    />
  </Box>
);

const TopicItem = ({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}) => (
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
          className={`text-[#2F5D8A] transition-transform duration-300 ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </Box>

      <Box
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          expanded ? "max-h-96 opacity-100 mt-3" : "max-h-0 opacity-0"
        }`}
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

const CustomerSupport = () => {
  const navigate = useNavigate();
  const [showOABenefits, setShowOABenefits] = useState(false);

  // Constants
  const OA_ID = "YOUR_OA_ID_HERE"; // Replace with ZALO OA ID

  const handleChatOA = async (message?: string) => {
    console.log("Open Chat with OA", message);
    try {
      await openChat({
        type: "oa",
        id: OA_ID,
        message: message, 
      });
    } catch (error) {
      console.error("Failed to open chat:", error);
    }
  };

  const handleFollowOA = async () => {
    console.log("Follow OA");
    try {
      await followOA({
        id: OA_ID,
      });
    } catch (error) {
      console.error("Failed to follow OA:", error);
    }
  };

  const handleAccountSupport = () => {
    handleChatOA("Tôi cần hỗ trợ về tài khoản");
  };

  const handleExamGuide = () => {
    // TODO: Open PDF or Navigate to Guide Page
    console.log("Open Exam Guide");
    // navigate("/account/exam-guide"); 
    openChat({
      type: "oa",
      id: OA_ID,
      message: "Tôi cần hướng dẫn thi",
    });
  };

  const handleTechIssue = () => {
    // Open chat with pre-filled message
    handleChatOA("Tôi cần hỗ trợ về lỗi kỹ thuật");
  };

  const handleOABenefits = () => {
    setShowOABenefits(true);
  };

  return (
    <Page className="bg-transparent relative flex flex-col h-screen">
      <PageHeader
        title={t("support.title")}
        showBackIcon
        onBackClick={() => navigate(-1)}
      />

      <Box className="bg-[#EEF5FA] flex-1 overflow-y-auto pt-16 pb-24 px-4">
        {/* Main Actions */}
        <Box className="mt-4">
          <Text.Title className="text-[#202244] font-bold text-base mb-4">
            {t("support.main_channels")}
          </Text.Title>
          <SupportAction
            icon={<IoChatbubbles />}
            label={t("support.chat_oa")}
            subLabel={t("support.chat_oa_desc")}
            onClick={() => handleChatOA()}
            primary
          />
          <SupportAction
            icon={<IoNotifications />}
            label={t("support.follow_oa")}
            subLabel={t("support.follow_oa_desc")}
            onClick={handleFollowOA}
          />
        </Box>

        {/* Popular Topics Grid */}
        <Box className="mt-6">
          <Text.Title className="text-[#202244] font-bold text-base mb-4 font-lexend">
            {t("support.popular_topics")}
          </Text.Title>
          <Box className="grid grid-cols-2 gap-3">
            <TopicItem
              icon={<IoPerson />}
              label={t("support.account")}
              onClick={handleAccountSupport}
            />
            <TopicItem
              icon={<IoBook />}
              label={t("support.exam_guide")}
              onClick={handleExamGuide}
            />
            <TopicItem
              icon={<IoHammer />}
              label={t("support.tech_issue")}
              onClick={handleTechIssue}
            />
            <TopicItem
              icon={<IoGift />}
              label={t("support.oa_benefit")}
              onClick={handleOABenefits}
            />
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
            <FAQItem
              question={t("support.faq_3_question")}
              answer={t("support.faq_3_answer")}
            />
          </Box>
        </Box>
      </Box>

      {/* OA Benefits Modal */}
      <Modal
        visible={showOABenefits}
        title={t("support.oa_benefits_title")}
        onClose={() => setShowOABenefits(false)}
        actions={[
          {
            text: t("common.cancel"),
            onClick: () => setShowOABenefits(false),
            highLight: true,
          },
          {
            text: t("support.follow_oa"),
            onClick: () => {
              setShowOABenefits(false);
              handleFollowOA();
            },
            highLight: true,
          },
        ]}
      >
        <Box className="p-4 space-y-4">
          <Box className="flex items-center space-x-3">
            <Text>{t("support.oa_benefit_1")}</Text>
          </Box>
          <Box className="flex items-center space-x-3">
            <Text>{t("support.oa_benefit_2")}</Text>
          </Box>
          <Box className="flex items-center space-x-3">
            <Text>{t("support.oa_benefit_3")}</Text>
          </Box>
          <Box className="flex items-center space-x-3">
            <Text>{t("support.oa_benefit_4")}</Text>
          </Box>
        </Box>
      </Modal>
    </Page>
  );
};

export default CustomerSupport;
