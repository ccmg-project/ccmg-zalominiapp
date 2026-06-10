import React from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "@/components/common/ui/PageHeader";
import { t } from "@/i18n";
import { designSystem } from "@/constants/designSystem";

interface QuizHeaderProps {
  title?: string;
  onBack?: () => void;
}

export const QuizHeader: React.FC<QuizHeaderProps> = ({
  title = t("quiz.title"),
  onBack,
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
      showBackIcon={true}
      onBackClick={handleBack}
      backgroundColor={designSystem.colors.background.secondary}
    />
  );
};
