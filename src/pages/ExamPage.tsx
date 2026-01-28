import { Page, Box, Header } from "zmp-ui";
import { BottomNav } from "@/components/navigation";

const ExamPage = () => {
    return (
        <Page className="bg-white relative flex flex-col h-screen">
            <Header title="Kiểm tra" showBackIcon={false} />

            <Box className="flex-1 overflow-y-auto pb-32 no-scrollbar p-4">
                <h2 className="text-xl font-semibold mb-4">Bài kiểm tra</h2>
                <p className="text-gray-600">Nội dung bài kiểm tra sẽ được hiển thị ở đây.</p>
            </Box>

            <BottomNav />
        </Page>
    );
};

export default ExamPage;
