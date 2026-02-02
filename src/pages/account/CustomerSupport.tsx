import { useState } from "react";
import { Page, Box, useNavigate, useSnackbar } from "zmp-ui";

import { PageHeader } from "@/components/common";
import { t } from "@/i18n";
import {
  OABenefitsModal,
  SupportChannelList,
  TopicList,
  FAQList,
} from "@/components/account";
import { useZaloUser } from "@/hooks/useZaloUser";
import { useZaloOA } from "@/hooks/useZaloOA";

const CustomerSupport = () => {
  const navigate = useNavigate();
  const { zaloUser } = useZaloUser();
  const { handleChatOA, handleFollowOA } = useZaloOA();
  const [showOABenefits, setShowOABenefits] = useState(false);

  // check follow
  const isFollowOA = zaloUser?.followedOA;

  const handleAccountSupport = () => {
    handleChatOA("Tôi cần hỗ trợ về tài khoản");
  };

  const handleExamGuide = () => {
    // Navigate to Guide Page
    navigate("/account/exam-guide");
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
