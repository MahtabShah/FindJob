export type ThemeMode = 'system' | 'light' | 'dark';

export type ModelId = 'chatgpt-4o' | 'chatgpt-4o-mini' | 'chatgpt-thinking';

export interface ModelOption {
  id: ModelId;
  name: string;
  description: string;
}

export interface Attachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  data: string; // Data URL for images, plain text for text files
  kind: 'image' | 'text';
}

export type FeedbackState = 'up' | 'down' | null;

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  attachments?: Attachment[];
  feedback?: FeedbackState;
  error?: string;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  pinned?: boolean;
  modelId: ModelId;
  messages: ChatMessage[];
}

export interface AppSettings {
  theme: ThemeMode;
  customInstructions: string;
}
