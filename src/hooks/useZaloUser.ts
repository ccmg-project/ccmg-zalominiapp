import { useZaloAuth } from './useZaloAuth';
import { useUserSync } from './useUserSync';
import { serviceContainer } from '@/services/ServiceContainer';

/**
 * Custom hook để lấy thông tin user từ Firestore (ưu tiên) hoặc Zalo SDK
 * Compose từ useZaloAuth và useUserSync hooks
 * Flow: Lấy Zalo ID → Query Firestore → Nếu chưa có thì tạo mới → Hiển thị userName
 * 
 * @returns {object} Object chứa user, loading, và error state
 */
export const useZaloUser = () => {
    // Step 1: Get Zalo user info
    const { zaloUser, loading: zaloLoading, error: zaloError } = useZaloAuth(
        serviceContainer.zaloAuthProvider
    );

    // Step 2: Sync with Firestore
    const { user, loading: syncLoading, error: syncError } = useUserSync(
        serviceContainer.userService,
        zaloUser
    );

    return {
        user,
        loading: zaloLoading || syncLoading,
        error: zaloError || syncError
    };
};
