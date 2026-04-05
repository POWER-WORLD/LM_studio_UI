import type { ChatMessage } from "../types/chat";
import { MessageContent } from "./MessageContent";

type MessageBubbleProps = {
  message: ChatMessage;
};

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[90%] rounded-2xl px-4 py-3 shadow-sm transition-all duration-200 md:max-w-[82%] ${
          isUser
            ? "rounded-br-sm bg-cyan-600 text-white"
            : "rounded-bl-sm border border-slate-200 bg-white text-slate-900"
        }`}
      >
        <MessageContent content={message.content} isAssistant={!isUser} />
      </div>
    </div>
  );
}
