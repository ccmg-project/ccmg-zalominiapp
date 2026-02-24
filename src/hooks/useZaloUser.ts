import { useEffect } from "react";
import { useAtom, atom } from "jotai";
import {
  userAtom,
  userLoadingAtom,
  userErrorAtom,
  backendUserAtom,
} from "../state/userState";
import { serviceContainer } from "@/services/ServiceContainer";

// Atoms for extended user state
export const hasPhoneAtom = atom<boolean>(false);

const globalFetchStatus = {
  isFetching: false,
};

/**
 * Hook to manage Zalo User state and authentication actions
 */
export const useZaloUser = () => {
  const [zaloUser, setZaloUser] = useAtom(userAtom);
  const [backendUser, setBackendUser] = useAtom(backendUserAtom);
  const [loading, setLoading] = useAtom(userLoadingAtom);
  const [error, setError] = useAtom(userErrorAtom);
  const [hasPhone, setHasPhone] = useAtom(hasPhoneAtom);

  // Sync hasPhone whenever backendUser profile changes
  useEffect(() => {
    const status = !!(backendUser && backendUser.phoneNumber);
    if (status !== hasPhone) {
      console.log("📱 [useZaloUser] Syncing hasPhone:", status);
      setHasPhone(status);
    }
  }, [backendUser, hasPhone, setHasPhone]);

  // Initial load: check service for cached backend user
  useEffect(() => {
    if (!backendUser) {
      const cached = serviceContainer.authService.getCurrentUser();
      if (cached) {
        console.log(
          "📦 [useZaloUser] Loading cached backend user:",
          cached.userName,
        );
        setBackendUser(cached);
      }
    }
  }, [backendUser, setBackendUser]);

  // Auto-fetch user info on mount if not already present
  useEffect(() => {
    if (zaloUser) {
      setLoading(false);
      return;
    }

    const fetchZaloUser = async (retryCount = 0) => {
      // Mutex check: only one fetch sequence should run at a time
      if (globalFetchStatus.isFetching && retryCount === 0) return;

      try {
        globalFetchStatus.isFetching = true;

        if (retryCount === 0) {
          console.log("🔵 [useZaloUser] Initializing fetch sequence...");
        } else {
          console.log(
            `🔵 [useZaloUser] Retrying fetch (attempt ${retryCount})...`,
          );
        }

        setLoading(true);
        setError(null);

        // DEV MODE: Delay to allow SDK/Bridge to stabilize on startup
        if (import.meta.env.DEV && retryCount === 0) {
          await new Promise((resolve) => setTimeout(resolve, 800));
        }

        const userInfo = await serviceContainer.zaloAuthProvider.getUserInfo();

        setZaloUser(userInfo);
        setError(null);

        console.log("✅ [useZaloUser] Fetch sequence completed", userInfo);
        globalFetchStatus.isFetching = false;
      } catch (err: any) {
        console.error(`❌ [useZaloUser] Error (attempt ${retryCount}):`, err);

        // Auto-retry up to 2 times for transient errors
        if (retryCount < 2) {
          const delay = retryCount === 0 ? 500 : 1000;
          console.log(
            `🔄 [useZaloUser] Suspected transient error. Retrying in ${delay}ms...`,
          );
          setTimeout(() => fetchZaloUser(retryCount + 1), delay);
          return;
        }

        setError("Không thể lấy thông tin Zalo");
        globalFetchStatus.isFetching = false;
      } finally {
        // Only stop global loading if all retries failed or finished successfully
        if (retryCount >= 2 || !globalFetchStatus.isFetching) {
          setLoading(false);
        }
      }
    };

    fetchZaloUser();
  }, [setZaloUser, setLoading, setError, zaloUser]);

  /**
   * Triggers manual Zalo OAuth login flow
   */
  const login = async () => {
    try {
      console.log("🔵 [useZaloUser] Manual login triggered...");
      setLoading(true);
      setError(null);

      // Force refresh by clearing session flag
      sessionStorage.removeItem("hasLoggedTokens");

      // 1. Explicitly request Zalo permission
      await serviceContainer.zaloAuthProvider.authorize();

      // 2. Fetch user information
      const userInfo = await serviceContainer.zaloAuthProvider.getUserInfo();
      setZaloUser(userInfo);

      // 3. Exchange Zalo token for backend session
      const accessToken =
        await serviceContainer.zaloAuthProvider.getAccessToken();
      const response = await serviceContainer.authApiService.loginWithZalo({
        accessToken,
        userInfo,
        phoneToken: undefined,
      });

      if (response?.data) {
        const finalUser = response.data.user;
        serviceContainer.authService.saveAuthData({
          accessToken,
          backendToken: response.data.backendToken,
          user: finalUser,
        });
        setBackendUser(finalUser);
        sessionStorage.setItem("hasLoggedTokens", "true");
        console.log("✅ [useZaloUser] Login successful");
      }
    } catch (err: any) {
      console.error("❌ [useZaloUser] Login failed:", err);
      setError("Đăng nhập thất bại. Vui lòng thử lại.");
      setTimeout(() => {
        setError(null);
      }, 3000);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Request phone number permission and link to account
   */
  const requestPhoneNumber = async () => {
    try {
      console.log("🔵 [useZaloUser] Requesting phone number token...");
      const phoneToken =
        await serviceContainer.zaloAuthProvider.getPhoneNumberToken();
      const accessToken =
        await serviceContainer.zaloAuthProvider.getAccessToken();

      if (phoneToken) {
        const response = await serviceContainer.authApiService.loginWithZalo({
          accessToken,
          userInfo: zaloUser!,
          phoneToken: phoneToken,
        });

        if (response?.data) {
          const finalUser = response.data.user;
          serviceContainer.authService.saveAuthData({
            accessToken,
            phoneToken: phoneToken,
            backendToken: response.data.backendToken,
            user: finalUser,
          });
          setBackendUser(finalUser);
          console.log("✅ [useZaloUser] Phone number linked successfully");
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error("❌ [useZaloUser] Phone number request failed:", error);
      return false;
    }
  };

  return {
    zaloUser,
    loading,
    error,
    hasPhone,
    login,
    requestPhoneNumber,
  };
};
