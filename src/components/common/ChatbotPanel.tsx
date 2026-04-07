import { useState, useRef, useEffect } from "react";
import { useAtom } from "jotai";
import { Box, Text } from "zmp-ui";
import { chatbotStateAtom } from "@/state/chatbotState";
import { ChatMessage } from "@/types/Chat";

import { ChatMessageItem } from "./ChatMessageItem";
import { useZaloUser } from "@/hooks/useZaloUser";
import { designSystem } from "@/constants/designSystem";
import chatbotLogo from "@/assets/images/BOT_Final.png";
import { sendChatMessage } from "@/api/chatApi";
import { useTranslation } from "@/i18n";
import { RiCloseLine, RiSendPlaneLine, RiFullscreenLine, RiFullscreenExitLine } from "@remixicon/react";


export const ChatbotPanel = () => {
  const { t } = useTranslation();
  const [state, setState] = useAtom(chatbotStateAtom);
  const [inputValue, setInputValue] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { zaloUser, backendUser } = useZaloUser();
  const userId = backendUser?.uid || zaloUser?.id || "";

  // Track visual viewport to handle soft keyboard resize on mobile
  const [viewportHeight, setViewportHeight] = useState<number>(
    () => window.visualViewport?.height ?? window.innerHeight,
  );
  const [viewportOffsetTop, setViewportOffsetTop] = useState<number>(
    () => window.visualViewport?.offsetTop ?? 0,
  );

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => {
      setViewportHeight(vv.height);
      setViewportOffsetTop(vv.offsetTop);
      // Scroll to bottom after keyboard animation settles
      setTimeout(() => {
        endOfMessagesRef.current?.scrollIntoView({
          behavior: "smooth",
        });
      }, 150);
    };
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, []);

  // Scroll to bottom when panel opens (instant, no animation)
  useEffect(() => {
    if (!state.isOpen) return;
    // Wait for DOM to fully render messages before scrolling
    const raf = requestAnimationFrame(() => {
      setTimeout(() => {
        endOfMessagesRef.current?.scrollIntoView({ behavior: "instant" });
      }, 50);
    });
    return () => cancelAnimationFrame(raf);
  }, [state.isOpen, isExpanded]);

  // Auto scroll to bottom on new messages
  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.messages, state.isLoading]);

  // Handle prefill data from other pages (e.g., current exam question)
  useEffect(() => {
    if (state.isOpen && state.prefillData) {
      setInputValue(state.prefillData.query);
      // We don't clear prefillData yet, because we need its context for handleSend
      // unless we want to move it to a private ref/state.
      // Let's clear it but keep a local reference if needed for the VERY next send.
    }
  }, [state.isOpen, state.prefillData]);

  if (!state.isOpen) return null;

  const handleClose = () => {
    setState((prev) => ({ ...prev, isOpen: false, prefillData: undefined }));
  };

  const handleSend = () => {
    const currentInput = inputValue.trim();
    if (!currentInput || state.isLoading) return;

    const newUserMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: currentInput,
      timestamp: Date.now(),
    };

    // Capture prefill context before clearing
    const prefill = state.prefillData;
    const isQueryMatchingPrefill = prefill && currentInput === prefill.query;

    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, newUserMsg],
      isLoading: true,
      prefillData: undefined, // Clear after send
    }));
    setInputValue("");

    sendChatMessage({
      query: newUserMsg.content,
      user_id: userId || undefined,
      session_id: state.sessionId,
      filters: null,
      // Pass extra context if the user is sending the exactly prefilled question
      choices: isQueryMatchingPrefill ? prefill.choices : undefined,
      correct_answer: isQueryMatchingPrefill ? prefill.correct_answer : undefined,
      question_id: isQueryMatchingPrefill ? prefill.question_id : undefined,
    })
      .then((res) => {
        const aiReply: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: res.answer,
          sources: res.sources,
          timestamp: Date.now(),
        };
        setState((prev) => ({
          ...prev,
          messages: [...prev.messages, aiReply],
          sessionId: res.session_id || prev.sessionId,
          isLoading: false,
        }));
      })
      .catch((err) => {
        const status = err?.response?.status;
        const isNetwork = !err?.response;
        console.error("[ChatbotPanel] API error:", {
          status,
          message: err?.message,
          url: err?.config?.url,
          baseURL: err?.config?.baseURL,
        });
        const errorContent = isNetwork
          ? "Không thể kết nối tới máy chủ AI. Vui lòng thử lại sau."
          : `Lỗi ${status ?? "không xác định"}: ${err?.response?.data?.detail ?? err?.message ?? "Vui lòng thử lại sau."}`;
        const errorReply: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: errorContent,
          timestamp: Date.now(),
        };
        setState((prev) => ({
          ...prev,
          messages: [...prev.messages, errorReply],
          isLoading: false,
        }));
      });
  };

  // Determine transform origin based on the toggle's position
  const toggleX = state.toggleRect?.x || window.innerWidth;
  const toggleY = state.toggleRect?.y || window.innerHeight;
  const originX = toggleX < window.innerWidth / 2 ? "left" : "right";
  const originY = toggleY < window.innerHeight / 2 ? "top" : "bottom";
  const transformOrigin = `${originX} ${originY}`;

  const NATURAL_MAX_HEIGHT = 560;
  const ZALO_HEADER_HEIGHT = 50;
  const PANEL_PADDING = isExpanded ? 16 : 32;
  const modalHeight = isExpanded
    ? viewportHeight - PANEL_PADDING - ZALO_HEADER_HEIGHT
    : Math.min(viewportHeight - PANEL_PADDING, NATURAL_MAX_HEIGHT);

  return (
    <Box
      className={`z-[1000] flex flex-col items-center ${isExpanded ? "justify-end pb-2 pt-0" : "justify-center"} ${isExpanded ? "px-1" : "p-4 sm:p-6"}`}
      style={{
        pointerEvents: "none",
        position: "fixed",
        left: 0,
        right: 0,
        top: viewportOffsetTop,
        height: viewportHeight,
      }}
    >
      {/* Backdrop */}
      <Box
        className="absolute inset-0 transition-opacity"
        onClick={handleClose}
        style={{
          pointerEvents: "auto",
          backgroundColor: `${designSystem.colors.brand.primary}66`, // 0.4 opacity
          backdropFilter: "blur(2px)",
        }}
      />

      {/* Modal Chat Panel */}
      <Box
        className={`relative w-full flex flex-col animate-modal-pop overflow-hidden shadow-2xl transition-all duration-300 ease-out ${isExpanded ? "max-w-full" : "max-w-[500px]"}`}
        style={{
          height: modalHeight,
          pointerEvents: "auto",
          backgroundColor: designSystem.colors.background.secondary,
          borderRadius: isExpanded
            ? designSystem.borderRadius.md
            : designSystem.borderRadius.xl,
          transformOrigin: transformOrigin,
          boxShadow: designSystem.colors.brand.chatbotShadow,
        }}
      >
        {/* Header — close on left to avoid Zalo's top-right buttons */}
        <Box
          className="border-b"
          style={{
            backgroundColor: designSystem.colors.background.primary,
            borderColor: designSystem.colors.gray[200],
          }}
        >
          <Box className="px-3 pt-3 pb-2 flex items-center gap-2">
            <Box
              onClick={handleClose}
              className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-all flex-shrink-0"
              style={{ backgroundColor: designSystem.colors.gray[100] }}
            >
              <RiCloseLine size={20} style={{ color: designSystem.colors.gray[600] }} />
            </Box>
            <Box
              className="w-9 h-9 rounded-full flex items-center justify-center shadow-sm overflow-hidden flex-shrink-0"
              style={{ border: `1px solid ${designSystem.colors.gray[200]}` }}
            >
              <img src={chatbotLogo} alt="CCMG Assistant" className="w-[85%] h-[85%] object-contain" />
            </Box>
            <Box className="flex flex-col flex-1 min-w-0">
              <Text
                className="font-[700] text-[15px] leading-tight truncate"
                style={{ color: designSystem.colors.brand.primary }}
              >
                {t("common.chatbot-name")}
              </Text>
              <Text
                className="text-[11px] font-[500] flex items-center gap-1"
                style={{ color: designSystem.colors.brand.blue }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full animate-pulse flex-shrink-0"
                  style={{ backgroundColor: designSystem.colors.brand.blue }}
                ></span>
                {t("common.chatbot-status")}
                <span
                  className="ml-1 px-1.5 py-[1px] rounded text-[9px] font-bold leading-none"
                  style={{
                    backgroundColor: designSystem.colors.brand.status.error.fill,
                    color: designSystem.colors.text.white,
                  }}
                >
                  Beta
                </span>
              </Text>
            </Box>
          </Box>
          {/* Expand/Collapse strip — below title, safe from Zalo buttons */}
          <Box
            onClick={() => setIsExpanded((prev) => !prev)}
            className="flex items-center justify-center gap-1.5 py-1.5 cursor-pointer active:opacity-70 transition-opacity"
            style={{ backgroundColor: designSystem.colors.gray[50] }}
          >
            {isExpanded ? (
              <RiFullscreenExitLine size={13} style={{ color: designSystem.colors.gray[500] }} />
            ) : (
              <RiFullscreenLine size={13} style={{ color: designSystem.colors.gray[500] }} />
            )}
            <Text className="text-[11px] font-medium" style={{ color: designSystem.colors.gray[500] }}>
              {isExpanded ? "Thu nhỏ" : "Phóng to"}
            </Text>
          </Box>
        </Box>

        {/* Message List */}
        <Box className="flex-1 overflow-y-auto p-4 flex flex-col gap-2 no-scrollbar">
          {/* Welcome message — always shown first */}
          <Box
            className="self-start max-w-[90%] p-4 rounded-xl rounded-tl-sm shadow-sm flex flex-col gap-2"
            style={{
              backgroundColor: designSystem.colors.background.primary,
            }}
          >
            <Box className="flex items-center gap-1.5 mb-1">
              <img
                src={chatbotLogo}
                alt="AI"
                className="w-4 h-4 rounded-full object-cover opacity-70"
              />
              <Text
                className="text-[11px] font-semibold"
                style={{ color: designSystem.colors.gray[500] }}
              >
                Assistant
              </Text>
            </Box>
            <Text
              className="text-[14px] leading-relaxed"
              style={{ color: designSystem.colors.brand.primary }}
            >
              Chào bạn! Mình là{" "}
              <strong>Trợ lý Ôn thi Chứng chỉ Hành nghề Môi giới Bất động sản</strong>,
              chuyên hỗ trợ các bạn ôn thi sát hạch Chứng chỉ Hành
              nghề Môi giới Bất động sản tại Việt Nam. Mình có thể
              giúp bạn với những nội dung sau:
            </Text>
            <Box className="flex flex-col gap-1 pl-1">
              {[
                "Trả lời, giải thích câu hỏi trắc nghiệm từ bộ đề thi sát hạch.",
                "Tra cứu và giải thích các quy định pháp luật liên quan đến bất động sản.",
                "Giải thích thuật ngữ chuyên ngành bất động sản một cách dễ hiểu.",
              ].map((item, i) => (
                <Box key={i} className="flex items-start gap-1.5">
                  <span
                    className="mt-[5px] w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{
                      backgroundColor: designSystem.colors.brand.blue,
                    }}
                  />
                  <Text
                    className="text-[13px] leading-relaxed"
                    style={{
                      color: designSystem.colors.brand.primary,
                    }}
                  >
                    {item}
                  </Text>
                </Box>
              ))}
            </Box>
            <Text
              className="text-[13px] leading-relaxed mt-1"
              style={{ color: designSystem.colors.brand.primary }}
            >
              Nếu bạn có câu hỏi cụ thể nào, hãy cho mình biết nhé!
            </Text>
          </Box>

          {state.messages.map((msg) => (
            <ChatMessageItem key={msg.id} msg={msg} />
          ))}

          {/* Typing Indicator */}
          {state.isLoading && (
            <Box
              className="self-start max-w-[90%] p-4 rounded-xl rounded-tl-sm shadow-sm flex gap-1 items-center animate-reveal-vertical"
              style={{
                backgroundColor:
                  designSystem.colors.background.primary,
              }}
            >
              <div
                className="w-2 h-2 rounded-full animate-bounce"
                style={{
                  backgroundColor: designSystem.colors.brand.accent,
                  animationDelay: "0ms",
                }}
              ></div>
              <div
                className="w-2 h-2 rounded-full animate-bounce"
                style={{
                  backgroundColor: designSystem.colors.brand.accent,
                  animationDelay: "150ms",
                }}
              ></div>
              <div
                className="w-2 h-2 rounded-full animate-bounce"
                style={{
                  backgroundColor: designSystem.colors.brand.accent,
                  animationDelay: "300ms",
                }}
              ></div>
            </Box>
          )}

          <div ref={endOfMessagesRef} />
        </Box>

        {/* Input Area */}
        <Box
          className="p-3 sm:p-4 border-t"
          style={{
            backgroundColor: designSystem.colors.background.primary,
            borderColor: designSystem.colors.gray[200],
          }}
        >
          <Box
            className="flex gap-2 items-center p-1 pr-1 pl-4 rounded-[16px] transition-all"
            style={{
              backgroundColor:
                designSystem.colors.background.tertiary,
              border: `1px solid ${designSystem.colors.gray[200]}`,
            }}
          >
            <textarea
              ref={inputRef as any}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              onFocus={() => {
                setTimeout(() => {
                  endOfMessagesRef.current?.scrollIntoView({
                    behavior: "smooth",
                  });
                }, 300);
              }}
              placeholder="Nhập câu hỏi của bạn..."
              rows={3}
              className="flex-1 bg-transparent border-none outline-none py-2 text-[15px] resize-none"
              style={{
                color: designSystem.colors.brand.primary,
                opacity: state.isLoading ? 0.5 : 1,
              }}
            />
            {inputValue && (
              <Box
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setInputValue("");
                  inputRef.current?.focus();
                }}
                className="w-6 h-6 rounded-full flex items-center justify-center cursor-pointer flex-shrink-0"
                style={{ backgroundColor: designSystem.colors.gray[200] }}
              >
                <RiCloseLine size={14} style={{ color: designSystem.colors.gray[500] }} />
              </Box>
            )}
            <Box
              // Prevent input from losing focus (which closes keyboard) when tapping send
              onMouseDown={(e) => e.preventDefault()}
              onTouchStart={(e) => e.preventDefault()}
              onTouchEnd={(e) => {
                e.preventDefault();
                handleSend();
              }}
              onClick={handleSend}
              className="w-10 h-10 rounded-[12px] flex items-center justify-center cursor-pointer transition-all active:scale-90"
              style={
                inputValue.trim() && !state.isLoading
                  ? {
                      backgroundColor: designSystem.colors.brand.blue,
                      color: designSystem.colors.text.white,
                      boxShadow: designSystem.elevation.sm,
                    }
                  : {
                      backgroundColor: designSystem.colors.gray[200],
                      color: designSystem.colors.gray[400],
                    }
              }
            >
              <RiSendPlaneLine
                size={18}
                className={
                  inputValue.trim() && !state.isLoading
                    ? "translate-x-[1px] translate-y-[-1px]"
                    : ""
                }
              />
            </Box>
          </Box>
          <Box className="text-center mt-1">
            <Text
              className="text-[10px]"
              style={{ color: designSystem.colors.gray[400] }}
            >
              Trợ lý AI chỉ mang tính chất hỗ trợ tham khảo, không
              thay thế tư vấn chuyên môn.
            </Text>
          </Box>
        </Box>
      </Box>

      <style>{`
        @keyframes modal-pop {
          0% { opacity: 0; transform: scale(0.1); border-radius: 50%; }
          100% { opacity: 1; transform: scale(1); border-radius: ${designSystem.borderRadius.xl}; }
        }
        .animate-modal-pop {
          animation: modal-pop 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes reveal-vertical {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-reveal-vertical {
          animation: reveal-vertical 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </Box>
  );
};
