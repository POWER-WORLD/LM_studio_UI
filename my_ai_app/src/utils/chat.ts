import type { ChatMessage } from "../types/chat";

export function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function deriveConversationTitle(input: string): string {
  const normalized = input.trim().replace(/\s+/g, " ");

  if (!normalized) {
    return "New chat";
  }

  if (normalized.length <= 42) {
    return normalized;
  }

  return `${normalized.slice(0, 39)}...`;
}

export function formatConversationTime(isoDate: string): string {
  const date = new Date(isoDate);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();

  if (isToday) {
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

export function getConversationPreview(messages: ChatMessage[]): string {
  const latestVisibleMessage = [...messages]
    .reverse()
    .find((message) => message.role !== "system");

  if (!latestVisibleMessage) {
    return "Start a new discussion";
  }

  return latestVisibleMessage.content;
}
