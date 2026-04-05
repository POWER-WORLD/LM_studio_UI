export type ChatRole = "system" | "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: string;
}

export interface ChatRequestPayload {
  messages: Array<Pick<ChatMessage, "role" | "content">>;
  model?: string;
  temperature?: number;
  systemPrompt?: string;
}

export interface ChatApiResponse {
  success: boolean;
  message?: string;
  model?: string;
  error?: string;
}

export interface BackendStatusResponse {
  server_running: boolean;
  lm_studio_connected: boolean;
}
