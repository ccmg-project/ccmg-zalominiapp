import React, { useState } from "react";
import { Box } from "zmp-ui";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import { useImageViewer } from "@/hooks/useImageViewer";
import { SmoothImageViewer } from "@/components/common";
import "swiper/css";
import "swiper/css/pagination";

export interface Banner {
  // id?: string | number;
  _id?: string; // Hỗ trợ ID từ MongoDB
  imageUrl: string;
  title?: string;
  subtitle?: string;
  discount?: string;
  actionText?: string;
}

interface BannerSectionProps {
  data: Banner[];
  loading?: boolean; // Thêm cờ quản lý trạng thái đang tải
  onActionClick?: (banner: Banner) => void;
}

/**
 * Component hiển thị danh sách banner/poster ở trang chủ
 * Sử dụng SmoothImageViewer cao cấp cho trải nghiệm zoom tối đa.
 */
const BannerSection: React.FC<BannerSectionProps> = ({
  data = [],
  loading = false,
  onActionClick,
}) => {
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});
  const { openViewer, viewerProps } = useImageViewer();

  const handleImageLoad = (id: string) => {
    setLoadedImages((prev) => ({ ...prev, [id]: true }));
  };

  const handleBannerClick = (index: number, banner: Banner) => {
    if (onActionClick) {
      onActionClick(banner);
    }
    openViewer(index);
  };

  // 1. HIỂN THỊ SKELETON (KHUNG CHỜ) KHI ĐANG TẢI API ĐỂ CHỐNG GIẬT TRANG (CLS)
  if (loading) {
    return (
      <Box className="mt-4 mx-4 h-48 rounded-[20px] overflow-hidden shadow-lg shadow-gray-100 bg-gradient-to-r from-gray-50 via-gray-200 to-gray-50 animate-pulse relative">
        {/* Mô phỏng hiệu ứng sáng mờ nhẹ nhàng */}
        {/* <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-xs font-medium tracking-wider opacity-40">
          ĐANG TẢI BANNERS...
        </div> */}
      </Box>
    );
  }

  // Nếu không đang tải mà cũng không có dữ liệu thì ẩn hoàn toàn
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
          delay: 4000,
          disableOnInteraction: false,
        }}
        pagination={{ clickable: true }}
        className="w-full aspect-video h-auto"
      >
        {data.map((banner, index) => {
          // Phòng thủ an toàn: Nếu banner._id bị trống thì dùng chỉ số index để làm key, tránh trùng 'undefined'
          const itemId = banner._id || String(index);

          return (
            <SwiperSlide key={itemId}>
              <div
                className="relative w-full h-full bg-gray-100 overflow-hidden cursor-pointer"
                onClick={() => handleBannerClick(index, banner)}
              >
                {!loadedImages[itemId] && (
                  <div className="absolute inset-0 bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 animate-pulse" />
                )}

                <img
                  src={banner.imageUrl}
                  alt={banner.title || "Banner"}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 active:scale-95"
                  loading={index === 0 ? "eager" : "lazy"}
                  onLoad={() => handleImageLoad(itemId)}
                />
              </div>
            </SwiperSlide>
          );
        })}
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



