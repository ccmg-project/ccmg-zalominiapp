import React, { useState } from "react";
import { Page, Box, Header, Button, useSnackbar, useNavigate } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";

import { PaperLayout } from "@/components/registration/PaperLayout";
import { FormTemplate1 } from "@/components/registration/FormTemplate1";
import { downloadFile, openDocument } from "zmp-sdk/apis";

import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import {
  RiZoomInLine,
  RiZoomOutLine,
  RiRestartLine,
  RiDownload2Line,
} from "@remixicon/react";

import {
  RegistrationFormData,
  defaultRegistrationData,
} from "@/types/registration";
import { registrationApi } from "@/api/registrationApi";

export const RegistrationFormsPage: React.FC = () => {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const [formData, setFormData] = useState<RegistrationFormData>(
    defaultRegistrationData,
  );
  const [isGenerating, setIsGenerating] = useState(false);

  const validateForm = () => {
    if (!formData.fullName.trim()) return "Vui lòng nhập Họ và tên";
    if (!formData.dateOfBirth.trim())
      return "Vui lòng nhập Ngày, tháng, năm sinh";
    if (!formData.placeOfBirth.trim()) return "Vui lòng nhập Nơi sinh";
    if (!formData.nationality.trim()) return "Vui lòng nhập Quốc tịch";
    if (!formData.identity.number.trim())
      return "Vui lòng nhập Số định danh cá nhân/CMND";
    if (!formData.identity.issuedDate.trim())
      return "Vui lòng nhập Ngày cấp CMND";
    if (!formData.identity.issuedPlace.trim())
      return "Vui lòng nhập Nơi cấp CMND";
    if (!formData.permanentAddress.trim())
      return "Vui lòng nhập Địa chỉ thường trú";
    if (!formData.phoneNumber.trim()) return "Vui lòng nhập Điện thoại liên hệ";
    if (!formData.day.trim() || !formData.month.trim() || !formData.year.trim())
      return "Vui lòng nhập Ngày, tháng, năm làm đơn";
    if (!formData.sendTo.trim()) return "Vui lòng nhập Nơi kính gửi";
    return null;
  };

  const handlePrint = async () => {
    if (isGenerating) return;

    const errorMsg = validateForm();
    if (errorMsg) {
      openSnackbar({
        text: errorMsg,
        type: "error",
        duration: 3000,
      });
      return;
    }

    setIsGenerating(true);
    openSnackbar({
      text: "Đang khởi tạo tệp tin PDF, vui lòng đợi...",
      type: "success",
      duration: 3000,
    });

    try {
      // 1. Gọi API Backend để tạo PDF và lấy URL (Đảm bảo chữ ký luôn khớp với Họ tên)
      const submissionData = {
        ...formData,
        signatureName: formData.fullName,
      };
      const result = await registrationApi.generatePdf(submissionData);

      if (result && result.url) {
        // 2. Sử dụng Zalo SDK để tải file về máy ngầm (lưu vào thiết bị)
        downloadFile({
          url: result.url,
        });

        openSnackbar({
          text: "Tải phiếu đăng ký thành công và đã lưu về máy!",
          type: "success",
          duration: 4000,
        });

        // 3. Sử dụng trực tiếp URL Public từ Server để mở tài liệu cho người dùng xem ngay
        try {
          await openDocument({
            url: result.url,
            title: "Phiếu đăng ký",
          });
        } catch (openErr) {
          console.error("❌ Không thể hiển thị tài liệu trực tiếp:", openErr);
        }
      } else {
        throw new Error("Không nhận được URL từ server");
      }
    } catch (error: any) {
      console.error("❌ Lỗi khi in PDF:", error);
      
      // Trích xuất thông báo lỗi chi tiết từ Backend
      let errorMsg = "Tạo file thất bại. Vui lòng kiểm tra lại kết nối!";
      
      if (error.response?.data) {
        const data = error.response.data;
        if (typeof data.message === "string") {
          errorMsg = data.message;
        } else if (Array.isArray(data.message) && data.message.length > 0) {
          errorMsg = data.message.join(", ");
        } else if (data.error) {
          errorMsg = data.error;
        }
      } else if (error.message) {
        errorMsg = error.message;
      }

      openSnackbar({
        text: errorMsg,
        type: "error",
        duration: 4000,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Page className="bg-[#f4f5f6] h-screen flex flex-col overflow-hidden">
      <Header
        title="Phiếu đăng ký"
        showBackIcon={true}
        onBackClick={() => navigate(-1)}
        style={{ backgroundColor: designSystem.colors.background.primary }}
      />

      <TransformWrapper
        initialScale={0.5}
        minScale={0.1}
        maxScale={4}
        centerOnInit={true}
        limitToBounds={false}
        panning={{
          excluded: ["input"],
        }}
      >
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            {/* Control Buttons */}
            <div className="fixed right-4 bottom-28 flex flex-col gap-2 z-[110]">
              <button
                onClick={() => zoomIn()}
                className="w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center active:bg-gray-100"
              >
                <RiZoomInLine size={20} color="#374151" />
              </button>
              <button
                onClick={() => zoomOut()}
                className="w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center active:bg-gray-100"
              >
                <RiZoomOutLine size={20} color="#374151" />
              </button>
              <button
                onClick={() => resetTransform()}
                className="w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center active:bg-gray-100"
              >
                <RiRestartLine size={20} color="#374151" />
              </button>
            </div>

            <Box className="flex-1 overflow-hidden pt-12 relative bg-gray-200">
              <TransformComponent
                wrapperStyle={{
                  width: "100%",
                  height: "100%",
                }}
                contentStyle={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <div className="p-4">
                  <PaperLayout>
                    <FormTemplate1 data={formData} onChange={setFormData} />
                  </PaperLayout>
                </div>
              </TransformComponent>
            </Box>
          </>
        )}
      </TransformWrapper>

      {/* Floating action bar */}
      <Box
        className="p-4 shrink-0 shadow-md flex gap-3 z-[100] border-t border-gray-100"
        style={{ backgroundColor: "#ffffff" }}
      >
        <Button
          className="flex-1 rounded-xl font-semibold"
          variant="secondary"
          onClick={() => navigate(-1)}
        >
          Quay lại
        </Button>
        <Button
          className="flex-1 rounded-xl font-semibold"
          style={{ backgroundColor: designSystem.colors.brand.primary }}
          onClick={handlePrint}
          loading={isGenerating}
          disabled={isGenerating}
        >
          <div className="flex items-center justify-center gap-2">
            <RiDownload2Line size={18} />
            <span>{isGenerating ? "Đang tạo..." : "In PDF"}</span>
          </div>
        </Button>
      </Box>
    </Page>
  );
};
