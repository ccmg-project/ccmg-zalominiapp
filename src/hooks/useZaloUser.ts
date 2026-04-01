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
        // Populate zaloUser atom từ cache để các component hiển thị ngay
        setZaloUser({
          id: cached.zaloId,
          name: cached.userName,
          avatar: cached.avatar || "",
        });
      }
    }
  }, [backendUser, setBackendUser, setZaloUser]);

  // Silent auth: luôn chạy khi app start để refresh backendToken.
  // Không check isAlreadyAuthed vì localStorage chỉ lưu cache — token có thể đã hết hạn.
  // Nếu thành công → cập nhật token + atoms; nếu lỗi → fallback về cache (app vẫn hoạt động).
  useEffect(() => {
    const silentAuth = async () => {
      try {
        setLoading(true);
        const accessToken =
          await serviceContainer.zaloAuthProvider.getAccessToken();
        if (!accessToken) {
          console.warn(
            "⚠️ [useZaloUser] Không lấy được accessToken từ Zalo SDK",
          );
          return;
        }

        const response = await serviceContainer.authApiService.loginWithZalo({
          accessToken,
          // userInfo KHÔNG gửi — backend tự fetch từ Zalo API
        });

        if (response?.data) {
          const user = response.data.user;
          serviceContainer.authService.saveAuthData({
            accessToken,
            backendToken: response.data.backendToken,
            refreshToken: response.data.refreshToken,
            user,
          });
          setBackendUser(user);
          setZaloUser({
            id: user.zaloId,
            name: user.userName,
            avatar: user.avatar || "",
          });
          console.log(
            "✅ [useZaloUser] Silent auth thành công:",
            user.userName,
          );
        }
      } catch (err: any) {
        // Silent fail — user vẫn dùng được app với cache từ localStorage
        const statusCode = err?.response?.status;
        const errorMessage = err?.message || "Unknown error";
        console.warn(
          `ℹ️ [useZaloUser] Silent auth thất bại (Status: ${statusCode}): ${errorMessage}`,
        );
        if (!statusCode && errorMessage.includes("Network Error")) {
          console.warn(
            "⚠️ Có vẻ như có lỗi kết nối. Hãy kiểm tra URL ngrok có đúng và đang chạy không.",
          );
        }
      } finally {
        setLoading(false);
      }
    };

    silentAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Triggers manual login flow (still silent to avoid popups)
   */
  const login = async () => {
    try {
      console.log("🔵 [useZaloUser] Manual login triggered...");
      setLoading(true);
      setError(null);

      sessionStorage.removeItem("hasLoggedTokens");

      // 1. Chỉ gửi accessToken — backend tự lấy userInfo (không hiện popup)
      const accessToken =
        await serviceContainer.zaloAuthProvider.getAccessToken();
      const response = await serviceContainer.authApiService.loginWithZalo({
        accessToken,
      });

      if (response?.data) {
        const finalUser = response.data.user;
        serviceContainer.authService.saveAuthData({
          accessToken,
          backendToken: response.data.backendToken,
          refreshToken: response.data.refreshToken,
          user: finalUser,
        });
        setBackendUser(finalUser);
        // Populate zaloUser atom so display names work across the app
        setZaloUser({
          id: finalUser.zaloId,
          name: finalUser.userName,
          avatar: finalUser.avatar || "",
        });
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
   * Yêu cầu quyền truy cập Profile (Tên/Avatar) và cập nhật lên Backend
   */
  const updateProfile = async () => {
    try {
      console.log("🔵 [useZaloUser] Updating profile with Zalo consent...");
      setLoading(true);

      // 1. Authorize cụ thể cho scope userInfo
      await serviceContainer.zaloAuthProvider.authorize();

      // 2. Lấy thông tin mới từ SDK
      const userInfo = await serviceContainer.zaloAuthProvider.getUserInfo();
      const accessToken =
        await serviceContainer.zaloAuthProvider.getAccessToken();

      // 3. Gửi lên backend để update user
      const response = await serviceContainer.authApiService.loginWithZalo({
        accessToken,
        userInfo: {
          id: userInfo.id,
          name: userInfo.name,
          avatar: userInfo.avatar,
        },
      });

      if (response?.data) {
        const updatedUser = response.data.user;
        // Lưu data mới
        serviceContainer.authService.saveAuthData({
          accessToken,
          backendToken: response.data.backendToken,
          refreshToken: response.data.refreshToken,
          user: updatedUser,
        });

        // Update atoms
        setBackendUser(updatedUser);
        setZaloUser({
          id: updatedUser.zaloId,
          name: updatedUser.userName,
          avatar: updatedUser.avatar || "",
        });

        console.log("✅ [useZaloUser] Profile updated successfully");
        return true;
      }
      return false;
    } catch (err: any) {
      console.error("❌ [useZaloUser] Update profile failed:", err);
      setError("Không thể cập nhật thông tin. Vui lòng thử lại.");
      return false;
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
          userInfo: {
            id: zaloUser!.id,
            name: zaloUser!.name,
            avatar: zaloUser!.avatar,
          },
          phoneToken: phoneToken,
        });

        if (response?.data) {
          const finalUser = response.data.user;
          serviceContainer.authService.saveAuthData({
            accessToken,
            phoneToken: phoneToken,
            backendToken: response.data.backendToken,
            refreshToken: response.data.refreshToken,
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
    backendUser,
    loading,
    error,
    hasPhone,
    login,
    updateProfile,
    requestPhoneNumber,
  };
};
