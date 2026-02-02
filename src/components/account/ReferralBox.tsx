import React from "react";
import { Box, Icon, Text, useSnackbar } from "zmp-ui";

import { t } from "@/i18n";

const ReferralBox: React.FC<{ code: string, onClick: () => void }> = ({ code, onClick }) => {
  const { openSnackbar } = useSnackbar();


  return (
    <Box className="mt-8 rounded-3xl p-6 shadow-sm flex flex-col items-center border border-[#FFFFFF]">
      <Text className="text-[#4A708B] font-semibold text-xs mb-3">
        {t("invite_friend.referral_code_label")}
      </Text>
      <Box className="w-full flex items-center justify-between border border-[#C8D9E6] rounded-2xl p-4 bg-white">
        <Text className="text-[#202244] font-bold text-xl tracking-wider truncate mr-2">
          {code}
        </Text>
        <Box
          className="flex items-center space-x-2 cursor-pointer active:opacity-60 shrink-0"
          onClick={onClick}
        >
          <Icon icon="zi-copy" className="text-[#0091FF]" size={20} />
          <Text className="text-[#0091FF] font-semibold text-[15px]">
            {t("invite_friend.copy")}
          </Text>
        </Box>
      </Box>
    </Box>
  );
};

export default ReferralBox;
