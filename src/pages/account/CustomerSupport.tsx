import { useState } from "react";
import { Page, Box, useNavigate } from "zmp-ui";

import { PageHeader } from "@/components/common";
import { t } from "@/i18n";
import { openChat, followOA } from "zmp-sdk";
import {
  OABenefitsModal,
  SupportChannelList,
  TopicList,
  FAQList,
} from "@/components/account";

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
        <SupportChannelList
          onChatOA={() => handleChatOA()}
          onFollowOA={handleFollowOA}
        />

        {/* Popular Topics Grid */}
        <TopicList
          onAccountSupport={handleAccountSupport}
          onExamGuide={handleExamGuide}
          onTechIssue={handleTechIssue}
          onOABenefits={handleOABenefits}
        />

        {/* FAQ */}
        <FAQList />
      </Box>

      {/* OA Benefits Modal */}
      <OABenefitsModal
        visible={showOABenefits}
        onClose={() => setShowOABenefits(false)}
        onFollow={handleFollowOA}
      />
    </Page>
  );
};

export default CustomerSupport;
