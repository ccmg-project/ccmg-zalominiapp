import React from "react";
import { Box, Text } from "zmp-ui";
import { IExamListItem } from "@/types/Exam";
import { ExamCard } from "./ExamCard";
import { t } from "@/i18n";
import { AdBanner } from "@/components/common";

interface ExamListProps {
  exams: IExamListItem[];
  onExamClick: (examId: string, courseId: string) => void;
  onExamHover?: (examId: string, courseId: string) => void;
}

/**
 * ExamList Component
 * Displays list of exam cards
 */
export const ExamList: React.FC<ExamListProps> = ({
  exams,
  onExamClick,
  onExamHover,
}) => {
  if (exams.length === 0) {
    return (
      <Box className="text-center py-12">
        <Text className="text-gray-500">{t("exams.noExams")}</Text>
      </Box>
    );
  }

  return (
    <Box className="space-y-3">
      {exams.map((exam, index) => (
        <React.Fragment key={exam.id}>
          <ExamCard
            exam={exam}
            index={index}
            onClick={() => onExamClick(exam.id, exam.courseId)}
            onMouseEnter={() =>
              onExamHover && onExamHover(exam.id, exam.courseId)
            }
          />
          {/* Cứ hễ qua món thứ 4 (index 3) thì bơm Quảng cáo vào giữa */}
          {/* {index === 3 && (
            <Box className="py-2">
              <Text className="text-[10px] text-gray-400 ml-2 mb-1">
                Được tài trợ
              </Text>
              <AdBanner type="ZMA_Middle" />
            </Box>
          )} */}
        </React.Fragment>
      ))}
    </Box>
  );
};
