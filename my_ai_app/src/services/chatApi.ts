import axios from "axios";

import type { BackendStatusResponse, ChatApiResponse, ChatRequestPayload } from "../types/chat";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000",
  timeout: 60_000,
  headers: {
    "Content-Type": "application/json",
  },
});

export async function sendChatRequest(payload: ChatRequestPayload): Promise<{ message: string; model?: string }> {
  try {
    const response = await apiClient.post<ChatApiResponse>("/chat", {
      messages: payload.messages,
      model: payload.model,
      temperature: payload.temperature,
      system_prompt: payload.systemPrompt,
    });

    if (!response.data.success || !response.data.message) {
      throw new Error(response.data.error ?? "Empty AI response");
    }

    return {
      message: response.data.message,
      model: response.data.model,
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const data = error.response?.data as { detail?: string; error?: string } | undefined;
      const detail =
        data?.error ??
        data?.detail ??
        error.message;
      throw new Error(detail || "Failed to contact backend");
    }

    throw error;
  }
}

export async function fetchBackendStatus(): Promise<{ serverRunning: boolean; lmStudioConnected: boolean }> {
  const response = await apiClient.get<BackendStatusResponse>("/status");

  return {
    serverRunning: response.data.server_running,
    lmStudioConnected: response.data.lm_studio_connected,
  };
}
