import { useState, useMemo, useEffect } from "react";
import { Page, Box, Text } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { examApi } from "@/api/examApi";
import { IExamListItem } from "@/types/Exam";
import {
  ExamHeader,
  ExamStatistics,
  ExamFilter,
  ExamList,
} from "@/components/exams";
import { Loading } from "@/components/common";

/**
 * ExamPage Component
 * Displays list of available exams with statistics and filtering
 */
const ExamsPage = () => {
  const navigate = useNavigate();
  const [exams, setExams] = useState<IExamListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"all" | "latest">("all");

  // Load exams and cross-reference with history to set isCompleted
  useEffect(() => {
    const loadExams = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch exams + completed IDs in parallel (history may fail if not logged in)
        const [data, completedIds] = await Promise.all([
          examApi.getList(),
          examApi.getCompletedExamIds(),
        ]);

        // Mark exams that appear in history as completed
        const enriched = data.map((exam) => ({
          ...exam,
          isCompleted: completedIds.has(exam.id),
        }));

        setExams(enriched);
      } catch (err: any) {
        setError(err.message || "Không thể tải danh sách đề thi");
      } finally {
        setIsLoading(false);
      }
    };

    loadExams();
  }, []);

  // Calculate statistics
  const totalExams = exams.length;
  const completedExams = useMemo(() => {
    return exams.filter((exam) => exam.isCompleted).length;
  }, [exams]);

  // Sort exams
  const sortedExams = useMemo(() => {
    if (sortBy === "latest") {
      return [...exams].reverse();
    }
    return exams;
  }, [exams, sortBy]);

  // Handle exam click
  const handleExamClick = (examId: string, courseId: string) => {
    navigate(`/exams/${examId}/info`, {
      state: { courseId },
    });
  };

  // Loading state
  if (isLoading) {
    return (
      <Page
        className="relative flex flex-col h-screen"
        style={{ backgroundColor: "#F4F5F6" }}
      >
        <ExamHeader title="Bộ đề tổng hợp" />
        <Loading />
      </Page>
    );
  }

  // Error state
  if (error) {
    return (
      <Page
        className="relative flex flex-col h-screen"
        style={{ backgroundColor: "#F4F5F6" }}
      >
        <ExamHeader title="Bộ đề tổng hợp" />
        <Box className="flex-1 flex items-center justify-center px-6">
          <Box className="text-center">
            <Text className="text-red-600 font-semibold mb-2">
              Lỗi tải dữ liệu
            </Text>
            <Text className="text-sm text-gray-600">{error}</Text>
          </Box>
        </Box>
      </Page>
    );
  }

  return (
    <Page
      className="relative flex flex-col h-screen"
      style={{ backgroundColor: "#F4F5F6" }}
    >
      <ExamHeader title="Bộ đề tổng hợp" />

      {/* Content */}
      <Box className="flex-1 overflow-y-auto pb-20 px-4 pt-4 no-scrollbar">
        <ExamStatistics
          totalExams={totalExams}
          completedExams={completedExams}
        />

        <ExamFilter sortBy={sortBy} onSortChange={setSortBy} />

        <ExamList
          exams={sortedExams}
          onExamClick={handleExamClick}
          onExamHover={(id, courseId) => examApi.prefetchDetail(id, courseId)}
        />
      </Box>
    </Page>
  );
};

export default ExamsPage;
