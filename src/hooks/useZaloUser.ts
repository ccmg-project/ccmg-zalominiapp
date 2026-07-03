import { useAtom, atom } from "jotai";
import {
  userAtom,
  userLoadingAtom,
  userErrorAtom,
  backendUserAtom,
} from "../state/userState";
import { serviceContainer } from "@/services/ServiceContainer";
import { useSnackbar } from "zmp-ui";
import { t } from "@/i18n";

// Atoms for extended user state
export const hasPhoneAtom = atom<boolean>(false);

/**
 * Hook to manage Zalo User state and authentication actions
 */
export const useZaloUser = () => {
  const [zaloUser, setZaloUser] = useAtom(userAtom);
  const { openSnackbar } = useSnackbar();

  const [backendUser, setBackendUser] = useAtom(backendUserAtom);
  const [loading, setLoading] = useAtom(userLoadingAtom);
  const [error, setError] = useAtom(userErrorAtom);
  const [hasPhone, setHasPhone] = useAtom(hasPhoneAtom);

  // side-effects moved to AuthProvider to avoid redundancy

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
        // Phát sự kiện cập nhật điểm số để đồng bộ thứ hạng của người dùng
        window.dispatchEvent(new CustomEvent("userPointsUpdated"));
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

  // Yêu cầu quyền truy cập Profile (Tên/Avatar) cùng với Số điện thoại và cập nhật lên Backend
  const updateProfile = async () => {
    try {
      console.log("🔵 [useZaloUser] Updating profile and phone with Zalo consent...");
      setLoading(true);

      // 1. Yêu cầu cấp quyền cho cả scope userInfo và userPhonenumber cùng lúc
      await serviceContainer.zaloAuthProvider.authorize();

      // 2. Lấy thông tin cá nhân mới từ SDK
      const userInfo = await serviceContainer.zaloAuthProvider.getUserInfo(true);

      // 3. Lấy số điện thoại token (nếu user cho phép cấp quyền)
      let phoneToken: string | null = null;
      try {
        phoneToken = await serviceContainer.zaloAuthProvider.getPhoneNumberToken();
      } catch (phoneErr) {
        console.warn("⚠️ [useZaloUser] Người dùng từ chối cấp quyền số điện thoại trong popup gộp:", phoneErr);
      }
      const accessToken =
        await serviceContainer.zaloAuthProvider.getAccessToken();

      // 4. Gửi dữ liệu đồng bộ lên backend để cập nhật user
      const response = await serviceContainer.authApiService.loginWithZalo({
        accessToken,
        userInfo: {
          id: userInfo.id,
          name: userInfo.name,
          avatar: userInfo.avatar,
        },
        phoneToken: phoneToken || undefined,
      });

      if (response?.data) {
        const updatedUser = response.data.user;
        // Lưu dữ liệu xác thực mới vào bộ nhớ
        serviceContainer.authService.saveAuthData({
          accessToken,
          phoneToken: phoneToken || undefined,
          backendToken: response.data.backendToken,
          refreshToken: response.data.refreshToken,
          user: updatedUser,
        });

        // Cập nhật trạng thái các Atom
        setBackendUser(updatedUser);
        setZaloUser({
          id: updatedUser.zaloId,
          name: updatedUser.userName,
          avatar: updatedUser.avatar || "",
        });

        console.log("✅ [useZaloUser] Profile and phone updated successfully");
        // Phát sự kiện cập nhật điểm số để đồng bộ thứ hạng của người dùng
        window.dispatchEvent(new CustomEvent("userPointsUpdated"));
        openSnackbar({
          text: t("zaloLink.success"),
          type: "success",
        });
        return true;
      }
      return false;
    } catch (err: any) {
      console.error("❌ [useZaloUser] Update profile failed:", err);
      setError("Không thể cập nhật thông tin. Vui lòng thử lại.");
      if (err?.message !== "User denied or failed to authorize") {
        openSnackbar({
          text: t("zaloLink.error"),
          type: "error",
        });
      }
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Yêu cầu quyền số điện thoại và liên kết với tài khoản
  const requestPhoneNumber = async () => {
    try {
      console.log("🔵 [useZaloUser] Requesting phone number token...");

      // Gọi authorizePhone để chỉ xin quyền scope số điện thoại
      await serviceContainer.zaloAuthProvider.authorizePhone();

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
          // Phát sự kiện cập nhật điểm số để đồng bộ thứ hạng của người dùng
          window.dispatchEvent(new CustomEvent("userPointsUpdated"));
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
