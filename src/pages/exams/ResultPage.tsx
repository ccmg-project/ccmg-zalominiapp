import React, { useEffect } from "react";
import { Page, Box } from "zmp-ui";
import { useNavigate, useLocation } from "react-router-dom";
import { IExamResult } from "@/types/Exam";
import { ResultActions, ShareCard } from "@/components/exams";
import PageHeader from "@/components/common/PageHeader";
import { t } from "@/i18n";
import { useZaloOA } from "@/hooks/useZaloOA";
import { useZaloUser } from "@/hooks/useZaloUser";
import { useSnackbar } from "zmp-ui";
import { serviceContainer } from "@/services/ServiceContainer";
import { useGetAppInfo } from "@/hooks/useGetAppInfo";
import { designSystem } from "@/constants/designSystem";
import { BOTTOM_NAV_HEIGHT } from "@/constants/navConfig";
import { requestAppRating } from "@/utils/rating";

// ShareCard Constants for Preview
const SHARE_CARD_HEIGHT = 760;
const SHARE_CARD_WIDTH = 500;

export const ResultPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { openSnackbar } = useSnackbar();
  const { zaloUser } = useZaloUser();
  const { handleShareToFeed } = useZaloOA();
  const { appInfo } = useGetAppInfo();
  const [isSharing, setIsSharing] = React.useState(false);

  // Calculate dynamic scale based on screen size so card and buttons always fit
  const [previewScale, setPreviewScale] = React.useState(0.65);

  React.useEffect(() => {
    const calculateScale = () => {
      const screenHeight = window.innerHeight;
      const screenWidth = window.innerWidth;

      // Calculate available height: Screen height - Header (approx 60) - BottomNav (approx 80) - Buttons area (approx 150)
      const availableHeight = screenHeight - 60 - 80 - 160;
      // Calculate available width: Screen width with some padding
      const availableWidth = screenWidth - 40;

      const scaleByHeight = availableHeight / SHARE_CARD_HEIGHT;
      const scaleByWidth = availableWidth / SHARE_CARD_WIDTH;

      // Keep scale between 0.4 and 0.65 to ensure it looks good
      const finalScale = Math.min(
        Math.max(Math.min(scaleByHeight, scaleByWidth), 0.4),
        0.65,
      );
      setPreviewScale(finalScale);
    };

    calculateScale();
    window.addEventListener("resize", calculateScale);
    return () => window.removeEventListener("resize", calculateScale);
  }, []);

  const result = location.state?.result as IExamResult;

  if (!result) {
    navigate("/exam");
    return null;
  }

  const correctCount = result.correctCount ?? result.correctQuestions ?? 0;

  const totalQuestions = result.totalQuestions || 0;

  const percentage =
    result.percentage !== undefined
      ? result.percentage
      : totalQuestions > 0
        ? Math.round((correctCount / totalQuestions) * 100)
        : result.score || 0;

  const scoreOutOf10 = ((correctCount / totalQuestions) * 10).toFixed(1);
  const passed = percentage >= 70; // Pass threshold: 70%

  // Yêu cầu đánh giá thông minh: Chờ 3 giây để hiệu ứng hoàn tất, và chỉ yêu cầu nếu Đỗ
  useEffect(() => {
    if (passed) {
      const timer = setTimeout(() => {
        requestAppRating();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [passed]);

  const timeSpent = result.timeSpent || result.timeTakenSeconds || 0;
  const minutes = Math.floor(timeSpent / 60);
  const seconds = timeSpent % 60;
  const timeString = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;

  const handleCustomShare = async () => {
    setIsSharing(true);
    try {
      // 1. Generate image from ShareCard
      const base64 = await serviceContainer.imageService.generateImage(
        "share-card-container",
      );

      // 2. Upload to AWS S3 (Auto-delete after 1 day set by S3 Lifecycle)
      const thumbUrl = await serviceContainer.imageService.uploadToS3(base64);

      // 3. Share to Zalo Feed
      await handleShareToFeed(
        result.examName || "hành nghề",
        `${scoreOutOf10}/10`,
        thumbUrl,
      );

      openSnackbar({
        text: t("common.shareSuccess"),
        type: "success",
        duration: 2000,
      });
    } catch (error) {
      console.error("Share achievement error:", error);
      openSnackbar({
        text: t("common.shareError"),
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
      style={{
        backgroundColor: designSystem.colors.background.secondary,
      }}
    >
      {/* Header */}
      <PageHeader
        title={t("quiz.result.title")}
        showBackIcon
        onBackClick={() =>
          navigate(`/exams/${result.examId}/info`, { replace: true })
        }
        textColor={designSystem.colors.text.primary}
      />

      {/* Scrollable Content */}
      <Box
        className="flex-1 flex flex-col justify-between overflow-y-auto no-scrollbar"
        style={{
          paddingTop: "calc(var(--zaui-safe-area-inset-top))",
          paddingBottom: `calc(${BOTTOM_NAV_HEIGHT}px + var(--zaui-safe-area-inset-bottom) + 10px)`,
        }}
      >
        {/* Wrapper to clip the physical 500x760 size based on scale */}
        <Box
          className="mx-auto mt-4 overflow-hidden rounded-2xl shadow-lg border border-gray-100/50"
          style={{
            width: `${SHARE_CARD_WIDTH * previewScale}px`,
            height: `${SHARE_CARD_HEIGHT * previewScale}px`,
            transform: "translateZ(0)",
            flexShrink: 0,
          }}
        >
          <ShareCard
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
            timeString={timeString}
            qrCodeUrl={appInfo?.qrCodeUrl}
            isPreview={true}
            scale={previewScale}
          />
        </Box>
        <ResultActions
          onViewHistory={() => navigate(`/history/${result.historyId}`)}
          onRetry={() =>
            navigate(`/exams/${result.examId}/quiz`, { replace: true })
          }
          passed={passed}
          onShareFeed={handleCustomShare}
          loading={isSharing}
        />
      </Box>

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
          timeString={timeString}
          qrCodeUrl={appInfo?.qrCodeUrl}
        />
      </Box>
    </Page>
  );
};

export default ResultPage;
