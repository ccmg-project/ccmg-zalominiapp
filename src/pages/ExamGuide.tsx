import React from "react";
import { Page, Box, Text, useNavigate } from "zmp-ui";
import { PageHeader } from "@/components/common";
import { t } from "@/i18n";
import { IoBook, IoCheckmarkCircle, IoTime, IoTrophy } from "react-icons/io5";
import { useScrollToTop } from "@/hooks/useScrollToTop";

const GuideStep = ({
  icon,
  step,
  title,
  description,
  isLast = false,
}: {
  icon: React.ReactNode;
  step: number;
  title: string;
  description: string;
  isLast?: boolean;
}) => {
  return (
    <Box className="flex relative pb-8">
      {!isLast && (
        <Box className="absolute left-[22px] top-12 bottom-0 w-0.5 bg-blue-100" />
      )}
      <Box className="mr-4 relative z-10">
        <Box className="w-12 h-12 rounded-full bg-blue-50 text-[#2F5D8A] flex items-center justify-center text-xl shadow-sm border-2 border-white">
          {icon}
        </Box>
        <Box className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#2F5D8A] text-white text-[10px] flex items-center justify-center font-bold">
          {step}
        </Box>
      </Box>
      <Box className="flex-1 bg-white p-4 rounded-xl shadow-sm border border-gray-50">
        <Text.Title size="small" className="font-bold text-[#202244] mb-1">
          {title}
        </Text.Title>
        <Text size="xSmall" className="text-gray-500 leading-relaxed">
          {description}
        </Text>
      </Box>
    </Box>
  );
};

const ExamGuide = () => {
  const navigate = useNavigate();
  const { scrollContainerRef, handleScroll } = useScrollToTop(200);

  return (
    <Page className="bg-[#EEF5FA] relative flex flex-col h-screen">
      <PageHeader
        title={t("support.exam_guide") || "Hướng dẫn thi"}
        showBackIcon
        onBackClick={() => navigate(-1)}
      />

      <Box
        ref={scrollContainerRef as any}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 py-20 no-scrollbar"
      >
        {/* Intro */}
        <Box className="mb-6 text-center">
          <Text.Title className="text-[#202244] font-bold text-lg mb-2">
            Quy trình làm bài thi
          </Text.Title>
          <Text className="text-gray-500 text-sm">
            4 bước đơn giản để hoàn thành bài thi hiệu quả
          </Text>
        </Box>

        {/* Steps */}
        <Box className="px-2 ">
          <GuideStep
            step={1}
            icon={<IoBook />}
            title="Chọn Đề Thi"
            description="Truy cập mục 'Bài thi' hoặc 'Ngân hàng câu hỏi' để chọn bộ đề phù hợp với nhu cầu ôn luyện của bạn."
          />
          <GuideStep
            step={2}
            icon={<IoTime />}
            title="Làm Bài"
            description="Trả lời các câu hỏi trong thời gian quy định. Bạn có thể đánh dấu các câu hỏi khó để xem lại sau."
          />
          <GuideStep
            step={3}
            icon={<IoCheckmarkCircle />}
            title="Nộp Bài"
            description="Kiểm tra kỹ lại các đáp án trước khi nhấn nút 'Nộp bài'. Hệ thống sẽ tự động chấm điểm."
          />
          <GuideStep
            step={3}
            icon={<IoTrophy />}
            title="Xem Kết Quả & Nhận Thông Báo"
            description="Xem điểm ngay trên App và nhận bản tóm tắt kết quả qua tin nhắn Zalo. Đừng quên 'Quan tâm OA' để kích hoạt tính năng gửi tin nhắn tự động này nhé!"
            isLast
          />
        </Box>
      </Box>
    </Page>
  );
};

export default ExamGuide;
