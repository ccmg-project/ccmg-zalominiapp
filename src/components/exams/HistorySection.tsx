import React from "react";
import { Box, Text } from "zmp-ui";
import { Check, X } from "lucide-react";

interface HistoryItemProps {
  id: string; // Tích hợp id để dẫn tới trang chi tiết
  date: string;
  score: number;
  totalScore: number;
  result: "pass" | "fail";
  subjectCode?: string;
  onClick?: (id: string) => void;
}

const HistoryItem: React.FC<HistoryItemProps> = ({
  id,
  date,
  score,
  totalScore,
  result,
  onClick
}) => {
  const isPass = result === "pass";

  return (
    <Box
      className="bg-white p-4 rounded-xl flex items-center justify-between mb-4 last:mb-0 shadow-sm border border-gray-100 cursor-pointer active:bg-gray-50 transition-colors"
      onClick={() => onClick && onClick(id)}
    >
      <Box className="flex items-center gap-4">
        {/* Icon Box */}
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center ${isPass ? "bg-green-100" : "bg-red-100"
            }`}
        >
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center ${isPass ? "bg-green-500" : "bg-red-500"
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

export interface HistorySectionProps {
  historyData: HistoryItemProps[];
  onItemClick?: (id: string) => void;
}

const HistorySection: React.FC<HistorySectionProps> = ({ historyData, onItemClick }) => {
  if (!historyData || historyData.length === 0) {
    return (
      <Box className="px-4">
        <Text.Title size="small" className="font-bold text-slate-800 mb-3">
          Lịch sử làm bài
        </Text.Title>
        <Box className="bg-white p-4 rounded-xl flex items-center justify-center text-gray-400">
          <Text>Chưa có lịch sử làm bài</Text>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="px-4">
      <Text.Title size="small" className="font-bold text-slate-800 mb-3">
        Lịch sử làm bài
      </Text.Title>
      <Box>
        {historyData.map((item, index) => (
          <HistoryItem key={item.id || index.toString()} {...item} onClick={onItemClick} />
        ))}
      </Box>
    </Box>
  );
};

export default HistorySection;
