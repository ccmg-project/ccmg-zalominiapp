import { useState, useEffect, useCallback } from 'react';
import { examApi } from '@/api/examApi';
import { IExam, IExamResult } from '@/types/Exam';
import { useAuth } from '@/contexts';

/**
 * Custom hook for managing quiz/exam state and logic
 * Follows SRP - Single responsibility: quiz state management
 * Follows DIP - Depends on abstraction (examApi)
 * Now integrated with Firebase and user authentication
 */
export const useQuiz = (examId: string, courseId: string = 'course1') => {
    const { user } = useAuth(); // Get current user from auth context
    const [exam, setExam] = useState<IExam | null>(null);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [isFinished, setIsFinished] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Load exam data on mount
    useEffect(() => {
        const loadExam = async () => {
            try {
                setIsLoading(true);
                setError(null);
                console.log('📚 Loading exam:', examId, 'from course:', courseId);

                const data = await examApi.getDetail(examId, courseId);

                if (data) {
                    setExam(data);
                    setTimeLeft((data.durationMinutes || 60) * 60);
                    console.log('✅ Exam loaded:', data.name);
                    console.log('   - Questions:', Object.keys(data.questions || {}).length);
                    console.log('   - Duration:', data.durationMinutes, 'minutes');
                } else {
                    setError('Không tìm thấy đề thi');
                }
            } catch (err: any) {
                console.error('❌ Error loading exam:', err);
                setError(err.message || 'Không thể tải đề thi');
            } finally {
                setIsLoading(false);
            }
        };

        loadExam();
    }, [examId, courseId]);

    // Countdown timer
    useEffect(() => {
        if (timeLeft <= 0 || isFinished || !exam) return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    // Time's up - auto submit
                    console.log('⏰ Time expired - auto submitting');
                    handleAutoSubmit();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft, isFinished, exam]);

    /**
     * Select an answer for a question
     */
    const selectAnswer = useCallback((questionId: string, option: string) => {
        if (isFinished) {
            console.warn('⚠️ Cannot change answers after submission');
            return;
        }

        setAnswers((prev) => ({
            ...prev,
            [questionId]: option
        }));

        console.log('✏️ Answer selected:', questionId, '→', option);
    }, [isFinished]);

    /**
     * Auto-submit when time expires
     */
    const handleAutoSubmit = async () => {
        if (isFinished || !exam) return;

        console.log('🚀 Auto-submitting quiz...');
        await submitQuiz();
    };

    /**
     * Submit the quiz
     */
    const submitQuiz = async (): Promise<IExamResult | null> => {
        if (isFinished || !exam || isSubmitting) {
            console.warn('⚠️ Quiz already submitted or in progress');
            return null;
        }

        // Use user.id instead of user.uid (based on AuthContext interface)
        if (!user?.id) {
            console.error('❌ User not authenticated');
            setError('Bạn cần đăng nhập để nộp bài');
            return null;
        }

        try {
            setIsSubmitting(true);
            setIsFinished(true);

            const timeTaken = (exam.durationMinutes * 60) - timeLeft;

            console.log('📤 Submitting quiz...');
            console.log('   - Exam ID:', examId);
            console.log('   - User ID:', user.id);
            console.log('   - Answers:', Object.keys(answers).length);
            console.log('   - Time taken:', timeTaken, 'seconds');

            const result = await examApi.submit(
                {
                    examId,
                    answers,
                    timeTaken
                },
                user.id,
                courseId
            );

            console.log('✅ Quiz submitted successfully');
            console.log('   - Score:', result.score, '/', result.totalQuestions);

            return result;
        } catch (err: any) {
            console.error('❌ Error submitting quiz:', err);
            setError(err.message || 'Không thể nộp bài');
            setIsFinished(false); // Allow retry
            setIsSubmitting(false);
            return null;
        } finally {
            setIsSubmitting(false);
        }
    };

    /**
     * Format time in MM:SS format
     */
    const formatTime = (seconds: number): string => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    /**
     * Get progress (answered questions / total questions)
     */
    const getProgress = (): { answered: number; total: number } => {
        const total = exam ? Object.keys(exam.questions || {}).length : 0;
        const answered = Object.keys(answers).length;
        return { answered, total };
    };

    return {
        exam,
        answers,
        timeLeft,
        isFinished,
        isLoading,
        error,
        isSubmitting,
        selectAnswer,
        submitQuiz,
        formatTime: formatTime(timeLeft),
        progress: getProgress()
    };
};
