import React, { useState } from "react";
import { Page, Box, Text, Button, useSnackbar } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { ShareCard } from "@/components/exams";
import PageHeader from "@/components/common/ui/PageHeader";
import { useGetAppInfo } from "@/hooks/useGetAppInfo";
import { useZaloOA } from "@/hooks/useZaloOA";
import { serviceContainer } from "@/services/ServiceContainer";

const ShareCardPreview: React.FC = () => {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const { appInfo } = useGetAppInfo();
  const { handleShareToFeed } = useZaloOA();
  const [isSharing, setIsSharing] = useState(false);

  // Mock data for preview
  const mockResult = {
    userName: "Trần Xuân Phát",
    userAvatar: "https://vfiles.alphacoders.com/921/92131.jpg",
    examName: "Bài Thi Sát Hạnh Chứng Chỉ Hành Nghề Môi Giới Bất Động Sản",
    score: 35,
    totalQuestions: 40,
    percentage: 10,
    date: new Date().toLocaleDateString("vi-VN"),
    qrCodeUrl:
      "data:image/png;base64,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",
  };

  const handleTestShare = async () => {
    setIsSharing(true);
    try {
      // 1. Generate image from ShareCard
      // Note: We use the same ID as in ResultPage to reuse logic
      const base64 = await serviceContainer.imageService.generateImage(
        "share-card-container",
      );

      // 2. Upload to ImgBB
      const thumbUrl =
        await serviceContainer.imageService.uploadToImgBB(base64);

      // 3. Share to Zalo Feed
      await handleShareToFeed(
        mockResult.examName,
        `${((mockResult.score / mockResult.totalQuestions) * 10).toFixed(1)}/10`,
        thumbUrl,
      );

      openSnackbar({
        text: "Preview: Chia sẻ thành công!",
        type: "success",
        duration: 3000,
      });
    } catch (error) {
      console.error("Test Share error:", error);
      openSnackbar({
        text:
          "Lỗi khi share preview: " +
          (error instanceof Error ? error.message : "Unknown error"),
        type: "error",
        duration: 3000,
      });
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <Page className="bg-[#EEF5FA]">
      <PageHeader
        title="Share Card Preview"
        showBackIcon
        onBackClick={() => navigate("/")}
      />

      <Box className="p-4 flex flex-col items-center gap-6 overflow-y-auto pb-20">
        <Text className="text-center text-gray-500 text-sm italic">
          Trang này dùng để xem trước và test giao diện Share Card mà không cần
          thực hiện bài thi.
        </Text>

        {/* Visible Preview Card */}
        <Box className="shadow-2xl rounded-2xl overflow-hidden bg-white">
          <ShareCard
            isPreview={true}
            userName={mockResult.userName}
            userAvatar={mockResult.userAvatar}
            examName={mockResult.examName}
            score={mockResult.score}
            totalQuestions={mockResult.totalQuestions}
            percentage={mockResult.percentage}
            date={mockResult.date}
            qrCodeUrl={mockResult.qrCodeUrl}
          />
        </Box>

        <Box className="flex gap-4 w-full px-4">
          <Button
            fullWidth
            variant="secondary"
            onClick={() => window.location.reload()}
          >
            Làm mới Mock Data
          </Button>
          <Button fullWidth loading={isSharing} onClick={handleTestShare}>
            Test Share Thực Tế
          </Button>
        </Box>

        <Box className="p-4 bg-white rounded-xl w-full">
          <Text size="small" className="font-bold mb-2">
            Thông tin Debug:
          </Text>
          <Text size="xSmall">
            QR Code URL: {appInfo?.qrCodeUrl || "Đang tải..."}
          </Text>
          <Text size="xSmall" className="mt-1">
            App Version: {appInfo?.version || "..."}
          </Text>
        </Box>
      </Box>

      {/* Hidden Share Card for actual capture testing */}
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
          userName={mockResult.userName}
          userAvatar={mockResult.userAvatar}
          examName={mockResult.examName}
          score={mockResult.score}
          totalQuestions={mockResult.totalQuestions}
          percentage={mockResult.percentage}
          date={mockResult.date}
          qrCodeUrl={appInfo?.qrCodeUrl}
        />
      </Box>
    </Page>
  );
};

export default ShareCardPreview;
