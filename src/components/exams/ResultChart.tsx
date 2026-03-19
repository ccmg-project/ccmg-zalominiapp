import React from "react";
import { Box, Text } from "zmp-ui";
import { PieChart, Pie, Cell } from "recharts";
import { t } from "@/i18n";
import { designSystem } from "@/constants/designSystem";

const getMessage = (pct: number) => {
  if (pct >= 90) return t("quiz.result.messages.excellent");
  if (pct >= 70) return t("quiz.result.messages.great");
  if (pct >= 50) return t("quiz.result.messages.good");
  return t("quiz.result.messages.needsEffort");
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
        <PieChart
          width={200}
          height={200}
          style={{ pointerEvents: "none", outline: "none" }} // tắt focus ring của SVG
        >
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
            isAnimationActive={false}
            activeShape={() => <></>} // tắt active sector khi click
            tabIndex={-1} // không nhận focus bàn phím
          >
            <Cell fill={designSystem.colors.brand.answer.selectedBorder} />
            <Cell fill={designSystem.colors.brand.accent} />
          </Pie>
        </PieChart>

        {/* Center label */}
        <Box className="absolute flex flex-col items-center">
          <Text
            className="font-bold leading-none"
            style={{
              fontSize: "32px",
              color: designSystem.colors.text.primary,
            }}
          >
            {scoreOutOf10}
            <span
              style={{
                fontSize: designSystem.typography.heading.fontSize,
                color: designSystem.colors.text.muted,
              }}
            >
              /10
            </span>
          </Text>
          <Text
            className="font-semibold mt-1"
            style={{ fontSize: designSystem.typography.body.fontSize, color }}
          >
            {label}
          </Text>
        </Box>
      </Box>

      {/* Motivational message */}
      <Text
        className="text-center mt-3"
        style={{
          fontSize: designSystem.typography.bodySm.fontSize,
          color: designSystem.colors.text.muted,
          maxWidth: "260px",
        }}
      >
        {getMessage(percentage)}
      </Text>
    </Box>
  );
};
