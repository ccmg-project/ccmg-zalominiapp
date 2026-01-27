import React from 'react';
import { Box, Text } from 'zmp-ui';
import { AiFillNotification } from "react-icons/ai";

export interface AnnouncementData {
  id: string | number;
  message: string;
  actionText?: string;
  onActionClick?: () => void;
}

interface AnnouncementBarProps {
  data: AnnouncementData[];
}

const AnnouncementBar: React.FC<AnnouncementBarProps> = ({ data = [] }) => {
  if (data.length === 0) return null;

  // Hàm render item để tránh viết lặp lại code
  const renderItems = () => (
    <>
      {data.map((item, index) => (
        <span key={`${item.id}-${index}`} className="inline-flex items-center mx-6">
          <Text className="text-[13px] text-gray-800 inline whitespace-nowrap">
            {item.message}
            {item.actionText && (
              <span 
                className="text-blue-600 font-bold underline cursor-pointer active:opacity-70 ml-1"
                onClick={(e) => {
                  e.stopPropagation(); 
                  item.onActionClick?.();
                }}
              >
                 {item.actionText}
              </span>
            )}
          </Text>

          {/* Dấu gạch đứng ngăn cách */}
          <span className="text-gray-400 ml-6">|</span>
        </span>
      ))}
    </>
  );

  return (
    <Box className="bg-[#FFF0D6] py-2 px-4 flex items-center shadow-sm h-[40px] mx-4 my-2">
      
      {/* 1. Phần Icon (Cố định) */}
      <div className="shrink-0 mr-3 flex items-center border-r border-orange-300 pr-3 z-10 relative bg-[#FFF0D6]">
        <AiFillNotification 
          size={20} 
          className="text-orange-600 animate-pulse" 
        />
      </div>

      {/* 2. Container BỌC ngoài */}
      <div className="flex-1 overflow-hidden whitespace-nowrap relative h-full flex items-center">
        
        {/* 3. Phần chữ chạy: Render 2 lần nội dung */}
        <div className="animate-marquee">
          
          {/* Lần 1: Danh sách gốc */}
          {renderItems()}
          
          {/* Lần 2: Bản sao (Clone) để nối đuôi tạo vòng lặp */}
          {renderItems()}

        </div>
        
      </div>

    </Box>
  );
};

export default AnnouncementBar;