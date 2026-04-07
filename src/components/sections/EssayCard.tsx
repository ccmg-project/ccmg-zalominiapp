import React from "react";
import { Box } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { Essay } from "@/types/Essay";
import { t } from "@/i18n";
import { designSystem } from "@/constants/designSystem";

interface EssayCardProps {
  essay: Essay;
  questionNumber: number;
}

const EssayCard: React.FC<EssayCardProps> = ({ essay, questionNumber }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/essay/${essay.id}`);
  };

  return (
    <Box
      onClick={handleClick}
      className="tour-essay-item bg-white rounded-2xl p-5 mb-3 border border-transparent transition-all duration-200"
      style={{
        cursor: "pointer",
        boxShadow: designSystem.colors.brand.card.shadow,
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.borderColor = designSystem.colors.brand.accent)
      }
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = "transparent")}
    >
      <div className="flex flex-col gap-3">
        {/* Header: Badge & Category */}
        <div className="flex items-center justify-between">
          <div
            className="flex items-center justify-center w-8 h-8 rounded-lg font-bold text-sm"
            style={{
              backgroundColor: designSystem.colors.brand.accent,
              color: designSystem.colors.brand.primary,
            }}
          >
            {questionNumber}
          </div>
          <span
            className="text-[10px] font-bold px-2 py-1 rounded-lg uppercase tracking-wider border"
            style={{
              backgroundColor:
                essay.category === "CO_SO"
                  ? designSystem.colors.brand.categories.co_so.bg
                  : designSystem.colors.brand.categories.professional.bg,
              color:
                essay.category === "CO_SO"
                  ? designSystem.colors.brand.categories.co_so.text
                  : designSystem.colors.brand.categories.professional.text,
              borderColor:
                essay.category === "CO_SO"
                  ? designSystem.colors.brand.categories.co_so.border
                  : designSystem.colors.brand.categories.professional.border,
            }}
          >
            {t(`exams.tabs.${essay.category}`)}
          </span>
        </div>

        {/* Question Content */}
        <p
          className="font-medium leading-relaxed line-clamp-3"
          style={{
            color: designSystem.colors.gray[800],
            fontSize: designSystem.typography.bodySm.fontSize,
          }}
        >
          {essay.content}
        </p>
      </div>
    </Box>
  );
};

export default EssayCard;
