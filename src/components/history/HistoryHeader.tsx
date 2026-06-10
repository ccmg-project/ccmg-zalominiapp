import React from "react";
import { useNavigate } from "react-router";
import { t } from "@/i18n";
import PageHeader from "@/components/common/ui/PageHeader";
import { designSystem } from "@/constants/designSystem";

interface HistoryHeaderProps {
  title?: string;
  showBack?: boolean;
  right?: React.ReactNode;
  onBack?: () => void;
  titleAlign?: "left" | "center" | "right";
  titleSize?: "small" | "normal" | "large" | "xLarge";
  titleClassName?: string;
}

const HistoryHeader: React.FC<HistoryHeaderProps> = ({
  title = t("history.detailTitle"),
  showBack = true,
  right,
  onBack,
  titleAlign,
  titleSize,
  titleClassName,
}) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <PageHeader
      title={title}
      showBackIcon={showBack}
      onBackClick={handleBack}
      right={right}
      titleAlign={titleAlign}
      titleSize={titleSize}
      titleClassName={titleClassName}
      backgroundColor={designSystem.colors.background.primary}
    />
  );
};

export default HistoryHeader;
