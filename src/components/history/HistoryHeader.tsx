import React from "react";
import { useNavigate } from "react-router";
import { Text, Box, Icon } from "zmp-ui";
import { t } from "@/i18n";

interface HistoryHeaderProps {
  title?: string;
  showBack?: boolean;
  right?: React.ReactNode;
  onBack?: () => void;
  paddingTop?: string;
}

const HistoryHeader: React.FC<HistoryHeaderProps> = ({
  title = t("history.detailTitle"),
  showBack = true,
  right,
  onBack,
  paddingTop,
}) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <header className="w-full">
      <Box
        className="sticky top-0 left-0 right-0 bg-white z-[999] flex items-center border-b border-gray-100"
        style={{
          // Tổng chiều cao bao gồm Safe Area + khoảng cách bạn muốn kéo xuống
          height: "calc(env(safe-area-inset-top) + 130px)",
          paddingBottom: "10px", // Khoảng cách từ nội dung xuống đường kẻ ngang
        }}
      >
        {/* Container chứa nội dung căn chỉnh linh hoạt */}
        <div className="w-full flex items-center px-4 space-x-2">
          {/* Cánh trái: Nút Back */}
          {showBack && (
            <div
              className="z-10 p-2 -ml-2 active:opacity-60 transition-opacity cursor-pointer flex items-center justify-center shrink-0"
              onClick={handleBack}
              style={{ minWidth: "40px", minHeight: "40px" }}
            >
              <Icon
                icon="zi-arrow-left"
                className="text-gray-800"
                style={{ fontSize: "24px" }}
              />
            </div>
          )}

          <Text className="font-bold text-lg text-[#111827] truncate flex-1">
            {title}
          </Text>

          {right && (
            <div className="flex items-center justify-center shrink-0 pl-2">
              {right}
            </div>
          )}
        </div>
      </Box>
    </header>
  );
};

export default HistoryHeader;
