import React from "react";
import { Box, Text } from "zmp-ui";
import { PieChart, Pie, Cell } from "recharts";

const getMessage = (pct: number) => {
  if (pct >= 90) return "Bạn đã đạt kết quả xuất sắc! Tiếp tục phát huy nhé!";
  if (pct >= 70) return "Bạn đã làm bài rất tốt! Hãy cố gắng thêm nữa nhé!";
  if (pct >= 50) return "Kết quả khá tốt! Ôn luyện thêm để cải thiện nhé!";
  return "Hãy ôn tập thêm và thử lại nhé! Bạn làm được!";
};

interface ResultChartProps {
  scoreOutOf10: string;
  label: string;
  percentage: number;
  color: string;
}

export const ResultChart: React.FC<ResultChartProps> = ({
  scoreOutOf10,
  label,
  percentage,
  color,
}) => {
  const chartData = [{ value: percentage }, { value: 100 - percentage }];

  return (
    <Box className="flex flex-col items-center pt-6 pb-4 px-4">
      <Box className="relative flex items-center justify-center">
        <PieChart width={200} height={200}>
          <Pie
            data={chartData}
            cx={95}
            cy={95}
            startAngle={90}
            endAngle={-270}
            innerRadius={68}
            outerRadius={88}
            dataKey="value"
            strokeWidth={0}
          >
            <Cell fill="#1E3A8A" />
            <Cell fill="#C8D9E6" />
          </Pie>
        </PieChart>

        {/* Center label */}
        <Box className="absolute flex flex-col items-center">
          <Text
            className="font-bold leading-none"
            style={{ fontSize: "32px", color: "#1F2937" }}
          >
            {scoreOutOf10}
            <span style={{ fontSize: "18px", color: "#6B7280" }}>/10</span>
          </Text>
          <Text
            className="font-semibold mt-1"
            style={{ fontSize: "15px", color }}
          >
            {label}
          </Text>
        </Box>
      </Box>

      {/* Motivational message */}
      <Text
        className="text-center mt-3"
        style={{ fontSize: "14px", color: "#6B7280", maxWidth: "260px" }}
      >
        {getMessage(percentage)}
      </Text>
    </Box>
  );
};

