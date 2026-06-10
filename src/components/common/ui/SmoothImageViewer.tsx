import React, { useState, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  TransformWrapper,
  TransformComponent,
  ReactZoomPanPinchRef,
} from "react-zoom-pan-pinch";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { t } from "@/i18n";

import "swiper/css";

export interface ImageType {
  src: string;
  alt?: string;
}

export interface SmoothImageViewerProps {
  images: ImageType[];
  activeIndex?: number;
  visible?: boolean;
  onClose?: () => void;
  maskStyle?: React.CSSProperties;
  maskClassName?: string;
}

/**
 * Component slide chứa một hình ảnh đơn lẻ cùng logic zoom
 */
const ZoomSlide: React.FC<{
  img: ImageType;
  onZoomStateChange: (isZoomed: boolean) => void;
  onCloseRequest?: () => void;
}> = ({ img, onZoomStateChange, onCloseRequest }) => {
  const [isZoomed, setIsZoomed] = useState(false);
  const imgRef = React.useRef<HTMLImageElement>(null);

  const handleZoom = useCallback(
    (ref: ReactZoomPanPinchRef) => {
      // Dùng ngưỡng 1.01 thay cho 1 để tránh floating point errors
      const zoomStatus = ref.state.scale > 1.01;
      if (isZoomed !== zoomStatus) {
        setIsZoomed(zoomStatus);
        onZoomStateChange(zoomStatus);
      }
    },
    [isZoomed, onZoomStateChange],
  );

  // Ref lưu thời điểm click gần nhất để phát hiện double click
  const lastClickTimeRef = React.useRef<number>(0);
  // Ref lưu tọa độ click để truyền vào handler double click
  const lastClickPosRef = React.useRef<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  // Timer để delay xử lý single click (chờ xem có double click không)
  const clickTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  // Dọn dẹp timer khi unmount
  useEffect(() => {
    return () => {
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    };
  }, []);

  return (
    <TransformWrapper
      initialScale={1}
      minScale={1}
      maxScale={5}
      centerOnInit={true}
      // Vô hiệu hóa doubleClick mặc định của thư viện để tự handle
      doubleClick={{ disabled: true }}
      wheel={{ disabled: false }}
      pinch={{ step: 5 }}
      // Vô hiệu hóa Panning khi chưa zoom để Swiper có thể bắt sự kiện vuốt ngang
      panning={{ disabled: !isZoomed }}
      onTransform={handleZoom}
    >
      {(utils) => {
        // Thực hiện zoom in tại điểm double click
        const performZoomIn = (clientX: number, clientY: number) => {
          if (!utils.instance.contentComponent) return;
          const contentComponent = utils.instance.contentComponent;
          const contentRect = contentComponent.getBoundingClientRect();
          const currentScale = utils.state.scale;

          const mouseX = (clientX - contentRect.left) / currentScale;
          const mouseY = (clientY - contentRect.top) / currentScale;

          const targetScale = 2.5;
          const scaleDifference = targetScale - currentScale;

          const newPositionX = utils.state.positionX - mouseX * scaleDifference;
          const newPositionY = utils.state.positionY - mouseY * scaleDifference;

          utils.setTransform(
            newPositionX,
            newPositionY,
            targetScale,
            300,
            "easeOut",
          );
        };

        // Handler tập trung: phân biệt single click và double click
        const handleContainerClick = (e: React.MouseEvent) => {
          if (!imgRef.current) return;

          const rect = imgRef.current.getBoundingClientRect();
          const isInsideImage =
            e.clientX >= rect.left &&
            e.clientX <= rect.right &&
            e.clientY >= rect.top &&
            e.clientY <= rect.bottom;

          // Click vào nền đen → thoát ngay (không cần chờ double click)
          if (!isInsideImage) {
            if (clickTimerRef.current) {
              clearTimeout(clickTimerRef.current);
              clickTimerRef.current = null;
            }
            onCloseRequest?.();
            return;
          }

          const now = Date.now();
          const timeSinceLastClick = now - lastClickTimeRef.current;

          if (timeSinceLastClick < 300) {
            // DOUBLE CLICK: hủy timer single click và xử lý zoom
            if (clickTimerRef.current) {
              clearTimeout(clickTimerRef.current);
              clickTimerRef.current = null;
            }
            lastClickTimeRef.current = 0;

            if (isZoomed) {
              // Đang zoom → reset về 100%
              utils.resetTransform(300);
            } else {
              // Chưa zoom → zoom in tại điểm double click
              performZoomIn(
                lastClickPosRef.current.x,
                lastClickPosRef.current.y,
              );
            }
          } else {
            // SINGLE CLICK: lưu lại và chờ xem có double click không
            lastClickTimeRef.current = now;
            lastClickPosRef.current = { x: e.clientX, y: e.clientY };
            // Single click vào ảnh không làm gì — chỉ chờ double click
          }
        };

        return (
          <TransformComponent
            wrapperStyle={{
              width: "100vw",
              height: "100vh",
              overflow: "hidden",
            }}
            contentStyle={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              className="w-full h-full flex items-center justify-center cursor-default"
              onClick={handleContainerClick}
            >
              <img
                ref={imgRef}
                src={img.src}
                alt={img.alt || "Gallery Image"}
                className="max-w-full max-h-full object-contain pointer-events-auto select-none"
                draggable={false}
                loading="eager"
              />
            </div>
          </TransformComponent>
        );
      }}
    </TransformWrapper>
  );
};

/**
 * SmoothImageViewer - Thành phần thay thế Zalo UI ImageViewer, mang lại hiệu suất 60fps cực mượt.
 * Tự động nhận diện và render Swiper nếu có > 1 hình ảnh.
 */
export const SmoothImageViewer: React.FC<SmoothImageViewerProps> = ({
  images = [],
  activeIndex = 0,
  visible = false,
  onClose,
  maskStyle,
  maskClassName,
}) => {
  const [swiperInstance, setSwiperInstance] = useState<SwiperType | null>(null);
  const [mounted, setMounted] = useState(false);
  const [_, setIsViewerZoomed] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  // Reset trạng thái zoom khi đóng/mở component
  useEffect(() => {
    if (!visible) {
      setIsViewerZoomed(false);
    }
  }, [visible]);

  const handleZoomStateChange = useCallback(
    (isZoomed: boolean) => {
      setIsViewerZoomed(isZoomed);
      if (swiperInstance) {
        swiperInstance.allowTouchMove = !isZoomed;
      }
    },
    [swiperInstance],
  );

  const handleClose = () => {
    if (onClose) onClose();
  };

  if (!mounted || images.length === 0) return null;

  const content = (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={`fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-black select-none touch-none ${maskClassName || ""}`}
          style={{
            backgroundColor: "rgba(0, 0, 0, 0.95)",
            ...maskStyle,
          }}
        >
          {/* UI Header: Nút Đóng nằm an toàn bên trái, né tai thỏ/capsule */}
          <div
            className="absolute top-6 left-0 right-0 z-[100] px-4 pb-4 flex items-center justify-between pointer-events-none"
            style={{
              paddingTop: "calc(12px + env(safe-area-inset-top, 24px))",
            }}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleClose();
              }}
              className="text-white text-[14px] font-semibold bg-black/50 backdrop-blur-md px-5 py-2 rounded-full active:bg-white/20 transition-all pointer-events-auto shadow-lg flex items-center gap-1"
            >
              {t("common.close")}
            </button>
            <div />
          </div>

          {/* Khu vực hiển thị Hình ảnh */}
          <div className="w-full h-full">
            {images.length === 1 ? (
              <ZoomSlide
                img={images[0]}
                onZoomStateChange={handleZoomStateChange}
                onCloseRequest={handleClose}
              />
            ) : (
              <Swiper
                onSwiper={setSwiperInstance}
                initialSlide={activeIndex}
                loop={true} // Chế độ quay vòng (Loop mode)
                className="w-full h-full"
                spaceBetween={20}
                grabCursor={true}
              >
                {images.map((img, index) => (
                  <SwiperSlide
                    key={`${img.src}-${index}`}
                    className="w-full h-full flex items-center justify-center bg-transparent"
                  >
                    <ZoomSlide
                      img={img}
                      onZoomStateChange={handleZoomStateChange}
                      onCloseRequest={handleClose}
                    />
                  </SwiperSlide>
                ))}
              </Swiper>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(content, document.body);
};

export default SmoothImageViewer;
