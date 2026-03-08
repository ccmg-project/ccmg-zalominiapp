import React from "react";
import { Page, Box } from "zmp-ui";
import { useNavigate, useLocation } from "react-router-dom";
import { IExamResult } from "@/types/Exam";
import { ResultActions, ResultChart, ResultStat } from "@/components/exams";
import PageHeader from "@/components/common/PageHeader";
import useElementHeight from "@/hooks/useElementHeight";

const getScoreLabel = (pct: number) => {
  if (pct >= 90) return { label: "Xuất sắc!", color: "#00B4A0" };
  if (pct >= 70) return { label: "Tuyệt vời", color: "#00B4A0" };
  if (pct >= 50) return { label: "Khá tốt", color: "#F59E0B" };
  return { label: "Cần cố gắng", color: "#EF4444" };
};

const ResultPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const result = location.state?.result as IExamResult;
  const [headerRef, headerHeight] = useElementHeight();
  console.log("result", result);
  if (!result) {
    navigate("/exam");
    return null;
  }

  const correctCount =
    typeof result.correctQuestions === "number"
      ? result.correctQuestions
      : Math.min(result.score, result.totalQuestions);

  const unansweredCount = result.answers.filter((a) => !a.userAnswer).length;
  const totalQuestions = result.totalQuestions || 0;
  const wrongCount = Math.max(
    0,
    totalQuestions - correctCount - unansweredCount,
  );

  const percentage =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const scoreOutOf10 = ((correctCount / totalQuestions) * 10).toFixed(1);
  const { label, color } = getScoreLabel(percentage);

  return (
    <Page className="relative flex flex-col h-screen bg-[#EEF5FA]">
      {/* Header */}
      <div ref={headerRef}>
        <PageHeader
          title="Kết quả bài kiểm tra"
          showBackIcon
          onBackClick={() => navigate(-1)}
          backgroundColor="#EEF5FA"
          textColor="#1F2937"
        />
      </div>

      {/* Scrollable Content */}
      <Box
        className="flex-1 overflow-y-auto no-scrollbar pb-48"
        style={{ paddingTop: headerHeight }}
      >
        <ResultChart
          scoreOutOf10={scoreOutOf10}
          label={label}
          percentage={percentage}
          color={color}
        />

        <ResultStat
          correctCount={correctCount}
          wrongCount={wrongCount}
          timeSpent={result.timeSpent}
        />
      </Box>

      {/* Bottom Actions */}
      <ResultActions
        onViewHistory={() => navigate(`/history/${result.historyId}`)}
        onRetry={() => navigate(`/exams/${result.examId}/quiz`)}
      />
    </Page>
  );
};

export default ResultPage;
