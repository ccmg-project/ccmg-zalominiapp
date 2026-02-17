import { useEffect } from "react";
import { useAtom, atom } from "jotai";
import { userAtom, userLoadingAtom, userErrorAtom } from "../state/userState";
import { serviceContainer } from "@/services/ServiceContainer";

// New atom to track phone link status
export const hasPhoneAtom = atom<boolean>(false);

// GLOBAL FLAG - shared across all component instances
// GLOBAL FLAG - shared across all component instances
// let hasLoggedTokens = false; // Replaced by sessionStorage

export const useZaloUser = () => {
  const [zaloUser, setZaloUser] = useAtom(userAtom);
  const [loading, setLoading] = useAtom(userLoadingAtom);
  const [error, setError] = useAtom(userErrorAtom);
  const [hasPhone, setHasPhone] = useAtom(hasPhoneAtom);

  // Check phone status
  useEffect(() => {
    const user = serviceContainer.authService.getCurrentUser();

    if (user && user.phone) {
      setHasPhone(true);
    } else {
      setHasPhone(false);
    }
  }, [setHasPhone]);

  useEffect(() => {
    // Nếu đã có user data trong atom, không cần fetch lại
    if (zaloUser) {
      setLoading(false);
      return;
    }

    const fetchZaloUser = async () => {
      try {
        setLoading(true);
        console.log(
          "🔵 useZaloUser: Fetching Zalo user info provided by Jotai...",
        );

        // 1. Get User Info from Zalo SDK
        const userInfo = await serviceContainer.zaloAuthProvider.getUserInfo();

        // 2. Save to Global State
        setZaloUser(userInfo);
        setError(null);

        console.log("✅ useZaloUser: Cache updated", userInfo);
      } catch (err: any) {
        console.error("❌ useZaloUser: Error fetching Zalo user:", err);
        setError("Không thể lấy thông tin Zalo");
      } finally {
        setLoading(false);
      }
    };

    fetchZaloUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setZaloUser, setLoading, setError]);

  // Logic log tokens và gửi về backend (chỉ chạy 1 lần TOÀN CỤC per session)
  useEffect(() => {
    const fetchAndLogTokens = async () => {
      // Check session storage instead of global variable
      const hasLogged = sessionStorage.getItem('hasLoggedTokens');

      if (!zaloUser || hasLogged === 'true') return;

      try {
        // console.log("🔵 Đang lấy tokens từ Zalo SDK (Basic Env)...");

        // CHỈ lấy Access Token, KHÔNG lấy Phone Token tự động để tránh popup
        const accessToken =
          await serviceContainer.zaloAuthProvider.getAccessToken();

        try {
          // console.log(
          //   `🔵 Đang gửi tokens về backend ${import.meta.env.VITE_API_BASE_URL || "localhost:8001"}...`,
          // );

          const response = await serviceContainer.authApiService.loginWithZalo({
            accessToken,
            userInfo: zaloUser,
            phoneToken: undefined, // Gửi không có phone token trước
          });

          // console.log("✅ Backend response:", response);

          if (response && response.data) {
            // console.log("✅ Backend response thành công!");

            serviceContainer.authService.saveAuthData({
              accessToken,
              phoneToken: undefined,
              backendToken: response.data.backendToken, // Save the backend token!
              user: response.data.user,
            });

            // Mark as logged in this session
            sessionStorage.setItem('hasLoggedTokens', 'true');
            // console.log("✅ Đã lưu thông tin user vào localStorage");
          } else {
            console.warn(
              "⚠️ Backend trả về thành công nhưng cấu trúc data không đúng:",
              response,
            );
          }
        } catch (backendError: any) {
          // If failed, DO NOT remove 'hasLoggedTokens' to prevent infinite loop
          // sessionStorage.removeItem('hasLoggedTokens');
          console.error(
            "❌ Lỗi khi gửi về backend:",
            backendError.message || backendError,
          );
          setError("Lỗi kết nối Server. Vui lòng kiểm tra mạng hoặc thử lại sau.");
          // Mark as logged to stop retrying automatically
          sessionStorage.setItem('hasLoggedTokens', 'true');
        }

      } catch (error) {
        console.error("❌ Lỗi khi lấy tokens:", error);
        // sessionStorage.removeItem('hasLoggedTokens');
        setError("Lỗi khi đăng nhập Zalo.");
        sessionStorage.setItem('hasLoggedTokens', 'true'); // Stop retry
      }
    };

    if (zaloUser) {
      fetchAndLogTokens();
    }
  }, [zaloUser]);

  // Hàm thủ công để lấy số điện thoại khi user đồng ý (ví dụ: bấm nút "Đồng bộ tài khoản")
  const requestPhoneNumber = async () => {
    try {
      console.log("🔵 Đang yêu cầu quyền lấy số điện thoại...");
      const phoneToken =
        await serviceContainer.zaloAuthProvider.getPhoneNumberToken();
      const accessToken =
        await serviceContainer.zaloAuthProvider.getAccessToken();

      if (phoneToken) {
        console.log("✅ Đã lấy được Phone Token:", phoneToken);
        // Gửi lại backend để update thông tin phone
        const response = await serviceContainer.authApiService.loginWithZalo({
          accessToken,
          userInfo: zaloUser!,
          phoneToken: phoneToken,
        });
        if (response && response.data) {
          serviceContainer.authService.saveAuthData({
            accessToken,
            phoneToken: phoneToken,
            backendToken: response.data.backendToken, // Update backend token if rotated
            user: response.data.user,
          });
          setHasPhone(true); // Update state ngay lập tức
          console.log("✅ Đã cập nhật số điện thoại thành công!");
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error("❌ Lỗi khi lấy số điện thoại:", error);
      return false;
    }
  };

  return {
    zaloUser,
    loading,
    error,
    hasPhone,
    requestPhoneNumber, // Export hàm này để dùng ở UI
  };
};
