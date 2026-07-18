"use client";

import { useState } from "react";

type InputMode = "url" | "text";

interface UrlInputProps {
  url: string;
  text: string;
  onUrlChange: (v: string) => void;
  onTextChange: (v: string) => void;
  mode: InputMode;
  onModeChange: (m: InputMode) => void;
}

export default function UrlInput({
  url,
  text,
  onUrlChange,
  onTextChange,
  mode,
  onModeChange,
}: UrlInputProps) {
  const [urlError, setUrlError] = useState<string | null>(null);

  function handleUrlChange(v: string) {
    onUrlChange(v);
    if (!v) { setUrlError(null); return; }
    try {
      new URL(v);
      setUrlError(null);
    } catch {
      setUrlError("Enter a valid URL (https://...)");
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Mode toggle */}
      <div className="flex items-center gap-1 p-1 bg-slate-900/80 border border-slate-700 rounded-xl w-fit">
        {(["url", "text"] as InputMode[]).map((m) => (
          <button
            key={m}
            onClick={() => onModeChange(m)}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200
              ${
                mode === m
                  ? "bg-violet-600 text-white shadow-[0_0_16px_rgba(124,58,237,0.5)]"
                  : "text-slate-400 hover:text-slate-200"
              }`}
          >
            {m === "url" ? "🌐 URL" : "📄 Paste Text"}
          </button>
        ))}
      </div>

      {mode === "url" ? (
        <div>
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest block mb-1.5">
            Target URL
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm pointer-events-none">
              https://
            </span>
            <input
              type="url"
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="example.com/pricing"
              className={`w-full bg-slate-900/80 border rounded-xl pl-16 pr-4 py-3 text-sm text-slate-200
                focus:outline-none focus:ring-2 transition-all duration-200 placeholder-slate-600
                ${
                  urlError
                    ? "border-red-500/60 focus:ring-red-500/40"
                    : "border-slate-700 focus:ring-violet-500/40 focus:border-violet-500/60"
                }`}
            />
          </div>
          {urlError && (
            <p className="mt-1 text-xs text-red-400">{urlError}</p>
          )}
          <p className="mt-1.5 text-xs text-slate-500 flex items-center gap-1.5">
            <span className="text-violet-500">🎭</span>
            Scraped using a real Chromium browser — works on Shopee, Lazada, Amazon &amp; other JS-heavy sites. Allow 10–20s.
          </p>
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
              Raw Text
            </label>
            <span className="text-xs text-slate-500">
              {text.length.toLocaleString()} chars
            </span>
          </div>
          <textarea
            value={text}
            onChange={(e) => onTextChange(e.target.value)}
            rows={8}
            placeholder="Paste the scraped website text here (e.g. output from BeautifulSoup)..."
            className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 resize-y
              focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/60 
              transition-all duration-200 placeholder-slate-600"
          />
        </div>
      )}
    </div>
  );
}
