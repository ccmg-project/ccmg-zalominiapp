import React, { useState } from "react";
import { Box, Text} from "zmp-ui";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";
import { RiArrowUpSLine } from "@remixicon/react";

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
        <Text
          className="font-medium font-lexend"
          style={{
            fontSize: designSystem.typography.body.fontSize,
            color: designSystem.colors.brand.primary,
          }}
        >
          {question}
        </Text>
        <span
          style={{
            color: designSystem.colors.bottomNav.selectedIcon,
          }}
          className={`transition-transform duration-300 ${
            expanded ? "rotate-180" : ""
          }`}
        >
          <RiArrowUpSLine size={24} />
        </span>
      </Box>

      <Box
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          expanded ? "max-h-96 opacity-100 mt-3" : "max-h-0 opacity-0"
        }`}
      >
        <Box
          className="pt-3 border-t"
          style={{ borderColor: designSystem.colors.gray[100] }}
        >
          <Text
            className="leading-relaxed text-justify font-lexend"
            style={{
              fontSize: designSystem.typography.bodySm.fontSize,
              color: designSystem.colors.text.secondary,
            }}
          >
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
      <Text.Title
        className="font-bold text-base mb-4 font-lexend"
        style={{ color: designSystem.colors.brand.primary }}
      >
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
