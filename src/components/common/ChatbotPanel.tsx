import { useState } from "react";
import { useAtom } from "jotai";
import { Box, Text } from "zmp-ui";
import { chatbotStateAtom, Message } from "@/state/chatbotState";
import { IoClose, IoSend, IoTerminal } from "react-icons/io5";

export const ChatbotPanel = () => {
  const [state, setState] = useAtom(chatbotStateAtom);
  const [inputValue, setInputValue] = useState("");

  if (!state.isOpen) return null;

  const handleClose = () => {
    setState((prev) => ({ ...prev, isOpen: false }));
  };

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const newUserMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputValue,
      timestamp: Date.now(),
    };

    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, newUserMsg],
    }));
    setInputValue("");

    // Mock AI reply
    setTimeout(() => {
      const aiReply: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `Đang phân tích yêu cầu: "${inputValue}"... Dữ liệu pháp luật cho thấy điều này thuộc Chương 2, Mục 4 của Luật Kinh doanh BĐS.`,
        timestamp: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, aiReply],
      }));
    }, 1000);
  };

  return (
    <Box
      className="fixed inset-0 z-[1000] flex justify-end"
      style={{ pointerEvents: "none" }}
    >
      {/* Backdrop */}
      <Box
        className="absolute inset-0 bg-black/20 backdrop-blur-[2px]"
        onClick={handleClose}
        style={{ pointerEvents: "auto" }}
      />

      {/* Panel */}
      <Box
        className="relative w-[85%] h-full bg-[#FFFFFF] border-l-[3px] border-[#EA580C] shadow-2xl flex flex-col animate-slide-in-right"
        style={{ pointerEvents: "auto", borderRadius: "0" }}
      >
        {/* Header */}
        <Box className="p-4 bg-[#202244] text-white flex justify-between items-center">
          <Box className="flex items-center gap-2">
            <IoTerminal className="text-[#EA580C]" />
            <Text className="font-mono font-bold text-sm tracking-tighter">
              AI_ASSISTANT_V1.0
            </Text>
          </Box>
          <IoClose size={24} onClick={handleClose} className="cursor-pointer" />
        </Box>

        {/* Message List */}
        <Box className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 no-scrollbar bg-[#F8FAFC]">
          {state.messages.map((msg, index) => (
            <Box
              key={msg.id}
              className={`max-w-[90%] p-3 border animate-reveal-vertical ${
                msg.role === "assistant"
                  ? "self-start bg-white border-gray-200 text-[#202244]"
                  : "self-end bg-[#EEF5FA] border-[#2F5D8A]/30 text-[#202244]"
              }`}
              style={{
                borderRadius: "2px",
                animationDelay: `${index * 0.1}s`,
              }}
            >
              <Text
                className={`${msg.role === "assistant" ? "font-mono text-xs leading-relaxed" : "text-sm"}`}
              >
                {msg.role === "assistant" && (
                  <span className="text-[#EA580C] mr-1 font-bold">[AI]:</span>
                )}
                {msg.content}
              </Text>
            </Box>
          ))}
        </Box>

        {/* Input Area */}
        <Box className="p-4 border-t border-gray-100 bg-white">
          <Box className="flex gap-2 items-center border-[2px] border-[#EA580C]/20 p-1 focus-within:border-[#EA580C] transition-all">
            <input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSend()}
              placeholder="Nhập mã lệnh hoặc câu hỏi..."
              className="flex-1 bg-transparent border-none outline-none px-2 py-2 text-sm font-mono"
            />
            <Box
              onClick={handleSend}
              className="w-10 h-10 bg-[#EA580C] text-white flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
            >
              <IoSend size={18} />
            </Box>
          </Box>
        </Box>

        {/* HUD Decorations */}
        <Box className="absolute bottom-2 left-2 pointer-events-none opacity-20">
          <Text className="font-mono text-[8px] text-[#EA580C]">
            SECURE_CONNECTION_ESTABLISHED
          </Text>
        </Box>
      </Box>

      <style>{`
        @keyframes slide-in-right {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .animate-slide-in-right {
          animation: slide-in-right 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes reveal-vertical {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-reveal-vertical {
          animation: reveal-vertical 0.3s ease-out forwards;
        }
      `}</style>
    </Box>
  );
};
