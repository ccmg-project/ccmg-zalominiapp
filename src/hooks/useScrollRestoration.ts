import { useLayoutEffect, useEffect, useRef } from "react";
import { useSetAtom, useAtomValue } from "jotai";
import { scrollPositionsAtom } from "@/state/scrollState";

/**
 * Hook tối ưu để khôi phục và lưu vị trí cuộn.
 * Sử dụng cơ chế throttle để tránh re-render liên tục gây giật lag.
 */
export const useScrollRestoration = (
  key: string,
  ref: React.RefObject<HTMLElement>,
  ready: boolean = true,
) => {
  const setPositions = useSetAtom(scrollPositionsAtom);
  // Chỉ lấy giá trị lúc khởi tạo, không đăng ký lắng nghe thay đổi liên tục
  // để tránh việc re-render toàn bộ trang khi đang cuộn.
  const positions = useAtomValue(scrollPositionsAtom);
  const initialScrollRef = useRef<number | undefined>(positions[key]);
  const lastSavedTime = useRef<number>(0);

  // Function lưu vị trí cuộn với cơ chế throttle (tối đa 5 lần/giây)
  const savePosition = () => {
    if (ref.current) {
      const now = Date.now();
      if (now - lastSavedTime.current < 200) return; // Throttle 200ms

      const scrollTop = ref.current.scrollTop;
      lastSavedTime.current = now;

      setPositions((prev) => {
        if (prev[key] === scrollTop) return prev;
        return { ...prev, [key]: scrollTop };
      });
    }
  };

  // Khôi phục vị trí ngay lập tức khi mount
  useLayoutEffect(() => {
    if (ready && ref.current && initialScrollRef.current !== undefined) {
      const targetScroll = initialScrollRef.current;
      ref.current.scrollTop = targetScroll;

      // Chạy thêm một vài frame nữa để "đấu" lại Layout Shift (nếu có)
      let rafId: number;
      let count = 0;
      const adaptiveScroll = () => {
        if (ref.current) {
          ref.current.scrollTop = positions[key];
        }
        count++;
        if (count < 5) rafId = requestAnimationFrame(adaptiveScroll);
      };
      rafId = requestAnimationFrame(adaptiveScroll);
      return () => cancelAnimationFrame(rafId);
    }
  }, [ready, key, ref]); // Không phụ thuộc vào 'positions' để tránh re-run

  // Lưu lại vị trí khi unmount
  useEffect(() => {
    return () => {
      if (ref.current) {
        const scrollTop = ref.current.scrollTop;
        setPositions((prev) => ({ ...prev, [key]: scrollTop }));
      }
    };
  }, [key, ref, setPositions]);

  return {
    savePosition,
    savedPosition: initialScrollRef.current || 0,
  };
};
