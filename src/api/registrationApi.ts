import { apiRequest } from "./client";
import { API_ENDPOINTS } from "./endpoints";
import { RegistrationFormData } from "@/types/registration";

export const registrationApi = {
  // Gửi dữ liệu form đăng ký lên backend để hệ thống sinh file PDF và nhận lại URL S3
  generatePdf: async (data: RegistrationFormData): Promise<{ url: string }> => {
    try {
      const responseData = await apiRequest<any>({
        url: `${API_ENDPOINTS.REGISTRATION.BASE}/generate-pdf`,
        method: "POST",
        data,
      });
      return responseData?.data;
    } catch (error) {
      console.error("❌ Lỗi khi tạo PDF:", error);
      throw error;
    }
  },
};
