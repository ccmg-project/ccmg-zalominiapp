import React, { useState, useEffect } from "react";
import { Modal, Box, Text } from "zmp-ui";
import { useAtom } from "jotai";
import { dictionaryModalAtom } from "@/state/dictionaryState";
import { t } from "@/i18n";
import { useParseText } from "@/hooks/useParseText";

export interface DictSelection {
  term: string;
  definition: string;
}

const DictionaryModal: React.FC = () => {
  const [selectedDict, setSelectedDict] = useAtom(dictionaryModalAtom);
  const [cachedDict, setCachedDict] = useState<DictSelection | null>(null);
  const { parseText } = useParseText();

  // UI bên trong không bị biến mất đột ngột gây giật khung hình.
  useEffect(() => {
    if (selectedDict) {
      setCachedDict(selectedDict);
    }
  }, [selectedDict]);

  return (
    <Modal
      visible={!!selectedDict}
      onClose={() => setSelectedDict(null)}
      title={
        cachedDict
          ? `${t("dictionary.termPrefix")}${cachedDict.term}`
          : t("dictionary.title")
      }
      actions={[
        {
          text: t("common.close"),
          close: true,
          highLight: true,
          onClick: () => setSelectedDict(null),
        },
      ]}
    >
      <Box className="max-h-[50vh] overflow-y-auto pt-2 pb-4">
        {cachedDict && (
          <Text className="text-gray-700 text-[14px] whitespace-pre-line leading-relaxed italic">
            {parseText(cachedDict.definition)}
          </Text>
        )}
      </Box>
    </Modal>
  );
};

export default DictionaryModal;