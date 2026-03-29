import React from "react";
import { Modal, Box, Text, Button } from "zmp-ui";
import { useTranslation } from "@/i18n";
import {
  IoCopyOutline,
  IoBusinessOutline,
  IoPersonOutline,
  IoCardOutline,
} from "react-icons/io5";
import { copyToClipboard } from "@/utils/copyToClipboard";


interface DonationModalProps {
  visible: boolean;
  onClose: () => void;
}

const ACCOUNT_NUMBER = "0319002594";

const DonationModal: React.FC<DonationModalProps> = ({ visible, onClose }) => {
  const { t } = useTranslation();

  const handleCopyAccountNumber = async () => {
    await copyToClipboard(ACCOUNT_NUMBER);
  };

  return (
    <Modal
      className="donation-modal"
      visible={visible}
      onClose={onClose}
      maskClosable
      title={t("home.donate.modalTitle")}
    >
      <Box className="p-0 flex flex-col items-center">
        {/* Lời cảm ơn */}
        <Text
          size="small"
          className="text-center text-gray-500 mb-4 italic px-4"
        >
          "{t("home.donate.thanks")}"
        </Text>

        {/* QR Code Placeholder */}
        <Box className="w-48 h-48 bg-gray-100 rounded-2xl mb-4 flex items-center justify-center border-2 border-dashed border-gray-300 relative overflow-hidden">
          <img
            src={"https://res.cloudinary.com/dy8znt0yy/image/upload/v1774753861/payment-qr_buglrw_yeq5ac.png"}
            alt="QR Donate"
            className="w-full h-full object-contain"
          />
        </Box>

        <Box className="w-full space-y-2">
          {/* Bank Row */}
          <Box className="flex items-center gap-3 bg-gray-50 p-3 rounded-2xl border border-gray-100">
            <Box className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-blue-500">
              <IoBusinessOutline size={20} />
            </Box>
            <Box className="flex-1">
              <Text className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">
                {t("home.donate.bankName")}
              </Text>
              <Text className="text-sm font-bold text-gray-700">VP BANK</Text>
            </Box>
          </Box>

          {/* Account Name Row */}
          <Box className="flex items-center gap-3 bg-gray-50 p-3 rounded-2xl border border-gray-100">
            <Box className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-blue-500">
              <IoPersonOutline size={20} />
            </Box>
            <Box className="flex-1">
              <Text className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">
                {t("home.donate.accountName")}
              </Text>
              <Text className="text-sm font-bold text-gray-700 uppercase">
                CT TNHH AUTOMATION LAND
              </Text>
            </Box>
          </Box>

          {/* Account Number Row */}
          <Box
            className="flex items-center gap-3 bg-blue-50/50 p-3 rounded-2xl border border-blue-100 cursor-pointer active:scale-[0.98] transition-all"
            onClick={handleCopyAccountNumber}
          >
            <Box className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-blue-600">
              <IoCardOutline size={20} />
            </Box>
            <Box className="flex-1">
              <Text className="text-[10px] text-blue-400 uppercase font-bold tracking-wider">
                {t("home.donate.accountNumber")}
              </Text>
              <Text className="text-lg font-lexend font-bold text-blue-600 tracking-wider">
                {ACCOUNT_NUMBER}
              </Text>
            </Box>
            <Box className="bg-blue-600 text-white p-2 rounded-xl shadow-sm">
              <IoCopyOutline size={16} />
            </Box>
          </Box>
        </Box>

        {/* Close Button */}
        <Button
          fullWidth
          variant="secondary"
          onClick={onClose}
          className="mt-4 !rounded-2xl !text-gray-400 !bg-transparent border-none active:text-gray-600 transition-colors"
        >
          {t("common.cancel")}
        </Button>
      </Box>
    </Modal>
  );
};

export default DonationModal;
