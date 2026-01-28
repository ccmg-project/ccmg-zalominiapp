import { Page, Box, Header } from "zmp-ui";
import { BottomNav } from "@/components/navigation";
import { useZaloUser } from "@/hooks/useZaloUser";

const AccountPage = () => {
    const { user } = useZaloUser();

    return (
        <Page className="bg-white relative flex flex-col h-screen">
            <Header title="Tài khoản" showBackIcon={false} />

            <Box className="flex-1 overflow-y-auto pb-32 no-scrollbar p-4">
                <h2 className="text-xl font-semibold mb-4">Thông tin tài khoản</h2>
                {user && (
                    <div className="space-y-2">
                        <p className="text-gray-800"><strong>Tên:</strong> {user.name}</p>
                        <p className="text-gray-600">Thông tin chi tiết tài khoản sẽ được hiển thị ở đây.</p>
                    </div>
                )}
            </Box>

            <BottomNav />
        </Page>
    );
};

export default AccountPage;
