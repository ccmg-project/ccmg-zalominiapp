import React from "react";
import { Box, Icon, Text } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";

import { t } from "@/i18n";

const ReferralBox: React.FC<{ code: string; onClick: () => void }> = ({
  code,
  onClick,
}) => {
  return (
    <Box
      className="mt-8 rounded-3xl p-6 shadow-sm flex flex-col items-center border"
      style={{ borderColor: designSystem.colors.text.white }}
    >
      <Text
        className="font-semibold text-xs mb-3"
        style={{ color: designSystem.colors.brand.secondary }}
      >
        {t("invite_friend.referral_code_label")}
      </Text>
      <Box
        className="w-full flex items-center justify-between border rounded-2xl p-4 bg-white"
        style={{ borderColor: designSystem.colors.brand.accent }}
      >
        <Text
          className="font-bold text-xl tracking-wider truncate mr-2"
          style={{ color: designSystem.colors.brand.primary }}
        >
          {code}
        </Text>
        <Box
          className="flex items-center space-x-2 cursor-pointer active:opacity-60 shrink-0"
          onClick={onClick}
        >
          <Icon
            icon="zi-copy"
            size={20}
            style={{ color: designSystem.colors.primary }}
          />
          <Text
            className="font-semibold text-[15px]"
            style={{ color: designSystem.colors.primary }}
          >
            {t("invite_friend.copy")}
          </Text>
        </Box>
      </Box>
    </Box>
  );
};

export default ReferralBox;
