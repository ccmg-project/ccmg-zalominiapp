import React from "react";
import { useAtom } from "jotai";
import { dictionaryModalAtom } from "@/state/dictionaryState";

// Hardcoded dictionary data
const DICTIONARY_DATA: Record<string, { term: string; definition: string }> = {
  "69bcf1d730bcd770103c2614": {
    term: "khi tư vấn",
    definition:
      "Tư vấn bất động sản là hoạt động giải đáp, hướng dẫn, và cung cấp thông tin hữu ích về bất động sản cho khách hàng, giúp họ đưa ra quyết định đúng đắn.",
  },
};

export const useParseText = () => {
  const [selectedDict, setSelectedDict] = useAtom(dictionaryModalAtom);

  const parseText = (text?: string | null): React.ReactNode => {
    if (!text) return null;

    // Pattern to match {{term - id}}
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
      const dictInfo = DICTIONARY_DATA[id];

      // Using React.createElement ensures no JSX syntax errors in a plain .ts file
      parts.push(
        React.createElement(
          "span",
          {
            key: `dict-${id}-${match.index}`,
            className:
              "text-[#006AF5] font-semibold cursor-pointer underline decoration-dashed underline-offset-2",
            onClick: (e: React.MouseEvent) => {
              e.stopPropagation();
              e.preventDefault();
              if (dictInfo) {
                setSelectedDict({ term, definition: dictInfo.definition });
              } else {
                setSelectedDict({
                  term,
                  definition: "Nội dung giải nghĩa đang được cập nhật...",
                });
              }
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
