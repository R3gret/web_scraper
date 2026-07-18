"use client";

import { ExtractionResult } from "@/lib/types";

interface HistoryPanelProps {
  history: ExtractionResult[];
  onSelect: (item: ExtractionResult) => void;
  onClear: () => void;
}

function timeAgo(ts: number): string {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

function StatusDot({ status }: { status: ExtractionResult["status"] }) {
  const colors: Record<ExtractionResult["status"], string> = {
    idle: "bg-slate-500",
    loading: "bg-amber-400 animate-pulse",
    success: "bg-emerald-500",
    error: "bg-red-500",
  };
  return (
    <span
      className={`inline-block w-2 h-2 rounded-full flex-shrink-0 ${colors[status]}`}
    />
  );
}

export default function HistoryPanel({
  history,
  onSelect,
  onClear,
}: HistoryPanelProps) {
  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center gap-2 py-10 px-4">
        <span className="text-3xl">🕐</span>
        <p className="text-xs text-slate-500">
          Your last 10 extractions will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
          {history.length} extraction{history.length !== 1 ? "s" : ""}
        </span>
        <button
          onClick={onClear}
          className="text-xs text-slate-500 hover:text-red-400 transition-colors"
        >
          Clear all
        </button>
      </div>
      {history.map((item) => (
        <button
          key={item.id}
          onClick={() => onSelect(item)}
          className="w-full text-left p-3 rounded-xl bg-slate-800/50 border border-slate-700/60
            hover:bg-slate-700/50 hover:border-violet-500/40 transition-all duration-200 group"
        >
          <div className="flex items-start gap-2">
            <StatusDot status={item.status} />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-slate-200 truncate font-medium group-hover:text-violet-300 transition-colors">
                {item.url || "Pasted text"}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {timeAgo(item.timestamp)}
                {item.duration && (
                  <span className="ml-1.5 text-emerald-600">
                    · {(item.duration / 1000).toFixed(1)}s
                  </span>
                )}
              </p>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
