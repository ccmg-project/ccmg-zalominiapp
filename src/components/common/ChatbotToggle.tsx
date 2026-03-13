import { useAtom } from "jotai";
import { chatbotStateAtom } from "@/state/chatbotState";
import { useState, useRef, useEffect } from "react";
import {
  motion,
  animate,
  useMotionValue,
  PanInfo,
} from "framer-motion";
import chatbotLogo from "@/assets/images/logo_chatbot_ccmg_icon_v2.png";
import { designSystem } from "@/constants/designSystem";

export const ChatbotToggle = () => {
  const [state, setState] = useAtom(chatbotStateAtom);
  const [isInactive, setIsInactive] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dragRef = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Set timeout to dim the chat head after 3 seconds of inactivity
  const resetDimTimer = () => {
    setIsInactive(false);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setIsInactive(true);
    }, 500);
  };

  useEffect(() => {
    resetDimTimer();
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const toggleChat = () => {
    if (isDragging) return;

    if (!state.isOpen) {
      const rect = dragRef.current?.getBoundingClientRect();
      setState((prev) => ({
        ...prev,
        isOpen: true,
        toggleRect: rect
          ? {
              x: rect.left,
              y: rect.top,
              width: rect.width,
              height: rect.height,
            }
          : undefined,
      }));
      setIsInactive(false); // Wake up when clicked
    }
  };

  const handleDragStart = () => {
    setIsDragging(true);
    resetDimTimer();
  };

  const handleDragEnd = (event: any, info: PanInfo) => {
    resetDimTimer();
    // Use a short delay before clearing the dragging state to prevent triggering click
    setTimeout(() => {
      setIsDragging(false);
    }, 150);

    const rect = dragRef.current?.getBoundingClientRect();
    if (!rect) return;

    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    const centerX = rect.left + rect.width / 2;

    // Vertical boundary enforcement (soft snap)
    let newY = y.get();
    if (rect.top < 16) {
      newY = y.get() - rect.top + 16;
    } else if (rect.bottom > screenHeight - 16) {
      newY = y.get() - (rect.bottom - screenHeight + 16);
    }
    if (newY !== y.get()) {
      animate(y, newY, {
        type: "spring",
        stiffness: 300,
        damping: 20,
      });
    }

    // Horizontal snapping to closest edge (like Messenger chat heads)
    if (centerX < screenWidth / 2) {
      // Snap to Left Edge
      animate(x, x.get() - rect.left + 16, {
        type: "spring",
        stiffness: 300,
        damping: 20,
      });
    } else {
      // Snap to Right Edge
      animate(x, x.get() + (screenWidth - rect.right - 16), {
        type: "spring",
        stiffness: 300,
        damping: 20,
      });
    }
  };

  return (
    <motion.div
      ref={dragRef}
      drag
      dragMomentum={false}
      style={{
        x,
        y,
        opacity: state.isOpen ? 0 : isInactive ? 0.4 : 1,
        pointerEvents: state.isOpen ? "none" : "auto",
        touchAction: "none",
        boxShadow: `0 8px 24px ${designSystem.colors.primary}40`,
        border: `2px solid ${designSystem.colors.background.primary}`,
      }}
      onDragStart={handleDragStart}
      onDrag={resetDimTimer}
      onDragEnd={handleDragEnd}
      onClick={toggleChat}
      className="fixed bottom-24 right-4 w-16 h-16 rounded-full flex items-center justify-center cursor-pointer z-[60] transition-opacity duration-500 overflow-hidden bg-white"
      whileTap={{ scale: 0.95 }}
      whileHover={{ scale: 1.05 }}
    >
      <img
        src={chatbotLogo}
        alt="CCMG Chatbot"
        className="w-full h-full object-cover"
      />

      {/* Pulse effect rings - only show when not dragging and active */}
      {!isInactive && !isDragging && (
        <div
          className="absolute inset-0 rounded-full border-2 animate-ping"
          style={{
            borderColor: designSystem.colors.primary,
            opacity: 0.3,
            animationDuration: "3s",
          }}
        ></div>
      )}
    </motion.div>
  );
};
