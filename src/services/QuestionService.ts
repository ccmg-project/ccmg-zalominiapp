import { db } from "@/firebase-config";
import { doc, getDoc, DocumentSnapshot } from "firebase/firestore";
import { IQuestion } from "@/types/Exam";

/**
 * QuestionService
 * Service để quản lý dữ liệu câu hỏi từ Firebase Firestore
 * Collection: courses/{courseId}/listquestion/{questionId} (subcollection)
 */
export class QuestionService {
    /**
     * Lấy chi tiết một câu hỏi từ listquestion subcollection
     * @param courseId - ID của course chứa câu hỏi
     * @param questionId - ID của câu hỏi
     */
    async getQuestionById(courseId: string, questionId: string): Promise<IQuestion | null> {
        try {
            console.log(`🔍 Fetching question: courses/${courseId}/listquestion/${questionId}`);
            const questionDocRef = doc(db, "courses", courseId, "listquestion", questionId);
            const questionDoc = await getDoc(questionDocRef);

            if (!questionDoc.exists()) {
                console.warn('⚠️ Question not found:', questionId);
                return null;
            }

            const data = questionDoc.data();
            console.log(`✅ Question ${questionId} data:`, {
                hasContent: !!data.content,
                hasCorrectFalses: !!data.correctFalses,
                hasCorrectIndex: !!data.correctIndex,
                correctFalsesLength: data.correctFalses?.length
            });

            return this.mapQuestionData(questionId, questionDoc);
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
            console.log('📖 Fetching', questionIds.length, 'questions from courses/' + courseId + '/listquestion...');

            const questionsMap: Record<string, IQuestion> = {};

            // Fetch tất cả questions song song (giống Flutter: Future.wait)
            const promises = questionIds.map(id => this.getQuestionById(courseId, id));
            const results = await Promise.all(promises);

            // Map results vào object
            results.forEach((question, index) => {
                if (question) {
                    questionsMap[questionIds[index]] = question;
                }
            });

            console.log('✅ Loaded', Object.keys(questionsMap).length, 'questions');

            return questionsMap;
        } catch (error) {
            console.error('❌ Error fetching questions batch:', error);
            return {};
        }
    }

    /**
     * Helper: Map Firestore document data to IQuestion
     */
    private mapQuestionData(questionId: string, questionDoc: DocumentSnapshot): IQuestion {
        const data = questionDoc.data();

        if (!data) {
            throw new Error('Question data is empty');
        }

        // Log ALL fields to see what Firestore actually has
        console.log(`🔍 ALL Firestore fields for ${questionId}:`, Object.keys(data));
        console.log(`🔍 Full Firestore data:`, data);

        console.log(`🔍 Checking specific fields:`, {
            'data.A': data.A,
            'data.B': data.B,
            'data.C': data.C,
            'data.D': data.D,
            'data.a': data.a,
            'data.b': data.b,
            'data.c': data.c,
            'd.d': data.d,
            correctIndex: data.correctIndex,
            content: data.content?.substring(0, 50)
        });

        const mapped = {
            id: questionId,
            content: data.content || '',
            answers: {
                A: data.answers?.A || '',
                B: data.answers?.B || '',
                C: data.answers?.C || '',
                D: data.answers?.D || ''
            },
            correctIndex: data.correctIndex || '',
            explanation: data.explanation,
            youtubeLink: data.youtubeLink
        };

        console.log(`✅ Mapped question ${questionId}:`, {
            hasAnswers: !!mapped.answers,
            answerA: mapped.answers.A?.substring(0, 30),
            answerB: mapped.answers.B?.substring(0, 30)
        });

        return mapped;
    }
}
