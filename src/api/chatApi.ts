import axios, { AxiosInstance } from 'axios';
import { ChatRequest, ChatResponse } from '@/types/Chat';
import { API_ENDPOINTS } from './endpoints';

/**
 * Dedicated HTTP client cho AI Chatbot API (base URL riêng biệt với backend chính)
 */
const AI_BASE_URL = import.meta.env.VITE_API_AI_URL || '';

const chatApiClient: AxiosInstance = axios.create({
    baseURL: AI_BASE_URL,
    timeout: 30000, // AI responses có thể chậm hơn
    headers: {
        'Content-Type': 'application/json',
    },
});

/**
 * Gửi tin nhắn tới AI chatbot và nhận phản hồi
 */
export const sendChatMessage = async (payload: ChatRequest): Promise<ChatResponse> => {
    const response = await chatApiClient.post<ChatResponse>(
        API_ENDPOINTS.CHAT.SEND,
        payload,
    );
    return response.data;
};
