type ChatHeaderProps = {
  title: string;
  modelName: string;
  serverRunning: boolean | null;
  lmStudioConnected: boolean | null;
  onOpenSidebar: () => void;
};

function statusBadgeClass(status: boolean | null): string {
  if (status === null) {
    return "bg-amber-50 text-amber-700";
  }

  return status ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700";
}

function statusText(status: boolean | null, healthyLabel: string): string {
  if (status === null) {
    return "Checking";
  }

  return status ? healthyLabel : "Offline";
}

export function ChatHeader({
  title,
  modelName,
  serverRunning,
  lmStudioConnected,
  onOpenSidebar,
}: ChatHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur md:px-8">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 md:hidden"
            aria-label="Open chats"
          >
            <span className="text-lg leading-none">☰</span>
          </button>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-500">{modelName}</p>
            <h1 className="text-base font-semibold text-slate-900 md:text-lg">{title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusBadgeClass(serverRunning)}`}>
            Server: {statusText(serverRunning, "Running")}
          </span>
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusBadgeClass(lmStudioConnected)}`}>
            LM Studio: {statusText(lmStudioConnected, "Connected")}
          </span>
        </div>
      </div>
    </header>
  );
}
