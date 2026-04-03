import { atom } from "jotai";
import { ChatMessage } from "@/types/Chat";

const SESSION_KEY = "chatbot_session_id";
const MESSAGES_KEY = "chatbot_messages";

const loadSessionId = (): string | undefined =>
  sessionStorage.getItem(SESSION_KEY) || undefined;

const loadMessages = (): ChatMessage[] => {
  try {
    const raw = sessionStorage.getItem(MESSAGES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export interface ChatbotState {
  isOpen: boolean;
  isHidden: boolean;
  messages: ChatMessage[];
  sessionId?: string;
  isLoading: boolean;
  toggleRect?: { x: number; y: number; width: number; height: number };
  prefillData?: {
    query: string;
    choices?: string[];
    correct_answer?: string;
    question_id?: string;
  };
}

const baseAtom = atom<ChatbotState>({
  isOpen: false,
  isHidden: false,
  messages: loadMessages(),
  sessionId: loadSessionId(),
  isLoading: false,
});

export const chatbotStateAtom = atom(
  (get) => get(baseAtom),
  (_get, set, update: ChatbotState | ((prev: ChatbotState) => ChatbotState)) => {
    set(baseAtom, (prev) => {
      const next = typeof update === "function" ? update(prev) : update;
      // Persist sessionId & messages to sessionStorage
      if (next.sessionId) {
        sessionStorage.setItem(SESSION_KEY, next.sessionId);
      }
      if (next.messages !== prev.messages) {
        sessionStorage.setItem(MESSAGES_KEY, JSON.stringify(next.messages));
      }
      return next;
    });
  },
);
