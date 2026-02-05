import React from "react";
import { Box, Text } from "zmp-ui";
import { AiFillNotification } from "react-icons/ai";
import api from "zmp-sdk";
import { Announcement } from "@/types/Announcement";

import { t } from "@/i18n";

interface AnnouncementBarProps {
  data: Announcement[];
}

const AnnouncementBar: React.FC<AnnouncementBarProps> = ({ data = [] }) => {
  if (data.length === 0) return null;

  const handleAction = (item: Announcement) => {
    if (item.onActionClick) {
      item.onActionClick();
    } else if (item.targetUrl) {
      api.openWebview({
        url: item.targetUrl,
        config: { style: "bottomSheet" },
        fail: (err: unknown) => {
          console.error("Lỗi:", err);
        },
      });
    }
  };

  const renderItems = () => (
    <div className="flex items-center">
      {data.map((item, index) => (
        <span
          key={`${item.id}-${index}`}
          className="inline-flex items-center px-6"
        >
          <Text className="text-[13px] text-gray-800 whitespace-nowrap">
            {item.title}
            {(item.actionText || item.targetUrl) && (
              <span
                className="text-blue-600 font-bold underline cursor-pointer ml-2"
                onClick={(e) => {
                  e.stopPropagation();
                  handleAction(item);
                }}
              >
                {item.actionText || t("common.viewNow")}
              </span>
            )}
          </Text>
          <span className="text-gray-400 ml-12">|</span>
        </span>
      ))}
    </div>
  );
  return (
    <Box className="bg-[#FFF0D6] flex items-center shadow-sm h-[40px] mx-4 my-2 rounded-lg overflow-hidden border border-orange-100">
      <div className="shrink-0 h-full px-3 flex items-center border-r border-orange-200 z-10 bg-[#FFF0D6]">
        <AiFillNotification
          size={18}
          className="text-orange-600 animate-pulse"
        />
      </div>

      <div className="flex-1 overflow-hidden relative">
        <div className="animate-marquee flex items-center">
          {renderItems()}
          {renderItems()}
        </div>
      </div>
    </Box>
  );
};

export default AnnouncementBar;
