type MessageContentProps = {
	content: string;
	isAssistant?: boolean;
};

export function MessageContent({ content, isAssistant = false }: MessageContentProps) {
	const parts = content
		.split(/\n{2,}/)
		.map((part) => part.trim())
		.filter(Boolean);

	if (parts.length === 0) {
		return null;
	}

	return (
		<div className={`space-y-3 text-sm leading-6 ${isAssistant ? "text-slate-800" : "text-white"}`}>
			{parts.map((part, index) => (
				<p key={`${index}-${part.slice(0, 20)}`} className="whitespace-pre-wrap break-words">
					{part}
				</p>
			))}
		</div>
	);
}
