import React from "react";
import { Modal, Box, Text, Button, useSnackbar } from "zmp-ui";
import { useTranslation } from "@/i18n";
import { IoCopyOutline } from "react-icons/io5";

interface DonationModalProps {
  visible: boolean;
  onClose: () => void;
}

const DonationModal: React.FC<DonationModalProps> = ({ visible, onClose }) => {
  const { t } = useTranslation();
  const { openSnackbar } = useSnackbar();

  const handleCopyAccountNumber = () => {
    const accountNumber = t("home.donate.accountNumber");
    navigator.clipboard.writeText(accountNumber);
    openSnackbar({
      text: t("home.donate.copySuccess"),
      type: "success",
      duration: 2000,
    });
  };

  return (
    <Modal visible={visible} onClose={onClose} maskClosable title={t("home.donate.modalTitle")}>
      <Box className="p-2 flex flex-col items-center">
        {/* Lời cảm ơn */}
        <Text size="small" className="text-center text-gray-500 mb-6 italic">
          "{t("home.donate.thanks")}"
        </Text>

        {/* QR Code Placeholder */}
        <Box className="w-64 h-64 bg-gray-100 rounded-2xl mb-6 flex items-center justify-center border-2 border-dashed border-gray-300 relative overflow-hidden">
          {/* Thay thế src bằng URL thực tế nếu có */}
          <img 
            src="https://img.vietqr.io/image/MB-1234567890-compact2.jpg" 
            alt="QR Donate" 
            className="w-full h-full object-contain"
          />
          <Box className="absolute inset-0 bg-black/5 flex items-center justify-center pointer-events-none">
             <Text className="text-[10px] text-gray-400">Demo QR VietQR</Text>
          </Box>
        </Box>

        {/* Bank Details Card */}
        <Box className="w-full bg-[#F4F7F9] p-4 rounded-2xl border border-gray-100">
          <Text size="small" className="font-bold text-gray-400 uppercase tracking-wider mb-3 block">
            {t("home.donate.bankInfo")}
          </Text>
          
          <Box className="space-y-2">
            <Text className="font-bold text-gray-700">{t("home.donate.bankName")}</Text>
            <Text className="text-gray-600">{t("home.donate.accountName")}</Text>
            
            <Box className="flex items-center justify-between bg-white p-3 rounded-xl border border-blue-50 mt-2">
              <Box>
                <Text size="small" className="text-gray-400 block">{t("home.donate.accountNumber")}</Text>
                <Text className="font-lexend font-bold text-lg text-blue-600">
                   {t("home.donate.accountNumber")}
                </Text>
              </Box>
              <Button 
                variant="secondary" 
                size="small"
                onClick={handleCopyAccountNumber}
                className="!bg-blue-50 !text-blue-600 !rounded-lg border-none active:scale-95"
                icon={<IoCopyOutline />}
              />
            </Box>
          </Box>
        </Box>

        {/* Close Button */}
        <Button 
          fullWidth 
          variant="secondary" 
          onClick={onClose}
          className="mt-6 !rounded-2xl !text-gray-400 !bg-transparent border-none"
        >
          {t("common.cancel")}
        </Button>
      </Box>
    </Modal>
  );
};

export default DonationModal;
