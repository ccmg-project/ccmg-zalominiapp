import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { questionApi } from "@/api/questionApi";
import { mockCourses } from "@/mock/data";
import { t } from "@/i18n";
import { Loading } from "@/components/common";
import PageHeader from "@/components/common/ui/PageHeader";
import PracticeQuizView from "@/components/common/quiz/PracticeQuizView";
import { Page, Box, Text } from "zmp-ui";
import { RiInboxArchiveLine } from "@remixicon/react";
import { designSystem } from "@/constants/designSystem";
import { PracticeQuestion } from "@/types/Practice";

// trang luyện tập thi thử theo từng Chuyên đề đào tạo
const PraticeCourseQuizPage = () => {
  const { courseIndex } = useParams();
  const navigate = useNavigate();
  const topicIndex = parseInt(courseIndex || "0");
  const topic = mockCourses[topicIndex];

  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Tự động gọi API lấy danh sách câu hỏi trắc nghiệm của chuyên đề hiện tại
   */
  useEffect(() => {
    const fetchTopicQuestions = async () => {
      try {
        setIsLoading(true);
        if (!topic) {
          setQuestions([]);
          return;
        }

        // 1. Tải danh sách câu hỏi theo topicNumber (topicIndex + 1) từ API
        const apiQuestions = await questionApi.getByTopic(topicIndex + 1, 40);

        if (apiQuestions && apiQuestions.length > 0) {
          // 2. Định dạng danh sách câu hỏi để truyền vào view luyện tập
          const mappedQuestions: PracticeQuestion[] = apiQuestions.map(
            (q: any) => ({
              questionId: q._id,
              content: q.content,
              options: q.options.map((opt: any) => ({
                key: opt.key,
                text: opt.text,
                isCorrect: opt.isCorrect,
                audioKey: opt.audioKey || opt.audio_key || opt.audioUrl,
                audioPresignedUrl: opt.audioPresignedUrl,
              })),
              explanation: q.explanation,
              audioKey: q.audioKey || q.audio_key || q.audioUrl,
              audioPresignedUrl: q.audioPresignedUrl,
            }),
          );
          setQuestions(mappedQuestions);
        } else {
          setQuestions([]);
        }
      } catch (error) {
        console.error("❌ Lỗi khi tải câu hỏi chuyên đề từ API:", error);
        setQuestions([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTopicQuestions();
  }, [topic, topicIndex]);

  if (isLoading) {
    return (
      <Page
        className="flex items-center justify-center h-screen"
        style={{ backgroundColor: designSystem.colors.brand.background }}
      >
        <Loading />
      </Page>
    );
  }

  if (!isLoading && questions.length === 0) {
    return (
      <Page
        className="flex flex-col h-screen"
        style={{ backgroundColor: designSystem.colors.background.secondary }}
      >
        <PageHeader
          title={topic?.title?.split(":")[0] || t("common.practice")}
          showBackIcon
          onBackClick={() => navigate(`/courses/${courseIndex}`)}
        />
        <Box className="flex-1 flex flex-col items-center justify-center p-6 text-center animate-fade-in">
          <Box
            className="w-24 h-24 rounded-full flex items-center justify-center mb-6"
            style={{
              backgroundColor: `${designSystem.colors.brand.primary}10`,
            }}
          >
            <RiInboxArchiveLine
              size={48}
              color={designSystem.colors.brand.primary}
              className="opacity-80"
            />
          </Box>
          <Text
            className="font-bold text-lg mb-2"
            style={{ color: designSystem.colors.text.primary }}
          >
            Chưa có câu hỏi
          </Text>
          <Text className="text-gray-500 text-[14px] leading-relaxed mb-8 px-4">
            Chuyên đề này hiện đang được biên soạn và cập nhật thêm câu hỏi. Bạn
            vui lòng quay lại sau nhé!
          </Text>
          <button
            onClick={() => navigate(`/courses/${courseIndex}`)}
            className="px-8 py-3.5 text-white rounded-xl font-bold active:scale-[0.98] transition-all shadow-md"
            style={{ backgroundColor: designSystem.colors.brand.primary }}
          >
            Quay lại chuyên đề
          </button>
        </Box>
      </Page>
    );
  }

  return (
    <PracticeQuizView
      questions={questions}
      title={topic?.title?.split(":")[0] || t("common.practice")}
      onQuit={() => navigate(`/courses/${courseIndex}`)}
      onFinish={() => navigate(`/courses/${courseIndex}`)}
      quitTitle={t("common.quitTitle")}
      quitDesc={t("common.quitCoursePracticeDesc")}
      completeTitle={t("common.completeTitle")}
      completeAlert={t("common.completeAlert")}
      continueButtonText={t("common.continue")}
      finishButtonText={t("common.finish")}
    />
  );
};

export default PraticeCourseQuizPage;
