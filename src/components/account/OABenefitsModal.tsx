import React from "react";
import { Modal, Box, Text } from "zmp-ui";
import { t } from "@/i18n";

interface OABenefitsModalProps {
  visible: boolean;
  onClose: () => void;
  onFollow: () => void;
  isFollowedOA?: boolean;
}

const OABenefitsModal: React.FC<OABenefitsModalProps> = ({
  visible,
  onClose,
  onFollow,
  isFollowedOA = false,
}) => {
  return (
    <Modal
      visible={visible}
      title={t("support.oa_benefits_title")}
      onClose={onClose}
      actions={[
        {
          text: isFollowedOA ? t("common.close") : t("common.cancel"),
          onClick: onClose,
          highLight: isFollowedOA,
        },
        ...(!isFollowedOA
          ? [
              {
                text: t("support.follow_oa"),
                onClick: () => {
                  onClose();
                  onFollow();
                },
                highLight: true,
              },
            ]
          : []),
      ]}
    >
      <Box className="p-4 space-y-4">
        <Box className="flex items-center space-x-3">
          <Text>{t("support.oa_benefit_1")}</Text>
        </Box>
        <Box className="flex items-center space-x-3">
          <Text>{t("support.oa_benefit_2")}</Text>
        </Box>
        <Box className="flex items-center space-x-3">
          <Text>{t("support.oa_benefit_3")}</Text>
        </Box>
        <Box className="flex items-center space-x-3">
          <Text>{t("support.oa_benefit_4")}</Text>
        </Box>
      </Box>
    </Modal>
  );
};

export default OABenefitsModal;
