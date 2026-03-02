import React, { useRef } from "react";
import { Box, Text } from "zmp-ui";
import { AiFillNotification } from "react-icons/ai";
import api from "zmp-sdk";
import { Announcement } from "@/types/Announcement";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { t } from "@/i18n";

interface AnnouncementBarProps {
  data: Announcement[];
}

const AnnouncementBar: React.FC<AnnouncementBarProps> = ({ data = [] }) => {
  const swiperRef = useRef<SwiperType | null>(null);

  if (data.length === 0) return null;

  const slides = [...data, ...data, ...data, ...data];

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

  return (
    <Box className="bg-[#FFF0D6] flex items-center shadow-sm h-[40px] mx-4 my-2 rounded-lg overflow-hidden border border-orange-100">
      {/* Icon cố định bên trái */}
      <div className="shrink-0 h-full px-3 flex items-center border-r border-orange-200 z-10 bg-[#FFF0D6]">
        <AiFillNotification
          size={18}
          className="text-orange-600 animate-pulse"
        />
      </div>

      {/* Swiper cuộn liên tục */}
      <div className="flex-1 overflow-hidden">
        <Swiper
          modules={[Autoplay]}
          slidesPerView="auto"
          loop={true}
          speed={5000}
          autoplay={{
            delay: 0,
            disableOnInteraction: false,
          }}
          allowTouchMove={true}
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          // KHI CHẠM: Dùng hàm này để ngắt CSS Transition
          onTouchStart={(swiper) => {
            console.log("⏸️ Force Pause: Đang dừng...");
            const wrapper = swiper.wrapperEl;
            const transform = window
              .getComputedStyle(wrapper)
              .getPropertyValue("transform");

            swiper.autoplay.stop();

            // Khóa vị trí ngay lập tức
            wrapper.style.transitionDuration = "0ms";
            wrapper.style.transform = transform;

            // Cập nhật tọa độ nội bộ để Swiper không bị "nhảy" vị trí
            swiper.setTranslate(swiper.getTranslate());
          }}
          onTouchEnd={(swiper) => {
            console.log("▶️ Resume: Chạy tiếp...");
            const wrapper = swiper.wrapperEl;

            // Xóa bỏ style inline để trả quyền điều khiển cho Swiper
            wrapper.style.transitionDuration = "";
            wrapper.style.transform = "";

            // Ép Swiper cập nhật lại trạng thái
            swiper.update();

            // Khởi động lại autoplay sau một nhịp render nhỏ
            setTimeout(() => {
              if (swiper && !swiper.destroyed) {
                swiper.autoplay.start();
                // Một số phiên bản Swiper cần gọi chạy tiếp thủ công nếu bị "kẹt"
                swiper.slideTo(swiper.activeIndex + 1, 5000, false);
              }
            }, 50);
          }}
        >
          {slides.map((item, index) => (
            <SwiperSlide
              key={`${item.id}-copy${index}`}
              style={{ width: "auto" }}
            >
              <span className="inline-flex items-center h-full px-6">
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
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </Box>
  );
};

export default AnnouncementBar;
