import { useRef, useState, useEffect } from "react";

// custom hooks chuyển từ css -> jsmff
export const useHybridMarquee = (slidesLength: number) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const innerFlexRef = useRef<HTMLDivElement>(null);
  
  const [isPaused, setIsPaused] = useState(false);
  const [isHybridJSReady, setIsHybridJSReady] = useState(false); // Trạng thái bàn giao sang JS
  const [cssDuration, setCssDuration] = useState(45); // Thời gian chạy CSS dự phòng

  const animationRef = useRef<number | null>(null);
  const timeoutRef = useRef<any>(null);

  // 1. Vòng lặp animation bằng requestAnimationFrame của JS
  useEffect(() => {
    const container = containerRef.current;
    if (!container || isPaused || !isHybridJSReady) return;

    let lastTime: number | null = null;
    let currentScroll = container.scrollLeft;
    const speed = 0.04; // 40px/s

    const animate = (time: number) => {
      if (!containerRef.current) return;

      if (lastTime === null) {
        lastTime = time;
        animationRef.current = requestAnimationFrame(animate);
        return;
      }

      const delta = Math.min(time - lastTime, 32);
      lastTime = time;

      const currentHalfWidth = containerRef.current.scrollWidth / 2;
      if (currentHalfWidth <= 0) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }

      currentScroll += speed * delta;

      if (currentScroll >= currentHalfWidth) {
        currentScroll -= currentHalfWidth;
      }

      containerRef.current.scrollLeft = currentScroll;

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPaused, isHybridJSReady]);

  // 2. Thực hiện bàn giao mượt mà tọa độ từ CSS sang JS
  const handleHybridHandoff = () => {
    if (isHybridJSReady) return;

    const container = containerRef.current;
    const innerFlex = innerFlexRef.current;
    if (!container || !innerFlex) return;

    const style = window.getComputedStyle(innerFlex);
    const matrix = style.transform || style.webkitTransform;
    
    let currentTranslateX = 0;
    if (matrix && matrix !== "none") {
      const values = matrix.replace(/[^\d.,-]/g, '').split(',');
      if (values.length === 6) {
        currentTranslateX = Math.abs(parseFloat(values[4] || "0"));
      } else if (values.length === 16) {
        currentTranslateX = Math.abs(parseFloat(values[12] || "0"));
      }
    }

    container.scrollLeft = currentTranslateX;
    setIsHybridJSReady(true);
  };

  const handleInteractionStart = () => {
    handleHybridHandoff();
    setIsPaused(true);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  const handleInteractionEnd = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setIsPaused(false);
    }, 2500);
  };

  // 3. Đồng bộ tự động tốc độ chạy CSS khớp chuẩn JS (40px/s)
  useEffect(() => {
    const container = containerRef.current;
    if (!container || isHybridJSReady) return;

    const syncCssSpeed = () => {
      const halfWidth = container.scrollWidth / 2;
      if (halfWidth > 0) {
        const duration = halfWidth / 40;
        setCssDuration(duration);
      }
    };

    syncCssSpeed();
    const timer = setTimeout(syncCssSpeed, 600);
    return () => clearTimeout(timer);
  }, [slidesLength, isHybridJSReady]);

  // Dọn dẹp timer khi unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return {
    containerRef,
    innerFlexRef,
    isHybridJSReady,
    cssDuration,
    handleInteractionStart,
    handleInteractionEnd,
  };
};
