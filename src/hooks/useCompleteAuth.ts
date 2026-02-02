import { useState, useEffect } from 'react';
import { serviceContainer } from '@/services/ServiceContainer';
import { ZaloAuthData } from '@/services/providers/IZaloAuthProvider';
import { StoredUser } from '@/types/StoredUser';

/**
 * Authentication State Interface
 */
interface AuthState {
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
    userInfo: StoredUser | null;
}

/**
 * Hook tổng hợp toàn bộ luồng xác thực với Zalo
 * 
 * Luồng hoạt động:
 * 1. Kiểm tra xem user đã đăng nhập chưa (từ localStorage)
 * 2. Nếu chưa, lấy dữ liệu xác thực từ Zalo SDK
 * 3. Hiển thị thông tin user ngay lập tức (optimistic UI)
 * 4. Gửi dữ liệu lên backend để xác thực
 * 5. Lưu response từ backend vào localStorage
 * 6. Cập nhật state với dữ liệu đầy đủ từ backend
 * 
 * @returns AuthState object chứa trạng thái xác thực
 */
export const useCompleteAuth = () => {
    const [state, setState] = useState<AuthState>({
        isAuthenticated: false,
        isLoading: true,
        error: null,
        userInfo: null
    });

    useEffect(() => {
        const authenticate = async () => {
            try {
                console.log('🔵 Starting authentication flow...');

                // Step 1: Kiểm tra xem đã đăng nhập chưa
                const existingUser = serviceContainer.authService.getCurrentUser();
                if (existingUser) {
                    console.log('✅ User already authenticated:', existingUser.userName);
                    setState({
                        isAuthenticated: true,
                        isLoading: false,
                        error: null,
                        userInfo: existingUser
                    });
                    return;
                }

                console.log('🔵 No existing user, fetching from Zalo...');

                // Step 2: Lấy tất cả dữ liệu xác thực từ Zalo
                const authData: ZaloAuthData = await serviceContainer.zaloAuthProvider.getAllAuthData();

                // Step 3: Hiển thị thông tin user ngay lập tức (optimistic UI)
                console.log('🔵 Showing user info optimistically...');
                setState(prev => ({
                    ...prev,
                    userInfo: {
                        uid: '', // Sẽ được cập nhật từ backend
                        zaloId: authData.userInfo.id,
                        userName: authData.userInfo.name,
                        avatar: authData.userInfo.avatar
                    } as StoredUser,
                    isLoading: true
                }));

                // Step 4: Gửi dữ liệu lên backend
                console.log('🔵 Sending auth data to backend...');
                const response = await serviceContainer.authApiService.loginWithZalo(authData);

                // Step 5: Lưu vào localStorage
                console.log('🔵 Saving auth data to storage...');
                serviceContainer.authService.saveAuthData({
                    accessToken: authData.accessToken,
                    phoneToken: authData.phoneToken,
                    user: response.data.user as StoredUser
                });

                // Step 6: Cập nhật state với dữ liệu đầy đủ
                console.log('✅ Authentication completed successfully!');

                // 🔍 LOG TOKENS CHO DEBUG
                console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
                console.log('📋 THÔNG TIN XÁC THỰC:');
                console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
                console.log('🔑 Access Token:', authData.accessToken);
                console.log('📱 Phone Token:', authData.phoneToken || '(không có - user từ chối quyền)');
                console.log('🎫 Backend Token:', response.data.backendToken);
                console.log('👤 User Info:', {
                    uid: response.data.user.uid,
                    zaloId: response.data.user.zaloId,
                    userName: response.data.user.userName,
                    phoneNumber: response.data.user.phoneNumber || '(không có)',
                    avatar: response.data.user.avatar
                });
                console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

                setState({
                    isAuthenticated: true,
                    isLoading: false,
                    error: null,
                    userInfo: response.data.user as StoredUser
                });

            } catch (error) {
                console.error('❌ Authentication error:', error);
                const errorMessage = error instanceof Error ? error.message : 'Đã xảy ra lỗi khi xác thực';

                setState({
                    isAuthenticated: false,
                    isLoading: false,
                    error: errorMessage,
                    userInfo: null
                });
            }
        };

        authenticate();
    }, []); // Chỉ chạy một lần khi component mount

    return state;
};
