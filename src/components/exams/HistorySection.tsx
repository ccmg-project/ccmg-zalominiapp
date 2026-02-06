import React from "react";
import { Box, Text } from "zmp-ui";
import { Check, X } from "lucide-react";

interface HistoryItemProps {
  date: string;
  score: number;
  totalScore: number;
  result: "pass" | "fail";
  subjectCode?: string;
}

const HistoryItem: React.FC<HistoryItemProps> = ({
  date,
  score,
  totalScore,
  result,
}) => {
  const isPass = result === "pass";

  return (
    <Box className="bg-white p-4 rounded-xl flex items-center justify-between mb-4 last:mb-0 shadow-sm border border-gray-100">
      <Box className="flex items-center gap-4">
        {/* Icon Box */}
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            isPass ? "bg-green-100" : "bg-red-100"
          }`}
        >
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center ${
              isPass ? "bg-green-500" : "bg-red-500"
            }`}
          >
            {isPass ? (
              <Check size={20} className="text-white" strokeWidth={3} />
            ) : (
              <X size={20} className="text-white" strokeWidth={3} />
            )}
          </div>
        </div>

        {/* Info */}
        <Box>
          <Text className="text-gray-500 font-medium text-sm mb-1">{date}</Text>
          <Text.Title size="small" className="font-bold text-slate-800">
            Điểm : {score}/{totalScore}
          </Text.Title>
        </Box>
      </Box>
    </Box>
  );
};

const HistorySection = () => {
  const mockHistoryData: HistoryItemProps[] = [
    {
      date: "15/12/2025",
      score: 9,
      totalScore: 10,
      result: "pass",
    },
    {
      date: "10/12/2025",
      score: 1,
      totalScore: 10,
      result: "fail",
    },
    {
      date: "15/12/2025",
      score: 9,
      totalScore: 10,
      result: "pass",
    },
    {
      date: "10/12/2025",
      score: 1,
      totalScore: 10,
      result: "fail",
    },
  ];

  return (
    <Box className="px-4">
      <Text.Title size="small" className="font-bold text-slate-800 mb-3">
        Lịch sử làm bài
      </Text.Title>
      <Box>
        {mockHistoryData.map((item, index) => (
          <HistoryItem key={index} {...item} />
        ))}
      </Box>
    </Box>
  );
};

export default HistorySection;
