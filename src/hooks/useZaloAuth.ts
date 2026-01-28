import { useState, useEffect } from 'react';
import { IZaloAuthProvider, ZaloUserInfo } from '@/services/providers/IZaloAuthProvider';

/**
 * Hook để lấy thông tin user từ Zalo SDK
 * Chỉ lo việc authentication với Zalo (Single Responsibility)
 * 
 * @param authProvider - Zalo authentication provider (injected dependency)
 * @returns Object chứa zaloUser, loading, và error state
 */
export const useZaloAuth = (authProvider: IZaloAuthProvider) => {
    const [zaloUser, setZaloUser] = useState<ZaloUserInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;

        const fetchZaloUser = async () => {
            try {
                setLoading(true);
                console.log('🔵 useZaloAuth: Fetching Zalo user info...');

                const userInfo = await authProvider.getUserInfo();
                
                if (isMounted) {
                    console.log('✅ useZaloAuth: Got Zalo user:', userInfo.name);
                    setZaloUser(userInfo);
                    setError(null);
                }
            } catch (err) {
                console.error('❌ useZaloAuth: Error fetching Zalo user:', err);
                if (isMounted) {
                    setError('Không thể lấy thông tin Zalo');
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchZaloUser();

        return () => {
            isMounted = false;
        };
    }, [authProvider]);

    return { zaloUser, loading, error };
};
