import { useAtom } from "jotai";
import { chatbotStateAtom } from "@/state/chatbotState";
import { IoSparkles } from "react-icons/io5";

export const ChatbotToggle = () => {
  const [state, setState] = useAtom(chatbotStateAtom);

  const toggleChat = () => {
    setState((prev) => ({ ...prev, isOpen: !prev.isOpen }));
  };

  return (
    <div
      onClick={toggleChat}
      className={`fixed bottom-6 right-6 w-12 h-12 flex items-center justify-center cursor-pointer z-[60] transition-all duration-300 active:scale-90 ${
        state.isOpen ? "bg-[#EA580C] rotate-90" : "bg-[#202244]"
      }`}
      style={{
        clipPath:
          "polygon(20% 0%, 80% 0%, 100% 20%, 100% 80%, 80% 100%, 20% 100%, 0% 80%, 0% 20%)", // Octagonal HUD shape
        boxShadow: "0 0 15px rgba(234, 88, 12, 0.3)",
      }}
    >
      <IoSparkles
        size={24}
        className={`transition-colors duration-300 ${
          state.isOpen ? "text-white" : "text-[#C8D9E6]"
        }`}
      />
    </div>
  );
};
