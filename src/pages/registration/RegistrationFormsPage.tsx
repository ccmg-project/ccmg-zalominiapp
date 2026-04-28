import React, { useState } from "react";
import { Page, Box, Header, Button, useSnackbar, useNavigate } from "zmp-ui";
import { designSystem } from "@/constants/designSystem";

import { PaperLayout } from "@/components/registration/PaperLayout";
import { FormTemplate1 } from "@/components/registration/FormTemplate1";
import { downloadFile } from "zmp-sdk/apis";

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

export const RegistrationFormsPage: React.FC = () => {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const [formData, setFormData] = useState<RegistrationFormData>(
    defaultRegistrationData,
  );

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
    } catch (error) {
      openSnackbar({
        text: "Tải file thất bại!",
        type: "error",
        duration: 3000,
      });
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
        >
          <div className="flex items-center justify-center gap-2">
            <RiDownload2Line size={18} />
            <span>In PDF</span>
          </div>
        </Button>
      </Box>
    </Page>
  );
};
