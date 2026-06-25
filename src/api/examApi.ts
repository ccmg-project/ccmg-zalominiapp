import {
  IExam,
  IExamListItem,
  IExamSubmission,
  IExamResult,
  IQuestion,
  IExamHistoryStatistics,
  IExamHistory,
} from "@/types/Exam";
import apiClient, { invalidateCacheByPattern } from "./client";
import { API_ENDPOINTS } from "./endpoints";
import { getCurrentLanguage } from "@/i18n";

// Added dynamically for History Detail
export interface IHistoryDetailOption {
  key: string;
  text: string;
  isCorrect: boolean;
  audioKey?: string; // S3 key của audio đáp án (nếu có)
  audioPresignedUrl?: string; // URL audio đáp án đã ký (nếu có)
}

export interface IHistoryDetailQuestion {
  questionId: string;
  content: string;
  options: IHistoryDetailOption[];
  explanation: string;
  chosenOption: string | null;
  isCorrect: boolean;
  isSkipped: boolean;
  audioKey?: string; // S3 key của audio câu hỏi chính
  audioPresignedUrl?: string; // URL audio câu hỏi đã ký (nếu có)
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

// Hàm hỗ trợ phân tích dữ liệu câu hỏi hỗ trợ đa ngôn ngữ từ backend và chuyển đổi thành cấu trúc phẳng cho client sử dụng
const resolveQuestionData = (
  q: any,
): {
  content: string;
  options: Array<{
    key: string;
    text: string;
    isCorrect: boolean;
    audioKey?: string;
    audioPresignedUrl?: string;
  }>;
  explanation?: string;
  audioKey?: string;
  audioPresignedUrl?: string;
} => {
  if (q.translations) {
    const currentLang = getCurrentLanguage();
    const translation =
      q.translations[currentLang] ||
      q.translations.vi ||
      Object.values(q.translations)[0];

    if (translation) {
      const correctAnswerId = String(q.correctAnswerId || "")
        .trim()
        .toUpperCase();
      const options = (
        Array.isArray(translation.answers) ? translation.answers : []
      ).map((ans: any) => {
        const key = String(ans.id || ans.key || "")
          .trim()
          .toUpperCase();
        return {
          key,
          text: ans.text || "",
          isCorrect: correctAnswerId
            ? key === correctAnswerId
            : Boolean(ans.isCorrect),
          audioKey: ans.audioKey || "",
          audioPresignedUrl: ans.audioPresignedUrl || "",
        };
      });

      return {
        content: translation.content || "",
        options,
        explanation: translation.explanation || "",
        audioKey: translation.audioKey || "",
        audioPresignedUrl: translation.audioPresignedUrl || "",
      };
    }
  }

  const correctAnswerId = String(q.correctAnswerId || "")
    .trim()
    .toUpperCase();
  const options = (Array.isArray(q.options) ? q.options : []).map(
    (opt: any) => {
      const key = String(opt.key || "")
        .trim()
        .toUpperCase();
      return {
        key,
        text: opt.text || "",
        isCorrect: correctAnswerId
          ? key === correctAnswerId
          : Boolean(opt.isCorrect),
        audioKey: opt.audioKey || "",
        audioPresignedUrl: opt.audioPresignedUrl || "",
      };
    },
  );

  return {
    content: q.content || "",
    options,
    explanation: q.explanation || "",
    audioKey: q.audioKey || "",
    audioPresignedUrl: q.audioPresignedUrl || "",
  };
};

export const examApi = {
  getList: async (courseId?: string): Promise<IExamListItem[]> => {
    try {
      // console.log("📚 Fetching exam list from API...");
      const response = await apiClient.get<any>(API_ENDPOINTS.EXAMS.BASE);

      // response.data is the body { success, data, ... }
      const rawExams = response.data.data || [];

      if (!Array.isArray(rawExams)) {
        console.error("❌ API response data is not an array:", response.data);
        return [];
      }

      // console.log("✅ Exam list fetched:", rawExams.length, "exams");

      // Transform raw exams to IExamListItem
      return rawExams.map((exam: any) => ({
        id: exam._id,
        name: exam.name,
        courseId: courseId || "default-course", // API doesn't seem to have courseId, so we use provided or default
        questionCount: exam.questions?.length || 0,
        durationSeconds: exam.time, // API returns seconds
        isCompleted: false, // Default to false as API doesn't return user status
        category: exam.category,
      }));
    } catch (error) {
      console.error("❌ Error fetching exam list:", error);
      return [];
    }
  },

  /**
   * Get detailed exam data including questions
   * Fetches from API, finds the specific exam, and transforms to IExam
   */
  getDetail: async (id: string, courseId: string): Promise<IExam | null> => {
    try {
      // console.log("📖 Fetching exam detail from API for:", id);

      // Truyền lang theo ngôn ngữ hiện tại để BE trả về đúng bản dịch
      const response = await apiClient.get<any>(
        `${API_ENDPOINTS.EXAMS.BY_ID(id)}?lang=${getCurrentLanguage()}`,
      );
      const result = response.data;
      const rawExam = result.data;

      if (rawExam) {
        // Transform questions array to Record<string, IQuestion>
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

            // Generate a shuffled display order for this question
            const displayOrder = ["A", "B", "C", "D"].sort(
              () => Math.random() - 0.5,
            );

            questionsRecord[q._id] = {
              id: q._id,
              content: resolved.content,
              answers: answersObj as any, // Cast to required shape { A, B, C, D }
              correctIndex: correctIndex,
              explanation: resolved.explanation,
              audioKey: resolved.audioKey, // Map audioKey để QuestionCard biết câu hỏi có audio hay không
              audioUrl: resolved.audioPresignedUrl, // URL audio đã ký phát trực tiếp
              optionAudioKeys: optionAudioKeysObj, // Map audioKey cho từng đáp án A, B, C, D
              displayOrder: displayOrder,
            };
          });
        }

        const transformed = {
          id: rawExam._id,
          name: rawExam.name,
          courseId: courseId,
          questions: questionsRecord,
          durationSeconds: rawExam.time, // API returns seconds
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

  /**
   * Submit exam answers
   * CURRENTLY A CLIENT-SIDE SHIM: Calculates score locally.
   * TODO: Replace with real backend API call when available (e.g., POST /exams/submit)
   */
  submit: async (
    payload: IExamSubmission,
    _userId: string,
    _courseId: string,
  ): Promise<IExamResult> => {
    try {
      // console.log("📤 Submitting exam to backend:", payload.examId);

      // Map payload into SubmitExamDto structure for backend
      const submitData = {
        correctCount: payload.correctCount,
        totalQuestions: payload.totalQuestions,
        timeTakenSeconds: payload.timeTakenSeconds,
        userAnswers: payload.userAnswers,
        startedAt: payload.startedAt,
        submittedAt: payload.submittedAt || new Date().toISOString(),
        questionOrder: payload.questionOrder,
      };

      const response = await apiClient.post<any>(
        `${API_ENDPOINTS.EXAMS.SUBMIT(payload.examId)}?lang=${getCurrentLanguage()}`,
        submitData,
      );
      const result = response.data.data;

      // Chỉ invalidate history cache — giữ lại cache /exams list để UX nhanh hơn
      invalidateCacheByPattern("exam-history");
      invalidateCacheByPattern("/exams/statistics");

      // console.log("✅ Exam submitted successfully");
      return result;
    } catch (error) {
      console.error("❌ Error submitting exam:", error);
      throw error;
    }
  },

  /**
   * Get exam history statistics
   * Fetches real statistics from backend
   */
  getHistory: async (): Promise<IExamHistoryStatistics> => {
    try {
      // console.log("📊 Fetching exam statistics...");
      const response = await apiClient.get<any>(API_ENDPOINTS.EXAMS.STATISTICS);
      return response.data.data;
    } catch (error) {
      console.error("❌ Error fetching exam statistics:", error);
      // Return default values on error
      return {
        totalExams: 0,
        averageScore: 0,
        passRate: 0,
      };
    }
  },

  /**
   * Get exam history for a specific exam
   * @param examId The exam document ID
   */
  getHistoryByExam: async (examId: string): Promise<any[]> => {
    try {
      const response = await apiClient.get<any>(
        API_ENDPOINTS.EXAMS.HISTORY_BY_EXAM(examId),
        { cache: false } as any,
      );
      return response.data.data || [];
    } catch (error) {
      console.error(`❌ Error fetching exam history for ${examId}:`, error);
      return [];
    }
  },

  /**
   * Get list of exam history
   */
  getHistoryList: async (): Promise<IExamHistory[]> => {
    try {
      const response = await apiClient.get<any>(API_ENDPOINTS.EXAMS.HISTORY);
      const data = response.data.data || [];

      // Transform backend response to frontend interface if needed
      // Assuming backend returns: [{ _id, examId: { name, ... }, score, ... }]
      // And we need IExamHistory
      return data.map((item: any) => ({
        id: item.id || item._id,
        examId: item.examId?._id || item.examId,
        examName: item.examName || item.examId?.name || "Unknown Exam",
        courseId: "default", // Backend might not send this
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
          answers: [], // Summary list usually doesn't need detailed answers unless requested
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

  /**
   * Get detailed exam history including questions and user answers
   */
  getHistoryDetail: async (
    historyId: string,
  ): Promise<IExamHistoryDetailData | null> => {
    try {
      const response = await apiClient.get<any>(
        API_ENDPOINTS.EXAMS.HISTORY_DETAIL(historyId),
      );
      return response.data.data;
    } catch (error) {
      console.error("❌ Error fetching exam history detail:", error);
      return null;
    }
  },

  /**
   * Prefetch exam detail to populate cache
   */
  prefetchDetail: async (id: string, courseId: string): Promise<void> => {
    examApi.getDetail(id, courseId).catch(() => {});
  },

  /**
   * Returns a Set of examIds the current user has completed.
   * Reads raw history API to avoid field-mapping assumptions.
   */
  getCompletedExamIds: async (): Promise<Set<string>> => {
    try {
      const response = await apiClient.get<any>(API_ENDPOINTS.EXAMS.HISTORY);
      const items: any[] = response.data.data || [];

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
        // Try every plausible field name the backend might use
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

  // Tạo đề thi tự luyện mới (phân tách theo category CO_SO hoặc CHUYEN_MON)
  createCustomExam: async (category: string, name?: string): Promise<IExam> => {
    // Truyền lang theo ngôn ngữ hiện tại để BE trả về đúng bản dịch cho câu hỏi
    const response = await apiClient.post<any>(
      `${API_ENDPOINTS.CUSTOM_EXAMS.BASE}?lang=${getCurrentLanguage()}`,
      {
        category,
        name,
      },
    );
    const rawExam = response.data.data;

    // Transform dữ liệu trả về của server sang dạng IExam ở client
    return examApi.transformCustomExam(rawExam);
  },

  // Hủy đề thi tự luyện đang kẹt trên server của user hiện tại
  deleteCustomExam: async (): Promise<any> => {
    const response = await apiClient.delete<any>(
      API_ENDPOINTS.CUSTOM_EXAMS.BASE,
    );
    return response.data.data;
  },

  // Nộp bài thi tự luyện và chấm điểm trực tiếp
  submitCustomExam: async (payload: any): Promise<IExamResult> => {
    const response = await apiClient.post<any>(
      `${API_ENDPOINTS.CUSTOM_EXAMS.SUBMIT}?lang=${getCurrentLanguage()}`,
      payload,
    );

    // Invalidate caches tương ứng
    invalidateCacheByPattern("exam-history");
    invalidateCacheByPattern("/exams/statistics");

    return response.data.data;
  },

  // Hàm helper để convert dữ liệu custom exam của server sang dạng IExam của client
  transformCustomExam: (rawExam: any): IExam => {
    const questionsRecord: Record<string, IQuestion> = {};

    if (rawExam.questions && Array.isArray(rawExam.questions)) {
      rawExam.questions.forEach((qItem: any) => {
        // Hỗ trợ cả cấu trúc mới (questionId) và cấu trúc cũ (question) để đảm bảo tương thích ngược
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
          audioUrl: resolved.audioPresignedUrl, // URL audio đã ký phát trực tiếp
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
      durationSeconds: (rawExam.time || 120) * 60, // Quy đổi phút từ server ra giây ở client
    };
  },
};
