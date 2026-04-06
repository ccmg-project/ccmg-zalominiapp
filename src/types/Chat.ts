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
  // Quiz context
  question_id?: string;
  choices?: string[];
  correct_answer?: string;
}

export interface ChatResponse {
  answer: string;
  sources: DocumentChunk[];
  query: string;
  session_id: string;
  // MCQ evaluation (optional)
  selected_option?: string;
  is_correct?: boolean;
  explanation?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: DocumentChunk[];
  timestamp: number;
}
