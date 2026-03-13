export interface DocumentChunk {
  id: string;
  content: string;
  score: number;
  metadata: Record<string, any>;
}

export interface ChatRequest {
  query: string;
  user_id?: string;
  session_id?: string;
  filters?: Record<string, any> | null;
}

export interface ChatResponse {
  answer: string;
  sources: DocumentChunk[];
  query: string;
  session_id: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: DocumentChunk[];
  timestamp: number;
}
