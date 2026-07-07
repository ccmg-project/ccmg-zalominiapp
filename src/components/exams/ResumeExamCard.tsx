import React from "react";
import { Box, Text } from "zmp-ui";
import { useTranslation } from "@/i18n";
import { designSystem } from "@/constants/designSystem";
import CustomButton from "@/components/common/ui/CustomButton";
import { formatDateTime } from "@/utils/date";

interface ResumeExamCardProps {
  examName: string;
  onContinue: () => void;
  onDelete: () => void;
  isDeleting: boolean;
  startedAt?: string;
  timeLeft?: number;
  totalQuestions?: number;
  answeredQuestions?: number;
}

// Thẻ hiển thị và tiếp tục bài thi tự luyện đang làm dở
export const ResumeExamCard: React.FC<ResumeExamCardProps> = ({
  examName,
  onContinue,
  onDelete,
  isDeleting,
  startedAt,
  timeLeft,
  totalQuestions,
  answeredQuestions,
}) => {
  const { t } = useTranslation();
  const amberColors = designSystem.colors.brand.info.amber;

  // Tính toán phần trăm tiến độ làm bài thi tự luyện
  const progressPercent =
    totalQuestions && totalQuestions > 0
      ? Math.round(((answeredQuestions || 0) / totalQuestions) * 100)
      : 0;

  // Tính số phút và giây còn lại để hiển thị chuỗi thời gian thân thiện bằng chữ
  const minutesLeft = Math.floor((timeLeft ?? 120 * 60) / 60);
  const secondsLeft = (timeLeft ?? 120 * 60) % 60;
  const timeFormatted =
    secondsLeft > 0
      ? t("exams.resumeTimeFormat", {
          minutes: minutesLeft,
          seconds: secondsLeft,
        })
      : t("exams.resumeTimeFormatOnlyMin", { minutes: minutesLeft });

  return (
    <Box className="bg-white rounded-3xl p-6 shadow-md border border-gray-100 flex flex-col items-center text-center mt-4">
      <Box
        className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
        style={{
          backgroundColor: amberColors.iconBg,
        }}
      >
        {/* SVG tờ đề thi kèm huy hiệu đồng hồ đang chạy ở góc */}
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Thân tờ giấy */}
          <rect
            x="4"
            y="3"
            width="18"
            height="22"
            rx="3"
            fill={amberColors.iconDark}
            opacity="0.12"
          />
          <rect
            x="4"
            y="3"
            width="18"
            height="22"
            rx="3"
            stroke={amberColors.iconDark}
            strokeWidth="1.8"
            fill="none"
          />
          {/* Dòng tiêu đề */}
          <rect
            x="8"
            y="8"
            width="10"
            height="2"
            rx="1"
            fill={amberColors.iconDark}
          />
          {/* Các dòng kẻ */}
          <rect
            x="8"
            y="13"
            width="10"
            height="1.2"
            rx="0.6"
            fill={amberColors.iconDark}
            opacity="0.5"
          />
          <rect
            x="8"
            y="17"
            width="6"
            height="1.2"
            rx="0.6"
            fill={amberColors.iconDark}
            opacity="0.5"
          />

          {/* Biểu tượng đồng hồ đè lên góc dưới bên phải */}
          <circle cx="22" cy="22" r="6.5" fill="#FFFFFF" />
          <circle
            cx="22"
            cy="22"
            r="6.5"
            stroke={amberColors.iconDark}
            strokeWidth="1.8"
            fill="none"
          />
          {/* Kim đồng hồ */}
          <path
            d="M22 19 V22 L24 23.5"
            stroke={amberColors.iconDark}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </Box>
      <Text className="text-lg font-bold text-gray-800 mb-2">
        {t("exams.resumeTitle")}
      </Text>
      <Text className="text-sm text-gray-500 mb-6 px-2">
        {t("exams.resumeDesc", { name: examName })}
      </Text>

      {/* Hiển thị chi tiết mốc thời gian tạo đề, tiến độ làm bài và thời gian còn lại */}
      {startedAt && (
        <Box className="w-full bg-gray-50 rounded-2xl p-4 mb-6 flex flex-col gap-3 text-left border border-gray-100/50">
          <Box className="flex justify-between items-center text-sm">
            <span className="text-gray-500">
              {t("exams.resumeCreatedTime")}
            </span>
            <span className="font-semibold text-gray-700">
              {formatDateTime(startedAt)}
            </span>
          </Box>
          <Box className="flex justify-between items-center text-sm">
            <span className="text-gray-500">{t("exams.resumeProgress")}</span>
            <span className="font-semibold text-gray-700">
              {answeredQuestions}/{totalQuestions}{" "}
              {t("exams.resumeQuestionSuffix")} ({progressPercent}%)
            </span>
          </Box>
          <Box className="flex justify-between items-center text-sm">
            <span className="text-gray-500">{t("exams.resumeTimeLeft")}</span>
            <span className="font-semibold text-amber-600">
              {timeFormatted}
            </span>
          </Box>
        </Box>
      )}

      <Box className="w-full flex flex-col gap-3">
        <CustomButton
          label={t("exams.resumeBtn")}
          onClick={onContinue}
          style={{
            backgroundColor: designSystem.colors.brand.blue,
            color: "#FFFFFF",
          }}
          disabled={isDeleting}
        />
        <button
          onClick={onDelete}
          disabled={isDeleting}
          className="w-full py-3 rounded-full text-red-500 font-semibold border border-red-200 hover:bg-red-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isDeleting ? (
            <>
              <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
              {t("exams.deleting")}
            </>
          ) : (
            t("exams.deleteBtn")
          )}
        </button>
      </Box>
    </Box>
  );
};
