import { Timer } from "lucide-react";
import React from "react";
import { Box, Text } from "zmp-ui";
import { CustomButton } from "../drawer";
import { t } from "@/i18n";

interface TImerProps {
  minutes: number;
  seconds: number;
  answered: number;
  total: number;
  onSubmit: () => void;
}

const Divider = () => {
  return <div className="w-px h-6 bg-gray-300" />;
};

export const TImer: React.FC<TImerProps> = ({
  minutes,
  seconds,
  answered,
  total,
  onSubmit,
}) => {
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");

  return (
    <Box className="flex flex-row items-center justify-between px-2 py-2 border-b border-gray-100 mb-4">
      {/* Timer — Left */}
      <Box className="flex items-center gap-1.5">
        <span className="text-base">
          <Timer size={18} color="#000" />
        </span>
        <Text
          className="text-xl font-bold tracking-widest"
          style={{ color: "#000" }}
        >
          {mm}:{ss}
        </Text>
      </Box>

      <Divider />

      {/* Progress — Center */}
      <Box className="flex items-center gap-1">
        <Text className="text-base font-bold text-gray-800">{answered}</Text>
        <Text className="text-sm text-gray-400">
          / {total} {t("common.question")}
        </Text>
      </Box>

      <Divider />

      {/* Divider + Submit — Right */}
      <Box className="flex items-center gap-3">
        <div className="inline-flex">
          <CustomButton
            label={t("common.submit")}
            onClick={onSubmit}
            className="!bg-[#1E3A8A] !text-white !max-h-[36px] hover:!brightness-110 !font-bold"
          />
        </div>
      </Box>
    </Box>
  );
};
