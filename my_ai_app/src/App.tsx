import { useEffect, useMemo, useRef, useState } from "react";

import { ChatComposer } from "./components/ChatComposer";
import { ChatHeader } from "./components/ChatHeader";
import { MessageBubble } from "./components/MessageBubble";
import { Sidebar } from "./components/Sidebar";
import { TypingIndicator } from "./components/TypingIndicator";
import { fetchBackendStatus, sendChatRequest } from "./services/chatApi";
import type { ChatMessage, ChatRole, Conversation } from "./types/chat";
import { createId, deriveConversationTitle } from "./utils/chat";

const DEFAULT_MODEL_NAME = "local-model";
const DEFAULT_SYSTEM_PROMPT = "You are a helpful assistant. Keep answers clear and practical.";

function nowIso(): string {
  return new Date().toISOString();
}

function createMessage(role: ChatRole, content: string): ChatMessage {
  return {
    id: createId(),
    role,
    content,
    createdAt: nowIso(),
  };
}

function createConversation(title: string, messages: ChatMessage[]): Conversation {
  return {
    id: createId(),
    title,
    messages,
    updatedAt: nowIso(),
  };
}

const INITIAL_CONVERSATIONS: Conversation[] = [];

function App() {
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [modelName, setModelName] = useState(DEFAULT_MODEL_NAME);
  const [temperature, setTemperature] = useState(0.7);
  const [systemPrompt, setSystemPrompt] = useState(DEFAULT_SYSTEM_PROMPT);
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [serverRunning, setServerRunning] = useState<boolean | null>(null);
  const [lmStudioConnected, setLmStudioConnected] = useState<boolean | null>(null);
  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);

  const activeConversation = useMemo(
    () => conversations.find((conversation) => conversation.id === activeConversationId),
    [conversations, activeConversationId],
  );

  useEffect(() => {
    if (!activeConversation && conversations.length > 0) {
      setActiveConversationId(conversations[0].id);
      return;
    }

    if (conversations.length === 0) {
      setActiveConversationId(null);
    }
  }, [activeConversation, conversations]);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversation?.messages.length, loading]);

  useEffect(() => {
    let mounted = true;

    const refreshStatus = async () => {
      try {
        const status = await fetchBackendStatus();

        if (!mounted) {
          return;
        }

        setServerRunning(status.serverRunning);
        setLmStudioConnected(status.lmStudioConnected);
      } catch {
        if (!mounted) {
          return;
        }

        setServerRunning(false);
        setLmStudioConnected(false);
      }
    };

    void refreshStatus();
    const intervalId = setInterval(() => {
      void refreshStatus();
    }, 10_000);

    return () => {
      mounted = false;
      clearInterval(intervalId);
    };
  }, []);

  const visibleMessages = (activeConversation?.messages ?? []).filter(
    (message) => message.role !== "system",
  );

  const handleNewChat = () => {
    const conversation = createConversation("New chat", []);

    setConversations((previous) => [conversation, ...previous]);
    setActiveConversationId(conversation.id);
    setInput("");
    setError(null);
    setSidebarOpen(false);
  };

  const handleDeleteConversation = (conversationId: string) => {
    const targetConversation = conversations.find((conversation) => conversation.id === conversationId);

    if (!targetConversation) {
      return;
    }

    const approved = window.confirm(`Delete chat \"${targetConversation.title}\"?`);

    if (!approved) {
      return;
    }

    const remainingConversations = conversations.filter(
      (conversation) => conversation.id !== conversationId,
    );

    if (remainingConversations.length === 0) {
      setConversations([]);
      setActiveConversationId(null);
      setInput("");
      setError(null);
      setSidebarOpen(false);
      return;
    }

    setConversations(remainingConversations);

    if (conversationId === activeConversationId) {
      const fallbackConversation = [...remainingConversations].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      )[0];
      setActiveConversationId(fallbackConversation.id);
      setInput("");
      setError(null);
    }
  };

  const handleSendMessage = async () => {
    const text = input.trim();

    if (!text || loading || !activeConversation) {
      return;
    }

    setError(null);

    const conversationId = activeConversation.id;
    const userMessage = createMessage("user", text);
    const optimisticMessages = [...activeConversation.messages, userMessage];
    const shouldSetTitle = !activeConversation.messages.some((message) => message.role === "user");

    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              title: shouldSetTitle ? deriveConversationTitle(text) : conversation.title,
              messages: optimisticMessages,
              updatedAt: nowIso(),
            }
          : conversation,
      ),
    );

    setInput("");
    setLoading(true);

    try {
      const response = await sendChatRequest({
        model: modelName.trim() || undefined,
        temperature,
        systemPrompt: systemPrompt.trim() || undefined,
        messages: optimisticMessages.map((message) => ({
          role: message.role,
          content: message.content,
        })),
      });

      const assistantMessage = createMessage("assistant", response.message);

      setConversations((previous) =>
        previous.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                messages: [...conversation.messages, assistantMessage],
                updatedAt: nowIso(),
              }
            : conversation,
        ),
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to fetch response from the backend.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-slate-200">
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNewChat={handleNewChat}
        onSelectConversation={setActiveConversationId}
        onDeleteConversation={handleDeleteConversation}
      />

      <section className="relative flex min-w-0 flex-1 flex-col bg-gradient-to-br from-stone-100 via-white to-cyan-50">
        <ChatHeader
          title={activeConversation?.title ?? "AI Chat"}
          modelName={modelName || DEFAULT_MODEL_NAME}
          serverRunning={serverRunning}
          lmStudioConnected={lmStudioConnected}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <div className="border-b border-slate-200/80 bg-white/70 px-4 py-3 md:px-8">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">Request Settings</p>
              <button
                type="button"
                onClick={() => setShowSettings((previous) => !previous)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-100"
              >
                {showSettings ? "Hide" : "Show"}
              </button>
            </div>

            {showSettings && (
              <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm md:grid-cols-3">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-slate-600">Model</span>
                  <input
                    value={modelName}
                    onChange={(event) => setModelName(event.target.value)}
                    placeholder="local-model"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-cyan-500"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-slate-600">Temperature: {temperature.toFixed(1)}</span>
                  <input
                    type="range"
                    min={0}
                    max={1.5}
                    step={0.1}
                    value={temperature}
                    onChange={(event) => setTemperature(Number(event.target.value))}
                    className="h-9"
                  />
                </label>

                <label className="flex flex-col gap-1.5 md:col-span-3">
                  <span className="text-xs font-medium text-slate-600">System Prompt</span>
                  <textarea
                    rows={2}
                    value={systemPrompt}
                    onChange={(event) => setSystemPrompt(event.target.value)}
                    placeholder="Optional behavior instructions"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-cyan-500"
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        <main className="chat-scrollbar flex-1 overflow-y-auto px-4 py-6 md:px-8">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
            {visibleMessages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}

            {loading && <TypingIndicator />}

            {error && (
              <div className="w-fit rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 shadow-sm">
                {error}
              </div>
            )}

            <div ref={endOfMessagesRef} />
          </div>
        </main>

        <ChatComposer
          value={input}
          disabled={loading}
          isLoading={loading}
          onChange={setInput}
          onSend={handleSendMessage}
        />
      </section>
    </div>
  );
}

export default App;