import React, { useEffect, useState } from "react";
import { Page, Box } from "zmp-ui";
import { useNavigate, useLocation } from "react-router-dom";
import { IExamResult } from "@/types/Exam";
import { ResultActions, ShareCard } from "@/components/exams";
import PageHeader from "@/components/common/ui/PageHeader";
import { t } from "@/i18n";
import { useZaloOA } from "@/hooks/useZaloOA";
import { useZaloUser } from "@/hooks/useZaloUser";
import { useSnackbar } from "zmp-ui";
import { serviceContainer } from "@/services/ServiceContainer";
import { useGetAppInfo } from "@/hooks/useGetAppInfo";
import { designSystem } from "@/constants/designSystem";
import { BOTTOM_NAV_HEIGHT } from "@/constants/navConfig";
import { requestAppRating } from "@/utils/rating";
import VarsLogoUrl from "@/assets/images/Logo_VARS_KVMN.png";
import WatermarkUrl from "@/assets/images/Q-BROKER.png";
import { rankingApi } from "@/api/rankingApi";
import LevelUpModal from "@/components/common/modals/LevelUpModal";
import { storage, STORAGE_KEYS } from "@/utils/storage";

// Tải trước các tài nguyên ảnh tĩnh để tăng tốc độ vẽ ShareCard
const logoPreload = new Image();
logoPreload.crossOrigin = "anonymous";
logoPreload.src = VarsLogoUrl;

const watermarkPreload = new Image();
watermarkPreload.crossOrigin = "anonymous";
watermarkPreload.src = WatermarkUrl;

// ShareCard Constants for Preview
const SHARE_CARD_HEIGHT = 760;
const SHARE_CARD_WIDTH = 500;

// Tính toán kích thước scale ban đầu một cách đồng bộ để tránh giật giao diện khi vẽ lần đầu
const getInitialScale = () => {
  const screenHeight = window.innerHeight;
  const screenWidth = window.innerWidth;
  const availableHeight = screenHeight - 60 - 50 - 40 - 150 - 20;
  const availableWidth = screenWidth - 40;
  const scaleByHeight = availableHeight / SHARE_CARD_HEIGHT;
  const scaleByWidth = availableWidth / SHARE_CARD_WIDTH;
  return Math.min(Math.max(Math.min(scaleByHeight, scaleByWidth), 0.4), 0.65);
};

export const ResultPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { openSnackbar } = useSnackbar();
  const { zaloUser } = useZaloUser();
  const { handleShareToFeed } = useZaloOA();
  const { appInfo } = useGetAppInfo();
  const [isSharing, setIsSharing] = useState(false);

  // Khởi tạo scale chuẩn ngay lập tức để render khớp với kích thước màn hình
  const [previewScale, setPreviewScale] = useState(getInitialScale);
  const [levelUpInfo, setLevelUpInfo] = useState<{
    visible: boolean;
    tier: string;
  }>({
    visible: false,
    tier: "",
  });
  const [userTier, setUserTier] = useState<string>(
    () => storage.getItem<string>(STORAGE_KEYS.LAST_KNOWN_TIER) || "Đồng I",
  );

  // Lắng nghe sự kiện đổi kích thước màn hình để tự động điều chỉnh scale
  useEffect(() => {
    const calculateScale = () => {
      const screenHeight = window.innerHeight;
      const screenWidth = window.innerWidth;

      const availableHeight = screenHeight - 60 - 50 - 40 - 150 - 20;
      const availableWidth = screenWidth - 40;

      const scaleByHeight = availableHeight / SHARE_CARD_HEIGHT;
      const scaleByWidth = availableWidth / SHARE_CARD_WIDTH;

      const finalScale = Math.min(
        Math.max(Math.min(scaleByHeight, scaleByWidth), 0.4),
        0.65,
      );
      setPreviewScale(finalScale);
    };

    window.addEventListener("resize", calculateScale);
    return () => window.removeEventListener("resize", calculateScale);
  }, []);

  // Tải trước avatar của người dùng và mã QR để hiển thị ngay lập tức không bị trễ
  useEffect(() => {
    if (zaloUser?.avatar) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = zaloUser.avatar;
    }
    if (appInfo?.qrCodeUrl) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = appInfo.qrCodeUrl;
    }
  }, [zaloUser?.avatar, appInfo?.qrCodeUrl]);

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

  // Đồng bộ điểm thành tích từ máy chủ sau khi hoàn thành bài thi và kiểm tra thăng cấp
  useEffect(() => {
    if (!result || !result.historyId) return;

    const syncUserPoints = async () => {
      try {
        // Đọc thông tin cấp bậc được lưu trữ trước khi làm bài thi
        const oldTier = storage.getItem<string>(STORAGE_KEYS.LAST_KNOWN_TIER);

        // Gọi API tải lại thông tin rank và cấp bậc mới nhất từ server
        const newRank = await rankingApi.getMyRank();

        // Phát sự kiện yêu cầu các màn hình khác tải lại điểm số
        window.dispatchEvent(new CustomEvent("userPointsUpdated"));

        // Hiển thị modal thông báo thăng cấp nếu cấp bậc mới khác cấp bậc cũ
        if (oldTier && newRank.tier && oldTier !== newRank.tier) {
          setLevelUpInfo({
            visible: true,
            tier: newRank.tier,
          });
        }
        if (newRank && newRank.tier) {
          setUserTier(newRank.tier);
        }
        console.log("So sánh cấp bậc:", {
          oldTier,
          newRankTier: newRank.tier,
        });

        // Lưu cấp bậc mới làm mốc so sánh cho lần sau
        storage.setItem(STORAGE_KEYS.LAST_KNOWN_TIER, newRank.tier);
      } catch (err) {
        console.error("Lỗi khi đồng bộ điểm xếp hạng sau thi:", err);
      }
    };

    syncUserPoints();
  }, [result]);

  const timeSpent = result.timeSpent || result.timeTakenSeconds || 0;
  const minutes = Math.floor(timeSpent / 60);
  const seconds = timeSpent % 60;
  const timeString = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;

  const handleCustomShare = async () => {
    setIsSharing(true);
    try {
      // 1. Render ảnh ShareCard bằng Canvas API (tương thích mọi thiết bị)
      const base64 = await serviceContainer.imageService.generateShareCardImage(
        {
          userName: zaloUser?.name || "Người dùng",
          userAvatar: zaloUser?.avatar || "",
          examName: t("share_card.fixed_exam_name"),
          score: correctCount,
          totalQuestions,
          percentage,
          date: new Date().toLocaleDateString("vi-VN"),
          timeString,
          qrCodeUrl: appInfo?.qrCodeUrl,
          varsLogoUrl: VarsLogoUrl,
          watermarkUrl: WatermarkUrl,
          passedLabel: t("share_card.passed"),
          failedLabel: t("share_card.failed"),
          achievementLabel: t("share_card.quiz_achievement"),
          issueDateLabel: t("share_card.issue_date"),
          correctLabel: t("quiz.result.stats.correct"),
          timeLabel: t("share_card.result_time"),
          resultLabel: t("share_card.result_label"),
          qrTitleLine1: t("share_card.qr_title"),
          qrTitleLine2: t("share_card.qr_desc"),
          userTier,
        },
      );

      // 2. Upload lên S3 & Nhận về link GET presigned
      const thumbUrl =
        await serviceContainer.imageService.uploadAndGetShareUrl(base64);

      // 3. Share lên Zalo Feed với thumbnail vừa tạo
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
      // Fallback share không có thumbnail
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
        onBackClick={() => {
          if (result.examId === "custom") {
            navigate("/exam", { replace: true });
          } else {
            navigate(`/exams/${result.examId}/info`, { replace: true });
          }
        }}
        textColor={designSystem.colors.text.primary}
      />

      {/* Scrollable Content */}
      <Box
        className="flex-1 flex flex-col gap-4 overflow-y-auto no-scrollbar"
        style={{
          paddingTop: "8px",
          paddingBottom: `calc(${BOTTOM_NAV_HEIGHT}px + var(--zaui-safe-area-inset-bottom, 20px) + 16px)`,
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
            examName={t("share_card.fixed_exam_name")}
            score={correctCount}
            totalQuestions={totalQuestions}
            percentage={percentage}
            date={new Date().toLocaleDateString("vi-VN")}
            timeString={timeString}
            qrCodeUrl={appInfo?.qrCodeUrl}
            isPreview={true}
            scale={previewScale}
            userTier={userTier}
          />
        </Box>
        <ResultActions
          onViewHistory={() => navigate(`/history/${result.historyId}`)}
          onRetry={() => {
            navigate("/exam");
          }}
          passed={passed}
          onShareFeed={handleCustomShare}
          loading={isSharing}
        />
      </Box>

      <LevelUpModal
        visible={levelUpInfo.visible}
        tierName={levelUpInfo.tier}
        onClose={() => setLevelUpInfo({ visible: false, tier: "" })}
      />
    </Page>
  );
};

export default ResultPage;
