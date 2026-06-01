import { useState, useEffect } from "react";
import { Page, Box, useNavigate, useSnackbar } from "zmp-ui";

import { PageHeader, PhoneRequestModal } from "@/components/common";
import { t } from "@/i18n";
import {
  OABenefitsModal,
  SupportChannelList,
  TopicList,
  FAQList,
} from "@/components/account";
import { designSystem } from "@/constants/designSystem";
import { useZaloUser } from "@/hooks/useZaloUser";
import { useZaloOA } from "@/hooks/useZaloOA";
import { serviceContainer } from "@/services/ServiceContainer";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { TourService } from "@/services/TourService";

const CustomerSupport = () => {
  const navigate = useNavigate();
  const { scrollContainerRef, handleScroll } = useScrollToTop(300);
  const { openSnackbar } = useSnackbar();
  const { zaloUser, requestPhoneNumber, hasPhone } = useZaloUser();
  const { handleChatOA, handleFollowOA } = useZaloOA();
  const [showOABenefits, setShowOABenefits] = useState(false);
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);

  useEffect(() => {
    TourService.start("support");
  }, []);

  // check follow
  const isFollowOA = zaloUser?.followedOA;

  const handleAccountSupport = () => {
    handleChatOA(t("support.chatAccount"));
  };

  const handleExamGuide = () => {
    // Navigate to Guide Page
    navigate("/account/exam-guide");
  };

  const handleTechIssue = () => {
    handleChatOA(t("support.chatTech"));
  };

  const handleOABenefits = () => {
    setShowOABenefits(true);
  };

  const handleLinkPhone = () => {
    // Check if user is authenticated before showing modal
    const isAuthenticated = serviceContainer.authService.isAuthenticated();

    if (isAuthenticated) {
      setShowPhoneModal(true);
    } else {
      openSnackbar({
        text: t("support.loginToLinkPhone"),
        type: "warning",
        duration: 3000,
      });
    }
  };

  const handlePhoneRequest = async () => {
    setIsRequesting(true);
    try {
      const success = await requestPhoneNumber();
      if (success) {
        setShowPhoneModal(false);
        openSnackbar({
          text: t("support.linkPhoneSuccess"),
          type: "success",
          duration: 3000,
        });
      } else {
        openSnackbar({
          text: t("support.linkPhoneError"),
          type: "warning",
          duration: 3000,
        });
      }
    } catch (error) {
      openSnackbar({
        text: t("support.errorTryAgain"),
        type: "error",
        duration: 3000,
      });
    } finally {
      setIsRequesting(false);
    }
  };

  // Logic hiển thị nút liên kết:
  // 1. Nếu là khách (chưa login) -> LUÔN HIỂN THỊ (nhưng click sẽ báo login)
  // 2. Nếu đã login -> Chỉ hiển thị nếu chưa có phone (hasPhone = false)
  const isAuthenticated = serviceContainer.authService.isAuthenticated();
  const shouldShowPhoneLink = !isAuthenticated || !hasPhone;

  return (
    <Page className="bg-transparent relative flex flex-col h-screen">
      <PageHeader
        title={t("support.title")}
        showBackIcon
        onBackClick={() => navigate(-1)}
      />

      <Box
        ref={scrollContainerRef as any}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto pb-24 px-4 no-scrollbar"
        style={{
          paddingTop: "16px",
          backgroundColor: designSystem.colors.brand.background,
        }}
      >
        {/* Main Actions */}
        <Box id="tour-support-channels">
          <SupportChannelList
            onChatOA={() => handleChatOA()}
            onFollowOA={handleFollowOA}
            isFollowOA={isFollowOA}
            onLinkPhone={shouldShowPhoneLink ? handleLinkPhone : undefined}
          />
        </Box>

        {/* Popular Topics Grid */}
        <Box id="tour-support-topics">
          <TopicList
            onAccountSupport={handleAccountSupport}
            onExamGuide={handleExamGuide}
            onTechIssue={handleTechIssue}
            onOABenefits={handleOABenefits}
          />
        </Box>

        {/* FAQ */}
        <Box id="tour-support-faq">
          <FAQList />
        </Box>
      </Box>

      {/* OA Benefits Modal */}
      <OABenefitsModal
        visible={showOABenefits}
        onClose={() => setShowOABenefits(false)}
        onFollow={handleFollowOA}
        isFollowedOA={isFollowOA}
      />

      {/* Phone Request Modal */}
      <PhoneRequestModal
        visible={showPhoneModal}
        onClose={() => setShowPhoneModal(false)}
        onRequest={handlePhoneRequest}
        loading={isRequesting}
      />
    </Page>
  );
};

export default CustomerSupport;
