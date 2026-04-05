import type { KeyboardEvent } from "react";

type ChatComposerProps = {
  value: string;
  disabled: boolean;
  isLoading: boolean;
  onChange: (nextValue: string) => void;
  onSend: () => void;
};

export function ChatComposer({ value, disabled, isLoading, onChange, onSend }: ChatComposerProps) {
  const canSend = value.trim().length > 0 && !disabled;

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (canSend) {
        onSend();
      }
    }
  };

  return (
    <div className="sticky bottom-0 border-t border-slate-200/80 bg-white/95 px-4 py-4 backdrop-blur md:px-8">
      <div className="mx-auto flex max-w-5xl items-end gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm focus-within:border-cyan-400 focus-within:shadow-cyan-100">
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="Ask anything. Use Shift+Enter for a new line."
          className="max-h-40 min-h-12 flex-1 resize-y border-none bg-transparent px-2 py-2 text-[15px] text-slate-900 outline-none placeholder:text-slate-400"
        />

        <button
          type="button"
          onClick={onSend}
          disabled={!canSend}
          className="inline-flex h-11 min-w-24 items-center justify-center rounded-xl bg-cyan-600 px-4 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isLoading ? "Thinking" : "Send"}
        </button>
      </div>
    </div>
  );
}
