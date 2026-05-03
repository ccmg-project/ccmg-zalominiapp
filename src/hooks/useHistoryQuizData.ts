import { useMemo } from "react";
import { IExamHistoryDetailData } from "@/api/examApi";
import { IQuestion } from "@/types/Exam";
/**
 * Hook xử lý và format dữ liệu quiz từ lịch sử bài thi
 */
export const useHistoryQuizData = (data: IExamHistoryDetailData) => {
  const sortedDetails = useMemo(() => {
    if (!data.questionOrder || data.questionOrder.length === 0) {
      return data.details;
    }
    const orderMap = new Map(
      data.questionOrder.map((id, index) => [id, index]),
    );
    return [...data.details].sort((a, b) => {
      const indexA = orderMap.get(a.questionId) ?? Infinity;
      const indexB = orderMap.get(b.questionId) ?? Infinity;
      return indexA - indexB;
    });
  }, [data.details, data.questionOrder]);

  const questions: IQuestion[] = useMemo(
    () =>
      sortedDetails.map((q) => ({
        id: q.questionId,
        content: q.content,
        answers: q.options.reduce(
          (acc, opt) => ({ ...acc, [opt.key]: opt.text }),
          {} as any,
        ),
        correctIndex: q.options.find((o) => o.isCorrect)?.key || "",
        explanation: q.explanation,
        displayOrder: q.displayOrder,
      })),
    [sortedDetails],
  );

  const answers: Record<string, string> = useMemo(
    () =>
      sortedDetails.reduce(
        (acc, q) => ({ ...acc, [q.questionId]: q.chosenOption || "" }),
        {},
      ),
    [sortedDetails],
  );

  const correctAnswers: Record<string, string> = useMemo(
    () =>
      sortedDetails.reduce(
        (acc, q) => ({
          ...acc,
          [q.questionId]: q.options.find((o) => o.isCorrect)?.key || "",
        }),
        {},
      ),
    [sortedDetails],
  );

  return { sortedDetails, questions, answers, correctAnswers };
};
