import { serviceContainer } from "@/services/ServiceContainer";
import { IExam, IExamListItem, IExamSubmission, IExamResult } from "@/types/Exam";

/**
 * Exam API Service
 * Centralized service for all exam-related operations
 * Now uses Firebase Firestore instead of backend API
 */

export const examApi = {
    /**
     * Get list of all available exams
     * @param courseId - Optional course ID. If not provided, fetches from ALL courses
     * @returns Promise<IExamListItem[]>
     */
    getList: async (courseId?: string): Promise<IExamListItem[]> => {
        try {
            console.log('📚 Fetching exam list from Firebase...');
            const exams = await serviceContainer.examService.getExamsByCourse(courseId);
            console.log('✅ Exam list fetched:', exams.length, 'exams');
            return exams;
        } catch (error) {
            console.error('❌ Error fetching exam list:', error);
            console.warn('⚠️ Returning empty array');
            return [];
        }
    },

    /**
     * Get detailed exam data including questions
     * @param id - Exam ID
     * @param courseId - Course ID (required)
     * @returns Promise<IExam>
     */
    getDetail: async (id: string, courseId: string): Promise<IExam | null> => {
        try {
            console.log('📖 Fetching exam detail from Firebase:', id);
            const exam = await serviceContainer.examService.getExamDetails(courseId, id);

            if (exam) {
                console.log('✅ Exam detail fetched:', exam.name);
                return exam;
            } else {
                console.warn('⚠️ Exam not found');
                return null;
            }
        } catch (error) {
            console.error('❌ Error fetching exam detail:', error);
            return null;
        }
    },

    /**
     * Submit exam answers
     * @param payload - Exam submission data
     * @param userId - User ID (required for Firebase)
     * @param courseId - Course ID (required)
     * @returns Promise<IExamResult>
     */
    submit: async (
        payload: IExamSubmission,
        userId: string,
        courseId: string
    ): Promise<IExamResult> => {
        try {
            console.log('📤 Submitting exam to Firebase:', payload.examId);
            console.log('   - Answers:', Object.keys(payload.answers).length, 'questions');
            console.log('   - Time taken:', payload.timeTaken, 'seconds');

            const result = await serviceContainer.examService.submitExamResult(
                userId,
                courseId,
                payload.examId,
                payload
            );

            console.log('✅ Exam submitted successfully');
            console.log('   - Score:', result.score, '/', result.totalQuestions);
            console.log('   - Percentage:', result.percentage, '%');

            return result;
        } catch (error) {
            console.error('❌ Error submitting exam:', error);
            throw error;
        }
    }
};
