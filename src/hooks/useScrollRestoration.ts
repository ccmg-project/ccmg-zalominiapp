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
    let timeoutId: NodeJS.Timeout;
    if (ready && ref.current && positions[key] !== undefined) {
      // Small delays to ensure ZMP UI has finished its internal layout/animations
      timeoutId = setTimeout(() => {
        if (ref.current) {
          ref.current.scrollTop = positions[key];
        }
      }, 50); // Increased delay for stability
    }
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [ready, key, ref, positions[key]]); // Use specific position as dependency

  // Save scroll position on unmount (as fallback)
  useEffect(() => {
    return () => savePosition();
  }, [key, ref, setPositions]);

  return {
    savePosition,
    savedPosition: positions[key] || 0,
  };
};
