import { useEffect, useState } from "react";
import { Page, Box, Text, Button, Header } from "zmp-ui";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { examApi } from "@/api/examApi";
import { IExam } from "@/types/Exam";
import { Clock, HelpCircle, AlertCircle } from "lucide-react";
import { HistorySection } from "@/components/exams";
import CustomButton from "@/components/drawer/CustomButton";
import { useZaloUser } from "@/hooks/useZaloUser";
import { serviceContainer } from "@/services/ServiceContainer";
import { Loading } from "@/components/common";

const ExamInfoPage = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useZaloUser();
  const courseId = location.state?.courseId || "default-course";

  const [exam, setExam] = useState<IExam | null>(null);
  const [historyData, setHistoryData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchExamDetail = async () => {
      if (!examId) {
        setError("Thiếu thông tin đề thi");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const [examDetailData, historyResponse] = await Promise.all([
          examApi.getDetail(examId, courseId),
          isAuthenticated
            ? examApi.getHistoryByExam(examId)
            : Promise.resolve([]),
        ]);

        if (examDetailData) {
          setExam(examDetailData);

          if (historyResponse && historyResponse.length > 0) {
            // Map backend data to HistoryItemProps
            const mappedHistory = historyResponse.map((item: any) => ({
              id: item.id,
              date: new Date(item.submittedAt).toLocaleDateString("vi-VN"),
              score: item.correctQuestions,
              totalScore: item.totalQuestions,
              result: item.score >= 50 ? "pass" : "fail",
            }));
            setHistoryData(mappedHistory);
          }
        } else {
          setError("Không tìm thấy đề thi");
        }
      } catch (err) {
        console.error("Failed to load exam info:", err);
        setError("Không thể tải thông tin đề thi");
      } finally {
        setIsLoading(false);
      }
    };

    fetchExamDetail();
  }, [examId, courseId]);

  const handleStartExam = () => {
    if (examId) {
      navigate(`/exams/${examId}/quiz`, {
        state: { courseId },
      });
    }
  };

  const handleLogin = async () => {
    await login();
  };

  const isAuthenticated = serviceContainer.authService.isAuthenticated();

  // Loading State
  if (isLoading) {
    return (
      <Page className="flex flex-col bg-slate-50">
        <Header title="Thông tin bài kiểm tra" showBackIcon={true} />
        <Box className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <Loading />
        </Box>
      </Page>
    );
  }

  // Error State
  if (error || !exam) {
    return (
      <Page className="flex flex-col bg-slate-50">
        <Header title="Thông tin bài kiểm tra" showBackIcon={true} />
        <Box className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
          <Text className="text-gray-800 font-medium mb-2">
            Đã có lỗi xảy ra
          </Text>
          <Text className="text-gray-500 text-sm">
            {error || "Không tìm thấy dữ liệu"}
          </Text>
          <Button
            className="mt-6"
            size="medium"
            variant="secondary"
            onClick={() => navigate(-1)}
          >
            Quay lại
          </Button>
        </Box>
      </Page>
    );
  }

  // Calculate stats
  const questionCount = Object.keys(exam.questions || {}).length;

  return (
    <Page className="flex flex-col bg-slate-50 relative">
      <Header title="Thông tin bài kiểm tra" showBackIcon={true} />

      <Box className="flex-1 overflow-y-auto pb-6 pt-24 no-scrollbar">
        {/* Banner Image */}
        <Box className="p-4">
          <Box className="w-full aspect-[2/1] rounded-2xl bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center relative overflow-hidden shadow-sm">
            <img
              src="https://img.freepik.com/free-vector/online-test-concept-illustration_114360-5473.jpg" // Placeholder image
              alt="Exam Banner"
              className="w-full h-full object-cover mix-blend-multiply opacity-80"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
            {/* Fallback pattern if image fails or loading */}
            <div className="absolute inset-0 bg-blue-500/5" />
          </Box>
        </Box>

        {/* Exam Title & Stats */}
        <Box className="px-4 mb-6">
          <Text.Title className="text-xl font-bold text-slate-800 mb-4">
            {exam.name}
          </Text.Title>

          <Box className="space-y-3">
            {/* Time */}
            <Box className="bg-blue-50 rounded-lg p-3 flex items-center gap-3">
              <Box className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-blue-500">
                <Clock size={16} />
              </Box>
              <Box>
                <Text className="text-xs text-gray-500 font-medium uppercase">
                  Thời gian
                </Text>
                <Text className="text-sm font-semibold text-gray-800">
                  {Math.floor(exam.durationSeconds / 60)} phút
                </Text>
              </Box>
            </Box>

            {/* Questions */}
            <Box className="bg-purple-50 rounded-lg p-3 flex items-center gap-3">
              <Box className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-purple-500">
                <HelpCircle size={16} />
              </Box>
              <Box>
                <Text className="text-xs text-gray-500 font-medium uppercase">
                  Số lượng câu hỏi
                </Text>
                <Text className="text-sm font-semibold text-gray-800">
                  {questionCount} câu hỏi
                </Text>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* History / Description (Placeholder for now) */}
        {isAuthenticated && (
          <HistorySection
            historyData={historyData}
            onItemClick={(id) => navigate(`/history/${id}`)}
          />
        )}
      </Box>

      {/* Footer Action */}
      <Box className="bg-white p-4 border-t border-gray-100 pb-safe-area mt-auto shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-10">
        {isAuthenticated ? (
          <CustomButton label="Bắt đầu làm bài" onClick={handleStartExam} />
        ) : (
          <CustomButton label="Đăng nhập để làm bài" onClick={handleLogin} />
        )}
      </Box>
    </Page>
  );
};

export default ExamInfoPage;
