import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Page, Box, Text } from "zmp-ui";
import HistoryHeader from "@/components/history/HistoryHeader";
import { ExamHistoryStatistics } from "@/components/history/ExamHistoryStatistics";
import { examApi } from "@/api/examApi";
import { IExamHistoryStatistics, IExamHistory } from "@/types/Exam";
import { useAuth } from "@/contexts";
import HistoryItem from "@/components/history/HistoryItem";

const HistoryPage = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    const [stats, setStats] = useState<IExamHistoryStatistics>({
        totalExams: 0,
        averageScore: 0,
        passRate: 0,
    });
    const [historyList, setHistoryList] = useState<IExamHistory[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                setLoading(true);
                // Pass user.id if available
                const [statsData, listData] = await Promise.all([
                    examApi.getHistory(),
                    examApi.getHistoryList()
                ]);

                setStats(statsData);
                setHistoryList(listData);
            } catch (error) {
                console.error("Failed to fetch history data:", error);
            } finally {
                setLoading(false);
            }
        };

        if (isAuthenticated) {
            fetchHistory();
        } else {
            setLoading(false);
        }
    }, [isAuthenticated, user?.id]);

    return (
        <Page className="bg-[#F4F5F6] min-h-screen">
            <HistoryHeader title="Lịch sử làm bài" showBack={true} />

            <Box className="p-4 no-scrollbar">
                {/* 1. Phần thống kê tổng quát */}
                <ExamHistoryStatistics
                    totalExams={stats.totalExams}
                    averageScore={stats.averageScore}
                    passRate={stats.passRate}
                />

                {/* 2. Phần danh sách lịch sử chi tiết bên dưới */}
                <Box className="mt-6">
                    <Text className="font-bold text-lg mb-3">Chi tiết các bài thi</Text>

                    {loading ? (
                        <Text className="text-center text-gray-400 py-8">Đang tải dữ liệu...</Text>
                    ) : historyList.length > 0 ? (
                        historyList.map((item) => (
                            <HistoryItem
                                key={item.id}
                                item={item}
                                onClick={(clickedItem) => {
                                    console.log("Clicked history item:", clickedItem.id);
                                    navigate(`/history/${clickedItem.id}`);
                                }}
                            />
                        ))
                    ) : (
                        <Box className="bg-white rounded-xl p-4 text-center">
                            <Text className="text-gray-500">Chưa có lịch sử làm bài chi tiết.</Text>
                        </Box>
                    )}
                </Box>
            </Box>
        </Page>
    );
};

export default HistoryPage;