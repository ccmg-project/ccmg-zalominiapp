import { useAtom } from "jotai";
import { chatbotStateAtom } from "@/state/chatbotState";
import { useState, useRef, useEffect } from "react";
import {
  motion,
  animate,
  useMotionValue,
  PanInfo,
  AnimatePresence,
} from "framer-motion";
import chatbotLogo from "@/assets/images/BOT_Final.png";
import { designSystem } from "@/constants/designSystem";
import { RiCloseLine } from "@remixicon/react";



const DISMISS_ZONE_RADIUS = 56; // px — distance to trigger dismiss
const DISMISS_ZONE_BOTTOM = 80; // px from bottom of screen

export const ChatbotToggle = () => {
  const [state, setState] = useAtom(chatbotStateAtom);
  const [isInactive, setIsInactive] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showDismissZone, setShowDismissZone] = useState(false);
  const [isOverDismissZone, setIsOverDismissZone] = useState(false);
  const [isTourHighlit, setIsTourHighlit] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dragRef = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const resetDimTimer = () => {
    setIsInactive(false);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setIsInactive(true), 500);
  };

  useEffect(() => {
    resetDimTimer();
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  useEffect(() => {
    const handleHighlight = (e: any) => {
      if (e.detail?.active) {
        setIsTourHighlit(true);
        setIsInactive(false);
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        // Ensure it's not hidden
        setState((prev) => ({ ...prev, isHidden: false }));
      } else {
        setIsTourHighlit(false);
        resetDimTimer();
      }
    };

    window.addEventListener("ccmg_tour_chatbot_highlight", handleHighlight);
    // Also listen for general tour end or movement
    const handleTourEnd = () => {
      setIsTourHighlit(false);
      resetDimTimer();
    };
    window.addEventListener("ccmg_tour_chatbot_end", handleTourEnd);

    return () => {
      window.removeEventListener("ccmg_tour_chatbot_highlight", handleHighlight);
      window.removeEventListener("ccmg_tour_chatbot_end", handleTourEnd);
    };
  }, []);

  const getDismissZoneCenter = () => ({
    x: window.innerWidth / 2,
    y: window.innerHeight - DISMISS_ZONE_BOTTOM,
  });

  const checkOverDismissZone = (): boolean => {
    const rect = dragRef.current?.getBoundingClientRect();
    if (!rect) return false;
    const btnCX = rect.left + rect.width / 2;
    const btnCY = rect.top + rect.height / 2;
    const zone = getDismissZoneCenter();
    const dist = Math.sqrt((btnCX - zone.x) ** 2 + (btnCY - zone.y) ** 2);
    return dist < DISMISS_ZONE_RADIUS;
  };

  const toggleChat = () => {
    if (isDragging) return;
    if (!state.isOpen) {
      const rect = dragRef.current?.getBoundingClientRect();
      setState((prev) => ({
        ...prev,
        isOpen: true,
        toggleRect: rect
          ? { x: rect.left, y: rect.top, width: rect.width, height: rect.height }
          : undefined,
      }));
      setIsInactive(false);
    }
  };

  const handleDragStart = () => {
    setIsDragging(true);
    setShowDismissZone(true);
    resetDimTimer();
  };

  const handleDrag = () => {
    resetDimTimer();
    setIsOverDismissZone(checkOverDismissZone());
  };

  const handleDragEnd = (_event: any, _info: PanInfo) => {
    setShowDismissZone(false);
    setIsOverDismissZone(false);

    if (checkOverDismissZone()) {
      // Snap to dismiss zone center then hide
      const zone = getDismissZoneCenter();
      const rect = dragRef.current?.getBoundingClientRect();
      if (rect) {
        const btnCX = rect.left + rect.width / 2;
        const btnCY = rect.top + rect.height / 2;
        animate(x, x.get() + (zone.x - btnCX), { duration: 0.2 });
        animate(y, y.get() + (zone.y - btnCY), { duration: 0.2 });
      }
      setTimeout(() => {
        setState((prev) => ({ ...prev, isHidden: true }));
        x.set(0);
        y.set(0);
      }, 220);
      setTimeout(() => setIsDragging(false), 300);
      return;
    }

    setTimeout(() => setIsDragging(false), 150);

    const rect = dragRef.current?.getBoundingClientRect();
    if (!rect) return;

    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    const centerX = rect.left + rect.width / 2;

    // Vertical boundary enforcement
    let newY = y.get();
    if (rect.top < 16) {
      newY = y.get() - rect.top + 16;
    } else if (rect.bottom > screenHeight - 16) {
      newY = y.get() - (rect.bottom - screenHeight + 16);
    }
    if (newY !== y.get()) {
      animate(y, newY, { type: "spring", stiffness: 300, damping: 20 });
    }

    // Horizontal snap to closest edge
    if (centerX < screenWidth / 2) {
      animate(x, x.get() - rect.left + 16, { type: "spring", stiffness: 300, damping: 20 });
    } else {
      animate(x, x.get() + (screenWidth - rect.right - 16), { type: "spring", stiffness: 300, damping: 20 });
    }

    resetDimTimer();
  };

  const handleRestore = () => {
    // Open chat panel directly, unhide icon only after panel closes
    setState((prev) => ({
      ...prev,
      isHidden: false,
      isOpen: true,
      toggleRect: undefined,
    }));
  };

  return (
    <>
      {/* Transparent overlay blocks all pointer events on the page while dragging */}
      <div 
        className="fixed inset-0 z-[58]" 
        style={{ 
          touchAction: "none",
          pointerEvents: isDragging ? "auto" : "none",
          visibility: isDragging ? "visible" : "hidden"
        }} 
      />

      {/* Dismiss zone — fixed bottom center, no conflicting transform */}
      <AnimatePresence>
        {showDismissZone && (
          <motion.div
            key="dismiss-zone"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 z-[59] flex flex-col items-center gap-1 pointer-events-none"
            style={{ 
              bottom: DISMISS_ZONE_BOTTOM - 28,
              willChange: "opacity, transform",
              backfaceVisibility: "hidden"
            }}
          >
            <motion.div
              animate={{ scale: isOverDismissZone ? 1.2 : 1 }}
              transition={{ duration: 0.15 }}
              className="w-14 h-14 rounded-full flex items-center justify-center"
              style={{
                backgroundColor: isOverDismissZone ? "#ef4444" : "rgba(32,34,68,0.6)",
                boxShadow: isOverDismissZone ? "0 0 0 8px rgba(239,68,68,0.2)" : "none",
                willChange: "transform, background-color, box-shadow"
              }}
            >
              <RiCloseLine size={24} color="white" />
            </motion.div>
            <span
              className="text-[11px] font-medium px-2 py-0.5 rounded-full"
              style={{ 
                backgroundColor: "rgba(32,34,68,0.6)", 
                color: "white",
                backfaceVisibility: "hidden",
                WebkitFontSmoothing: "antialiased"
              }}
            >
              Thả để ẩn
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Restore side tab — right edge, won't overlap bottom nav */}
      <AnimatePresence>
        {state.isHidden && !state.isOpen && (
          <motion.button
            key="restore-tab"
            drag="y"
            dragConstraints={{ top: -250, bottom: 250 }} // Giới hạn vùng kéo di chuyển
            dragElastic={0.1}
            dragMomentum={false}
            initial={{ opacity: 0, x: 48 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 48 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            onClick={(e) => {
              // Framer motion drag có thể trigger click, ta cần kiểm tra nếu user vừa kéo thì ko mở
              handleRestore();
            }}
            className="fixed right-0 z-[60] flex items-center justify-center cursor-pointer active:scale-95 p-2"
            style={{
              top: "40%",
              backgroundColor: designSystem.colors.background.primary,
              borderRadius: "10px 0 0 10px",
              border: `1.5px solid ${designSystem.colors.gray[200]}`,
              borderRight: "none",
              boxShadow: `-3px 0 12px ${designSystem.colors.brand.primary}20`,
              width: 36,
              height: 36,
              touchAction: "none", // Prevent scroll while dragging
              willChange: "transform", // Cố định layer GPU, tránh lỗi xé ảnh (streak)
              backfaceVisibility: "hidden",
            }}
          >
            <img src={chatbotLogo} alt="Chatbot" className="w-6 h-6 object-contain pointer-events-none" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Main draggable toggle */}
      <AnimatePresence>
        {!state.isHidden && (
          <motion.div
            key="chatbot-toggle"
            ref={dragRef}
            drag
            dragMomentum={false}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{
              opacity: state.isOpen ? 0 : (isInactive && !isTourHighlit) ? 0.4 : 1,
              scale: isOverDismissZone ? 0.75 : 1,
            }}
            exit={{ opacity: 0, scale: 0.3 }}
            transition={{ duration: 0.25 }}
            style={{
              x,
              y,
              pointerEvents: state.isOpen ? "none" : "auto",
              touchAction: "none",
              backfaceVisibility: "hidden", // Fix lỗi nhòe ảnh khi kéo
              willChange: "transform", // Tối ưu phần cứng khi kéo
            }}
            onDragStart={handleDragStart}
            onDrag={handleDrag}
            onDragEnd={handleDragEnd}
            onClick={toggleChat}
            id="tour-chatbot"
            className="fixed bottom-36 right-4 w-[84px] h-[84px] flex items-center justify-center cursor-pointer z-[999]"
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.05 }}
          >
            <img
              src={chatbotLogo}
              alt="CCMG Chatbot"
              className="w-full h-full object-contain"
              style={{
                filter: "drop-shadow(0 10px 15px rgba(0,0,0,0.1))",
                willChange: "transform, filter",
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
