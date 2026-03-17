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
          backgroundColor:
            exam.category === "CO_SO"
              ? designSystem.colors.brand.categories.co_so.bg
              : designSystem.colors.brand.categories.professional.bg,
          color:
            exam.category === "CO_SO"
              ? designSystem.colors.brand.categories.co_so.text
              : designSystem.colors.brand.categories.professional.text,
          borderColor:
            exam.category === "CO_SO"
              ? designSystem.colors.brand.categories.co_so.border
              : designSystem.colors.brand.categories.professional.border,
        }}
      >
        {t(`exams.tabs.${exam.category}`)}
      </Box>

      <Box
        className="flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium ml-2"
        style={{
          backgroundColor: exam.isCompleted
            ? designSystem.colors.brand.status.completed.bg
            : designSystem.colors.brand.status.notStarted.bg,
          color: exam.isCompleted
            ? designSystem.colors.brand.status.completed.text
            : designSystem.colors.brand.status.notStarted.text,
        }}
      >
        {exam.isCompleted
          ? t("exams.filter.status.completed")
          : t("exams.filter.status.not_started")}
      </Box>
    </Box>
  );
};
