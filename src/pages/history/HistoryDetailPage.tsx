import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Page, Spinner, Text } from "zmp-ui";
import { examApi, IExamHistoryDetailData } from "@/api/examApi";
import { HistoryDetailUI } from "@/components/history/HistoryDetailUI";

const HistoryDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<IExamHistoryDetailData | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchHistoryDetail = async () => {
            if (!id) return;

            try {
                setLoading(true);
                setError(null);

                const result = await examApi.getHistoryDetail(id);

                if (result) {
                    setData(result);
                } else {
                    setError("Không tìm thấy chi tiết lịch sử làm bài.");
                }
            } catch (err) {
                console.error("Error fetching history detail:", err);
                setError("Đã xảy ra lỗi khi tải dữ liệu.");
            } finally {
                setLoading(false);
            }
        };

        fetchHistoryDetail();
    }, [id]);

    if (loading) {
        return (
            <Page className="bg-slate-50 flex items-center justify-center">
                <Spinner visible />
            </Page>
        );
    }

    if (error || !data) {
        return (
            <Page className="bg-slate-50 flex flex-col items-center justify-center">
                <Text className="text-red-500 mb-4">{error || "Không có dữ liệu"}</Text>
                <button
                    onClick={() => navigate(-1)}
                    className="px-6 py-2 bg-blue-500 text-white rounded-full font-medium"
                >
                    Quay lại
                </button>
            </Page>
        );
    }

    // Render the UI component with the fetched data
    return <HistoryDetailUI data={data} />;
};

export default HistoryDetailPage;
