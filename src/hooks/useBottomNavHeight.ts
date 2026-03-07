import { useState, useEffect } from "react";

const useBottomNavHeight = (fallback = 60): number => {
  const [navHeight, setNavHeight] = useState(fallback);

  useEffect(() => {
    const measure = () => {
      const nav =
        (document.querySelector(".zaui-bottom-navigation") as HTMLElement) ??
        (document.querySelector("[class*='bottom-nav']") as HTMLElement);
      if (nav) setNavHeight(nav.offsetHeight);
    };

    measure();

    const nav =
      document.querySelector(".zaui-bottom-navigation") ??
      document.querySelector("[class*='bottom-nav']");

    const observer = new ResizeObserver(measure);
    if (nav) observer.observe(nav);
    return () => observer.disconnect();
  }, []);

  return navHeight;
};

export default useBottomNavHeight;
