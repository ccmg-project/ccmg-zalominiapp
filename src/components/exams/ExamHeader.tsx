import { useNavigate } from "react-router-dom";

interface ExamHeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
}

import PageHeader from "@/components/common/PageHeader";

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
      className="border-b border-gray-200"
    />
  );
};
