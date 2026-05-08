import apiClient from "./client";
import { API_ENDPOINTS } from "./endpoints";
import { RegistrationFormData } from "@/types/registration";

export const registrationApi = {
  /**
   * Gửi dữ liệu form lên backend để tạo file PDF và nhận lại URL S3
   */
  generatePdf: async (data: RegistrationFormData): Promise<{ url: string }> => {
    try {
      console.log(data);
      
      const response = await apiClient.post(
        `${API_ENDPOINTS.REGISTRATION.BASE}/generate-pdf`,
        data
      );
      // Giả sử backend trả về theo cấu trúc: { success: true, data: { url: '...' } }
      return response.data.data;
    } catch (error) {
      console.error("❌ Lỗi khi tạo PDF:", error);
      throw error;
    }
  },
};
