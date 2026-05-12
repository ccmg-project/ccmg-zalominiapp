import { useCallback, useState } from "react";

export const useImageViewer = () => {
  const [visible, setVisible] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const openViewer = useCallback((index: number = 0) => {
    setActiveIndex(index);
    setVisible(true);
  }, []);

  const closeViewer = useCallback(() => {
    setVisible(false);
  }, []);

  return {
    visible,
    activeIndex,
    openViewer,
    closeViewer,
    viewerProps: {
      visible,
      activeIndex,
      onClose: closeViewer,
    },
  };
};
