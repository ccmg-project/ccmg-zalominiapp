import React, { useRef } from "react";
import { Box, Text } from "zmp-ui";
import { AiFillNotification } from "react-icons/ai";
import api from "zmp-sdk";
import { Announcement } from "@/types/Announcement";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, FreeMode } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";

interface AnnouncementBarProps {
  data: Announcement[];
}

const AnnouncementBar: React.FC<AnnouncementBarProps> = ({ data = [] }) => {
  const swiperRef = useRef<SwiperType | null>(null);

  if (data.length === 0) return null;

  const slides = data.length < 5 ? [...data, ...data, ...data] : data;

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
    <Box
      className="flex items-center shadow-sm h-[40px] mx-4 my-2 overflow-hidden border"
      style={{
        backgroundColor: designSystem.colors.brand.announcement.background,
        borderColor: designSystem.colors.brand.announcement.border,
        borderRadius: designSystem.borderRadius.sm,
      }}
    >
      {/* Fixed Icon on the left */}
      <div
        className="shrink-0 h-full px-3 flex items-center border-r z-10"
        style={{
          backgroundColor: designSystem.colors.brand.announcement.background,
          borderColor: designSystem.colors.brand.announcement.border,
        }}
      >
        <AiFillNotification
          size={18}
          className="animate-pulse"
          style={{ color: designSystem.colors.brand.announcement.icon }}
        />
      </div>

      {/* Marquee Swiper */}
      <div className="flex-1 overflow-hidden announcement-swiper">
        <style>{`
          .announcement-swiper .swiper-wrapper {
            transition-timing-function: linear !important;
          }
        `}</style>
        <Swiper
          modules={[Autoplay, FreeMode]}
          slidesPerView="auto"
          loop={true}
          loopAdditionalSlides={5}
          speed={8000} // Slower, smoother speed for marquee
          autoplay={{
            delay: 0,
            disableOnInteraction: false,
          }}
          freeMode={{
            enabled: true,
            momentum: false, // Prevents "flying" too far when dragged
          }}
          allowTouchMove={true}
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
        >
          {slides.map((item, index) => (
            <SwiperSlide
              key={`${item.id}-copy${index}`}
              style={{ width: "auto" }}
            >
              <span className="inline-flex items-center h-full px-6">
                <Text
                  className="text-[13px] whitespace-nowrap"
                  style={{ color: designSystem.colors.brand.announcement.text }}
                >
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
