import {
  IExam,
  IExamListItem,
  IExamSubmission,
  IExamResult,
  IQuestion,
  IExamHistoryStatistics,
  IExamHistory,
} from "@/types/Exam";
import { apiRequest, invalidateCacheByPattern } from "./client";
import { API_ENDPOINTS } from "./endpoints";
import { getCurrentLanguage } from "@/i18n";
import { resolveQuestionData } from "@/utils/quizHelpers";

export interface IHistoryDetailOption {
  key: string;
  text: string;
  isCorrect: boolean;
  audioKey?: string;
  audioPresignedUrl?: string;
}

export interface IHistoryDetailQuestion {
  questionId: string;
  content: string;
  options: IHistoryDetailOption[];
  explanation: string;
  chosenOption: string | null;
  isCorrect: boolean;
  isSkipped: boolean;
  audioKey?: string;
  audioPresignedUrl?: string;
  displayOrder?: string[];
}

export interface IExamHistoryDetailData {
  _id: string;
  examId: string;
  score: number;
  totalQuestions: number | null;
  correctQuestions: number;
  questionOrder?: string[];
  details: IHistoryDetailQuestion[];
}

export const examApi = {
  // Lấy danh sách toàn bộ các đề thi hiện có từ server
  getList: async (courseId?: string): Promise<IExamListItem[]> => {
    try {
      const responseData = await apiRequest<any>({
        url: API_ENDPOINTS.EXAMS.BASE,
        method: "GET",
      });

      const rawExams = responseData?.data || [];

      if (!Array.isArray(rawExams)) {
        console.error("❌ API response data is not an array:", responseData);
        return [];
      }

      return rawExams.map((exam: any) => ({
        id: exam._id,
        name: exam.name,
        courseId: courseId || "default-course",
        questionCount: exam.questions?.length || 0,
        durationSeconds: exam.time,
        isCompleted: false,
        category: exam.category,
      }));
    } catch (error) {
      console.error("❌ Error fetching exam list:", error);
      return [];
    }
  },

  // Lấy chi tiết đề thi kèm danh sách câu hỏi đã được giải mã theo ngôn ngữ hiện tại
  getDetail: async (id: string, courseId: string): Promise<IExam | null> => {
    try {
      const responseData = await apiRequest<any>({
        url: API_ENDPOINTS.EXAMS.BY_ID(id),
        method: "GET",
        params: { lang: getCurrentLanguage() },
      });
      const rawExam = responseData?.data;

      if (rawExam) {
        const questionsRecord: Record<string, IQuestion> = {};

        if (rawExam.questions && Array.isArray(rawExam.questions)) {
          rawExam.questions.forEach((qItem: any) => {
            const q = qItem.questionId;
            if (!q) return;

            const resolved = resolveQuestionData(q);
            const answersObj: Record<string, string> = {};
            const optionAudioKeysObj: Record<string, string> = {};
            let correctIndex = "";

            resolved.options.forEach((opt: any) => {
              answersObj[opt.key] = opt.text;
              if (opt.audioKey) {
                optionAudioKeysObj[opt.key] = opt.audioKey;
              }
              if (opt.isCorrect) {
                correctIndex = opt.key;
              }
            });

            const displayOrder = ["A", "B", "C", "D"].sort(
              () => Math.random() - 0.5,
            );

            questionsRecord[q._id] = {
              id: q._id,
              content: resolved.content,
              answers: answersObj as any,
              correctIndex: correctIndex,
              explanation: resolved.explanation,
              audioKey: resolved.audioKey,
              audioUrl: resolved.audioPresignedUrl,
              optionAudioKeys: optionAudioKeysObj,
              displayOrder: displayOrder,
            };
          });
        }

        const transformed = {
          id: rawExam._id,
          name: rawExam.name,
          courseId: courseId,
          questions: questionsRecord,
          durationSeconds: rawExam.time,
        };
        return transformed;
      } else {
        console.warn("⚠️ Exam not found in API response");
        return null;
      }
    } catch (error) {
      console.error("❌ Error fetching exam detail:", error);
      return null;
    }
  },

  // Gửi bài làm lên hệ thống để chấm điểm và cập nhật thống kê lịch sử thi
  submit: async (
    payload: IExamSubmission,
    _userId: string,
    _courseId: string,
  ): Promise<IExamResult> => {
    try {
      const submitData = {
        correctCount: payload.correctCount,
        totalQuestions: payload.totalQuestions,
        timeTakenSeconds: payload.timeTakenSeconds,
        userAnswers: payload.userAnswers,
        startedAt: payload.startedAt,
        submittedAt: payload.submittedAt || new Date().toISOString(),
        questionOrder: payload.questionOrder,
      };

      const responseData = await apiRequest<any>({
        url: API_ENDPOINTS.EXAMS.SUBMIT(payload.examId),
        method: "POST",
        params: { lang: getCurrentLanguage() },
        data: submitData,
      });
      const result = responseData?.data;

      invalidateCacheByPattern("exam-history");
      invalidateCacheByPattern("/exams/statistics");

      return result;
    } catch (error) {
      console.error("❌ Error submitting exam:", error);
      throw error;
    }
  },

  // Lấy dữ liệu thống kê kết quả thi cử của người dùng hiện tại
  getHistory: async (): Promise<IExamHistoryStatistics> => {
    try {
      const responseData = await apiRequest<any>({
        url: API_ENDPOINTS.EXAMS.STATISTICS,
        method: "GET",
      });
      return responseData?.data || {
        totalExams: 0,
        averageScore: 0,
        passRate: 0,
      };
    } catch (error) {
      console.error("❌ Error fetching exam statistics:", error);
      return {
        totalExams: 0,
        averageScore: 0,
        passRate: 0,
      };
    }
  },

  // Lấy danh sách lịch sử thi của người dùng dựa trên ID đề thi cụ thể
  getHistoryByExam: async (examId: string): Promise<any[]> => {
    try {
      const responseData = await apiRequest<any>({
        url: API_ENDPOINTS.EXAMS.HISTORY_BY_EXAM(examId),
        method: "GET",
        cache: false,
      } as any);
      return responseData?.data || [];
    } catch (error) {
      console.error(`❌ Error fetching exam history for ${examId}:`, error);
      return [];
    }
  },

  // Lấy toàn bộ danh sách lịch sử thi của người dùng hiện tại
  getHistoryList: async (): Promise<IExamHistory[]> => {
    try {
      const responseData = await apiRequest<any>({
        url: API_ENDPOINTS.EXAMS.HISTORY,
        method: "GET",
      });
      const data = responseData?.data || [];

      return data.map((item: any) => ({
        id: item.id || item._id,
        examId: item.examId?._id || item.examId,
        examName: item.examName || item.examId?.name || "Unknown Exam",
        courseId: "default",
        userId: item.userId,
        result: {
          examId: item.examId?._id,
          score: item.score,
          totalQuestions: item.totalQuestions,
          correctQuestions: item.correctCount || item.correctQuestions || 0,
          correctCount: item.correctCount || item.correctQuestions || 0,
          percentage:
            item.totalQuestions > 0
              ? Math.round(
                  ((item.correctCount || item.correctQuestions || 0) /
                    item.totalQuestions) *
                    100,
                )
              : item.score || 0,
          answers: [],
        },
        createdAt: new Date(
          item.submissionTime ||
            item.submittedAt ||
            item.createdAt ||
            Date.now(),
        ).toISOString(),
      }));
    } catch (error) {
      console.error("❌ Error fetching exam history list:", error);
      return [];
    }
  },

  // Lấy chi tiết lịch sử một lần thi cụ thể dựa trên ID lịch sử
  getHistoryDetail: async (
    historyId: string,
  ): Promise<IExamHistoryDetailData | null> => {
    try {
      const responseData = await apiRequest<any>({
        url: API_ENDPOINTS.EXAMS.HISTORY_DETAIL(historyId),
        method: "GET",
      });
      return responseData?.data || null;
    } catch (error) {
      console.error("❌ Error fetching exam history detail:", error);
      return null;
    }
  },

  // Gọi trước dữ liệu chi tiết của đề thi để nạp sẵn vào bộ nhớ đệm cache
  prefetchDetail: async (id: string, courseId: string): Promise<void> => {
    examApi.getDetail(id, courseId).catch(() => {});
  },

  // Lấy danh sách ID của toàn bộ đề thi mà người dùng hiện tại đã hoàn thành
  getCompletedExamIds: async (): Promise<Set<string>> => {
    try {
      const responseData = await apiRequest<any>({
        url: API_ENDPOINTS.EXAMS.HISTORY,
        method: "GET",
      });
      const items: any[] = responseData?.data || [];

      if (items.length > 0) {
        console.log(
          "🔍 [CompletedExamIds] Raw item[0] keys:",
          Object.keys(items[0]),
        );
        console.log(
          "🔍 [CompletedExamIds] Raw item[0]:",
          JSON.stringify(items[0]),
        );
      }

      const ids = new Set<string>();
      items.forEach((item: any) => {
        const raw =
          item.examId?._id ??
          (typeof item.examId === "string" ? item.examId : undefined) ??
          item.exam?._id ??
          (typeof item.exam === "string" ? item.exam : undefined) ??
          item.examRef?._id ??
          (typeof item.examRef === "string" ? item.examRef : undefined);

        if (raw) ids.add(raw.toString());
      });

      console.log("✅ [CompletedExamIds]", ids.size, "IDs:", [...ids]);
      return ids;
    } catch {
      console.warn(
        "⚠️ [CompletedExamIds] History unavailable (not logged in?)",
      );
      return new Set();
    }
  },

  // Tạo đề thi tự luyện mới phân tách theo danh mục kiến thức
  createCustomExam: async (category: string, name?: string): Promise<IExam> => {
    const responseData = await apiRequest<any>({
      url: API_ENDPOINTS.CUSTOM_EXAMS.BASE,
      method: "POST",
      params: { lang: getCurrentLanguage() },
      data: { category, name },
    });
    const rawExam = responseData?.data;
    return examApi.transformCustomExam(rawExam);
  },

  // Hủy đề thi tự luyện đang thực hiện dở của người dùng hiện tại
  deleteCustomExam: async (category?: string): Promise<any> => {
    const responseData = await apiRequest<any>({
      url: API_ENDPOINTS.CUSTOM_EXAMS.BASE,
      method: "DELETE",
      params: category ? { category } : undefined,
    });
    return responseData?.data;
  },

  // Nộp bài thi tự luyện và ghi nhận kết quả chấm điểm
  submitCustomExam: async (payload: any): Promise<IExamResult> => {
    const responseData = await apiRequest<any>({
      url: API_ENDPOINTS.CUSTOM_EXAMS.SUBMIT,
      method: "POST",
      params: { lang: getCurrentLanguage() },
      data: payload,
    });

    invalidateCacheByPattern("exam-history");
    invalidateCacheByPattern("/exams/statistics");

    return responseData?.data;
  },

  // Tiện ích chuyển đổi dữ liệu đề thi tự luyện từ máy chủ sang định dạng client
  transformCustomExam: (rawExam: any): IExam => {
    const questionsRecord: Record<string, IQuestion> = {};

    if (rawExam.questions && Array.isArray(rawExam.questions)) {
      rawExam.questions.forEach((qItem: any) => {
        const q = qItem.questionId || qItem.question;
        if (!q) return;

        const resolved = resolveQuestionData(q);
        const answersObj: Record<string, string> = {};
        const optionAudioKeysObj: Record<string, string> = {};
        let correctIndex = "";

        resolved.options.forEach((opt: any) => {
          answersObj[opt.key] = opt.text;
          if (opt.audioKey) {
            optionAudioKeysObj[opt.key] = opt.audioKey;
          }
          if (opt.isCorrect) {
            correctIndex = opt.key;
          }
        });

        const displayOrder = ["A", "B", "C", "D"].sort(
          () => Math.random() - 0.5,
        );

        questionsRecord[q._id] = {
          id: q._id,
          content: resolved.content,
          answers: answersObj as any,
          correctIndex: correctIndex,
          explanation: resolved.explanation,
          audioKey: resolved.audioKey,
          audioUrl: resolved.audioPresignedUrl,
          optionAudioKeys: optionAudioKeysObj,
          displayOrder: displayOrder,
        };
      });
    }

    return {
      id: rawExam.id || rawExam._id,
      name: rawExam.name,
      courseId: "custom-exam",
      questions: questionsRecord,
      durationSeconds: (rawExam.time || 120) * 60,
    };
  },
};
