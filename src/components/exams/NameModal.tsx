import React from "react";
import { Modal, Box, Text } from "zmp-ui";
import { useTranslation } from "@/i18n";

interface NameModalProps {
  visible: boolean;
  onClose: () => void;
  value: string;
  onChange: (val: string) => void;
  suggestions: string[];
  onConfirm: () => void;
}

// Modal nhập tên đề thi kèm theo danh sách gợi ý đặt tên nhanh
export const NameModal: React.FC<NameModalProps> = ({
  visible,
  onClose,
  value,
  onChange,
  suggestions,
  onConfirm,
}) => {
  const { t } = useTranslation();

  return (
    <Modal
      visible={visible}
      title={t("exams.modalNameTitle")}
      onClose={onClose}
      actions={[
        {
          text: t("exams.cancelBtn"),
          onClick: onClose,
        },
        {
          text: t("exams.createBtn"),
          onClick: onConfirm,
          highLight: true,
        },
      ]}
    >
      <Box className="px-2 pt-4 pb-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t("exams.modalNamePlaceholder")}
          className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:border-blue-500 text-sm font-medium text-gray-800 bg-gray-50 mb-3"
          style={{ fontFamily: "Lexend" }}
          autoFocus
        />

        <Text className="text-xs text-gray-400 font-semibold mb-2 block">
          {t("exams.modalNameSuggestion")}
        </Text>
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
    </Modal>
  );
};
