import React from "react";
import { useAtom } from "jotai";
import { dictionaryModalAtom } from "@/state/dictionaryState";
import { dictionaryApi } from "@/api/dictionaryApi";
import { t } from "@/i18n";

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

      // Using React.createElement ensures no JSX syntax errors in a plain .ts file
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

              // Show loading state first
              setSelectedDict({
                term,
                definition: t("common.loading"),
              });

              // Fetch real data
              const data = await dictionaryApi.getTermById(id);
              if (data) {
                setSelectedDict({
                  term: data.term,
                  definition: data.definition,
                });
              } else {
                setSelectedDict({
                  term,
                  definition: t("dictionary.notFound"),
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
