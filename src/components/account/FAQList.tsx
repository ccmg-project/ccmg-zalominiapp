import React, { useState } from "react";
import { Box, Text, Icon } from "zmp-ui";
import { t } from "@/i18n";

interface FAQItemProps {
  question: string;
  answer: string;
}

const FAQItem: React.FC<FAQItemProps> = ({ question, answer }) => {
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
          className={`text-[#2F5D8A] transition-transform duration-300 ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </Box>

      <Box
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          expanded ? "max-h-96 opacity-100 mt-3" : "max-h-0 opacity-0"
        }`}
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

const FAQList = () => {
  return (
    <Box className="mt-8">
      <Text.Title className="text-[#202244] font-bold text-base mb-4">
        {t("support.faq")}
      </Text.Title>
      <Box className="space-y-3">
        <FAQItem
          question={t("support.faq_1_question")}
          answer={t("support.faq_1_answer")}
        />
        <FAQItem
          question={t("support.faq_2_question")}
          answer={t("support.faq_2_answer")}
        />
        <FAQItem
          question={t("support.faq_3_question")}
          answer={t("support.faq_3_answer")}
        />
      </Box>
    </Box>
  );
};

export default FAQList;
