import { Page, Box, Text, Modal, Spinner } from "zmp-ui";
import {
  ExamHeader,
  ExamTabBar,
  ResumeExamCard,
  CreateExamCard,
} from "@/components/exams";
import { Loading, DesignedBy, ZaloLinkModal } from "@/components/common";
import { designSystem } from "@/constants/designSystem";
import CustomButton from "@/components/common/ui/CustomButton";
import CustomModal from "@/components/common/modals/Modal";
import { useCustomExam } from "@/hooks/useCustomExam";

// Component hiển thị trang danh sách đề thi tự luyện, xử lý luồng tạo mới hoặc tiếp tục đề cũ
const ExamsPage = () => {
  const {
    t,
    navigate,
    scrollContainerRef,
    handleScroll,
    isLoading,
    isActionLoading,
    isDeleting,
    actionMessage,
    error,
    localExam,
    customExamName,
    setCustomExamName,
    activeTab,
    setActiveTab,
    conflictModalVisible,
    setConflictModalVisible,
    triggerCreateExamFlow,
    // handleConfirmCreateName,
    handleDeleteExam,
    handleResolveConflict,
    showLinkModal,
    isLinking,
    cancelLink,
    handleLinkConfirm,
  } = useCustomExam();

  // Màn hình hiển thị trạng thái đang tải dữ liệu ban đầu khi khởi tạo
  if (isLoading) {
    return (
      <Page
        className="relative flex flex-col h-screen"
        style={{ backgroundColor: designSystem.colors.brand.background }}
      >
        <ExamHeader title={t("exams.title")} />
        <Loading />
      </Page>
    );
  }

  // Màn hình hiển thị trạng thái xảy ra lỗi kết nối hoặc truy xuất dữ liệu đề thi
  if (error) {
    return (
      <Page
        className="relative flex flex-col h-screen"
        style={{ backgroundColor: designSystem.colors.brand.background }}
      >
        <ExamHeader title={t("exams.title")} />
        <Box className="flex-1 flex items-center justify-center px-6">
          <Box className="text-center">
            <Text
              className="font-semibold mb-2"
              style={{ color: designSystem.colors.text.error }}
            >
              {t("exams.errorLoading")}
            </Text>
            <Text
              className="text-sm mb-4 block"
              style={{ color: designSystem.colors.text.secondary }}
            >
              {error}
            </Text>
            <CustomButton
              label={t("errors.networkStatus.retry")}
              onClick={() => {
                window.location.reload();
              }}
              className="bg-[#202244] text-white"
            />
          </Box>
        </Box>
      </Page>
    );
  }

  return (
    <Page
      className="relative flex flex-col h-screen"
      style={{ backgroundColor: designSystem.colors.brand.background }}
    >
      <ExamHeader
        title={t("exams.title")}
        showBack={true}
        onBack={() => navigate("/")}
      />

      <ExamTabBar activeTab={activeTab} onTabChange={setActiveTab} />

      <Box
        ref={scrollContainerRef as any}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto pb-20 px-4 pt-4 no-scrollbar"
      >
        {localExam && localExam.category === activeTab ? (
          <ResumeExamCard
            examName={localExam.name}
            startedAt={localExam.startedAt}
            timeLeft={localExam.timeLeft}
            totalQuestions={localExam.questions?.length || 0}
            answeredQuestions={
              localExam.userAnswers
                ? localExam.userAnswers.filter(
                    (ans: any) => ans.chosenOption && ans.chosenOption !== "",
                  ).length
                : 0
            }
            onContinue={() =>
              navigate(`/exams/custom/quiz?category=${activeTab}`, {
                state: { category: activeTab, isResume: true },
              })
            }
            onDelete={handleDeleteExam}
            isDeleting={isDeleting}
          />
        ) : (
          <CreateExamCard
            activeTab={activeTab}
            onCreate={triggerCreateExamFlow}
            value={customExamName}
            onChange={setCustomExamName}
          />
        )}

        <DesignedBy />
      </Box>

      <CustomModal
        visible={conflictModalVisible}
        title={t("exams.conflictTitle")}
        message={t("exams.conflictMessage")}
        onClose={() => setConflictModalVisible(false)}
        actions={[
          {
            text: t("exams.conflictIgnore"),
            onClick: () => setConflictModalVisible(false),
          },
          {
            text: t("exams.conflictConfirm"),
            onClick: handleResolveConflict,
            highLight: true,
            danger: true,
          },
        ]}
      />

      <Modal visible={isActionLoading} onClose={() => {}} maskClosable={false}>
        <Box className="flex flex-col items-center justify-center py-4 text-center">
          <Spinner />
          <Text className="text-sm font-semibold text-gray-700">
            {actionMessage}
          </Text>
          <Text className="text-xs text-gray-400 mt-1">
            {t("exams.loadingWait")}
          </Text>
        </Box>
      </Modal>

      {/* Modal Cấp Quyền Zalo */}
      <ZaloLinkModal
        visible={showLinkModal}
        onClose={cancelLink}
        onLink={handleLinkConfirm}
        loading={isLinking}
      />
    </Page>
  );
};

export default ExamsPage;
