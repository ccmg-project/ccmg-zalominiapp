import React from "react";
import { useDictionary } from "./useDictionary";

// Hook phân tích văn bản để tìm kiếm và gắn link cho thuật ngữ từ điển
export const useParseText = () => {
  const { showDetailTerm, selectedDict, setSelectedDict } = useDictionary(false);

  const parseText = (text?: string | null): React.ReactNode => {
    if (!text) return null;

    // Pattern để khớp định dạng {{term - id}}
    const regex = /\{\{(.*?)\s*-\s*([a-fA-F0-9]{24})\}\}/g;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;

    let match;
    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }

      const term = match[1];
      const id = match[2];

      // Sử dụng React.createElement để tránh lỗi cú pháp JSX trong file .ts thuần
      parts.push(
        React.createElement(
          "span",
          {
            key: `dict-${id}-${match.index}`,
            className:
              "text-[#006AF5] font-semibold cursor-pointer underline decoration-dashed underline-offset-2",
            onClick: async (e: React.MouseEvent) => {
              e.stopPropagation();
              e.preventDefault();
              await showDetailTerm(id, term);
            },
          },
          term
        )
      );

      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts;
  };

  return { parseText, selectedDict, setSelectedDict };
};
