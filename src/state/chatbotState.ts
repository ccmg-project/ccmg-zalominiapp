import { atom } from "jotai";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export const chatbotStateAtom = atom({
  isOpen: false,
  messages: [
    {
      id: "1",
      role: "assistant",
      content:
        "Xin chào! Tôi là Trợ lý AI pháp luật. Tôi có thể giúp gì cho bạn trong việc ôn thi môi giới BĐS?",
      timestamp: Date.now(),
    },
  ] as Message[],
});
