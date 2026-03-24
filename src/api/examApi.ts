import {
  IExam,
  IExamListItem,
  IExamSubmission,
  IExamResult,
  IQuestion,
  IRawExam,
  IExamHistoryStatistics,
  IExamHistory,
} from "@/types/Exam";
import apiClient, { invalidateCacheByPattern } from "./client";
import { API_ENDPOINTS } from "./endpoints";

// Added dynamically for History Detail
export interface IHistoryDetailOption {
  key: string;
  text: string;
  isCorrect: boolean;
}

export interface IHistoryDetailQuestion {
  questionId: string;
  content: string;
  options: IHistoryDetailOption[];
  explanation: string;
  chosenOption: string | null;
  isCorrect: boolean;
  isSkipped: boolean;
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

/**
 * Exam API Service
 * Adapter to fetch exams from external API and transform to application types
 */

export const examApi = {
  getList: async (courseId?: string): Promise<IExamListItem[]> => {
    try {
      // console.log("📚 Fetching exam list from API...");
      const response = await apiClient.get<any>(API_ENDPOINTS.EXAMS.BASE);

      // Handle wrapped response (e.g., { success: true, data: [...] })
      const rawExams = Array.isArray(response.data)
        ? response.data
        : response.data.data;

      if (!Array.isArray(rawExams)) {
        console.error("❌ API response is not an array:", response.data);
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

      // Fetch specific exam by ID using the endpoint structure provided by user
      const response = await apiClient.get<IRawExam>(
        API_ENDPOINTS.EXAMS.BY_ID(id),
      );
      const rawExam = response.data;

      if (rawExam) {
        // console.log("✅ Exam detail found:", rawExam.name);

        // Transform questions array to Record<string, IQuestion>
        const questionsRecord: Record<string, IQuestion> = {};

        if (rawExam.questions && Array.isArray(rawExam.questions)) {
          rawExam.questions.forEach((qItem) => {
            const q = qItem.questionId;

            // Transform options array to object { A: "text", ... }
            const answersObj: Record<string, string> = {};
            let correctIndex = "";

            // Sort options by key to ensure A, B, C, D order if needed, though they seem to have keys
            if (q.options && Array.isArray(q.options)) {
              q.options.forEach((opt) => {
                answersObj[opt.key] = opt.text;
                if (opt.isCorrect) {
                  correctIndex = opt.key;
                }
              });
            }

            // Generate a shuffled display order for this question
            const displayOrder = ["A", "B", "C", "D"].sort(
              () => Math.random() - 0.5,
            );

            questionsRecord[q._id] = {
              id: q._id,
              content: q.content,
              answers: answersObj as any, // Cast to required shape { A, B, C, D }
              correctIndex: correctIndex,
              explanation: q.explanation,
              displayOrder: displayOrder,
            };
          });
        }

        return {
          id: rawExam._id,
          name: rawExam.name,
          courseId: courseId,
          questions: questionsRecord,
          durationSeconds: rawExam.time, // API returns seconds
        };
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

      // Transform payload to match Backend DTO (SubmitExamDto)
      const submitData = {
        examId: payload.examId,
        answers: payload.answers,
        startedAt: new Date().toISOString(), // Optional: add start time
        questionOrder: payload.questionOrder,
      };

      const response = await apiClient.post<IExamResult>(
        API_ENDPOINTS.EXAMS.SUBMIT,
        submitData,
      );
      const result = response.data;

      // Chỉ invalidate history cache — giữ lại cache /exams list để UX nhanh hơn
      invalidateCacheByPattern("/exams/history");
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
      const response = await apiClient.get<IExamHistoryStatistics>(
        API_ENDPOINTS.EXAMS.STATISTICS,
      );
      return response.data;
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
      const response = await apiClient.get<any[]>(
        API_ENDPOINTS.EXAMS.HISTORY_BY_EXAM(examId),
        { cache: false } as any,
      );
      return response.data;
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
      const response = await apiClient.get<any[]>(API_ENDPOINTS.EXAMS.HISTORY);

      // Transform backend response to frontend interface if needed
      // Assuming backend returns: [{ _id, examId: { name, ... }, score, ... }]
      // And we need IExamHistory
      return response.data.map((item: any) => ({
        id: item.id || item._id,
        examId: item.examId?._id || item.examId,
        examName: item.examName || item.examId?.name || "Unknown Exam",
        courseId: "default", // Backend might not send this
        userId: item.userId,
        result: {
          examId: item.examId?._id,
          score: item.score,
          totalQuestions: item.totalQuestions,
          correctQuestions: item.correctQuestions || 0,
          percentage:
            item.totalQuestions > 0
              ? Math.round(
                  ((item.correctQuestions || 0) / item.totalQuestions) * 100,
                )
              : item.score || 0,
          answers: [], // Summary list usually doesn't need detailed answers unless requested
        },
        createdAt: new Date(item.submittedAt || item.createdAt),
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
      const response = await apiClient.get<IExamHistoryDetailData>(
        API_ENDPOINTS.EXAMS.HISTORY_DETAIL(historyId),
      );
      return response.data;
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
      const response = await apiClient.get<any[]>(API_ENDPOINTS.EXAMS.HISTORY);
      const items: any[] = Array.isArray(response.data) ? response.data : [];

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
};
