import { useEffect } from "react";
import { useAtom } from "jotai";
import { scrollPositionsAtom } from "@/state/scrollState";

export const useScrollRestoration = (
  key: string,
  ref: React.RefObject<HTMLElement>,
  ready: boolean = true,
) => {
  const [positions, setPositions] = useAtom(scrollPositionsAtom);

  // Function to save current scroll position
  const savePosition = () => {
    if (ref.current) {
      const scrollTop = ref.current.scrollTop;
      // Only update if it actually changed to avoid redundant atom writes
      setPositions((prev) => {
        if (prev[key] === scrollTop) return prev;
        return { ...prev, [key]: scrollTop };
      });
    }
  };

  // Restore scroll position when component mounts and data is ready
  useEffect(() => {
    if (ready && ref.current && positions[key] !== undefined) {
      const targetScroll = positions[key];
      
      // Retry logic: Thực hiện cuộn nhiều lần trong 500ms đầu 
      // để "đấu" lại hiện tượng Layout Shift khi Banner/Swiper load
      let count = 0;
      const intervalId = setInterval(() => {
        if (ref.current) {
          ref.current.scrollTop = targetScroll;
        }
        count++;
        if (count >= 10) clearInterval(intervalId); // Chạy 10 lần trong 500ms
      }, 50);

      return () => clearInterval(intervalId);
    }
  }, [ready, key, ref, positions[key]]); 

  // Save scroll position on unmount (as fallback)
  useEffect(() => {
    return () => savePosition();
  }, [key, ref, setPositions]);

  return {
    savePosition,
    savedPosition: positions[key] || 0,
  };
};
