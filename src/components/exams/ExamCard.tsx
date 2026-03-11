import { Box } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { IExamListItem } from "@/types/Exam";
import { t } from "@/i18n";

interface ExamCardProps {
  exam: IExamListItem;
  index: number;
  onClick: () => void;
  onMouseEnter?: () => void;
}

export const ExamCard: React.FC<ExamCardProps> = ({
  exam,
  index,
  onClick,
  onMouseEnter,
}) => {
  return (
    <Box
      className="relative overflow-hidden p-4 flex items-center gap-3 cursor-pointer transition-all active:scale-98"
      style={{
        backgroundColor: designSystem.colors.brand.card.background,
        borderRadius: designSystem.borderRadius.md,
        boxShadow: designSystem.elevation.sm,
      }}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
    >
      {/* Exam Number */}
      <Box
        className="flex-shrink-0 flex items-center justify-center"
        style={{
          width: "48px",
          height: "48px",
          backgroundColor: designSystem.colors.brand.card.numberBg,
          color: designSystem.colors.brand.card.numberText,
          borderRadius: designSystem.borderRadius.sm,
          fontSize: designSystem.typography.heading.fontSize,
          fontWeight: "bold",
        }}
      >
        {String(index + 1).padStart(2, "0")}
      </Box>

      {/* Exam Info */}
      <Box className="flex-1">
        <Box
          className="text-sm font-semibold mb-1"
          style={{ color: designSystem.colors.text.primary }}
        >
          {exam.name}
        </Box>
        <Box
          className="text-xs"
          style={{ color: designSystem.colors.text.secondary }}
        >
          {exam.questionCount} {t("common.question")} •{" "}
          {Math.floor(exam.durationSeconds / 60)} {t("common.minutes")}
        </Box>
      </Box>

      {/* Category Badge - Absolute Positioned */}
      <Box
        className="absolute top-0 right-0 px-3 py-1 rounded-bl-xl rounded-tr-xl text-[10px] font-bold uppercase tracking-wider border-b border-l"
        style={{
          backgroundColor: exam.category === "CO_SO" ? "#E3F2FD" : "#F3E5F5",
          color: exam.category === "CO_SO" ? "#1565C0" : "#7B1FA2",
          borderColor: exam.category === "CO_SO" ? "#BBDEFB" : "#E1BEE7",
        }}
      >
        {t(`exams.tabs.${exam.category}`)}
      </Box>

      {/* Status Badge */}
      <Box
        className="flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium ml-2"
        style={{
          backgroundColor: exam.isCompleted ? "#B8D4E6" : "#6B7280",
          color: exam.isCompleted ? "#1E3A5F" : "#FFFFFF",
        }}
      >
        {exam.isCompleted
          ? t("exams.filter.status.completed")
          : t("exams.filter.status.not_started")}
      </Box>
    </Box>
  );
};
