import React, { useState } from "react";
import { Page, Box, Text, Icon, useNavigate } from "zmp-ui";
import {
  IoPerson,
  IoWallet,
  IoHammer,
  IoDocumentText,
  IoChatbubble,
  IoCall,
} from "react-icons/io5";

import { PageHeader } from "@/components/common";

interface TopicItemProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}

const TopicItem: React.FC<TopicItemProps> = ({ icon, label, onClick }) => (
  <Box
    className="bg-white rounded-2xl flex flex-col items-center justify-center px-[20px] py-6 shadow-sm active:opacity-70 transition-opacity cursor-pointer h-full"
    onClick={onClick}
  >
    <Box className="w-14 h-14 rounded-2xl bg-[#EEF4F7] flex items-center justify-center mb-3 text-[#4A708B] text-[25px]">
      {icon}
    </Box>
    <Text.Title
      size="small"
      className="font-semibold text-[#202244] text-center"
    >
      {label}
    </Text.Title>
  </Box>
);

const FAQItem = ({
  question,
  answer,
}: {
  question: string;
  answer: string;
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <Box
      className="bg-white p-4 rounded-2xl shadow-sm active:bg-gray-50 transition-all cursor-pointer overflow-hidden"
      onClick={() => setExpanded(!expanded)}
    >
      <Box className="flex items-center justify-between">
        <Text className="font-medium text-[#202244] text-[15px] font-lexend">
          {question}
        </Text>
        <Icon
          icon={expanded ? "zi-chevron-up" : "zi-chevron-down"}
          className={`text-[#2F5D8A] transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
        />
      </Box>

      <Box
        className={`overflow-hidden transition-all duration-300 ease-in-out ${expanded ? "max-h-96 opacity-100 mt-3" : "max-h-0 opacity-0"}`}
      >
        <Box className="pt-3 border-t border-gray-100">
          <Text className="text-gray-500 text-sm leading-relaxed text-justify font-lexend">
            {answer}
          </Text>
        </Box>
      </Box>
    </Box>
  );
};

const CustomerSupport = () => {
  const navigate = useNavigate();

  return (
    <Page className="bg-transparent relative flex flex-col h-screen">
      <PageHeader
        title="Chăm sóc khách hàng"
        showBackIcon
        onBackClick={() => navigate(-1)}
      />

      <Box className="bg-[#EEF5FA] flex-1 overflow-y-auto pt-16 pb-24 px-4">
        {/* Popular Topics */}
        <Box className="mt-2">
          <Text.Title className="text-[#202244] font-bold text-base mb-4">
            Chủ đề phổ biến
          </Text.Title>
          <Box className="grid grid-cols-2 gap-2">
            <TopicItem icon={<IoPerson />} label="Tài khoản" />
            <TopicItem icon={<IoWallet />} label="Thanh toán" />
            <TopicItem icon={<IoHammer />} label="Lỗi kỹ thuật" />
            <TopicItem icon={<IoDocumentText />} label="Hướng dẫn" />
          </Box>
        </Box>

        {/* Direct Contact */}
        <Box className="mt-8">
          <Text.Title className="text-[#202244] font-bold text-base mb-4">
            Liên hệ trực tiếp
          </Text.Title>
          <Box className="space-y-3">
            <Box
              className="bg-[#4A708B] text-white rounded-full py-4 px-6 flex items-center justify-center shadow-lg shadow-blue-100 active:opacity-90 transition-opacity cursor-pointer"
              onClick={() => {}}
            >
              <IoChatbubble className="mr-3 text-xl" />
              <Text className="font-semibold text-base">Gửi tin nhắn</Text>
            </Box>

            <Box
              className="bg-white text-[#4A708B] border border-[#4A708B] rounded-full py-4 px-6 flex items-center justify-center active:bg-blue-50 transition-colors cursor-pointer"
              onClick={() => {}}
            >
              <IoCall className="mr-3 text-xl" />
              <Text className="font-semibold text-base">Gọi hỗ trợ</Text>
            </Box>
          </Box>
        </Box>

        {/* FAQ */}
        <Box className="mt-8">
          <Text.Title className="text-[#202244] font-bold text-base mb-4">
            Câu hỏi thường gặp
          </Text.Title>
          <Box className="space-y-3">
            <FAQItem
              question="Làm thế nào để đổi mật khẩu?"
              answer="Bạn có thể thay đổi mật khẩu bằng cách truy cập vào Cài đặt > Tài khoản > Đổi mật khẩu. Nhập mật khẩu hiện tại và mật khẩu mới để hoàn tất."
            />
            <FAQItem
              question="Chính sách hoàn tiền là gì?"
              answer="Chúng tôi hỗ trợ hoàn tiền trong vòng 3 ngày kể từ khi thanh toán nếu phát sinh lỗi kỹ thuật từ phía hệ thống mà không thể khắc phục được."
            />
          </Box>
        </Box>
      </Box>
    </Page>
  );
};

export default CustomerSupport;
