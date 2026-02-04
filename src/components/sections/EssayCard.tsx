import React from "react";
import { Box } from "zmp-ui";
import { useNavigate } from "react-router-dom";
import { Essay } from "@/types/Essay";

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
            className="text-xs font-medium px-2 py-1 rounded-full"
            style={{
              backgroundColor: "#F3F4F6",
              color: "#6B7280",
            }}
          >
            {essay.category}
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
