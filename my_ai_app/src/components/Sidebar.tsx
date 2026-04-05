import type { Conversation } from "../types/chat";
import { formatConversationTime, getConversationPreview } from "../utils/chat";

type SidebarProps = {
  conversations: Conversation[];
  activeConversationId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onNewChat: () => void;
  onSelectConversation: (conversationId: string) => void;
  onDeleteConversation: (conversationId: string) => void;
};

export function Sidebar({
  conversations,
  activeConversationId,
  isOpen,
  onClose,
  onNewChat,
  onSelectConversation,
  onDeleteConversation,
}: SidebarProps) {
  const orderedConversations = [...conversations].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );

  return (
    <>
      {isOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-slate-950/40 md:hidden"
          onClick={onClose}
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-80 flex-col border-r border-slate-200 bg-slate-50 transition-transform duration-300 md:static md:w-72 md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="border-b border-slate-200 p-4">
          <button
            type="button"
            onClick={onNewChat}
            className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            + New Chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 py-3">
          <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Recent</p>

          <ul className="space-y-1">
            {orderedConversations.map((conversation) => {
              const isActive = conversation.id === activeConversationId;
              const preview = getConversationPreview(conversation.messages);

              return (
                <li key={conversation.id} className="group">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectConversation(conversation.id);
                        onClose();
                      }}
                      className={`w-full rounded-lg px-3 py-2 pr-11 text-left transition ${
                        isActive
                          ? "bg-white shadow-sm ring-1 ring-cyan-300"
                          : "hover:bg-white hover:shadow-sm"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-slate-900">{conversation.title}</p>
                        <span className="shrink-0 text-xs text-slate-500">
                          {formatConversationTime(conversation.updatedAt)}
                        </span>
                      </div>
                      <p className="line-clamp-1 pt-1 text-xs text-slate-600">{preview}</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteConversation(conversation.id)}
                      aria-label={`Delete ${conversation.title}`}
                      className={`absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white/90 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 focus:opacity-100 ${
                        isActive
                          ? "opacity-100"
                          : "opacity-100 md:opacity-0 md:group-hover:opacity-100"
                      }`}
                    >
                      <span className="text-sm" aria-hidden="true">🗑</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="border-t border-slate-200 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-600 text-sm font-semibold text-white">
              U
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">Pavan kumar</p>
              <p className="truncate text-xs text-slate-500">Pro workspace</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
