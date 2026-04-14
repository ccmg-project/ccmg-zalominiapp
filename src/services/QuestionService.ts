import { apiRequest } from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { IQuestion } from "@/types/Exam";

/**
 * QuestionService
 * Service để quản lý dữ liệu câu hỏi từ REST API
 * Thay thế Firebase Firestore cũ
 */
export class QuestionService {
    /**
     * Lấy chi tiết một câu hỏi từ API
     * @param _courseId - ID của course (không bắt buộc với API mới)
     * @param questionId - ID của câu hỏi
     */
    async getQuestionById(_courseId: string, questionId: string): Promise<IQuestion | null> {
        try {
            const response = await apiRequest<any>({
                url: API_ENDPOINTS.QUESTIONS.BY_ID(questionId),
                method: 'GET'
            });

            if (!response || !response.data) {
                console.warn('⚠️ Question not found:', questionId);
                return null;
            }

            return this.mapQuestionData(questionId, response.data);
        } catch (error) {
            console.error('❌ Error fetching question:', questionId, error);
            return null;
        }
    }

    /**
     * Lấy nhiều câu hỏi cùng lúc (batch)
     * @param courseId - ID của course chứa câu hỏi
     * @param questionIds - Mảng các question IDs
     * @returns Record<questionId, IQuestion>
     */
    async getQuestionsByIds(courseId: string, questionIds: string[]): Promise<Record<string, IQuestion>> {
        try {
            const questionsMap: Record<string, IQuestion> = {};

            // Fetch tất cả questions song song
            const promises = questionIds.map(id => this.getQuestionById(courseId, id));
            const results = await Promise.allSettled(promises);

            // Map results vào object
            results.forEach((result, index) => {
                if (result.status === 'fulfilled' && result.value) {
                    questionsMap[questionIds[index]] = result.value;
                } else if (result.status === 'rejected') {
                    console.error(`❌ Failed to fetch question ${questionIds[index]}:`, result.reason);
                }
            });

            return questionsMap;
        } catch (error) {
            console.error('❌ Error fetching questions batch:', error);
            return {};
        }
    }

    /**
     * Helper: Map API response data to IQuestion
     */
    private mapQuestionData(questionId: string, data: any): IQuestion {
        if (!data) {
            throw new Error('Question data is empty');
        }

        // Transform options array [{key, text, isCorrect}] to answers object {A, B, C, D}
        const answersObj: any = { A: '', B: '', C: '', D: '' };
        let correctIndex = '';

        if (data.options && Array.isArray(data.options)) {
            data.options.forEach((opt: any) => {
                answersObj[opt.key] = opt.text;
                if (opt.isCorrect) {
                    correctIndex = opt.key;
                }
            });
        }

        return {
            id: questionId,
            content: data.content || '',
            answers: answersObj,
            correctIndex: correctIndex,
            explanation: data.explanation,
            youtubeLink: data.youtubeLink
        };
    }
}
