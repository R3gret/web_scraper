"use client";

import { useEffect, useState } from "react";

type ColabStatus = "checking" | "online" | "offline";

export default function Header() {
  const [colabStatus, setColabStatus] = useState<ColabStatus>("checking");

  async function checkColab() {
    setColabStatus("checking");
    try {
      const res = await fetch("/api/extract", { method: "GET" });
      setColabStatus(res.ok ? "online" : "offline");
    } catch {
      setColabStatus("offline");
    }
  }

  useEffect(() => {
    checkColab();
  }, []);

  const statusConfig: Record<ColabStatus, { dot: string; label: string; title: string }> = {
    checking: {
      dot: "bg-amber-400 animate-pulse",
      label: "Checking…",
      title: "Testing connection to Colab backend",
    },
    online: {
      dot: "bg-emerald-400",
      label: "Colab online",
      title: "NuExtract backend is reachable",
    },
    offline: {
      dot: "bg-red-500 animate-pulse",
      label: "Colab offline",
      title: "Cannot reach Colab backend — check your notebook",
    },
  };

  const cfg = statusConfig[colabStatus];

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-10">
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="relative w-9 h-9">
          <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 opacity-90" />
          <div className="absolute inset-0 flex items-center justify-center text-white font-black text-lg">
            N
          </div>
          <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 blur opacity-40 -z-10" />
        </div>
        <div>
          <h1 className="font-black text-lg text-white leading-none tracking-tight">
            NuExtract
          </h1>
          <p className="text-xs text-slate-500 leading-none mt-0.5">
            Web Scraper UI
          </p>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Colab connection badge */}
        <button
          onClick={checkColab}
          title={cfg.title + " (click to recheck)"}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all duration-200
            ${
              colabStatus === "online"
                ? "bg-emerald-500/10 border-emerald-500/30 hover:border-emerald-400/60"
                : colabStatus === "offline"
                ? "bg-red-500/10 border-red-500/30 hover:border-red-400/60"
                : "bg-slate-800 border-slate-700"
            }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
          <span
            className={`text-xs font-mono ${
              colabStatus === "online"
                ? "text-emerald-400"
                : colabStatus === "offline"
                ? "text-red-400"
                : "text-slate-400"
            }`}
          >
            {cfg.label}
          </span>
        </button>

        {/* Model badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700">
          <span className="text-xs text-slate-300 font-mono">NuExtract-tiny</span>
        </div>

        {/* Docs link */}
        <a
          href="https://huggingface.co/numind/NuExtract-tiny"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-slate-500 hover:text-violet-400 transition-colors font-medium"
        >
          HuggingFace ↗
        </a>
      </div>
    </header>
  );
}
