import React, { createContext, useContext, ReactNode, useEffect } from "react";
import { useAtom } from "jotai";
import { 
  userAtom, 
  userLoadingAtom, 
  userErrorAtom, 
  backendUserAtom 
} from "@/state/userState";
import { hasPhoneAtom } from "@/hooks/useZaloUser";
import { serviceContainer } from "@/services/ServiceContainer";

/**
 * Auth Context
 * Provides authentication state throughout the app
 */

interface User {
  id: string;
  name: string;
  avatar?: string;
  followedOA?: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [zaloUser, setZaloUser] = useAtom(userAtom);
  const [backendUser, setBackendUser] = useAtom(backendUserAtom);
  const [loading, setLoading] = useAtom(userLoadingAtom);
  const [error, setError] = useAtom(userErrorAtom);
  const [hasPhone, setHasPhone] = useAtom(hasPhoneAtom);

  // 1. Sync hasPhone whenever backendUser profile changes
  useEffect(() => {
    const status = !!(backendUser && backendUser.phoneNumber);
    if (status !== hasPhone) {
      console.log("📱 [AuthProvider] Syncing hasPhone:", status);
      setHasPhone(status);
    }
  }, [backendUser, hasPhone, setHasPhone]);

  // 2. Initial load: check service for cached backend user
  useEffect(() => {
    if (!backendUser) {
      const cached = serviceContainer.authService.getCurrentUser();
      if (cached) {
        console.log(
          "📦 [AuthProvider] Loading cached backend user:",
          cached.userName,
        );
        setBackendUser(cached);
        setZaloUser({
          id: cached.zaloId,
          name: cached.userName,
          avatar: cached.avatar || "",
        });
      }
    }
  }, []);

  // 3. Silent auth: Runs once at root level to refresh session
  useEffect(() => {
    const silentAuth = async () => {
      try {
        setLoading(true);
        const accessToken = await serviceContainer.zaloAuthProvider.getAccessToken();
        if (!accessToken) {
          console.warn("⚠️ [AuthProvider] Không lấy được accessToken từ Zalo SDK");
          return;
        }

        const response = await serviceContainer.authApiService.loginWithZalo({ accessToken });

        if (response?.data) {
          const user = response.data.user;
          serviceContainer.authService.saveAuthData({
            accessToken,
            backendToken: response.data.backendToken,
            refreshToken: response.data.refreshToken,
            user,
          });
          setBackendUser(user);

          // Lấy followedOA từ Zalo SDK để đồng bộ trạng thái quan tâm OA
          let followedOA: boolean | undefined;
          try {
            const zaloUserInfo = await serviceContainer.zaloAuthProvider.getUserInfo();
            followedOA = zaloUserInfo.followedOA;
          } catch {
            // Không ảnh hưởng đến auth nếu lấy getUserInfo thất bại
          }

          setZaloUser({
            id: user.zaloId,
            name: user.userName,
            avatar: user.avatar || "",
            followedOA,
          });
          console.log("✅ [AuthProvider] Silent auth thành công:", user.userName);
          // Phát sự kiện cập nhật điểm số để đồng bộ lại thứ hạng của người dùng khi khởi chạy ứng dụng
          window.dispatchEvent(new CustomEvent("userPointsUpdated"));
        }
      } catch (err: any) {
        console.warn(`ℹ️ [AuthProvider] Silent auth thất bại: ${err?.message}`);
      } finally {
        setLoading(false);
      }
    };

    silentAuth();
  }, []);

  const value: AuthContextType = {
    user: zaloUser,
    loading,
    error,
    isAuthenticated: !!zaloUser && zaloUser.id !== "guest",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Hook to use Auth Context
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
