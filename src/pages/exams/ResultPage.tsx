import React, { useEffect } from "react";
import { Page, Box } from "zmp-ui";
import { useNavigate, useLocation } from "react-router-dom";
import { IExamResult } from "@/types/Exam";
import { ResultActions, ResultChart, ResultStat } from "@/components/exams";
import PageHeader from "@/components/common/PageHeader";
import { t } from "@/i18n";
import { useZaloOA } from "@/hooks/useZaloOA";
import { useZaloUser } from "@/hooks/useZaloUser";
import { useSnackbar } from "zmp-ui";
import { ShareCard } from "@/components/exams";
import { serviceContainer } from "@/services/ServiceContainer";
import { useGetAppInfo } from "@/hooks/useGetAppInfo";
import { designSystem } from "@/constants/designSystem";

const getScoreLabel = (pct: number) => {
  if (pct >= 90)
    return {
      label: t("quiz.result.scoreLabels.excellent"),
      color: designSystem.colors.text.success,
    };
  if (pct >= 70)
    return {
      label: t("quiz.result.scoreLabels.great"),
      color: designSystem.colors.text.success,
    };
  if (pct >= 50)
    return {
      label: t("quiz.result.scoreLabels.good"),
      color: designSystem.colors.text.warning,
    };
  return {
    label: t("quiz.result.scoreLabels.needsEffort"),
    color: designSystem.colors.text.error,
  };
};

const ResultPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { openSnackbar } = useSnackbar();
  const { zaloUser } = useZaloUser();
  const { handleShareToFeed } = useZaloOA();
  const { appInfo } = useGetAppInfo();
  const [isSharing, setIsSharing] = React.useState(false);

  const result = location.state?.result as IExamResult;
  if (!result) {
    navigate("/exam");
    return null;
  }

  const correctCount =
    typeof result.correctQuestions === "number"
      ? result.correctQuestions
      : Math.min(result.score, result.totalQuestions);

  const unansweredCount = result.answers.filter((a) => !a.userAnswer).length;
  const totalQuestions = result.totalQuestions || 0;
  const wrongCount = Math.max(
    0,
    totalQuestions - correctCount - unansweredCount,
  );

  const percentage =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const scoreOutOf10 = ((correctCount / totalQuestions) * 10).toFixed(1);
  const { label, color } = getScoreLabel(percentage);
  const passed = percentage >= 70; // Pass threshold: 50%

  const handleCustomShare = async () => {
    setIsSharing(true);
    try {
      // 1. Generate image from ShareCard
      const base64 = await serviceContainer.imageService.generateImage(
        "share-card-container",
      );

      // 2. Upload to ImgBB (Auto-delete after 10 minutes for privacy)
      const thumbUrl = await serviceContainer.imageService.uploadToImgBB(
        base64,
        600,
      );

      // 3. Share to Zalo Feed
      await handleShareToFeed(
        result.examName || "hành nghề",
        `${scoreOutOf10}/10`,
        thumbUrl,
      );

      openSnackbar({
        text: "Chia sẻ thành tích thành công!",
        type: "success",
        duration: 3000,
      });
    } catch (error) {
      console.error("Share achievement error:", error);
      openSnackbar({
        text: "Không thể tạo ảnh chia sẻ. Vui lòng thử lại.",
        type: "error",
        duration: 3000,
      });
      // Fallback share without custom thumb
      handleShareToFeed(result.examName || "bài thi", `${scoreOutOf10}/10`);
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <Page
      className="relative flex flex-col h-screen"
      style={{ backgroundColor: designSystem.colors.background.secondary }}
    >
      {/* Header */}
      <PageHeader
        title={t("quiz.result.title")}
        showBackIcon
        onBackClick={() => navigate(-1)}
        backgroundColor={designSystem.colors.background.secondary}
        textColor={designSystem.colors.text.primary}
      />

      {/* Scrollable Content */}
      <Box
        className="flex-1 overflow-y-auto no-scrollbar pb-48"
        style={{
          paddingTop: "calc(var(--zaui-safe-area-inset-top) + 44px + 16px)",
        }}
      >
        <ResultChart
          scoreOutOf10={scoreOutOf10}
          label={label}
          percentage={percentage}
          color={color}
        />

        <ResultStat
          correctCount={correctCount}
          wrongCount={wrongCount}
          timeSpent={result.timeSpent}
        />
      </Box>

      {/* Bottom Actions */}
      <ResultActions
        onViewHistory={() => navigate(`/history/${result.historyId}`)}
        onRetry={() => navigate(`/exams/${result.examId}/quiz`)}
        passed={passed}
        onShareFeed={handleCustomShare}
        loading={isSharing}
      />

      {/* Hidden Share Card for Capture */}
      <Box
        className="absolute"
        style={{
          top: "-10000px",
          left: "-10000px",
          zIndex: -1,
          pointerEvents: "none",
        }}
      >
        <ShareCard
          id="share-card-container"
          userName={zaloUser?.name || "Người dùng"}
          userAvatar={zaloUser?.avatar || ""}
          examName={
            result.examName ||
            "Bài Thi Sát Hạnh Chứng Chỉ Hành Nghề Môi Giới Bất Động Sản"
          }
          score={correctCount}
          totalQuestions={totalQuestions}
          percentage={percentage}
          date={new Date().toLocaleDateString("vi-VN")}
          qrCodeUrl={appInfo?.qrCodeUrl}
        />
      </Box>
    </Page>
  );
};

export default ResultPage;
