"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Header from "@/components/Header";
import UrlInput from "@/components/UrlInput";
import SchemaEditor from "@/components/SchemaEditor";
import ResultPanel from "@/components/ResultPanel";
import HistoryPanel from "@/components/HistoryPanel";
import { ExtractionResult } from "@/lib/types";

const DEFAULT_SCHEMA = JSON.stringify(
  {
    company_name: "",
    pricing_tiers: [],
    core_features: [],
    target_audience: "",
  },
  null,
  2
);

const LS_KEY = "nuextract_history";

function genId() {
  return Math.random().toString(36).slice(2, 10);
}

export default function HomePage() {
  const [mode, setMode] = useState<"url" | "text">("url");
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [schema, setSchema] = useState(DEFAULT_SCHEMA);

  const [status, setStatus] = useState<ExtractionResult["status"]>("idle");
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | undefined>();
  const [duration, setDuration] = useState<number | undefined>();

  const [history, setHistory] = useState<ExtractionResult[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const abortRef = useRef<AbortController | null>(null);

  // Load history from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) setHistory(JSON.parse(raw));
    } catch {}
  }, []);

  function saveHistory(h: ExtractionResult[]) {
    setHistory(h);
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(h));
    } catch {}
  }

  const handleExtract = useCallback(async () => {
    if (status === "loading") {
      abortRef.current?.abort();
      return;
    }

    // Validate schema
    try {
      JSON.parse(schema);
    } catch {
      setError("Fix your JSON schema first.");
      setStatus("error");
      return;
    }

    if (mode === "url" && !url.trim()) {
      setError("Please enter a URL.");
      setStatus("error");
      return;
    }
    if (mode === "text" && !text.trim()) {
      setError("Please paste some text.");
      setStatus("error");
      return;
    }

    const ctrl = new AbortController();
    abortRef.current = ctrl;

    setStatus("loading");
    setResult(null);
    setError(undefined);
    setDuration(undefined);

    const histId = genId();
    const histEntry: ExtractionResult = {
      id: histId,
      timestamp: Date.now(),
      url: mode === "url" ? url : undefined,
      rawText: mode === "text" ? text : undefined,
      schema,
      result: null,
      status: "loading",
    };
    saveHistory([histEntry, ...history].slice(0, 10));

    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: mode === "url" ? url : undefined,
          text: mode === "text" ? text : undefined,
          schema,
        }),
        signal: ctrl.signal,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Extraction failed.");
      }

      setResult(data.result);
      setDuration(data.duration);
      setStatus("success");

      setHistory((prev) => {
        const updated = prev.map((h) =>
          h.id === histId
            ? { ...h, result: data.result, status: "success" as const, duration: data.duration }
            : h
        );
        localStorage.setItem(LS_KEY, JSON.stringify(updated));
        return updated;
      });
    } catch (e) {
      if ((e as Error).name === "AbortError") {
        setStatus("idle");
        return;
      }
      const msg = (e as Error).message;
      setError(msg);
      setStatus("error");

      setHistory((prev) => {
        const updated = prev.map((h) =>
          h.id === histId ? { ...h, status: "error" as const, error: msg } : h
        );
        localStorage.setItem(LS_KEY, JSON.stringify(updated));
        return updated;
      });
    }
  }, [status, schema, mode, url, text, history]);

  function loadFromHistory(item: ExtractionResult) {
    if (item.url) {
      setMode("url");
      setUrl(item.url);
    } else if (item.rawText) {
      setMode("text");
      setText(item.rawText);
    }
    setSchema(item.schema);
    if (item.result) {
      setResult(item.result);
      setStatus("success");
      setDuration(item.duration);
    }
  }

  const isLoading = status === "loading";

  return (
    <div className="flex flex-col min-h-screen bg-[#080b12]">
      {/* Background mesh gradient */}
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        aria-hidden="true"
      >
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-violet-800/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-cyan-800/10 rounded-full blur-[100px]" />
      </div>

      <Header />

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`border-r border-slate-800 bg-slate-950/60 backdrop-blur-sm flex-shrink-0 transition-all duration-300 overflow-y-auto
            ${sidebarOpen ? "w-64" : "w-0 overflow-hidden"}`}
        >
          <div className="p-4 w-64">
            <HistoryPanel
              history={history}
              onSelect={loadFromHistory}
              onClear={() => saveHistory([])}
            />
          </div>
        </aside>

        {/* Sidebar toggle */}
        <button
          onClick={() => setSidebarOpen((v) => !v)}
          className="fixed bottom-6 z-20 flex items-center justify-center w-7 h-12 bg-slate-800 border border-slate-700
            rounded-r-xl text-slate-400 hover:text-violet-400 hover:border-violet-500/60 transition-all duration-200"
          style={{ left: sidebarOpen ? 256 : 0 }}
          title={sidebarOpen ? "Collapse sidebar" : "Open history"}
        >
          {sidebarOpen ? "‹" : "›"}
        </button>

        {/* Main panel */}
        <main className="flex-1 overflow-y-auto px-4 py-6 md:px-8">
          <div className="max-w-5xl mx-auto">
            {/* Page title */}
            <div className="mb-6">
              <h2 className="text-2xl font-black text-white">
                Structured Extraction
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Powered by{" "}
                <span className="text-violet-400 font-semibold">
                  numind/NuExtract-tiny
                </span>{" "}
                &middot; Define a schema, provide a source, extract.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Left column: inputs */}
              <div className="flex flex-col gap-5">
                {/* Source card */}
                <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-800 rounded-2xl p-5
                  shadow-[0_0_30px_rgba(0,0,0,0.4)] hover:border-slate-700 transition-colors duration-200">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">
                    1 &middot; Source
                  </p>
                  <UrlInput
                    url={url}
                    text={text}
                    onUrlChange={setUrl}
                    onTextChange={setText}
                    mode={mode}
                    onModeChange={setMode}
                  />
                </div>

                {/* Schema card */}
                <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-800 rounded-2xl p-5
                  shadow-[0_0_30px_rgba(0,0,0,0.4)] hover:border-slate-700 transition-colors duration-200">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">
                    2 &middot; Schema
                  </p>
                  <SchemaEditor value={schema} onChange={setSchema} />
                </div>

                {/* Extract button */}
                <button
                  onClick={handleExtract}
                  className={`relative w-full py-4 rounded-2xl font-bold text-base tracking-wide transition-all duration-200
                    overflow-hidden group
                    ${
                      isLoading
                        ? "bg-slate-800 border border-slate-600 text-slate-400 cursor-pointer"
                        : "bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-[0_0_30px_rgba(124,58,237,0.4)] hover:shadow-[0_0_45px_rgba(124,58,237,0.6)] hover:scale-[1.01] active:scale-[0.99]"
                    }`}
                >
                  {/* Shimmer */}
                  {!isLoading && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent
                      translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out" />
                  )}
                  <span className="relative flex items-center justify-center gap-2">
                    {isLoading ? (
                      <>
                        <svg
                          className="w-4 h-4 animate-spin"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                          />
                        </svg>
                        Extracting&hellip; (click to cancel)
                      </>
                    ) : (
                      <>&zap; Run Extraction</>
                    )}
                  </span>
                </button>
              </div>

              {/* Right column: result */}
              <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-800 rounded-2xl p-5
                shadow-[0_0_30px_rgba(0,0,0,0.4)] hover:border-slate-700 transition-colors duration-200">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">
                  3 &middot; Result
                </p>
                <ResultPanel
                  result={result}
                  status={status}
                  error={error}
                  duration={duration}
                />
              </div>
            </div>

            {/* Footer */}
            <p className="mt-8 text-center text-xs text-slate-600">
              NuExtract UI &middot; Built with Next.js &amp; Tailwind &middot;{" "}
              <a
                href="https://huggingface.co/numind/NuExtract-tiny"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-violet-400 transition-colors"
              >
                numind/NuExtract-tiny
              </a>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
