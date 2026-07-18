"use client";

import { useCallback, useState } from "react";

interface ResultPanelProps {
  result: Record<string, unknown> | null;
  status: "idle" | "loading" | "success" | "error";
  error?: string;
  duration?: number;
}

// Recursively render JSON with syntax highlighting
function JsonNode({
  value,
  depth = 0,
}: {
  value: unknown;
  depth?: number;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const indent = depth * 16;

  if (value === null) return <span className="text-slate-500">null</span>;
  if (typeof value === "boolean")
    return (
      <span className="text-cyan-400">{value ? "true" : "false"}</span>
    );
  if (typeof value === "number")
    return <span className="text-amber-400">{value}</span>;
  if (typeof value === "string")
    return <span className="text-emerald-400">&quot;{value}&quot;</span>;

  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-slate-400">[]</span>;
    return (
      <span>
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="text-violet-400 hover:text-violet-300 transition-colors text-xs mr-1"
        >
          {collapsed ? "▶" : "▼"}
        </button>
        {collapsed ? (
          <span className="text-slate-500">[{value.length} items]</span>
        ) : (
          <span>
            {"["}
            <div style={{ marginLeft: indent + 16 }}>
              {value.map((item, i) => (
                <div key={i} className="py-0.5">
                  <JsonNode value={item} depth={depth + 1} />
                  {i < value.length - 1 && (
                    <span className="text-slate-600">,</span>
                  )}
                </div>
              ))}
            </div>
            {"]"}
          </span>
        )}
      </span>
    );
  }

  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0)
      return <span className="text-slate-400">{"{}"}</span>;
    return (
      <span>
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="text-violet-400 hover:text-violet-300 transition-colors text-xs mr-1"
        >
          {collapsed ? "▶" : "▼"}
        </button>
        {collapsed ? (
          <span className="text-slate-500">{`{${entries.length} keys}`}</span>
        ) : (
          <span>
            {"{"}
            <div style={{ marginLeft: indent + 16 }}>
              {entries.map(([k, v], i) => (
                <div key={k} className="py-0.5">
                  <span className="text-violet-300">&quot;{k}&quot;</span>
                  <span className="text-slate-500">: </span>
                  <JsonNode value={v} depth={depth + 1} />
                  {i < entries.length - 1 && (
                    <span className="text-slate-600">,</span>
                  )}
                </div>
              ))}
            </div>
            {"}"}
          </span>
        )}
      </span>
    );
  }

  return <span>{String(value)}</span>;
}

function SkeletonLoader() {
  return (
    <div className="space-y-3 animate-pulse">
      {[80, 60, 90, 50, 75].map((w, i) => (
        <div key={i} className="flex gap-3 items-center">
          <div
            className="h-3 rounded bg-slate-700"
            style={{ width: `${w * 0.3}%` }}
          />
          <div
            className="h-3 rounded bg-slate-600/60"
            style={{ width: `${w * 0.6}%` }}
          />
        </div>
      ))}
      <div className="pt-2 space-y-2">
        {[70, 55].map((w, i) => (
          <div
            key={i}
            className="h-3 rounded bg-slate-700/50"
            style={{ width: `${w}%` }}
          />
        ))}
      </div>
    </div>
  );
}

export default function ResultPanel({
  result,
  status,
  error,
  duration,
}: ResultPanelProps) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = useCallback(async () => {
    if (!result) return;
    await navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [result]);

  function downloadJson() {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `nuextract-${Date.now()}.json`;
    a.click();
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
            Extracted JSON
          </span>
          {status === "success" && duration && (
            <span className="text-xs text-emerald-500 font-mono bg-emerald-500/10 px-2 py-0.5 rounded-full">
              {(duration / 1000).toFixed(2)}s
            </span>
          )}
        </div>
        {status === "success" && result && (
          <div className="flex items-center gap-2">
            <button
              onClick={copyToClipboard}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700
                hover:border-violet-500/60 text-slate-300 hover:text-violet-300 transition-all duration-200"
            >
              {copied ? "✓ Copied!" : "📋 Copy"}
            </button>
            <button
              onClick={downloadJson}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700
                hover:border-cyan-500/60 text-slate-300 hover:text-cyan-300 transition-all duration-200"
            >
              ⬇ Export
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      <div
        className={`flex-1 min-h-[280px] rounded-xl border p-4 font-mono text-sm overflow-auto transition-all duration-300
          ${
            status === "error"
              ? "bg-red-950/30 border-red-500/30"
              : "bg-slate-950/60 border-slate-700"
          }`}
      >
        {status === "idle" && (
          <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-8">
            <div className="text-5xl">🤖</div>
            <p className="text-slate-400 text-sm max-w-xs">
              Define your schema and provide a URL or text, then click{" "}
              <strong className="text-violet-400">Extract</strong> to run
              NuExtract.
            </p>
          </div>
        )}
        {status === "loading" && <SkeletonLoader />}
        {status === "error" && (
          <div className="flex flex-col gap-2">
            <p className="text-red-400 font-semibold">⚠ Extraction Failed</p>
            <p className="text-red-300/80 text-xs">{error}</p>
          </div>
        )}
        {status === "success" && result && (
          <div className="animate-fade-in text-slate-200 leading-relaxed">
            <JsonNode value={result} />
          </div>
        )}
      </div>
    </div>
  );
}
