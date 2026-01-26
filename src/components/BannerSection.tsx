import React from 'react';
import { Box } from 'zmp-ui';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';

export interface Banner {
  id: string | number;
  imageUrl: string;
  // Các field optional nếu bạn muốn hiển thị thêm text
  title?: string;
  subtitle?: string;
  discount?: string;
  actionText?: string;
}

interface BannerSectionProps {
  data: Banner[];
  onActionClick?: (banner: Banner) => void;
}

const BannerSection: React.FC<BannerSectionProps> = ({ 
  data = [], 
  onActionClick 
}) => {
  // 1. Kiểm tra: Nếu không có dữ liệu thì không render gì cả (hoặc render Skeleton)
  if (!data || data.length === 0) {
    return null; 
  }

  return (
    <Box className="mt-4 mx-4 rounded-[20px] overflow-hidden shadow-lg shadow-gray-200">
      <Swiper
        modules={[Autoplay, Pagination]}
        spaceBetween={0}
        slidesPerView={1}
        loop={true}
        autoplay={{
          delay: 3000,
          disableOnInteraction: false,
        }}
        pagination={{ clickable: true }}
        className="h-48 w-full"
      >
        {/* 2. Map trực tiếp từ props 'data' */}
        {data.map((banner) => (
          <SwiperSlide key={banner.id}>
            <div className="relative w-full h-full">
              <img 
                src={banner.imageUrl} 
                alt={banner.title || 'Banner'} 
                className="absolute inset-0 w-full h-full object-cover"
                onClick={() => onActionClick?.(banner)}
              />
              {/* Nếu bạn muốn hiển thị text đè lên ảnh thì thêm logic ở đây */}
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </Box>
  );
};

export default BannerSection;