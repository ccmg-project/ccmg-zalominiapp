import React, { useState, useEffect } from 'react';
import { Page, Box, Text, Button } from 'zmp-ui';
import { useNavigate, useParams, useLocation } from 'react-router-dom';

import { examApi } from '@/api/examApi';
import { IExam } from '@/types/Exam';
import { useAuth } from '@/contexts';
import { serviceContainer } from '@/services/ServiceContainer';
import { ExamHeader, ExamMetadata } from '@/components/exams';

/**
 * ExamInfoPage Component
 * Displays exam information before starting the quiz
 * Redesigned to match the specific UI requirements
 */

const ExamInfoPage: React.FC = () => {
    const navigate = useNavigate();
    const { examId } = useParams<{ examId: string }>();
    const location = useLocation();
    const { user } = useAuth();

    // Get courseId from navigation state or default
    const courseId = (location.state as any)?.courseId || 'course1';

    const [exam, setExam] = useState<IExam | null>(null);
    const [attempts, setAttempts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Load exam details and history
    useEffect(() => {
        const loadExamInfo = async () => {
            if (!examId) {
                setError('Exam ID not found');
                setIsLoading(false);
                return;
            }

            try {
                setIsLoading(true);
                setError(null);

                console.log('📚 Loading exam info:', { examId, courseId });

                // Fetch exam details
                const examData = await examApi.getDetail(examId, courseId);

                if (examData) {
                    setExam(examData);
                    console.log('✅ Exam loaded:', examData.name);

                    // Fetch exam history if user is authenticated
                    if (user?.id) {
                        try {
                            const history = await serviceContainer.examService.getUserExamResults(user.id);
                            // Filter attempts for this specific exam
                            const examAttempts = history.filter(h => h.examId === examId);
                            setAttempts(examAttempts);
                            console.log('✅ Loaded', examAttempts.length, 'previous attempts');
                        } catch (historyError) {
                            console.warn('⚠️ Could not load exam history:', historyError);
                        }
                    }
                } else {
                    setError('Không tìm thấy đề thi');
                }
            } catch (err: any) {
                console.error('❌ Error loading exam info:', err);
                setError(err.message || 'Không thể tải thông tin đề thi');
            } finally {
                setIsLoading(false);
            }
        };

        loadExamInfo();
    }, [examId, courseId, user?.id]);

    // Handle start exam
    const handleStartExam = () => {
        console.log('🚀 Starting exam:', examId);
        navigate(`/exams/${examId}/quiz`, {
            state: { courseId }
        });
    };

    // Loading state
    if (isLoading) {
        return (
            <Page className="relative flex flex-col h-screen" style={{ backgroundColor: '#F0F5F9' }}>
                <ExamHeader title="Thông tin bài kiểm tra" showBack />
                <Box className="flex-1 flex items-center justify-center">
                    <Text className="text-gray-600">Đang tải thông tin đề thi...</Text>
                </Box>
            </Page>
        );
    }

    // Error state
    if (error || !exam) {
        return (
            <Page className="relative flex flex-col h-screen" style={{ backgroundColor: '#F0F5F9' }}>
                <ExamHeader title="Thông tin bài kiểm tra" showBack />
                <Box className="flex-1 flex items-center justify-center px-6">
                    <Box className="text-center">
                        <Text className="text-red-600 font-semibold mb-2">Lỗi tải dữ liệu</Text>
                        <Text className="text-sm text-gray-600 mb-4">{error || 'Không tìm thấy đề thi'}</Text>
                        <Button onClick={() => navigate('/exam')} variant="primary" size="small">
                            Quay lại
                        </Button>
                    </Box>
                </Box>
            </Page>
        );
    }

    const questionCount = Object.keys(exam.questions || {}).length;

    return (
        <Page className="relative flex flex-col h-screen" style={{ backgroundColor: '#F0F5F9' }}>
            {/* Header */}
            <ExamHeader
                title="Thông tin bài kiểm tra"
                showBack={true}
                onBack={() => navigate('/exam')}
            />

            {/* Content */}
            <Box className="flex-1 overflow-y-auto px-4 pt-4 pb-24">
                {/* Exam Card */}
                <Box className="bg-white rounded-2xl p-4 shadow-sm mb-6">
                    {/* Banner Image Placeholder */}
                    <Box
                        className="w-full h-40 rounded-xl mb-4 relative overflow-hidden"
                        style={{
                            background: 'linear-gradient(135deg, #7CD4FD 0%, #2AB5F6 100%)',
                        }}
                    >
                        {/* Minimal decoration to look like the screenshot */}
                        <div className="absolute top-10 left-10 w-20 h-24 bg-white opacity-80 rounded-md rotate-[-10deg] shadow-lg"></div>
                        <div className="absolute top-8 left-14 w-2 h-20 bg-[#D97706] rounded-full rotate-[-5deg] z-10"></div>
                    </Box>

                    {/* Title */}
                    <Text className="text-lg font-bold text-gray-800 mb-4">
                        {exam.name || 'Đề kiểm tra số 5'}
                    </Text>

                    {/* Metadata */}
                    <ExamMetadata
                        durationMinutes={exam.durationMinutes || 45}
                        questionCount={questionCount || 30}
                    />
                </Box>

                {/* History Section */}
                <Box>
                    <Text className="text-lg font-bold text-gray-800 mb-2">
                        Lịch sử làm bài
                    </Text>

                    {attempts.length === 0 ? (
                        <Text className="text-gray-500 text-base">
                            Chưa có lịch sử làm bài
                        </Text>
                    ) : (
                        <Box className="space-y-3">
                            {attempts.map((attempt, index) => (
                                <Box key={index} className="bg-white p-3 rounded-xl shadow-sm flex justify-between items-center">
                                    <Box>
                                        <Text className="font-semibold text-gray-800">
                                            Lần thi {attempts.length - index}
                                        </Text>
                                        <Text className="text-sm text-gray-500">
                                            {new Date(attempt.timestamp).toLocaleDateString()}
                                        </Text>
                                    </Box>
                                    <Box className="flex flex-col items-end">
                                        <Text className="font-bold text-blue-600">
                                            {attempt.score.toFixed(1)} đ
                                        </Text>
                                        <Text className="text-xs text-gray-500">
                                            {attempt.correctCount}/{Object.keys(exam.questions || {}).length} câu
                                        </Text>
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                    )}
                </Box>
            </Box>

            {/* Bottom CTA Button */}
            <Box
                className="fixed bottom-0 left-0 right-0 bg-[#F0F5F9] px-4 py-4"
                style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))' }}
            >
                <Button
                    onClick={handleStartExam}
                    fullWidth
                    size="large"
                    className="font-semibold"
                    style={{
                        backgroundColor: '#3b6c97', // Dark blue specific color from screenshot approx
                        color: 'white',
                        borderRadius: '24px', // More rounded
                        padding: '12px',
                        fontSize: '18px',
                        height: 'auto'
                    }}
                >
                    Bắt đầu làm bài
                </Button>
            </Box>
        </Page>
    );
};

export default ExamInfoPage;
