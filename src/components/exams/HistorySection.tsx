import { Box, Text } from "zmp-ui";

import { designSystem } from "@/constants/designSystem";
import { RiCheckLine, RiCloseLine } from "@remixicon/react";
import { t } from "@/i18n";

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
      className="p-4 rounded-xl flex items-center justify-between mb-4 last:mb-0 border cursor-pointer transition-colors"
      style={{
        backgroundColor: designSystem.colors.background.primary,
        boxShadow: designSystem.elevation.sm,
        borderColor: designSystem.colors.gray[100],
      }}
      onClick={() => onClick && onClick(id)}
    >
      <Box className="flex items-center gap-4">
        {/* Icon Box */}
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{
            backgroundColor: isPass
              ? designSystem.colors.brand.status.success.bg
              : designSystem.colors.brand.status.error.bg,
          }}
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: isPass
                ? designSystem.colors.brand.status.success.fill
                : designSystem.colors.brand.status.error.fill,
            }}
          >
            {isPass ? (
              <RiCheckLine size={20} style={{ color: designSystem.colors.text.white }} strokeWidth={3} />
            ) : (
              <RiCloseLine size={20} style={{ color: designSystem.colors.text.white }} strokeWidth={3} />
            )}
          </div>
        </div>

        {/* Info */}
        <Box>
          <Text
            className="font-medium text-sm mb-1"
            style={{ color: designSystem.colors.text.muted }}
          >
            {date}
          </Text>
          <Text.Title
            size="small"
            className="font-bold"
            style={{ color: designSystem.colors.text.primary }}
          >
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
      <Text.Title
        size="small"
        className="font-bold mb-3"
        style={{ color: designSystem.colors.text.primary }}
      >
        {t('history.title')}
      </Text.Title>
      <Box
        className="p-4 rounded-xl flex items-center justify-center"
        style={{
          backgroundColor: designSystem.colors.background.primary,
          color: designSystem.colors.text.muted,
        }}
      >
        <Text>{t('history.empty')}</Text>
      </Box>
      </Box>
    );
  }

  return (
    <Box className="px-4">
      <Text.Title
        size="small"
        className="font-bold mb-3"
        style={{ color: designSystem.colors.text.primary }}
      >
        {t('history.title')}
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
