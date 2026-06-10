import React from "react";
import { Box, Text } from "zmp-ui";
import { CustomButton } from "@/components/common";
import { t } from "@/i18n";
import { designSystem } from "@/constants/designSystem";
import { RiTimerLine } from "@remixicon/react";

interface TImerProps {
  minutes: number;
  seconds: number;
  answered: number;
  total: number;
  onSubmit: () => void;
}

const Divider = () => {
  return (
    <div
      className="w-px h-6"
      style={{ backgroundColor: designSystem.colors.gray[300] }}
    />
  );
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
          <RiTimerLine size={18} color={designSystem.colors.text.primary} />
        </span>
        <Text
          className="text-xl font-bold tracking-widest"
          style={{ color: designSystem.colors.text.primary }}
        >
          {mm}:{ss}
        </Text>
      </Box>

      <Divider />

      {/* Progress — Center */}
      <Box className="flex items-center gap-1">
        <Text
          className="text-base font-bold"
          style={{ color: designSystem.colors.gray[800] }}
        >
          {answered}
        </Text>
        <Text
          className="text-sm"
          style={{ color: designSystem.colors.gray[400] }}
        >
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
            className="!text-white !max-h-[36px] hover:!brightness-110 !font-bold"
            style={{
              backgroundColor: designSystem.colors.brand.answer.selectedBorder,
              borderRadius: designSystem.borderRadius.md,
            }}
          />
        </div>
      </Box>
    </Box>
  );
};
