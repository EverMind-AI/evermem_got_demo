export interface Memory {
  id: string;
  content: string;
  metadata: {
    bookTitle: string;
    chapterNumber?: number;
    chapterName?: string;
  };
  relevanceScore?: number;
  // Rich fields from EverMind Cloud API
  subject?: string;           // Concise title/headline
  summary?: string;           // Short summary paragraph
  episode?: string;           // Detailed narrative with timestamps
  originalContent?: string;   // The actual source text from the book
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatState {
  messages: Message[];
  currentMemories: Memory[];
  isLoading: boolean;
  error: string | null;
}

export interface SSEEvent {
  type: 'memories' | 'token' | 'done' | 'error';
  memories?: Memory[];
  token?: string;
  message?: string;
}
