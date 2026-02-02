import { useState, useEffect } from "react";
import { Page, Box, Button, Header } from "zmp-ui";
import { useNavigate, useParams } from "react-router-dom";
import { serviceContainer } from "@/services/ServiceContainer";
import { Essay } from "@/types/Essay";

const EssayDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [essay, setEssay] = useState<Essay | null>(null);
    const [loading, setLoading] = useState(true);
    const [allEssays, setAllEssays] = useState<Essay[]>([]);

    useEffect(() => {
        const fetchEssay = async () => {
            if (!id) return;

            try {
                setLoading(true);
                // Fetch current essay
                const essayData = await serviceContainer.essayService.getById(id);
                setEssay(essayData);

                // Fetch all essays in the same group for navigation
                if (essayData) {
                    const groupEssays = await serviceContainer.essayService.getByGroup(essayData.group);
                    setAllEssays(groupEssays);
                }
            } catch (error) {
                console.error("Error fetching essay:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchEssay();
    }, [id]);

    const handleNextQuestion = () => {
        if (!essay || allEssays.length === 0) return;

        // Find current essay index
        const currentIndex = allEssays.findIndex(e => e.id === essay.id);

        // Navigate to next essay or back to list if last
        if (currentIndex < allEssays.length - 1) {
            const nextEssay = allEssays[currentIndex + 1];
            navigate(`/essay/${nextEssay.id}`);
        } else {
            // Last question, go back to list
            navigate('/essay');
        }
    };

    if (loading) {
        return (
            <Page className="bg-gray-50">
                <Header title="Chi tiết câu hỏi" showBackIcon={true} />
                <Box className="flex justify-center items-center h-screen">
                    <p className="text-gray-500">Đang tải...</p>
                </Box>
            </Page>
        );
    }

    if (!essay) {
        return (
            <Page className="bg-gray-50">
                <Header title="Chi tiết câu hỏi" showBackIcon={true} />
                <Box className="flex justify-center items-center h-screen">
                    <p className="text-red-500">Không tìm thấy câu hỏi</p>
                </Box>
            </Page>
        );
    }

    return (
        <Page className="bg-gray-50">
            <Header
                title="Chi tiết câu hỏi"
                showBackIcon={true}
                className="essay-detail-header"
            />

            <Box className="p-4 pb-24 pt-24">
                {/* Category Header */}
                <Box className="bg-blue-100 rounded-lg p-4 mb-4">
                    <h2 className="text-blue-800 font-bold text-sm uppercase mb-3">
                        {essay.category}
                    </h2>
                    <p className="text-gray-800 text-base leading-relaxed">
                        {essay.content}
                    </p>
                </Box>

                {/* Key Points Section */}
                {essay.keywords && essay.keywords.length > 0 && (
                    <Box className="bg-white rounded-lg p-4 mb-4">
                        <h3 className="text-gray-700 font-semibold mb-3">
                            Danh sách ý chính
                        </h3>
                        <ul className="space-y-2">
                            {essay.keywords.map((keyword, index) => (
                                <li key={index} className="text-gray-600 flex items-start">
                                    <span className="mr-2">•</span>
                                    <span>{keyword}</span>
                                </li>
                            ))}
                        </ul>
                    </Box>
                )}

                {/* Next Question Button */}
                <Box 
                    className="fixed left-0 right-0 p-4 bg-white border-t border-gray-200 z-50"
                    style={{ bottom: '64px' }} // 64px là chiều cao trung bình của BottomNav + đệm
                >
                    <Button
                        fullWidth
                        onClick={handleNextQuestion}
                        className="bg-blue-600 text-white font-semibold py-3 rounded-lg"
                    >
                        {allEssays.findIndex(e => e.id === essay.id) < allEssays.length - 1
                            ? "Qua câu tiếp theo"
                            : "Hoàn thành"}
                    </Button>
                </Box>
            </Box>
        </Page>
    );
};

export default EssayDetailPage;
