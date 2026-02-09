import {
  IExam,
  IExamListItem,
  IExamSubmission,
  IExamResult,
  IQuestion,
  IRawExam,
} from "@/types/Exam";
import apiClient from "./client";

/**
 * Exam API Service
 * Adapter to fetch exams from external API and transform to application types
 */

export const examApi = {
  /**
   * Get list of all available exams
   * Fetches from API and transforms to IExamListItem[]
   */
  getList: async (courseId?: string): Promise<IExamListItem[]> => {
    try {
      // console.log("📚 Fetching exam list from API...");
      const response = await apiClient.get<any>("/exams");

      // Handle wrapped response (e.g., { success: true, data: [...] })
      const rawExams = Array.isArray(response.data) ? response.data : response.data.data;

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
        durationMinutes: exam.time,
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
      const response = await apiClient.get<IRawExam>(`/exams/${id}`);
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

            questionsRecord[q._id] = {
              id: q._id,
              content: q.content,
              answers: answersObj as any, // Cast to required shape { A, B, C, D }
              correctIndex: correctIndex,
              explanation: q.explanation,
            };
          });
        }

        return {
          id: rawExam._id,
          name: rawExam.name,
          courseId: courseId,
          questions: questionsRecord,
          durationMinutes: rawExam.time,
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
   * Kept utilizing the serviceContainer for now as the prompt didn't provide a submit API.
   * If the user wants to hit an API, they should provide the endpoint.
   * For now we'll keep the existing logic or mock it if strictly no backend service is available.
   * Assuming we should maintain existing mock persistence or backend logic for submission if the new API is read-only.
   * However, the previous implementation used `serviceContainer.examService.submitExamResult`.
   * We should keep utilizing it unless told otherwise, or just mock a success return.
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
        answers: Object.entries(payload.answers).map(([key, value]) => ({
          questionId: key,
          chosenOption: value
        })),
        startedAt: new Date().toISOString(), // Optional: add start time
      };

      const response = await apiClient.post<IExamResult>('/exams/submit', submitData);
      const result = response.data;

      // console.log("✅ Exam submitted successfully");
      return result;
    } catch (error) {
      console.error("❌ Error submitting exam:", error);
      throw error;
    }
  },
};
