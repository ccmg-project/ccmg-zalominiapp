import React from "react";
import { Box } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { Essay } from "@/types/Essay";
import { t } from "@/i18n";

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
      className="bg-white rounded-2xl p-5 mb-3 border border-transparent hover:border-[#C8D9E6] transition-all duration-200"
      style={{
        cursor: "pointer",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
      }}
    >
      <div className="flex flex-col gap-3">
        {/* Header: Badge & Category */}
        <div className="flex items-center justify-between">
          <div
            className="flex items-center justify-center w-8 h-8 rounded-lg font-bold text-sm"
            style={{
              backgroundColor: "#C8D9E6",
              color: "#1F2937",
            }}
          >
            {questionNumber}
          </div>
          <span
            className="text-[10px] font-bold px-2 py-1 rounded-lg uppercase tracking-wider border"
            style={{
              backgroundColor:
                essay.category === "CO_SO" ? "#E3F2FD" : "#F3E5F5",
              color: essay.category === "CO_SO" ? "#1565C0" : "#7B1FA2",
              borderColor: essay.category === "CO_SO" ? "#BBDEFB" : "#E1BEE7",
            }}
          >
            {t(`exams.tabs.${essay.category}`)}
          </span>
        </div>

        {/* Question Content */}
        <p className="text-gray-800 text-sm font-medium leading-relaxed line-clamp-3">
          {essay.content}
        </p>
      </div>
    </Box>
  );
};

export default EssayCard;
