import { useState, useCallback } from "react";
import type { Swiper as SwiperType } from "swiper";

// Hook tùy chỉnh quản lý trạng thái và các thao tác điều hướng câu hỏi bằng Swiper
export const useSwiperNavigation = (
  totalItems: number,
  onReachEnd?: () => void,
  initialIndex: number | (() => number) = 0,
) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [swiperInstance, setSwiperInstance] = useState<SwiperType | null>(null);

  // Quay lại câu hỏi trước
  const handlePrev = useCallback(() => {
    if (currentIndex > 0 && swiperInstance) {
      swiperInstance.allowTouchMove = true;
      swiperInstance.slidePrev();
    }
  }, [currentIndex, swiperInstance]);

  // Sang câu hỏi tiếp theo hoặc kết thúc lượt làm bài nếu ở câu cuối cùng
  const handleNext = useCallback(() => {
    if (currentIndex < totalItems - 1) {
      if (swiperInstance) {
        swiperInstance.allowTouchMove = true;
        swiperInstance.slideNext();
      }
    } else if (onReachEnd) {
      onReachEnd();
    }
  }, [currentIndex, totalItems, swiperInstance, onReachEnd]);

  // Lắng nghe sự kiện chuyển slide và cập nhật currentIndex, trì hoãn sang tick sau để mượt animation
  const handleSlideChange = useCallback((s: SwiperType) => {
    setTimeout(() => {
      setCurrentIndex(s.activeIndex);
    }, 0);
  }, []);

  // Nhảy nhanh đến một câu hỏi bất kỳ từ bảng tổng quan
  const handleJumpTo = useCallback(
    (index: number) => {
      setCurrentIndex(index);
      swiperInstance?.slideTo(index);
    },
    [swiperInstance],
  );

  return {
    currentIndex,
    setCurrentIndex,
    swiperInstance,
    setSwiperInstance,
    handlePrev,
    handleNext,
    handleSlideChange,
    handleJumpTo,
    isFirst: currentIndex === 0,
    isLast: currentIndex === totalItems - 1,
  };
};
