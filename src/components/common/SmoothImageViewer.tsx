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

  const handleZoom = useCallback(
    (ref: ReactZoomPanPinchRef) => {
      const zoomStatus = ref.state.scale > 1;
      setIsZoomed(zoomStatus);
      onZoomStateChange(zoomStatus);
    },
    [onZoomStateChange],
  );

  // Cấp cứu: Bắt sự kiện click vào nền đen bao quanh ảnh
  const handleBackgroundClick = (e: React.MouseEvent) => {
    // Nếu không phóng to và click chính xác vào lớp Wrapper (không phải tag img)
    if (!isZoomed && e.target === e.currentTarget) {
      onCloseRequest?.();
    }
  };

  return (
    <TransformWrapper
      initialScale={1}
      minScale={1}
      maxScale={5}
      centerOnInit={true}
      doubleClick={{ mode: "toggle" }}
      wheel={{ disabled: false }}
      pinch={{ step: 5 }}
      // QUAN TRỌNG: Vô hiệu hóa Panning khi chưa phóng to để Swiper có thể bắt sự kiện vuốt ngang
      panning={{ disabled: !isZoomed }}
      onZoom={handleZoom}
      onZoomStop={handleZoom}
      onPanning={handleZoom}
    >
      <TransformComponent
        wrapperStyle={{ width: "100vw", height: "100vh", overflow: "hidden" }}
        contentStyle={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Lớp Wrapper này chiếm toàn bộ diện tích Slide và gom ảnh vào giữa. Bấm vào đây nghĩa là bấm "ra ngoài" ảnh */}
        <div
          className="w-full h-full flex items-center justify-center cursor-default"
          onClick={handleBackgroundClick}
        >
          <img
            src={img.src}
            alt={img.alt || "Gallery Image"}
            className="max-w-full max-h-full object-contain pointer-events-auto select-none"
            draggable={false}
            loading="eager"
          />
        </div>
      </TransformComponent>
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
  const [isViewerZoomed, setIsViewerZoomed] = useState(false);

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
              Đóng
            </button>
            <div />
          </div>

          {/* Nút Điều hướng TRÁI / PHẢI (Navigation Buttons) */}
          <AnimatePresence>
            {images.length > 1 && !isViewerZoomed && (
              <>
                {/* Nút Previous */}
                <motion.button
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  onClick={(e) => {
                    e.stopPropagation(); // NGĂN chặn đóng modal khi ấn nút điều hướng
                    swiperInstance?.slidePrev();
                  }}
                  className="absolute left-0 top-1/2 -translate-y-1/2 z-[999] bg-black/30 hover:bg-black/50 backdrop-blur-sm text-white w-10 h-10 rounded-full flex items-center justify-center p-0 border-none outline-none leading-none transition-all active:scale-90 shadow-md pointer-events-auto"
                  aria-label="Previous image"
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M15 18L9 12L15 6"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </motion.button>

                {/* Nút Next */}
                <motion.button
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  onClick={(e) => {
                    e.stopPropagation(); // NGĂN chặn đóng modal khi ấn nút điều hướng
                    swiperInstance?.slideNext();
                  }}
                  className="absolute right-0 top-1/2 -translate-y-1/2 z-[999] bg-black/30 hover:bg-black/50 backdrop-blur-sm text-white w-10 h-10 rounded-full flex items-center justify-center p-0 border-none outline-none leading-none transition-all active:scale-90 shadow-md pointer-events-auto"
                  aria-label="Next image"
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M9 6L15 12L9 18"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </motion.button>
              </>
            )}
          </AnimatePresence>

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
