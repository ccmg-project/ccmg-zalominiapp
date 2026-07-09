import React, { useState } from "react";
import { Box } from "zmp-ui";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import { useImageViewer } from "@/hooks/useImageViewer";
import { SmoothImageViewer } from "@/components/common";
import { useNavigate } from "react-router-dom";
import { LeaderboardItem } from "@/api/rankingApi";
import { LeaderboardSlide } from "@/components/home";
import { useLeaderboard } from "@/hooks/useLeaderboard";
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
  topRankings?: LeaderboardItem[];
  loading?: boolean; // Thêm cờ quản lý trạng thái đang tải
  onActionClick?: (banner: Banner) => void;
}
/**
 * Component hiển thị danh sách banner/poster ở trang chủ
 * Sử dụng SmoothImageViewer cao cấp cho trải nghiệm zoom tối đa.
 */
const BannerSection: React.FC<BannerSectionProps> = ({
  data = [],
  topRankings,
  loading = false,
  onActionClick,
}) => {
  const navigate = useNavigate();

  const [loadedImages, setLoadedImages] = useState<
    Record<string | number, boolean>
  >({});
  const { openViewer, viewerProps } = useImageViewer();

  // Ghi nhận sự kiện khi ảnh banner tải xong
  const handleImageLoad = (id: string) => {
    setLoadedImages((prev) => ({ ...prev, [id]: true }));
  };

  // Click vào banner tĩnh để xem ảnh phóng to hoặc chạy hành động tương ứng
  const handleBannerClick = (index: number, banner: Banner) => {
    if (onActionClick) {
      onActionClick(banner);
    }
    openViewer(index);
  };

  const { leaderboard, loading: rankingsLoading } = useLeaderboard();

  if (!data || data.length === 0) {
    return null;
  }

  // Sử dụng dữ liệu thực tế được truyền vào hoặc bộ dữ liệu lấy từ hook
  const rankingsToShow =
    topRankings && topRankings.length > 0 ? topRankings : leaderboard.slice(0, 5);

  const viewerImages = data.map((item) => ({
    src: item.imageUrl,
    alt: item.title || "Banner Image",
  }));

  const hasRankings = true; // Luôn giữ slide bảng xếp hạng để tránh hiển thị slide banner trước khi call API
  const totalSlides = data.length + 1;

  // Điều hướng người dùng sang trang bảng xếp hạng chi tiết khi click
  const handleRedirect = () => {
    navigate("/leaderboard");
  };

  return (
    <Box className="mt-4 mx-4 rounded-[20px] overflow-hidden shadow-lg shadow-gray-200">
      <Swiper
        modules={[Autoplay, Pagination]}
        spaceBetween={0}
        slidesPerView={1}
        loop={totalSlides > 1}
        // autoplay={{
        //   delay: 5000,
        //   disableOnInteraction: false,
        // }}
        pagination={{ clickable: true }}
        className="w-full aspect-video h-auto banner-swiper-container"
      >
        {/* Slide 1: Bảng Xếp Hạng Top 5 */}
        {hasRankings && (
          <SwiperSlide key="leaderboard-ranking-slide">
            <LeaderboardSlide
              rankings={rankingsToShow}
              onRedirect={handleRedirect}
              loading={rankingsLoading}
            />
          </SwiperSlide>
        )}

        {/* Các Slide Banner Tĩnh thông thường */}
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
                  loading={index === 0 && !hasRankings ? "eager" : "lazy"}
                  onLoad={() => handleImageLoad(itemId)}
                />
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>

      <style>{`
        /* Loại bỏ hoàn toàn mask bao quanh, trả lại giao diện thanh thoát */
        .banner-swiper-container .swiper-pagination {
          background: transparent !important; 
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
          box-shadow: none !important;
          padding: 0 !important;
          
          bottom: 12px !important;
          width: auto !important;
          left: 50% !important;
          transform: translateX(-50%) !important;
          
          display: flex !important;
          align-items: center;
          justify-content: center;
          line-height: 0;
        }

        /* Chấm tĩnh: Trắng sữa trong suốt + Bóng đổ chống chìm */
        .banner-swiper-container .swiper-pagination-bullet {
          width: 6px;
          height: 6px;
          background-color: rgba(255, 255, 255, 0.8) !important; /* Trắng trong trẻo */
          opacity: 1;
          margin: 0 3.5px !important;
          transition: all 300ms cubic-bezier(0.4, 0, 0.2, 1);
          border-radius: 999px;
          
          /* Bóng đổ viền mảnh tự nhiên để nổi bật trên nền trắng */
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25); 
        }

        /* Thanh kẹo Active: Xanh thương hiệu (#2F5D8A) thuần khiết */
        .banner-swiper-container .swiper-pagination-bullet-active {
          width: 16px !important;
          background-color: #2F5D8A !important; /* 🌟 Xanh thương hiệu đồng bộ Bottom Nav */
          
          /* Loại bỏ viền trắng, chỉ giữ lại bóng đổ nổi khối nhẹ */
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35) !important;
        }
      `}</style>

      {/* Component hiển thị popup zoom siêu mượt mới */}
      <SmoothImageViewer {...viewerProps} images={viewerImages} />
    </Box>
  );
};

export default BannerSection;
