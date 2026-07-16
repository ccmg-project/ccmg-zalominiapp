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
  const currentScrollTopRef = useRef<number>(positions[key] || 0);

  // Function lưu vị trí cuộn với cơ chế throttle (tối đa 5 lần/giây)
  const savePosition = () => {
    if (ref.current) {
      const scrollTop = ref.current.scrollTop;
      currentScrollTopRef.current = scrollTop; // Luôn cập nhật vị trí mới nhất tức thì vào ref

      const now = Date.now();
      // Không throttle nếu scrollTop === 0 (quay lại đầu trang) để lưu trữ tức thì
      if (scrollTop !== 0 && now - lastSavedTime.current < 200) return; // Throttle 200ms

      lastSavedTime.current = now;

      setPositions((prev) => {
        if (prev[key] === scrollTop) return prev;
        return { ...prev, [key]: scrollTop };
      });
    }
  };

  // Khôi phục vị trí ngay lập tức khi mount
  useLayoutEffect(() => {
    if (ready && ref.current) {
      // Nếu có vị trí đã lưu thì khôi phục, ngược lại ép về 0 để tránh trình duyệt tự khôi phục vị trí cuộn
      const targetScroll = initialScrollRef.current !== undefined ? initialScrollRef.current : 0;
      ref.current.scrollTop = targetScroll;

      // Chạy thêm một vài frame nữa để tránh bị ghi đè bởi Layout Shift hoặc trình duyệt tự cuộn
      let rafId: number;
      let count = 0;
      const adaptiveScroll = () => {
        if (ref.current) {
          ref.current.scrollTop = targetScroll;
        }
        count++;
        if (count < 5) rafId = requestAnimationFrame(adaptiveScroll);
      };
      rafId = requestAnimationFrame(adaptiveScroll);
      return () => cancelAnimationFrame(rafId);
    }
    return undefined;
  }, [ready, key, ref]); // Không phụ thuộc vào 'positions' để tránh re-run

  // Lưu lại vị trí khi unmount
  useEffect(() => {
    return () => {
      // Sử dụng giá trị lưu trong currentScrollTopRef để tránh việc ref.current bị null hoặc DOM bị thu nhỏ lúc unmount
      const latestScroll = currentScrollTopRef.current;
      setPositions((prev) => ({ ...prev, [key]: latestScroll }));
    };
  }, [key, setPositions]);

  return {
    savePosition,
    savedPosition: initialScrollRef.current || 0,
  };
};
