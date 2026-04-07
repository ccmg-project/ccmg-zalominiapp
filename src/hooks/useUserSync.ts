import { useState, useEffect } from 'react';
import { useAtom } from 'jotai';
import { userAtom } from '@/state/userState';
import { UserService } from '@/services/userService';
import { ZaloUserInfo } from '@/services/providers/IZaloAuthProvider';

/**
 * Hook để sync user data giữa Zalo và Firestore
 * Chỉ lo việc đồng bộ user data (Single Responsibility)
 * 
 * @param userService - User service (injected dependency)
 * @param zaloUser - Zalo user info từ useZaloAuth hook
 * @returns Object chứa user, loading, và error state
 */
export const useUserSync = (
    userService: UserService,
    zaloUser: ZaloUserInfo | null
) => {
    const [user, setUser] = useAtom(userAtom);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!zaloUser) return;

        let isMounted = true;

        const syncUser = async () => {
            try {
                setLoading(true);
                console.log('🔵 useUserSync: Syncing user with Firestore...');

                // Query Firestore
                let firestoreUser = await userService.getUserByZaloId(zaloUser.id);

                // Create if not exists
                if (!firestoreUser) {
                    console.log('⚠️ useUserSync: RiUserLine not found, creating new user...');
                    firestoreUser = await userService.createUserFromZalo(
                        zaloUser.id,
                        zaloUser.name,
                        zaloUser.avatar
                    );
                }

                if (isMounted) {
                    console.log('✅ useUserSync: RiUserLine synced:', firestoreUser.userName);
                    setUser({
                        id: firestoreUser.uid,
                        name: firestoreUser.userName,
                        avatar: zaloUser.avatar,
                        followedOA: zaloUser.followedOA
                    });
                    setError(null);
                }
            } catch (err) {
                console.error('❌ useUserSync: Error syncing user:', err);
                if (isMounted) {
                    setError('Không thể đồng bộ user');
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        syncUser();

        return () => {
            isMounted = false;
        };
    }, [zaloUser, userService, setUser]);

    return { user, loading, error };
};
