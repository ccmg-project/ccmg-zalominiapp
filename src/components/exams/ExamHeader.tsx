import { useNavigate } from "react-router-dom";

interface ExamHeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
}

import PageHeader from "@/components/common/ui/PageHeader";
import { designSystem } from "@/constants/designSystem";

/**
 * ExamHeader Component
 * Standard header for exam pages using unified PageHeader
 */
export const ExamHeader: React.FC<ExamHeaderProps> = ({
  title,
  showBack,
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
      showBackIcon={showBack}
      onBackClick={handleBack}
      style={{ borderBottom: `1px solid ${designSystem.colors.gray[200]}` }}
    />
  );
};
