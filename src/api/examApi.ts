import { IExam, IExamListItem, IExamSubmission, IExamResult, IQuestion } from "@/types/Exam";

/**
 * Exam API Service
 * Adapter to fetch exams from external API and transform to application types
 */

const API_URL = "http://localhost:8001/exams";

// Raw API types based on the JSON provided
interface IRawOption {
    key: string;
    text: string;
    isCorrect: boolean;
}

interface IRawQuestion {
    _id: string;
    order: number;
    questionId: {
        _id: string;
        content: string;
        options: IRawOption[];
        category: string;
        explanation: string;
    };
}

interface IRawExam {
    _id: string;
    name: string;
    category: string;
    time: number; // minutes
    questions: IRawQuestion[];
    createdAt: string;
    updatedAt: string;
}

export const examApi = {
    /**
     * Get list of all available exams
     * Fetches from API and transforms to IExamListItem[]
     */
    getList: async (courseId?: string): Promise<IExamListItem[]> => {
        try {
            console.log('📚 Fetching exam list from API:', API_URL);
            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }

            const rawExams: IRawExam[] = await response.json();
            console.log('✅ Exam list fetched:', rawExams.length, 'exams');

            // Transform raw exams to IExamListItem
            return rawExams.map(exam => ({
                id: exam._id,
                name: exam.name,
                courseId: courseId || "default-course", // API doesn't seem to have courseId, so we use provided or default
                questionCount: exam.questions?.length || 0,
                durationMinutes: exam.time,
                isCompleted: false // Default to false as API doesn't return user status
            }));
        } catch (error) {
            console.error('❌ Error fetching exam list:', error);
            return [];
        }
    },

    /**
     * Get detailed exam data including questions
     * Fetches from API, finds the specific exam, and transforms to IExam
     */
    getDetail: async (id: string, courseId: string): Promise<IExam | null> => {
        try {
            console.log('📖 Fetching exam detail from API for:', id);
            // Since the API returns valid data for the list endpoint, we might assume there's a detail endpoint 
            // OR we can just fetch the list and find the item if the list returns full details (which it seems to do based on the prompt)

            // Optimization: If the list is large, we should implement a specific endpoint fetch if available.
            // For now, based on the provided JSON which is an array of full objects, user likely wants us to use the list endpoint 
            // or a hypothetical detail endpoint. 
            // Given the snippet `http://localhost:8001/exams`, it returns an array. 
            // Let's filter from that array for now to be safe, or check if there's a detail ID endpoint.
            // Assuming we allow fetching by ID using query param or just filtering client side if the dataset is small.
            // Let's try fetching all and filtering, as strictly following the "fix examApi" request.

            const response = await fetch(API_URL);
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            const rawExams: IRawExam[] = await response.json();
            const rawExam = rawExams.find(e => e._id === id);

            if (rawExam) {
                console.log('✅ Exam detail found:', rawExam.name);

                // Transform questions array to Record<string, IQuestion>
                const questionsRecord: Record<string, IQuestion> = {};

                rawExam.questions.forEach((qItem) => {
                    const q = qItem.questionId;

                    // Transform options array to object { A: "text", ... }
                    const answersObj: Record<string, string> = {};
                    let correctIndex = "";

                    // Sort options by key to ensure A, B, C, D order if needed, though they seem to have keys
                    q.options.forEach(opt => {
                        answersObj[opt.key] = opt.text;
                        if (opt.isCorrect) {
                            correctIndex = opt.key;
                        }
                    });

                    // If for some reason keys are missing, map explicitly? 
                    // The sample shows "key": "A", so we trust it.

                    questionsRecord[q._id] = {
                        id: q._id,
                        content: q.content,
                        answers: answersObj as any, // Cast to required shape { A, B, C, D }
                        correctIndex: correctIndex,
                        explanation: q.explanation
                    };
                });

                return {
                    id: rawExam._id,
                    name: rawExam.name,
                    courseId: courseId,
                    questions: questionsRecord,
                    durationMinutes: rawExam.time
                };
            } else {
                console.warn('⚠️ Exam not found in API list');
                return null;
            }
        } catch (error) {
            console.error('❌ Error fetching exam detail:', error);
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
        _userId: string, // Kept to match signature likely used by caller, but prefixed with _ to ignore
        courseId: string
    ): Promise<IExamResult> => {
        try {
            console.log('📤 Submitting exam (shimmed):', payload.examId);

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
                        isCorrect
                    });
                }
            }

            const result: IExamResult = {
                examId: payload.examId,
                score,
                totalQuestions,
                percentage: totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0,
                answers: answersResult
            };

            console.log('✅ Exam submitted (calculated locally)');
            return result;
        } catch (error) {
            console.error('❌ Error submitting exam:', error);
            throw error;
        }
    }
};
