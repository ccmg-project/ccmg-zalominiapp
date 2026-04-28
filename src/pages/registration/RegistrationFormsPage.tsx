import React, { useState } from "react";
import { Page, Box, Text, Header, Button, useSnackbar } from "zmp-ui";
import { RiFilePaper2Line, RiDownload2Line } from "@remixicon/react";
import { designSystem } from "@/constants/designSystem";

import { PaperLayout } from "@/components/registration/PaperLayout";
import { FormTemplate1 } from "@/components/registration/FormTemplate1";
import { FormTemplate2 } from "@/components/registration/FormTemplate2";
import { downloadFile, openDocument } from "zmp-sdk/apis";

export const RegistrationFormsPage: React.FC = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<1 | 2 | null>(null);
  const { openSnackbar } = useSnackbar();

  const handlePrint = async () => {
    openSnackbar({
      text: "Đang tải file...",
      type: "success",
      duration: 3000,
    });
    try {
      await downloadFile({
        url: "https://62hynnl6xt.ucarecd.net/79c86bf5-22b5-41fa-9cd1-b912190943d8/NHGIHIUNNGTHUTTON.pdf",
      });
      openSnackbar({
        text: "Tải file thành công!",
        type: "success",
        duration: 3000,
      });
      setTimeout(() => {
        openDocument({
          url: "https://62hynnl6xt.ucarecd.net/79c86bf5-22b5-41fa-9cd1-b912190943d8/NHGIHIUNNGTHUTTON.pdf",
          edit: true,
          download: true,
        });
      }, 1000);
    } catch (error) {
      openSnackbar({
        text: "Tải file thất bại!",
        type: "error",
        duration: 3000,
      });
    }
  };

  if (selectedTemplate) {
    return (
      <Page className="bg-[#f4f5f6]">
        <Header
          title={`Mẫu số ${selectedTemplate}`}
          onBackClick={() => setSelectedTemplate(null)}
          style={{ backgroundColor: designSystem.colors.background.primary }}
        />

        {/* Floating action bar */}
        <Box
          className="fixed bottom-0 left-0 right-0 p-4 shrink-0 shadow-md flex gap-3 z-[100]"
          style={{ backgroundColor: "#ffffff" }}
        >
          <Button
            className="flex-1 rounded-xl font-semibold"
            variant="secondary"
            onClick={() => setSelectedTemplate(null)}
          >
            Hủy bỏ
          </Button>
          <Button
            className="flex-1 rounded-xl font-semibold flex justify-center items-center gap-2"
            style={{ backgroundColor: designSystem.colors.brand.primary }}
            onClick={handlePrint}
          >
            <RiDownload2Line size={18} />
            Lưu / In PDF
          </Button>
        </Box>

        <Box className="pb-24 pt-16 h-full overflow-y-auto">
          <PaperLayout>
            {selectedTemplate === 1 ? <FormTemplate1 /> : <FormTemplate2 />}
          </PaperLayout>
        </Box>
      </Page>
    );
  }

  return (
    <Page className="bg-[#f4f5f6]">
      <Header
        title="Biểu mẫu Đăng ký"
        showBackIcon={true}
        style={{ backgroundColor: designSystem.colors.background.primary }}
      />
      <Box className="p-4 pt-20">
        <Text className="text-[16px] font-bold mb-2">Chọn mẫu đơn đăng ký</Text>
        <Text className="text-[13px] text-gray-500 mb-6 leading-relaxed">
          Vui lòng chọn 1 trong 2 mẫu đơn dưới đây. Sau khi chọn, bạn có thể
          điền trực tiếp thông tin lên văn bản và lưu lại.
        </Text>

        <div className="flex flex-col gap-4">
          <div
            className="bg-white rounded-xl p-4 shadow-sm active:scale-95 transition-transform border border-gray-100 flex items-center gap-4 cursor-pointer"
            onClick={() => setSelectedTemplate(1)}
          >
            <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <RiFilePaper2Line size={24} />
            </div>
            <div>
              <Text className="font-bold text-[14px] text-gray-800">
                Mẫu đơn Cấp chứng chỉ
              </Text>
              <Text className="text-[12px] text-gray-500 line-clamp-2 mt-1">
                Phụ lục dùng cho hồ sơ xin cấp chứng chỉ môi giới BĐS chuẩn.
              </Text>
            </div>
          </div>

          <div
            className="bg-white rounded-xl p-4 shadow-sm active:scale-95 transition-transform border border-gray-100 flex items-center gap-4 cursor-pointer"
            onClick={() => setSelectedTemplate(2)}
          >
            <div className="w-12 h-12 rounded-full bg-green-50 text-green-600 flex items-center justify-center shrink-0">
              <RiFilePaper2Line size={24} />
            </div>
            <div>
              <Text className="font-bold text-[14px] text-gray-800">
                Mẫu đơn Sát hạch chung
              </Text>
              <Text className="text-[12px] text-gray-500 line-clamp-2 mt-1">
                Dùng theo mẫu văn bản quy định của kỳ thi Sát hạch.
              </Text>
            </div>
          </div>
        </div>
      </Box>
    </Page>
  );
};
