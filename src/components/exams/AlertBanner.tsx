import { Box, Text } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";
import { RiAlertLine } from "@remixicon/react";

export const AlertBanner: React.FC = () => {
  return (
    <Box className="px-4 mb-4">
      <Box
        className="rounded-2xl p-4 flex items-center gap-3"
        style={{
          backgroundColor: designSystem.colors.brand.info.amber.bg,
          boxShadow:
            "0 4px 16px -4px rgba(245,158,11,0.25), 0 1px 4px rgba(0,0,0,0.05)",
          border: `1.5px solid ${designSystem.colors.brand.info.amber.icon}`,
        }}
      >
        {/* Alert icon */}
        <Box className="relative flex-shrink-0">
          <Box
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: designSystem.colors.brand.info.amber.iconBg,
            }}
          >
            <RiAlertLine
              size={22}
              style={{
                color: designSystem.colors.brand.info.amber.iconDark,
              }}
            />
          </Box>
        </Box>

        <Box className="flex-1 min-w-0">
          <Text
            className="text-xs font-black uppercase tracking-wider mb-0.5"
            style={{
              color: designSystem.colors.brand.info.amber.textDark,
            }}
          >
            {t("quiz.modals.resume.title")}
          </Text>
          <Text
            className="text-xs leading-snug"
            style={{ color: designSystem.colors.brand.info.amber.text }}
          >
            {t("quiz.modals.resume.message")}
          </Text>
        </Box>
      </Box>
    </Box>
  );
};

export default AlertBanner;
