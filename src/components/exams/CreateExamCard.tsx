import React from "react";
import { Box, Text } from "zmp-ui";
import { useTranslation } from "@/i18n";
import { designSystem } from "@/constants/designSystem";
import CustomButton from "@/components/common/ui/CustomButton";

interface CreateExamCardProps {
  activeTab: "CO_SO" | "CHUYEN_MON" | string;
  onCreate: () => void;
  value: string;
  onChange: (val: string) => void;
  suggestions: string[];
}

// Thẻ hiển thị thông tin và bắt đầu tạo đề thi tự luyện mới
export const CreateExamCard: React.FC<CreateExamCardProps> = ({
  activeTab,
  onCreate,
  value,
  onChange,
  suggestions,
}) => {
  const { t } = useTranslation();

  const colors = designSystem.colors.brand.categories.co_so;

  return (
    <Box className="bg-white rounded-3xl p-6 shadow-md border border-gray-100 mt-4 flex flex-col items-center text-center">
      <Box
        className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
        style={{
          backgroundColor: colors.bg,
        }}
      >
        {/* SVG tờ đề thi: tờ giấy + dòng kẻ câu hỏi + ô checkbox */}
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Thân tờ giấy */}
          <rect
            x="5"
            y="3"
            width="22"
            height="26"
            rx="3"
            fill={colors.text}
            opacity="0.12"
          />
          <rect
            x="5"
            y="3"
            width="22"
            height="26"
            rx="3"
            stroke={colors.text}
            strokeWidth="1.8"
            fill="none"
          />
          {/* Dòng tiêu đề */}
          <rect
            x="9"
            y="8"
            width="14"
            height="2"
            rx="1"
            fill={colors.text}
          />
          {/* Câu 1: checkbox + dòng kẻ */}
          <rect
            x="9"
            y="13"
            width="4"
            height="2.5"
            rx="0.5"
            stroke={colors.text}
            strokeWidth="1.2"
            fill="none"
          />
          {/* Dấu tick câu 1 */}
          <path
            d="M10 14.3 L10.8 15.1 L12.5 13.5"
            stroke={colors.text}
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="14.5"
            y="14"
            width="8"
            height="1.2"
            rx="0.6"
            fill={colors.text}
            opacity="0.5"
          />
          {/* Câu 2: checkbox + dòng kẻ */}
          <rect
            x="9"
            y="18"
            width="4"
            height="2.5"
            rx="0.5"
            stroke={colors.text}
            strokeWidth="1.2"
            fill="none"
          />
          <rect
            x="14.5"
            y="19"
            width="8"
            height="1.2"
            rx="0.6"
            fill={colors.text}
            opacity="0.5"
          />
          {/* Câu 3: checkbox + dòng kẻ */}
          <rect
            x="9"
            y="23"
            width="4"
            height="2.5"
            rx="0.5"
            stroke={colors.text}
            strokeWidth="1.2"
            fill="none"
          />
          <rect
            x="14.5"
            y="24"
            width="6"
            height="1.2"
            rx="0.6"
            fill={colors.text}
            opacity="0.5"
          />
        </svg>
      </Box>
      <Text className="text-lg font-bold text-gray-800 mb-1">
        {activeTab === "CO_SO"
          ? t("exams.startCardTitle_CO_SO")
          : t("exams.startCardTitle_CHUYEN_MON")}
      </Text>
      <Text className="text-sm text-gray-500 mb-4 px-2">
        {activeTab === "CO_SO"
          ? t("exams.startCardDesc_CO_SO")
          : t("exams.startCardDesc_CHUYEN_MON")}
      </Text>

      {/* Hiển thị chi tiết cấu trúc chuyên đề cho sinh động */}
      <Box className="w-full bg-gray-50 rounded-2xl p-4 mb-6 text-left border border-gray-100">
        <Text className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
          {t("exams.structureTitle")}
        </Text>
        <Box className="flex justify-between items-center py-1.5 border-b border-gray-100">
          <Text className="text-sm text-gray-600">{t("exams.totalQuestions")}</Text>
          <Text className="text-sm font-semibold text-gray-800">
            {t("exams.questionsCount")}
          </Text>
        </Box>
        <Box className="flex justify-between items-center py-1.5 border-b border-gray-100">
          <Text className="text-sm text-gray-600">{t("exams.durationLabel")}</Text>
          <Text className="text-sm font-semibold text-gray-800">
            {t("exams.durationValue")}
          </Text>
        </Box>
        <Box className="flex justify-between items-center py-1.5">
          <Text className="text-sm text-gray-600">{t("exams.scopeLabel")}</Text>
          <Text className="text-sm font-semibold text-gray-800">
            {activeTab === "CO_SO"
              ? t("exams.scopeValue_CO_SO")
              : t("exams.scopeValue_CHUYEN_MON")}
          </Text>
        </Box>
      </Box>

      {/* Thiết lập tên đề thi tự luyện trực tiếp trên card */}
      <Box className="w-full mb-6 text-left">
        <Text className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">
          {t("exams.modalNameTitle")}
        </Text>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t("exams.modalNamePlaceholder")}
          className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:border-blue-500 text-sm font-medium text-gray-800 bg-gray-50 mb-3"
          style={{ fontFamily: "Lexend" }}
        />
        <Box className="flex flex-wrap gap-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => onChange(suggestion)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                value === suggestion
                  ? "bg-[#202244] text-white border-[#202244]"
                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
              }`}
              style={{ fontFamily: "Lexend" }}
            >
              {suggestion}
            </button>
          ))}
        </Box>
      </Box>

      <CustomButton
        label={t("exams.createBtn")}
        onClick={onCreate}
        style={{
          backgroundColor: designSystem.colors.brand.blue,
          color: "#FFFFFF",
        }}
      />
    </Box>
  );
};
