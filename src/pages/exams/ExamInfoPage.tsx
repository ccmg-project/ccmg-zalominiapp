import { useEffect, useState, useMemo } from "react";
import { Page, Box, Text, Button } from "zmp-ui";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import {
  AlertBanner,
  HistorySection,
  BannerExamImage,
  ExamOverview,
  ExamInfoFooter,
} from "@/components/exams";
import { useZaloUser } from "@/hooks/useZaloUser";
import { Loading, PageHeader, ZaloLinkModal } from "@/components/common";
import { t, getCurrentLanguage } from "@/i18n";
import { designSystem } from "@/constants/designSystem";
import { BANNERIMAGES } from "@/mock/data";
import { RiAlertLine } from "@remixicon/react";
import { useAtomValue } from "jotai";
import { bannersAtom } from "@/state/bannerState";
import { useZaloGatekeeper } from "@/hooks/useZaloGatekeeper";
import { useExamDetail } from "@/hooks/useExamDetail";
import { storage } from "@/utils/storage";

const ExamInfoPage = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { zaloUser, backendUser, loading: authLoading } = useZaloUser();

  const courseId = location.state?.courseId || "default-course";
  const isAuthenticated = !!backendUser;
  const currentLang = getCurrentLanguage();

  // Sử dụng Hook Gatekeeper
  const {
    showLinkModal,
    isLinking,
    requireLink,
    handleLinkConfirm,
    cancelLink,
  } = useZaloGatekeeper();

  // Sử dụng Hook Fetch Data
  const {
    exam,
    historyData,
    isLoading,
    error,
    hasSavedSession,
    setHasSavedSession,
    STORAGE_KEY,
  } = useExamDetail(examId, courseId, currentLang, isAuthenticated, zaloUser?.id);

  // Lấy dữ liệu từ Cache/LocalStorage và chọn ảnh ngẫu nhiên (ổn định theo examId)
  const cachedBanners = useAtomValue(bannersAtom);
  const bannerUrl = useMemo(() => {
    if (cachedBanners.length > 0) {
      const randomIndex = Math.floor(Math.random() * cachedBanners.length);
      return cachedBanners[randomIndex].imageUrl;
    }
    return BANNERIMAGES[0];
  }, [examId, cachedBanners.length]);

  // State quản lý việc load ảnh
  const [bannerLoaded, setBannerLoaded] = useState(false);

  useEffect(() => {
    setBannerLoaded(false); // Reset khi banner thay đổi
  }, [bannerUrl]);

  const goToQuiz = (isResume: boolean) => {
    navigate(`/exams/${examId}/quiz`, {
      state: { courseId, isResume },
    });
  };

  const handleStartExam = () => {
    if (!examId) return;
    requireLink(() => goToQuiz(false));
  };

  const handleResume = () => {
    requireLink(() => goToQuiz(true));
  };

  const handleStartFresh = () => {
    storage.removeItem(STORAGE_KEY);
    setHasSavedSession(false);
    requireLink(() => goToQuiz(false));
  };

  // Loading State
  if (isLoading) {
    return (
      <Page
        className="flex flex-col"
        style={{ backgroundColor: designSystem.colors.background.secondary }}
      >
        <PageHeader
          title={t("quiz.info.title")}
          showBackIcon={true}
          onBackClick={() => navigate(-1)}
        />
        <Box className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <Loading />
        </Box>
      </Page>
    );
  }

  // Error State
  if (error || !exam) {
    return (
      <Page
        className="flex flex-col"
        style={{ backgroundColor: designSystem.colors.background.secondary }}
      >
        <PageHeader
          title={t("quiz.info.title")}
          showBackIcon={true}
          onBackClick={() => navigate(-1)}
        />
        <Box className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <RiAlertLine
            className="w-12 h-12 mb-4"
            style={{ color: designSystem.colors.brand.status.error.fill }}
          />
          <Text
            className="font-medium mb-2"
            style={{ color: designSystem.colors.text.primary }}
          >
            {t("quiz.info.errors.generic")}
          </Text>
          <Text
            className="text-sm"
            style={{ color: designSystem.colors.text.muted }}
          >
            {error || t("quiz.info.errors.noData")}
          </Text>
          <Button
            className="mt-6"
            size="medium"
            variant="secondary"
            onClick={() => navigate(-1)}
          >
            {t("quiz.info.back")}
          </Button>
        </Box>
      </Page>
    );
  }

  // Calculate stats
  const questionCount = Object.keys(exam.questions || {}).length;

  return (
    <Page
      className="flex flex-col relative"
      style={{ backgroundColor: designSystem.colors.background.secondary }}
    >
      <PageHeader
        title={t("quiz.info.title")}
        showBackIcon={true}
        onBackClick={() => navigate(-1)}
      />

      <Box className="flex-1 overflow-y-auto pb-6 pt-2 no-scrollbar">
        {/* Banner Image */}
        <BannerExamImage
          bannerUrl={bannerUrl}
          exam={exam}
          bannerLoaded={bannerLoaded}
          setBannerLoaded={setBannerLoaded}
        />

        {/* Resume Alert Banner */}
        {hasSavedSession && <AlertBanner />}

        {/* Exam Title & Stats */}
        <ExamOverview exam={exam} questionCount={questionCount} />

        {isAuthenticated && (
          <HistorySection
            historyData={historyData}
            onItemClick={(id) => navigate(`/history/${id}`)}
          />
        )}
      </Box>

      {/* Footer Action */}
      <ExamInfoFooter
        handleStartExam={handleStartExam}
        handleResume={handleResume}
        handleStartFresh={handleStartFresh}
        authLoading={authLoading}
        hasSavedSession={hasSavedSession}
      />

      <ZaloLinkModal
        visible={showLinkModal}
        onClose={cancelLink}
        onLink={handleLinkConfirm}
        loading={isLinking}
      />
    </Page>
  );
};

export default ExamInfoPage;
