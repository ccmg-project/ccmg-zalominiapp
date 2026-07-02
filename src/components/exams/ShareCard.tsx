import React from "react";
import { Box, Text } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";
import QBrokerImage from "@/assets/images/Q-BROKER.png";

import VarLogo from "@/assets/images/Logo_VARS_KVMN.png";
import { RiVerifiedBadgeLine, RiUserLine } from "@remixicon/react";

interface ShareCardProps {
  id?: string;
  userName: string;
  userAvatar: string;
  examName: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  date: string;
  timeString?: string;
  qrCodeUrl?: string;
  isPreview?: boolean;
  scale?: number;
  userTier?: string;
}

export const ShareCard: React.FC<ShareCardProps> = ({
  id = "share-card",
  userName,
  userAvatar,
  examName,
  score,
  totalQuestions,
  percentage,
  date,
  qrCodeUrl,
  isPreview = false,
  scale = 0.7,
  timeString,
  userTier = "Đồng I",
}) => {
  const isPassed = percentage >= 70;

  // Xử lý avatar: Nếu không có hoặc là chuỗi rỗng thì để null để hiện Icon silhouette
  const displayUserAvatar =
    userAvatar && userAvatar.trim() !== "" ? userAvatar : null;

  const containerStyle: React.CSSProperties = isPreview
    ? {
        position: "relative",
        width: "500px",
        height: "760px",
        overflow: "hidden", // Clip nội dung để không bleeding ra ngoài wrapper
        transform: `scale(${scale})`,
        transformOrigin: "top left",
      }
    : {
        position: "absolute",
        left: "-9999px",
        top: "0",
        width: "500px",
        height: "760px",
        overflow: "visible",
        backgroundColor: isPassed
          ? designSystem.colors.brand.blueLight
          : designSystem.colors.brand.failedBackground,
      };

  return (
    <div style={containerStyle}>
      <div
        id={id}
        className="relative w-[500px] h-[760px] overflow-hidden pt-4 px-6 pb-8 flex flex-col"
        style={{
          fontFamily: `${designSystem.fonts.primary}, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`,
          backgroundColor: isPassed
            ? designSystem.colors.brand.blueLight
            : designSystem.colors.brand.failedBackground,
          textRendering: "geometricPrecision",
          WebkitFontSmoothing: "antialiased",
          letterSpacing: "0.1px",
          wordBreak: "break-word",
        }}
      >
        {/* Modern Background Decor (using radial-gradient for html2canvas compatibility) */}
        <Box
          className="absolute -top-20 -right-20 w-80 h-80 opacity-30"
          style={{
            background: `radial-gradient(circle, ${isPassed ? designSystem.colors.brand.secondary : designSystem.colors.brand.failedPrimary} 0%, transparent 60%)`,
          }}
        />
        <Box
          className="absolute -bottom-20 -left-20 w-80 h-80 opacity-30"
          style={{
            background: `radial-gradient(circle, ${isPassed ? designSystem.colors.brand.mint : designSystem.colors.brand.failedSecondary} 0%, transparent 60%)`,
          }}
        />

        {/* Header - Centered GRESA Branding */}
        <Box className="relative z-20 flex justify-center items-center mb-4">
          <img
            src={VarLogo} // Đổi thành biến logo tương ứng
            alt="VR Logo"
            crossOrigin="anonymous"
            className="h-14 w-auto object-contain"
          />
        </Box>

        {/* Main Content Card (Glassmorphism) */}
        <Box className="relative z-10 flex-1 bg-white/80 backdrop-blur-xl rounded-[32px] px-6 py-2 shadow-[0_32px_64px_-16px_rgba(32,34,68,0.12)] border border-white/60 flex flex-col items-center justify-between">
          {/* 1. Nhom 1: Avatar + Ten + Level */}
          <Box className="relative flex flex-col items-center z-10 mt-2 w-full">
            <Box className="relative">
              <Box
                className="p-1 rounded-full mb-1 flex items-center justify-center"
                style={{
                  background: designSystem.colors.brand.mint,
                  width: "104px", // to account for 96px image + 4px padding each side
                  height: "104px",
                }}
              >
                {displayUserAvatar ? (
                  <img
                    src={displayUserAvatar}
                    alt="avatar"
                    crossOrigin="anonymous"
                    className="w-[96px] h-[96px] rounded-full border-[5px] border-white object-cover"
                  />
                ) : (
                  <Box
                    className="w-[96px] h-[96px] rounded-full border-[5px] border-white flex items-center justify-center"
                    style={{
                      backgroundColor: designSystem.colors.brand.accent,
                    }}
                  >
                    <RiUserLine
                      size={48}
                      style={{ color: designSystem.colors.brand.secondary }}
                    />
                  </Box>
                )}
              </Box>
            </Box>
            <div className="flex flex-wrap items-center justify-center px-4 text-center max-w-[400px]">
              <div
                className="font-black text-2xl tracking-tighter text-center leading-tight"
                style={{ 
                  color: designSystem.colors.brand.primary,
                  wordBreak: "break-word",
                }}
              >
                {userName}
                <RiVerifiedBadgeLine
                  size={24}
                  color={designSystem.colors.brand.mint}
                  style={{ 
                    flexShrink: 0, 
                    display: "inline-block", 
                    verticalAlign: "middle",
                    marginLeft: "6px"
                  }}
                />
              </div>
            </div>
            <Text
              className="font-semibold text-[11px] mt-0.5 opacity-80 uppercase tracking-widest whitespace-nowrap"
              style={{ color: designSystem.colors.brand.secondary }}
            >
              Level: {userTier}
            </Text>
          </Box>

          {/* 2. Logo chim (Dua vao giua luong Flex) */}
          <Box className="flex items-center justify-center pointer-events-none z-0">
            <img
              src={QBrokerImage}
              alt="Watermark"
              crossOrigin="anonymous"
              className="w-[110px] h-[110px] object-contain opacity-[0.08]"
            />
          </Box>

          {/* 3. Thanh tich + Ten bai thi */}
          <Box className="flex flex-col items-center text-center z-10 w-full mb-4">
            <Text
              className="font-bold text-[10px] uppercase tracking-[0.15em] opacity-40"
              style={{ color: designSystem.colors.brand.secondary }}
            >
              {t("share_card.quiz_achievement")}
            </Text>
            <Text
              className="font-black text-[20px] max-w-[340px] leading-tight text-center mt-1"
              style={{ color: designSystem.colors.brand.primary }}
            >
              {examName}
            </Text>
          </Box>

          {/* 4. Score Bar */}
          <Box className="w-full flex items-center justify-between px-6 bg-white/40 mb-1 py-3 rounded-2xl z-10">
            {/* Cột 1: Đúng/Sai */}
            <Box className="flex flex-col items-center flex-1">
              <Text
                className="text-[10px] font-black uppercase tracking-wider mb-1"
                style={{ color: designSystem.colors.text.muted }}
              >
                {t("quiz.result.stats.correct")}
              </Text>
              <Text
                className="text-xl font-black whitespace-nowrap"
                style={{
                  color: isPassed
                    ? "#34C759"
                    : designSystem.colors.brand.failedPrimary,
                }}
              >
                {score.toString().padStart(2, "0")}/
                {totalQuestions.toString().padStart(2, "0")}
              </Text>
            </Box>

            {/* Cột 2: Thời gian */}
            <Box className="flex items-center flex-col flex-1">
              <Text
                className="text-[10px] font-black uppercase tracking-wider mb-1"
                style={{ color: designSystem.colors.text.muted }}
              >
                {t("share_card.result_time")}
              </Text>
              <Text
                className="text-xl font-black whitespace-nowrap text-center"
                style={{
                  color: isPassed
                    ? "#34C759"
                    : designSystem.colors.brand.failedPrimary,
                }}
              >
                {timeString}
              </Text>
            </Box>

            {/* Cột 3: Kết quả */}
            <Box className="flex flex-col items-center flex-1">
              <Text
                className="text-[10px] font-black uppercase tracking-wider mb-1"
                style={{ color: designSystem.colors.text.muted }}
              >
                {t("share_card.result_label")}
              </Text>
              <div
                className="px-2 h-[28px] rounded-lg shadow-sm flex items-center justify-center min-w-[85px]"
                style={{
                  backgroundColor: isPassed
                    ? designSystem.colors.brand.mintLight
                    : designSystem.colors.brand.failedLight,
                }}
              >
                <Text
                  className="text-[11px] font-black uppercase tracking-wide text-center whitespace-nowrap"
                  style={{
                    color: isPassed
                      ? "#34C759"
                      : designSystem.colors.text.error,
                  }}
                >
                  {isPassed ? t("share_card.passed") : t("share_card.failed")}
                </Text>
              </div>
            </Box>
          </Box>
        </Box>

        {/* Footer */}
        <Box className="relative z-10 mt-2 flex items-end justify-between">
          <Box
            className="flex flex-col items-center justify-center gap-1.5 mb-1 px-4 py-2.5 rounded-xl min-w-[100px]"
            style={{
              backgroundColor: designSystem.colors.brand.card.background,
            }}
          >
            <Text
              className="font-bold text-[10px] uppercase tracking-[0.1em] leading-none text-center"
              style={{ color: designSystem.colors.text.muted }}
            >
              {t("share_card.issue_date")}
            </Text>
            <Text
              className="font-black text-[14px] tracking-tight leading-none text-center"
              style={{ color: designSystem.colors.brand.primary }}
            >
              {date}
            </Text>
          </Box>

          {/* Foot QR Info */}
          {!isPreview && (
            <Box
              style={{
                backgroundColor: designSystem.colors.brand.card.background,
              }}
              className="flex items-center py-2.5 px-4 rounded-2xl"
            >
              <Box className="flex flex-col items-center text-center justify-center mr-4">
                <Text
                  className="font-black text-[15px] mb-0.5 tracking-tight whitespace-nowrap"
                  style={{ color: "#185bc5" }}
                >
                  Q-Broker
                </Text>
                <Text
                  className="font-bold text-[11px] leading-tight opacity-90 whitespace-nowrap"
                  style={{ color: "#111111" }}
                >
                  {t("share_card.qr_title")}
                </Text>
                <Text
                  className="font-bold text-[11px] leading-tight mt-0.5 opacity-90 whitespace-nowrap"
                  style={{ color: "#111111" }}
                >
                  {t("share_card.qr_desc")}
                </Text>
              </Box>
              {qrCodeUrl ? (
                <Box className="p-1.5 bg-white shadow-sm flex-shrink-0">
                  <img
                    src={qrCodeUrl}
                    alt="QR"
                    crossOrigin="anonymous"
                    className="w-[76px] h-[76px] object-contain"
                  />
                </Box>
              ) : null}
            </Box>
          )}
        </Box>
      </div>
    </div>
  );
};
