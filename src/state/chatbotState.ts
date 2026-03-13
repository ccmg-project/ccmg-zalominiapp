import { atom } from "jotai";
import { ChatMessage } from "@/types/Chat";

export interface ChatbotState {
  isOpen: boolean;
  isHidden: boolean;
  messages: ChatMessage[];
  sessionId?: string;
  isLoading: boolean;
  toggleRect?: { x: number; y: number; width: number; height: number };
}

export const chatbotStateAtom = atom<ChatbotState>({
  isOpen: false,
  isHidden: false,
  messages: [],
  sessionId: undefined,
  isLoading: false,
});
