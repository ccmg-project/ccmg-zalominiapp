import { useEffect, useRef } from "react";
import { useZaloAuth } from "./useZaloAuth";
import { serviceContainer } from "@/services/ServiceContainer";

export const useZaloUser = () => {
  const {
    zaloUser,
    loading: zaloLoading,
    error: zaloError,
  } = useZaloAuth(serviceContainer.zaloAuthProvider);

  const hasLoggedTokens = useRef(false);

  useEffect(() => {
    const fetchAndLogTokens = async () => {
      if (!zaloUser || hasLoggedTokens.current) return;

      hasLoggedTokens.current = true;

      try {
        console.log('🔵 Đang lấy tokens từ Zalo SDK...');

        const [accessToken, phoneToken] = await Promise.all([
          serviceContainer.zaloAuthProvider.getAccessToken(),
          serviceContainer.zaloAuthProvider.getPhoneNumberToken()
        ]);

        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('🎯 TOKENS ĐÃ LẤY THÀNH CÔNG:');
        console.log('🔑 Access Token:', accessToken);
        console.log('📱 Phone Token:', phoneToken || '(không có - user từ chối quyền)');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        try {
          console.log(`🔵 Đang gửi tokens về backend ${import.meta.env.VITE_API_BASE_URL || 'localhost:8001'}...`);
          
          const response = await serviceContainer.authApiService.loginWithZalo({
            accessToken,
            userInfo: zaloUser,
            phoneToken: phoneToken || undefined
          });

          // SỬA TẠI ĐÂY: Dùng optional chaining (?.) để tránh lỗi vỡ app nếu response thiếu data
          console.log('✅ Backend response:', response);

          if (response && response.data) {
             console.log('✅ Backend response thành công!');
             console.log('   - User UID:', response.data.user?.uid);
             console.log('   - User Name:', response.data.user?.userName);
             console.log('   - Backend Token:', response.data.backendToken);

             serviceContainer.authService.saveAuthData({
               accessToken,
               phoneToken: phoneToken || undefined,
               user: response.data.user
             });
             console.log('✅ Đã lưu thông tin user vào localStorage');
          } else {
             // Trường hợp backend trả về success nhưng thiếu cấu trúc data mong muốn
             console.warn('⚠️ Backend trả về thành công nhưng cấu trúc data không đúng:', response);
          }

        } catch (backendError: any) {
          // Reset ref để người dùng có thể thử lại nếu lỗi mạng hoặc lỗi server
          hasLoggedTokens.current = false; 
          console.error('❌ Lỗi khi gửi về backend:', backendError.message || backendError);
          console.warn('⚠️ Kiểm tra log ngrok/backend để xem lỗi chi tiết.');
        }

        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      } catch (error) {
        console.error('❌ Lỗi khi lấy tokens:', error);
        hasLoggedTokens.current = false;
      }
    };

    fetchAndLogTokens();
  }, [zaloUser]);

  return {
    zaloUser,
    loading: zaloLoading,
    error: zaloError,
  };
};