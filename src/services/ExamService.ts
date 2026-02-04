import { db } from "@/firebase-config";
import {
    collection,
    getDocs,
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "firebase/firestore";
import { IExam, IExamListItem, IExamSubmission, IExamResult } from "@/types/Exam";
import { QuestionService } from "./QuestionService";

/**
 * ExamService
 * Service để quản lý dữ liệu bài thi từ Firebase Firestore
 * Cấu trúc: courses/{courseId}/exams/{examId}
 */
export class ExamService {
    constructor(private questionService: QuestionService) { }
    /**
     * Lấy danh sách tất cả các bài thi
     * Nếu không truyền courseId, sẽ lấy tất cả exams từ tất cả courses
     */
    async getExamsByCourse(courseId?: string): Promise<IExamListItem[]> {
        try {
            console.log('📚 Fetching exams...');

            // Nếu có courseId cụ thể
            if (courseId) {
                console.log('   - For specific course:', courseId);
                return await this.getExamsForSingleCourse(courseId);
            }

            // Nếu không có courseId, lấy tất cả exams từ tất cả courses
            console.log('   - Fetching from ALL courses');
            const coursesRef = collection(db, "courses");
            const coursesSnapshot = await getDocs(coursesRef);

            console.log('   - Found', coursesSnapshot.size, 'courses');

            const allExams: IExamListItem[] = [];

            // Duyệt qua từng course và lấy exams
            for (const courseDoc of coursesSnapshot.docs) {
                const courseId = courseDoc.id;
                const courseData = courseDoc.data();
                console.log('   - Processing course:', courseId, courseData.courseName || '');

                const exams = await this.getExamsForSingleCourse(courseId);
                allExams.push(...exams);
            }

            console.log('✅ Loaded', allExams.length, 'exams from Firebase');
            if (allExams.length > 0) {
                console.log('   - Exam names:', allExams.map(e => e.name));
            }

            return allExams;
        } catch (error) {
            console.error('❌ Error fetching exams from Firebase:', error);
            return [];
        }
    }

    /**
     * Helper method: Lấy exams từ một course cụ thể
     */
    private async getExamsForSingleCourse(courseId: string): Promise<IExamListItem[]> {
        try {
            const examsRef = collection(db, "courses", courseId, "exams");
            const querySnapshot = await getDocs(examsRef);

            if (querySnapshot.empty) {
                console.log('   - No exams in course:', courseId);
                return [];
            }

            const exams: IExamListItem[] = querySnapshot.docs.map(doc => {
                const data = doc.data();

                // Tính số lượng câu hỏi - support cả listquestion và questions
                const questionCount = data.listquestion?.length || data.questions?.length || 0;

                return {
                    id: doc.id,
                    name: data.name || data.title || 'Đề thi',
                    courseId: courseId,
                    questionCount,
                    durationMinutes: data.durationMinutes || data.duration || 45,
                    isCompleted: data.isCompleted || false
                };
            });

            console.log('   - Found', exams.length, 'exams in course:', courseId);
            return exams;
        } catch (error) {
            console.error('   - Error fetching exams for course:', courseId, error);
            return [];
        }
    }

    /**
     * Lấy chi tiết nội dung của một bài thi cụ thể
     * Fetch exam data và chi tiết câu hỏi từ listquestion collection
     */
    async getExamDetails(courseId: string, examId: string): Promise<IExam | null> {
        try {
            console.log('📖 Fetching exam details:', { courseId, examId });

            // 1. Fetch exam document
            const examDocRef = doc(db, "courses", courseId, "exams", examId);
            const examDoc = await getDoc(examDocRef);

            if (!examDoc.exists()) {
                console.warn('⚠️ Exam not found');
                return null;
            }

            const data = examDoc.data();

            // 2. Get question IDs from exam
            // Support both 'questions' and 'listquestion' field names
            const questionIds: string[] = data.questions || data.listquestion || [];

            console.log('   - Found', questionIds.length, 'question IDs');

            // 3. Fetch question details from courses/{courseId}/listquestion subcollection
            let questionsMap: Record<string, any> = {};

            if (questionIds.length > 0 && Array.isArray(questionIds)) {
                // Fetch questions using QuestionService (giống Flutter)
                questionsMap = await this.questionService.getQuestionsByIds(courseId, questionIds);
            }

            const exam: IExam = {
                id: examDoc.id,
                name: data.name || data.title || '',
                courseId: courseId,
                durationMinutes: data.durationMinutes || data.duration || 45,
                questions: questionsMap
            };

            console.log('✅ Exam details loaded:', exam.name);
            console.log('   - Questions loaded:', Object.keys(exam.questions).length);

            return exam;
        } catch (error) {
            console.error('❌ Error fetching exam details:', error);
            return null;
        }
    }

    /**
     * Lưu kết quả bài thi của user
     */
    async submitExamResult(
        userId: string,
        courseId: string,
        examId: string,
        submission: IExamSubmission
    ): Promise<IExamResult> {
        try {
            console.log('📤 Submitting exam result to Firebase');

            // Lấy exam để tính điểm
            const exam = await this.getExamDetails(courseId, examId);

            if (!exam) {
                throw new Error('Exam not found');
            }

            // Tính điểm
            const questions = Object.values(exam.questions);
            const answers = questions.map(q => {
                const userAnswer = submission.answers[q.id] || '';
                const isCorrect = userAnswer === q.correctIndex;

                return {
                    questionId: q.id,
                    questionContent: q.content,
                    userAnswer,
                    correctAnswer: q.correctIndex || '',
                    isCorrect
                };
            });

            const score = answers.filter(a => a.isCorrect).length;
            const totalQuestions = questions.length;
            const percentage = Math.round((score / totalQuestions) * 100);

            const result: IExamResult = {
                examId,
                score,
                totalQuestions,
                percentage,
                answers
            };

            // Lưu kết quả vào Firestore
            const resultDocRef = doc(db, "users", userId, "examResults", examId);
            await setDoc(resultDocRef, {
                ...result,
                courseId,
                userId,
                timeTaken: submission.timeTaken,
                submittedAt: serverTimestamp()
            });

            console.log('✅ Exam result saved to Firebase');
            console.log('   - Score:', score, '/', totalQuestions);
            console.log('   - Percentage:', percentage, '%');

            return result;
        } catch (error) {
            console.error('❌ Error submitting exam result:', error);
            throw error;
        }
    }

    /**
     * Lấy lịch sử kết quả bài thi của user
     */
    async getUserExamResults(userId: string): Promise<any[]> {
        try {
            const resultsRef = collection(db, "users", userId, "examResults");
            const querySnapshot = await getDocs(resultsRef);

            return querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        } catch (error) {
            console.error('❌ Error fetching user exam results:', error);
            return [];
        }
    }
}
