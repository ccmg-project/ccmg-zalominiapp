import { useState } from "react";
import { Page, Box, useNavigate, useSnackbar } from "zmp-ui";

import { PageHeader } from "@/components/common";
import { t } from "@/i18n";
import { openChat, followOA } from "zmp-sdk";
import {
  OABenefitsModal,
  SupportChannelList,
  TopicList,
  FAQList,
} from "@/components/account";
import { useZaloUser } from "@/hooks/useZaloUser";

const CustomerSupport = () => {
  const navigate = useNavigate();
  const { zaloUser } = useZaloUser();
  const { openSnackbar } = useSnackbar();
  const [showOABenefits, setShowOABenefits] = useState(false);

  // check follow
  const isFollowOA = zaloUser?.followedOA;

  // Constants
  const OA_ID = import.meta.env.VITE_ZALO_OA_ID; // Replace with ZALO OA ID

  const handleChatOA = async (message?: string) => {
    console.log("Open Chat with OA", message);
    if (!OA_ID || OA_ID === "YOUR_OA_ID_HERE") {
      openSnackbar({ text: t("support.oa_id_not_configured"), type: "error" });
      return;
    }
    try {
      await openChat({
        type: "oa",
        id: OA_ID,
        message: message || t("support.default_chat_message"),
      });
    } catch (error) {
      console.error("Failed to open chat:", error);
      openSnackbar({ text: t("support.error_open_chat"), type: "error" });
    }
  };

  const handleFollowOA = async () => {
    console.log("Follow OA");
    if (!OA_ID || OA_ID === "YOUR_OA_ID_HERE") {
      openSnackbar({ text: t("support.oa_id_not_configured"), type: "error" });
      return;
    }
    try {
      await followOA({
        id: OA_ID,
      });
      openSnackbar({ text: t("support.follow_success"), type: "success" });
      setShowOABenefits(false);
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
    handleChatOA("Tôi cần hướng dẫn thi");
  };

  const handleTechIssue = () => {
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
          isFollowOA={isFollowOA}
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
