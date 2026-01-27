import React from 'react';
import { Box, Text } from 'zmp-ui';
import { AiOutlineMenu } from "react-icons/ai";


interface HomeHeaderProps {
  userName?: string;
  onMenuClick: () => void;
}

const HomeHeader: React.FC<HomeHeaderProps> = ({ userName = 'Bạn', onMenuClick }) => {
  return (
    <Box className="bg-[#D4EAFA] px-4 pt-14 pb-6 sticky top-0 z-50">
      {/* Container chính dùng flex-row để xếp Icon và Text ngang hàng */}
      <Box className="flex items-start gap-7">
        
        <Box className="mt-4" onClick={onMenuClick}>
          <AiOutlineMenu className="text-black cursor-pointer" size={25}/>
        </Box>

        <Box className="flex-1">
          <Text.Title size="large" className="font-bold text-xl leading-none mb-1">
            Chào, {userName}
          </Text.Title>
          <Text className="font-bold text-[#6B7C8A] text-[13px] leading-snug">
            Bạn muốn học gì vào hôm nay? <br /> Hãy xem ở phía dưới
          </Text>
        </Box>

      </Box>
    </Box>
  );
};

export default HomeHeader;