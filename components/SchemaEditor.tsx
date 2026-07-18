"use client";

import { useState } from "react";
import { SCHEMA_TEMPLATES } from "@/lib/templates";
import { SchemaTemplate } from "@/lib/types";

interface SchemaEditorProps {
  value: string;
  onChange: (v: string) => void;
}

export default function SchemaEditor({ value, onChange }: SchemaEditorProps) {
  const [error, setError] = useState<string | null>(null);
  const [activeTemplate, setActiveTemplate] = useState<string | null>(null);

  function handleChange(raw: string) {
    onChange(raw);
    try {
      JSON.parse(raw);
      setError(null);
    } catch {
      setError("Invalid JSON");
    }
  }

  function applyTemplate(tpl: SchemaTemplate) {
    setActiveTemplate(tpl.id);
    onChange(JSON.stringify(tpl.schema, null, 2));
    setError(null);
  }

  function formatJson() {
    try {
      onChange(JSON.stringify(JSON.parse(value), null, 2));
      setError(null);
    } catch {
      setError("Cannot format — fix JSON errors first.");
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Templates */}
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">
          Quick Templates
        </p>
        <div className="grid grid-cols-3 gap-2">
          {SCHEMA_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              onClick={() => applyTemplate(tpl)}
              title={tpl.description}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 border
                ${
                  activeTemplate === tpl.id
                    ? "bg-violet-600/30 border-violet-500 text-violet-200 shadow-[0_0_12px_rgba(124,58,237,0.35)]"
                    : "bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-700/60 hover:border-slate-500"
                }`}
            >
              <span>{tpl.icon}</span>
              <span>{tpl.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Editor */}
      <div className="relative">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
            JSON Schema
          </span>
          <div className="flex items-center gap-2">
            {error && (
              <span className="text-xs text-red-400 font-mono">{error}</span>
            )}
            <button
              onClick={formatJson}
              className="text-xs text-violet-400 hover:text-violet-300 transition-colors font-medium"
            >
              Format ↵
            </button>
          </div>
        </div>
        <textarea
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          spellCheck={false}
          rows={14}
          className={`w-full bg-slate-900/80 border rounded-xl px-4 py-3 text-sm font-mono text-slate-200 resize-none
            focus:outline-none focus:ring-2 transition-all duration-200 placeholder-slate-600
            ${
              error
                ? "border-red-500/60 focus:ring-red-500/40"
                : "border-slate-700 focus:ring-violet-500/40 focus:border-violet-500/60"
            }`}
          placeholder={`{\n  "company_name": "",\n  "pricing_tiers": [],\n  "core_features": []\n}`}
        />
        {/* Line gutter decoration */}
        <div className="absolute left-3 top-[38px] bottom-3 w-px bg-gradient-to-b from-violet-500/20 to-transparent pointer-events-none" />
      </div>
    </div>
  );
}
