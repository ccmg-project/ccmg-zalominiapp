import React from "react";
import { Box, Text } from "zmp-ui";
import { useParseText } from "@/hooks/useParseText";

export interface ExplanationProps {
  content?: string;
  title?: string;
}

const Explanation: React.FC<ExplanationProps> = ({
  content,
  title = "GIẢI THÍCH CHI TIẾT",
}) => {
  const { parseText } = useParseText();

  if (!content) return null;

  return (
    <Box className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
      <Text className="text-gray-500 text-xs mb-2 font-black uppercase tracking-wider">
        {title}
      </Text>
      <Text className="text-gray-700 text-sm whitespace-pre-line leading-relaxed italic">
        {parseText(content)}
      </Text>
    </Box>
  );
};

export default Explanation;
