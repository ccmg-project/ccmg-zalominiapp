import React, { useMemo, useState } from "react";
import { useHybridMarquee } from "@/hooks/useHybridMarquee";
import { Box, Text } from "zmp-ui";
import { Announcement } from "@/types/Announcement";
import { designSystem } from "@/constants/designSystem";
import { t } from "@/i18n";
import { RiNotification3Fill } from "@remixicon/react";
import { copyToClipboard } from "@/utils";
import DonationModal from "./DonationModal";

import { useZaloOA } from "@/hooks/useZaloOA";

interface AnnouncementBarProps {
  data: Announcement[];
}

const AnnouncementBar: React.FC<AnnouncementBarProps> = ({ data = [] }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const { handleChatOA } = useZaloOA();

  if (data.length === 0 && !t("home.donate.announcement")) return null;

  // Cấu hình donation mặc định
  const donationAnnouncement = useMemo<Announcement>(
    () => ({
      id: "donation-slide",
      title: t("home.donate.announcement"),
      actionText: t("home.donate.action"),
      isActive: true,
      priority: 999,
      targetUrl: "internal://donate",
      type: "news",
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    }),
    [],
  );

  // Cấu hình thông báo liên hệ quảng cáo
  const contactAnnouncement = useMemo<Announcement>(
    () => ({
      id: "contact-slide",
      title: t("home.contact.announcement"),
      actionText: t("home.contact.action"),
      isActive: true,
      priority: 998,
      targetUrl: "internal://contact-oa",
      type: "news",
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    }),
    [],
  );

  // Đặt tin nhắn quyên góp và liên hệ quảng cáo ở đầu danh sách thông báo để tránh lặp lại nhiều lần
  const baseData = useMemo<Announcement[]>(() => {
    const base: Announcement[] = [];
    if (donationAnnouncement.title) {
      base.push(donationAnnouncement);
    }
    if (contactAnnouncement.title) {
      base.push(contactAnnouncement);
    }
    if (data.length > 0) {
      base.push(...data);
    }
    return base;
  }, [data, donationAnnouncement, contactAnnouncement]);

  // Đảm bảo độ rộng dải chữ tràn màn hình cho vòng lặp
  const slides = useMemo(() => {
    const multiplyCount = Math.max(1, Math.ceil(12 / baseData.length));
    return Array(multiplyCount).fill(baseData).flat();
  }, [baseData]);

  // Khởi chạy động cơ chuyển động hỗn hợp (Hybrid Animation Engine)
  const {
    containerRef,
    innerFlexRef,
    isHybridJSReady,
    cssDuration,
    handleInteractionStart,
    handleInteractionEnd,
  } = useHybridMarquee(slides.length);

  const handleAction = (item: Announcement) => {
    if (item.targetUrl === "internal://donate") {
      setModalVisible(true);
      return;
    }

    if (item.targetUrl === "internal://contact-oa") {
      handleChatOA("Tôi muốn liên hệ quảng cáo");
      return;
    }

    if (item.onActionClick) {
      item.onActionClick();
      return;
    }

    if (item.targetUrl) {
      // Kiểm tra liên kết ngoài
      const isExternal =
        item.targetUrl.startsWith("http://") ||
        item.targetUrl.startsWith("https://");

      if (isExternal) {
        copyToClipboard(item.targetUrl);
      }
    }
  };

  // Render nhóm tin tức
  const renderGroupItems = (groupKey: string) => (
    <div className="flex shrink-0 items-center">
      {slides.map((item, index) => (
        <span
          key={`${groupKey}-${item.id}-${index}`}
          className="inline-flex items-center h-full px-6"
        >
          <Text
            className="text-[13px] whitespace-nowrap select-none"
            style={{ color: designSystem.colors.brand.announcement.text }}
          >
            {item.title}
            {(item.actionText || item.targetUrl) && (
              <span
                className="text-blue-600 font-bold underline cursor-pointer ml-2"
                onClick={(e) => {
                  e.stopPropagation(); // Chặn lan truyền sự kiện
                  handleAction(item);
                }}
              >
                {item.actionText || t("common.copyNow")}
              </span>
            )}
          </Text>
          <span className="text-gray-400 ml-12">|</span>
        </span>
      ))}
    </div>
  );

  return (
    <Box
      id="tour-announcements"
      className="flex items-center shadow-sm h-[40px] mx-4 my-2 overflow-hidden border"
      style={{
        backgroundColor: designSystem.colors.brand.announcement.background,
        borderColor: designSystem.colors.brand.announcement.border,
        borderRadius: designSystem.borderRadius.sm,
      }}
    >
      {/* Icon thông báo */}
      <div
        className="shrink-0 h-full px-3 flex items-center border-r z-10"
        style={{
          backgroundColor: designSystem.colors.brand.announcement.background,
          borderColor: designSystem.colors.brand.announcement.border,
        }}
      >
        <RiNotification3Fill
          size={18}
          className="animate-pulse"
          style={{ color: designSystem.colors.brand.announcement.icon }}
        />
      </div>

      {/* CSS Keyframe chạy độc lập trên GPU */}
      <style>{`
        @keyframes hybridMarquee {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
      `}</style>

      {/* Vùng cuộn chữ */}
      <div
        ref={containerRef}
        className="flex-1 overflow-x-auto no-scrollbar flex items-center h-full select-none cursor-grab active:cursor-grabbing"
        style={{
          touchAction: "pan-x", // Chỉ cuộn ngang
          WebkitOverflowScrolling: "touch",
          overflowX: isHybridJSReady ? "auto" : "hidden", // Khóa cuộn khi đang chạy CSS
          willChange: "scroll-position",
          transform: "translateZ(0)", // Tăng tốc phần cứng
        }}
        // Sự kiện pointer cho thao tác vuốt
        onPointerDown={handleInteractionStart}
        onPointerUp={handleInteractionEnd}
        onPointerLeave={handleInteractionEnd}
        onPointerCancel={handleInteractionEnd}
      >
        {/* Khối đệm hỗ trợ bàn giao CSS sang JS */}
        <div
          ref={innerFlexRef}
          className="flex shrink-0 items-center h-full"
          style={
            !isHybridJSReady
              ? {
                  animation: `hybridMarquee ${cssDuration}s linear infinite`,
                  willChange: "transform",
                }
              : {}
          }
        >
          {/* Nhóm chính */}
          {renderGroupItems("group-a")}
          {/* Nhóm lặp nối đuôi */}
          {renderGroupItems("group-b")}
        </div>
      </div>

      {modalVisible && (
        <DonationModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
        />
      )}
    </Box>
  );
};

export default AnnouncementBar;
