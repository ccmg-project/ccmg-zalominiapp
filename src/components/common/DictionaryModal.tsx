import React, { useState, useEffect } from 'react';
import { Modal, Box, Text } from 'zmp-ui';
import { useAtom } from 'jotai';
import { dictionaryModalAtom } from '@/state/dictionaryState';

export interface DictSelection {
  term: string;
  definition: string;
}

const DictionaryModal: React.FC = () => {
  const [selectedDict, setSelectedDict] = useAtom(dictionaryModalAtom);
  const [cachedDict, setCachedDict] = useState<DictSelection | null>(null);

  // Lưu trữ data cũ để khi Modal đang chạy animation đóng (selectedDict = null), 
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
      title={cachedDict ? `Giải nghĩa: ${cachedDict.term}` : "Giải nghĩa"}
      actions={[
        {
          text: "Đóng",
          close: true,
          highLight: true,
          onClick: () => setSelectedDict(null)
        }
      ]}
    >
      <Box className="pt-2 pb-4 text-center">
        <Text className="text-base leading-relaxed text-gray-700">
          {cachedDict?.definition}
        </Text>
      </Box>
    </Modal>
  );
};

export default DictionaryModal;