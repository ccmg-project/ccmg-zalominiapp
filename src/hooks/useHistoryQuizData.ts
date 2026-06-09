import { useMemo } from "react";
import { IExamHistoryDetailData } from "@/api/examApi";
import { IQuestion } from "@/types/Exam";
import { checkHasCrossReference } from "@/utils/quizHelpers";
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
        audioKey: q.audioKey,
        audioPresignedUrl: q.audioPresignedUrl,
      })),
    [sortedDetails],
  );

  /**
   * Map original key sang display label dựa trên displayOrder.
   * Nếu displayOrder = ['C','A','D','B'] thì key 'C' → 'A', key 'A' → 'B', ...
   */
  const getDisplayLabel = (originalKey: string, displayOrder: string[] | undefined, hasCrossReference: boolean): string => {
    if (hasCrossReference) {
      return originalKey; // Nếu có tham chiếu chéo, thứ tự hiển thị bằng đúng thứ tự key gốc (A=A, B=B, C=C, D=D)
    }
    if (!displayOrder || displayOrder.length === 0) return originalKey;
    const displayLabels = ["A", "B", "C", "D", "E", "F"];
    const positionIndex = displayOrder.indexOf(originalKey);
    return positionIndex !== -1 ? (displayLabels[positionIndex] ?? originalKey) : originalKey;
  };

  const answers: Record<string, string> = useMemo(
    () =>
      sortedDetails.reduce((acc, q) => {
        const hasCrossReference = checkHasCrossReference(q.options.map(o => o.text));
        const displayLabel = getDisplayLabel(q.chosenOption || "", q.displayOrder, hasCrossReference);
        return { ...acc, [q.questionId]: displayLabel };
      }, {}),
    [sortedDetails],
  );

  const correctAnswers: Record<string, string> = useMemo(
    () =>
      sortedDetails.reduce((acc, q) => {
        const originalCorrectKey = q.options.find((o) => o.isCorrect)?.key || "";
        const hasCrossReference = checkHasCrossReference(q.options.map(o => o.text));
        const displayLabel = getDisplayLabel(originalCorrectKey, q.displayOrder, hasCrossReference);
        return { ...acc, [q.questionId]: displayLabel };
      }, {}),
    [sortedDetails],
  );

  return { sortedDetails, questions, answers, correctAnswers };
};
