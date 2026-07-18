export interface ExtractionSchema {
  [key: string]: unknown;
}

export interface ExtractionResult {
  id: string;
  timestamp: number;
  url?: string;
  rawText?: string;
  schema: string;
  result: Record<string, unknown> | null;
  status: "idle" | "loading" | "success" | "error";
  error?: string;
  duration?: number;
}

export interface SchemaTemplate {
  id: string;
  label: string;
  icon: string;
  description: string;
  schema: Record<string, unknown>;
}
