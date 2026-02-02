import React from 'react';
import { Page, Box, Text, Spinner, Button } from 'zmp-ui';
import { useCompleteAuth } from '@/hooks/useCompleteAuth';
import { useNavigate } from 'react-router-dom';

/**
 * AuthScreen Component
 * Màn hình xử lý luồng xác thực với Zalo
 * 
 * Hiển thị:
 * - Loading state khi đang xác thực
 * - User info ngay khi có dữ liệu từ Zalo (optimistic UI)
 * - Error state nếu xác thực thất bại
 * - Auto redirect về home khi xác thực thành công
 */
export const AuthScreen: React.FC = () => {
    const { isAuthenticated, isLoading, error, userInfo } = useCompleteAuth();
    const navigate = useNavigate();

    // Auto redirect về home khi xác thực thành công
    React.useEffect(() => {
        if (isAuthenticated && !isLoading) {
            console.log('✅ Redirecting to home...');
            setTimeout(() => {
                navigate('/');
            }, 1000); // Delay 1 giây để user thấy thông báo thành công
        }
    }, [isAuthenticated, isLoading, navigate]);

    // Error state
    if (error) {
        return (
            <Page className="flex items-center justify-center min-h-screen bg-gradient-to-b from-blue-50 to-white">
                <Box className="text-center p-6 max-w-md mx-auto">
                    <div className="mb-4 text-6xl">❌</div>
                    <Text className="text-xl font-bold mb-2 text-gray-800">
                        Xác thực thất bại
                    </Text>
                    <Text className="text-gray-600 mb-6">
                        {error}
                    </Text>
                    <Button
                        onClick={() => window.location.reload()}
                        className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
                    >
                        Thử lại
                    </Button>
                </Box>
            </Page>
        );
    }

    // Loading/Success state
    return (
        <Page className="flex items-center justify-center min-h-screen bg-gradient-to-b from-blue-50 to-white">
            <Box className="text-center p-6 max-w-md mx-auto">
                {userInfo && (
                    <Box className="mb-6 animate-fade-in">
                        <div className="w-24 h-24 mx-auto mb-4 rounded-full overflow-hidden border-4 border-blue-500 shadow-lg">
                            <img
                                src={userInfo.avatar}
                                alt={userInfo.userName}
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <Text className="text-2xl font-bold text-gray-800 mb-2">
                            Xin chào, {userInfo.userName}!
                        </Text>
                    </Box>
                )}

                <Box className="flex flex-col items-center">
                    <Box className="mb-4">
                        <Spinner />
                    </Box>
                    <Text className="text-gray-600 animate-pulse">
                        {isLoading ? 'Đang xác thực...' : 'Đăng nhập thành công! 🎉'}
                    </Text>
                    {!isLoading && (
                        <Text className="text-sm text-gray-500 mt-2">
                            Đang chuyển hướng...
                        </Text>
                    )}
                </Box>
            </Box>
        </Page>
    );
};

export default AuthScreen;
