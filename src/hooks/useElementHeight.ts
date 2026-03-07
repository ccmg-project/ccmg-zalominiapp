import { useState, useRef, useLayoutEffect, RefObject } from "react";

const useElementHeight = <T extends HTMLElement = HTMLDivElement>(
  fallback = 88,
): [RefObject<T>, number] => {
  const ref = useRef<T>(null);
  const [height, setHeight] = useState(fallback);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const measured = rect.bottom > 0 ? rect.bottom : el.offsetHeight;
      if (measured > 0) setHeight(measured);
    };

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();

    return () => observer.disconnect();
  }, []);

  return [ref, height];
};

export default useElementHeight;
