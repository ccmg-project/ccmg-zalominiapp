import { useEffect, useRef } from "react";
import { useSetAtom } from "jotai";
import { scrollStateAtom } from "@/state/scrollState";

/**
 * Hook to manage scroll-to-top behavior for a container
 * @param threshold Scroll distance (px) before button appears
 */
export const useScrollToTop = (threshold: number = 300) => {
  const setScrollState = useSetAtom(scrollStateAtom);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollToTop = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollTop = e.currentTarget.scrollTop;
    setScrollState((prev) => ({
      ...prev,
      isVisible: scrollTop > threshold,
    }));
  };

  useEffect(() => {
    // Register the scroll handler globally
    setScrollState((prev) => ({
      ...prev,
      scrollToTop,
    }));

    // Reset visibility on unmount
    return () => {
      setScrollState((prev) => ({
        ...prev,
        isVisible: false,
      }));
    };
  }, []);

  return {
    scrollContainerRef,
    handleScroll,
    scrollToTop,
  };
};
