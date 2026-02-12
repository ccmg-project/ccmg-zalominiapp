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
  getList: async (courseId?: string): Promise<IExamListItem[]> => {
    try {
      console.log("📚 Fetching exam list from API...");
      const response = await apiClient.get<IRawExam[]>("/exams");

      const rawExams = response.data;

      // START DEBUG LOG
      if (!Array.isArray(rawExams)) {
        console.error("❌ API response is not an array:", rawExams);
        return [];
      }
      // END DEBUG LOG

      console.log("✅ Exam list fetched:", rawExams.length, "exams");

      // Transform raw exams to IExamListItem. Filter out nulls if mapping fails.
      return rawExams
        .map((exam, index) => {
          if (!exam) {
            console.warn(`⚠️ Exam at index ${index} is missing`);
            return null;
          }
          // Basic validation of required fields
          if (!exam._id) {
            // Use a fallback or skip. If id is missing, we probably should skip.
            console.warn(`⚠️ Exam at index ${index} missing _id`, exam);
            return null;
          }

          return {
            id: exam._id,
            name: exam.name || "Unnamed Exam",
            courseId: courseId || "default-course",
            questionCount: Array.isArray(exam.questions)
              ? exam.questions.length
              : 0,
            durationMinutes: exam.time || 0,
            isCompleted: false,
            category: exam.category || "General",
          };
        })
        .filter((item): item is IExamListItem => item !== null);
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
      console.log("📖 Fetching exam detail from API for:", id);

      // Fetch specific exam by ID using the endpoint structure provided by user
      const response = await apiClient.get<IRawExam>(`/exams/${id}`);
      const rawExam = response.data;

      if (rawExam) {
        console.log("✅ Exam detail found:", rawExam.name);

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
   * CURRENTLY A CLIENT-SIDE SHIM: Calculates score locally.
   * TODO: Replace with real backend API call when available (e.g., POST /exams/submit)
   */
  submit: async (
    payload: IExamSubmission,
    _userId: string, // Kept to match signature likely used by caller, but prefixed with _ to ignore
    courseId: string,
  ): Promise<IExamResult> => {
    try {
      console.log("📤 Submitting exam (shimmed):", payload.examId);

      // Calculate result locally since we might not have a submit endpoint yet
      // logic borrowed from typical frontend calculation

      // 1. Fetch exam to get correct answers
      const exam = await examApi.getDetail(payload.examId, courseId);
      if (!exam) throw new Error("Exam not found for submission calculation");

      let score = 0;
      const totalQuestions = Object.keys(exam.questions).length;
      const answersResult = [];

      for (const [qId, userAnswer] of Object.entries(payload.answers)) {
        const question = exam.questions[qId];
        if (question) {
          const isCorrect = question.correctIndex === userAnswer;
          if (isCorrect) score++;

          answersResult.push({
            questionId: qId,
            questionContent: question.content,
            userAnswer,
            correctAnswer: question.correctIndex,
            isCorrect,
          });
        }
      }

      const result: IExamResult = {
        examId: payload.examId,
        score,
        totalQuestions,
        percentage:
          totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0,
        answers: answersResult,
      };

      console.log("✅ Exam submitted (calculated locally)");
      return result;
    } catch (error) {
      console.error("❌ Error submitting exam:", error);
      throw error;
    }
  },
};
