import React from "react";
import { Page, Box, Text, useNavigate } from "zmp-ui";
import { PageHeader } from "@/components/common";
import { t } from "@/i18n";

import { useScrollToTop } from "@/hooks/useScrollToTop";
import { RiBookLine, RiCheckboxCircleLine, RiTimeLine, RiTrophyLine } from "@remixicon/react";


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
        className="flex-1 overflow-y-auto px-4 pt-4 pb-20 no-scrollbar"
      >
        {/* Intro */}
        <Box className="mb-6 text-center">
          <Text.Title className="text-[#202244] font-bold text-lg mb-2">
            {t("exam_guide.process_title")}
          </Text.Title>
          <Text className="text-gray-500 text-sm">
            {t("exam_guide.process_desc")}
          </Text>
        </Box>

        {/* Steps */}
        <Box className="px-2 ">
          <GuideStep
            step={1}
            icon={<RiBookLine />}
            title={t("exam_guide.steps.step1.title")}
            description={t("exam_guide.steps.step1.desc")}
          />
          <GuideStep
            step={2}
            icon={<RiTimeLine />}
            title={t("exam_guide.steps.step2.title")}
            description={t("exam_guide.steps.step2.desc")}
          />
          <GuideStep
            step={3}
            icon={<RiCheckboxCircleLine />}
            title={t("exam_guide.steps.step3.title")}
            description={t("exam_guide.steps.step3.desc")}
          />
          <GuideStep
            step={4}
            icon={<RiTrophyLine />}
            title={t("exam_guide.steps.step4.title")}
            description={t("exam_guide.steps.step4.desc")}
            isLast
          />
        </Box>
      </Box>
    </Page>
  );
};

export default ExamGuide;
