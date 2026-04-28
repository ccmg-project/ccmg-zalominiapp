/**
 * Định nghĩa cấu trúc dữ liệu cho Phiếu đăng ký dự thi sát hạch
 * Tuân thủ mẫu Phụ lục XXI - Nghị định 96/2024/NĐ-CP
 */

export interface RegistrationFormData {
  // Metadata để backend quản lý
  templateId: string;
  version: string;
  
  // Thông tin ngày tháng phía trên quốc hiệu
  day: string;
  month: string;
  year: string;

  // Nội dung chính
  sendTo: string;               // Kính gửi
  fullName: string;             // 1. Họ và tên
  dateOfBirth: string;          // 2. Ngày sinh
  placeOfBirth: string;         // 3. Nơi sinh
  nationality: string;          // 4. Quốc tịch
  
  // 5. Thông tin giấy tờ tùy thân
  identity: {
    number: string;
    issuedDate: string;
    issuedPlace: string;
  };

  permanentAddress: string;     // 6. Địa chỉ thường trú
  phoneNumber: string;          // 7. Điện thoại liên hệ
  
  // 8. Trình độ chuyên môn
  education: {
    description: string;        // Văn bằng, chứng chỉ đã được cấp
  };

  // 9. Cam kết
  agreementConfirmed: boolean;
  
  // 10. Chữ ký
  signatureName: string;        // Tên người làm đơn ghi dưới chữ ký
}

export const defaultRegistrationData: RegistrationFormData = {
  templateId: "PHU_LUC_XXI",
  version: "2024",
  day: "",
  month: "",
  year: "",
  sendTo: "",
  fullName: "",
  dateOfBirth: "",
  placeOfBirth: "",
  nationality: "",
  identity: {
    number: "",
    issuedDate: "",
    issuedPlace: "",
  },
  permanentAddress: "",
  phoneNumber: "",
  education: {
    description: "",
  },
  agreementConfirmed: true,
  signatureName: "",
};
