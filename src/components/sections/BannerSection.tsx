import React, { useState } from "react";
import { Box } from "zmp-ui";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import { useImageViewer } from "@/hooks/useImageViewer";
import { SmoothImageViewer } from "@/components/common";
import "swiper/css";
import "swiper/css/pagination";

export interface Banner {
  id: string | number;
  imageUrl: string;
  title?: string;
  subtitle?: string;
  discount?: string;
  actionText?: string;
}

interface BannerSectionProps {
  data: Banner[];
  onActionClick?: (banner: Banner) => void;
}

/**
 * Component hiển thị danh sách banner/poster ở trang chủ
 * Sử dụng SmoothImageViewer cao cấp cho trải nghiệm zoom tối đa.
 */
const BannerSection: React.FC<BannerSectionProps> = ({
  data = [],
  onActionClick,
}) => {
  const [loadedImages, setLoadedImages] = useState<Record<string | number, boolean>>({});
  const { openViewer, viewerProps } = useImageViewer();

  const handleImageLoad = (id: string | number) => {
    setLoadedImages((prev) => ({ ...prev, [id]: true }));
  };

  const handleBannerClick = (index: number, banner: Banner) => {
    if (onActionClick) {
      onActionClick(banner);
    }
    openViewer(index);
  };


  if (!data || data.length === 0) {
    return null;
  }

  const viewerImages = data.map((item) => ({
    src: item.imageUrl,
    alt: item.title || "Banner Image",
  }));

  return (
    <Box className="mt-4 mx-4 rounded-[20px] overflow-hidden shadow-lg shadow-gray-200">
      <Swiper
        modules={[Autoplay, Pagination]}
        spaceBetween={0}
        slidesPerView={1}
        loop={data.length > 1}
        autoplay={{
          delay: 3000,
          disableOnInteraction: false,
        }}
        pagination={{ clickable: true }}
        className="w-full aspect-video h-auto"
      >
        {data.map((banner, index) => (
          <SwiperSlide key={banner.id}>
            <div
              className="relative w-full h-full bg-gray-100 overflow-hidden cursor-pointer"
              onClick={() => handleBannerClick(index, banner)}
            >
              {!loadedImages[banner.id] && (
                <div className="absolute inset-0 bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 animate-pulse" />
              )}

              <img
                src={banner.imageUrl}
                alt={banner.title || "Banner"}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 active:scale-95"
                loading={index === 0 ? "eager" : "lazy"}
                onLoad={() => handleImageLoad(banner.id)}
              />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Component hiển thị popup zoom siêu mượt mới */}
      <SmoothImageViewer
        {...viewerProps}
        images={viewerImages}
      />
    </Box>
  );
};

export default BannerSection;



