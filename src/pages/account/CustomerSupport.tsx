import { useState } from "react";
import { Page, Box, useNavigate, useSnackbar } from "zmp-ui";

import { PageHeader, PhoneRequestModal } from "@/components/common";
import { t } from "@/i18n";
import {
  OABenefitsModal,
  SupportChannelList,
  TopicList,
  FAQList,
} from "@/components/account";
import { useZaloUser } from "@/hooks/useZaloUser";
import { useZaloOA } from "@/hooks/useZaloOA";
import { serviceContainer } from "@/services/ServiceContainer";
import useElementHeight from "@/hooks/useElementHeight";

const CustomerSupport = () => {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const { zaloUser, requestPhoneNumber, hasPhone } = useZaloUser();
  const { handleChatOA, handleFollowOA } = useZaloOA();
  const [showOABenefits, setShowOABenefits] = useState(false);
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);
  const [headerRef, headerHeight] = useElementHeight();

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

  const handleLinkPhone = () => {
    // Check if user is authenticated before showing modal
    const isAuthenticated = serviceContainer.authService.isAuthenticated();

    if (isAuthenticated) {
      setShowPhoneModal(true);
    } else {
      openSnackbar({
        text: "🔔 Vui lòng đăng nhập để liên kết số điện thoại.",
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
          text: "Đã liên kết số điện thoại thành công!",
          type: "success",
          duration: 3000,
        });
      } else {
        openSnackbar({
          text: "Không thể lấy số điện thoại. Vui lòng thử lại.",
          type: "warning",
          duration: 3000,
        });
      }
    } catch (error) {
      openSnackbar({
        text: "❌ Có lỗi xảy ra. Vui lòng thử lại sau.",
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
      <div ref={headerRef}>
        <PageHeader
          title={t("support.title")}
          showBackIcon
          onBackClick={() => navigate(-1)}
        />
      </div>

      <Box
        className="bg-[#EEF5FA] flex-1 overflow-y-auto pb-24 px-4 no-scrollbar"
        style={{ paddingTop: headerHeight }}
      >
        {/* Main Actions */}
        <SupportChannelList
          onChatOA={() => handleChatOA()}
          onFollowOA={handleFollowOA}
          isFollowOA={isFollowOA}
          onLinkPhone={shouldShowPhoneLink ? handleLinkPhone : undefined}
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
