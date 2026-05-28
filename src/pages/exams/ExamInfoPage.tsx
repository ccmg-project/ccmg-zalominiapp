import { useEffect, useState, useMemo } from "react";
import { Page, Box, Text, Button } from "zmp-ui";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { examApi } from "@/api/examApi";
import { bannerApi } from "@/api/bannerApi";
import { IExam } from "@/types/Exam";

import { HistorySection } from "@/components/exams";
import CustomButton from "@/components/drawer/CustomButton";
import { useZaloUser } from "@/hooks/useZaloUser";
import {
  Loading,
  PageHeader,
  ZoomableImage,
  ZaloLinkModal,
} from "@/components/common";
import { t, getCurrentLanguage } from "@/i18n";
import { isRealName } from "@/utils/checkRealName";
import { designSystem } from "@/constants/designSystem";
import { BANNERIMAGES } from "@/mock/data";
import { RiTimeLine, RiQuestionLine, RiAlertLine } from "@remixicon/react";
import { useAtomValue } from "jotai";
import { bannersAtom } from "@/state/bannerState";

const ExamInfoPage = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    zaloUser,
    backendUser,
    loading: authLoading,
    updateProfile,
  } = useZaloUser();
  const courseId = location.state?.courseId || "default-course";
  const isAuthenticated = !!backendUser;
  const currentLang = getCurrentLanguage();

  // Kiểm tra user đã liên kết đầy đủ thông tin (tên thật + SĐT) chưa
  const isFullyLinked =
    isRealName(zaloUser?.name) && !!backendUser?.phoneNumber;
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [isLinking, setIsLinking] = useState(false);
  // Lưu hành động chờ thực hiện sau khi liên kết thành công
  const [pendingAction, setPendingAction] = useState<"fresh" | "resume" | null>(
    null,
  );

  const [exam, setExam] = useState<IExam | null>(null);
  const [historyData, setHistoryData] = useState<any[]>([]);

  // Lấy dữ liệu từ Cache/LocalStorage và chọn ảnh ngẫu nhiên (ổn định theo examId)
  const cachedBanners = useAtomValue(bannersAtom);
  const bannerUrl = useMemo(() => {
    if (cachedBanners.length > 0) {
      // Sử dụng examId để tạo seed ngẫu nhiên nhưng ổn định (tùy chọn)
      // Ở đây dùng random đơn giản nhưng ổn định trong suốt vòng đời component
      const randomIndex = Math.floor(Math.random() * cachedBanners.length);
      return cachedBanners[randomIndex].imageUrl;
    }
    return BANNERIMAGES[0];
  }, [examId, cachedBanners.length]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State quản lý việc load ảnh
  const [bannerLoaded, setBannerLoaded] = useState(false);

  useEffect(() => {
    setBannerLoaded(false); // Reset khi banner thay đổi
  }, [bannerUrl]);

  // Resume State
  const [hasSavedSession, setHasSavedSession] = useState(false);

  const STORAGE_KEY = `exam_session_${zaloUser?.id || "guest"}_${examId}`;

  useEffect(() => {
    // Check for saved session
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const sessionData = JSON.parse(saved);
        const isFresh = Date.now() - sessionData.lastUpdated < 86400000;
        if (isFresh) {
          setHasSavedSession(true);
        }
      } catch (e) {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, [STORAGE_KEY, examId]);

  useEffect(() => {
    const fetchExamDetail = async () => {
      console.log(
        `🔄 [ExamInfoPage] Fetching data for exam: ${examId}, key: ${location.key}`,
      );
      if (!examId) {
        setError(t("quiz.info.errors.missingId"));
        setIsLoading(false);
        return;
      }

      try {
        if (!exam) setIsLoading(true);
        const [examDetailData, historyResponse] = await Promise.all([
          examApi.getDetail(examId, courseId),
          isAuthenticated
            ? examApi.getHistoryByExam(examId)
            : Promise.resolve([]),
          bannerApi.getActiveBanners("HOME"),
        ]);

        // Ghi chú: Dữ liệu banner mới sẽ được useBanners hook cập nhật vào atom ngầm
        // Ở đây chúng ta chỉ lấy dữ liệu đã có sẵn trong atom để hiển thị tức thì

        if (examDetailData) {
          setExam(examDetailData);

          // Kiểm tra chéo xem session đã lưu có bị lệch câu hỏi do đề thi bị update hay không
          const saved = localStorage.getItem(STORAGE_KEY);
          if (saved) {
            try {
              const sessionData = JSON.parse(saved);
              const apiQuestionIds = Object.keys(
                examDetailData.questions || {},
              );
              const savedQuestionIds = sessionData.questionIds || [];

              const isMatch =
                savedQuestionIds.length === apiQuestionIds.length &&
                savedQuestionIds.every(
                  (id: string) => examDetailData.questions[id],
                );

              if (!isMatch) {
                console.warn(
                  "⚠️ Phát hiện đề thi được Admin cập nhật mới. Đang xóa session làm dở cũ.",
                );
                localStorage.removeItem(STORAGE_KEY);
                setHasSavedSession(false);
              }
            } catch (e) {
              localStorage.removeItem(STORAGE_KEY);
              setHasSavedSession(false);
            }
          }

          if (historyResponse && historyResponse.length > 0) {
            // Map backend data to HistoryItemProps
            const mappedHistory = historyResponse.map((item: any) => {
              const percentage =
                item.score !== undefined
                  ? item.score
                  : item.percentage ||
                    (item.totalQuestions > 0
                      ? ((item.correctCount || item.correctQuestions || 0) /
                          item.totalQuestions) *
                        100
                      : 0);

              return {
                id: item.id || item._id,
                date: new Date(
                  item.submissionTime ||
                    item.submittedAt ||
                    item.createdAt ||
                    Date.now(),
                ).toLocaleDateString(
                  currentLang === "vi" ? "vi-VN" : "en-US",
                  {},
                ),
                score: item.correctCount || item.correctQuestions || 0,
                totalScore: item.totalQuestions,
                result: percentage >= 70 ? "pass" : "fail",
              };
            });
            setHistoryData(mappedHistory);
          }
        } else {
          setError(t("quiz.info.errors.notFound"));
        }
      } catch (err) {
        console.error("Failed to load exam info:", err);
        setError(t("quiz.info.errors.loadFailed"));
      } finally {
        setIsLoading(false);
      }
    };

    fetchExamDetail();
  }, [examId, courseId, currentLang, isAuthenticated]);

  // Kiểm tra điều kiện liên kết, nếu chưa đủ thì hiển thị modal trước
  const guardAndGo = (action: "fresh" | "resume") => {
    if (!isFullyLinked) {
      setPendingAction(action);
      setShowLinkModal(true);
      return;
    }
    goToQuiz(action === "resume");
  };

  const handleStartExam = () => {
    if (!examId) return;
    guardAndGo("fresh");
  };

  const goToQuiz = (isResume: boolean) => {
    navigate(`/exams/${examId}/quiz`, {
      state: { courseId, isResume },
    });
  };

  const handleResume = () => {
    guardAndGo("resume");
  };

  const handleStartFresh = () => {
    localStorage.removeItem(STORAGE_KEY);
    setHasSavedSession(false);
    guardAndGo("fresh");
  };

  // Xử lý khi user nhấn "Liên kết ngay" trong modal
  const handleLinkConfirm = async () => {
    setIsLinking(true);
    try {
      const success = await updateProfile();
      if (success) {
        setShowLinkModal(false);
        // Tự động thực hiện hành động đang chờ sau khi liên kết thành công
        if (pendingAction) {
          goToQuiz(pendingAction === "resume");
        }
      }
    } finally {
      setIsLinking(false);
      setPendingAction(null);
    }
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
        <Box className="px-4 my-4">
          <Box
            className="w-full aspect-video h-auto rounded-[20px] flex items-center justify-center relative overflow-hidden shadow-lg shadow-gray-200"
            style={{
              background: `linear-gradient(135deg, ${designSystem.colors.brand.info.blue.bg} 0%, ${designSystem.colors.background.secondary} 100%)`,
            }}
          >
            {/* Skeleton/Placeholder */}
            {!bannerLoaded && (
              <div className="absolute inset-0 bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 animate-pulse" />
            )}

            <ZoomableImage
              src={bannerUrl || BANNERIMAGES[0]}
              alt={exam?.name || "Exam Banner"}
              className={`w-full h-full object-cover transition-opacity duration-700 ${
                bannerLoaded ? "opacity-100" : "opacity-0"
              }`}
              onLoad={() => setBannerLoaded(true)}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundColor: `${designSystem.colors.brand.info.blue.icon}0D`,
              }}
            />
          </Box>
        </Box>

        {/* Resume Alert Banner — Option B: Amber warning tone */}
        {hasSavedSession && (
          <Box className="px-4 mb-4">
            <Box
              className="rounded-2xl p-4 flex items-center gap-3"
              style={{
                backgroundColor: designSystem.colors.brand.info.amber.bg,
                boxShadow:
                  "0 4px 16px -4px rgba(245,158,11,0.25), 0 1px 4px rgba(0,0,0,0.05)",
                border: `1.5px solid ${designSystem.colors.brand.info.amber.icon}`,
              }}
            >
              {/* Alert icon */}
              <Box className="relative flex-shrink-0">
                <Box
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor:
                      designSystem.colors.brand.info.amber.iconBg,
                  }}
                >
                  <RiAlertLine
                    size={22}
                    style={{
                      color: designSystem.colors.brand.info.amber.iconDark,
                    }}
                  />
                </Box>
              </Box>

              <Box className="flex-1 min-w-0">
                <Text
                  className="text-xs font-black uppercase tracking-wider mb-0.5"
                  style={{
                    color: designSystem.colors.brand.info.amber.textDark,
                  }}
                >
                  {t("quiz.modals.resume.title")}
                </Text>
                <Text
                  className="text-xs leading-snug"
                  style={{ color: designSystem.colors.brand.info.amber.text }}
                >
                  {t("quiz.modals.resume.message")}
                </Text>
              </Box>
            </Box>
          </Box>
        )}

        {/* Exam Title & Stats */}
        <Box className="px-4 mb-6">
          <Text.Title
            className="text-xl font-bold mb-4"
            style={{ color: designSystem.colors.text.primary }}
          >
            {exam.name}
          </Text.Title>

          <Box className="space-y-3">
            <Box
              className="rounded-xl p-3 flex items-center gap-3"
              style={{
                backgroundColor: designSystem.colors.brand.info.blue.bg,
              }}
            >
              <Box
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: designSystem.colors.background.primary,
                  color: designSystem.colors.brand.info.blue.icon,
                }}
              >
                <RiTimeLine size={16} />
              </Box>
              <Box>
                <Text
                  className="text-xs font-medium uppercase"
                  style={{ color: designSystem.colors.text.muted }}
                >
                  {t("quiz.info.duration")}
                </Text>
                <Text
                  className="text-sm font-semibold"
                  style={{ color: designSystem.colors.text.primary }}
                >
                  {Math.floor(exam.durationSeconds / 60)}{" "}
                  {t("quiz.info.minutes")}
                </Text>
              </Box>
            </Box>

            <Box
              className="rounded-xl p-3 flex items-center gap-3"
              style={{
                backgroundColor: designSystem.colors.brand.info.purple.bg,
              }}
            >
              <Box
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: designSystem.colors.background.primary,
                  color: designSystem.colors.brand.info.purple.icon,
                }}
              >
                <RiQuestionLine size={16} />
              </Box>
              <Box>
                <Text
                  className="text-xs font-medium uppercase"
                  style={{ color: designSystem.colors.text.muted }}
                >
                  {t("quiz.info.questionCount")}
                </Text>
                <Text
                  className="text-sm font-semibold"
                  style={{ color: designSystem.colors.text.primary }}
                >
                  {questionCount} {t("quiz.info.questions")}
                </Text>
              </Box>
            </Box>
          </Box>
        </Box>

        {isAuthenticated && (
          <HistorySection
            historyData={historyData}
            onItemClick={(id) => navigate(`/history/${id}`)}
          />
        )}
      </Box>

      {/* Footer Action */}
      <Box
        className="p-4 pb-safe-area mt-auto z-10"
        style={{
          backgroundColor: designSystem.colors.background.primary,
          borderTop: `1px solid ${designSystem.colors.gray[100]}`,
          boxShadow: "0 -4px 6px -1px rgba(0,0,0,0.05)",
        }}
      >
        {authLoading ? (
          <CustomButton
            label={t("quiz.info.authenticating")}
            onClick={() => {}}
          />
        ) : hasSavedSession ? (
          <Box className="flex flex-col gap-2">
            <CustomButton
              label={t("quiz.modals.resume.confirm")}
              onClick={handleResume}
            />
            <Button
              className="w-full"
              variant="tertiary"
              size="large"
              style={{
                color: designSystem.colors.text.muted,
                fontWeight: 500,
              }}
              onClick={handleStartFresh}
            >
              {t("quiz.modals.resume.cancel")}
            </Button>
          </Box>
        ) : (
          <CustomButton
            label={t("quiz.info.start")}
            onClick={handleStartExam}
          />
        )}
      </Box>
      <ZaloLinkModal
        visible={showLinkModal}
        onClose={() => {
          setShowLinkModal(false);
          setPendingAction(null);
        }}
        onLink={handleLinkConfirm}
        loading={isLinking}
      />
    </Page>
  );
};

export default ExamInfoPage;
