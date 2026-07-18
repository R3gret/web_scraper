# NuExtract UI

A sleek, dark-themed web interface for structured data extraction powered by **[numind/NuExtract-tiny](https://huggingface.co/numind/NuExtract-tiny)** running on a Google Colab backend.

Define a JSON schema → provide a URL or raw text → get back structured data. No API keys needed beyond your own Colab notebook.

---

## Features

- **URL scraping** — Playwright-powered stealth scraper handles JavaScript-heavy and bot-protected sites (Shopee, Lazada, Cloudflare, etc.)
- **Raw text mode** — Paste content directly and skip scraping entirely
- **Custom JSON schema editor** — Define exactly what fields to extract
- **Built-in schema templates** — Pricing, Product, Jobs, Article, Reviews, Contact, Generic, and Dynamic List
- **Extraction history** — Last 10 extractions stored in `localStorage`, resumable with a click
- **Cancellable requests** — Stop an in-flight extraction at any time
- **Colab health check** — Live connection status badge in the header
- **Hallucination guard** — Detects and surfaces looping/garbage model outputs
- **Bot-wall detection** — Warns when a page likely blocked the scraper

---

## Architecture

```
Browser (Next.js App Router)
  └── app/page.tsx          — Main UI (URL/text input, schema editor, result panel, history)
  └── app/api/extract/      — API routes
        POST /api/extract   — Scrapes URL with Playwright, calls NuExtract Colab backend
        GET  /api/extract   — Health check against the Colab backend

components/
  ├── Header.tsx            — App header with Colab connection status
  ├── UrlInput.tsx          — URL / raw-text toggle input
  ├── SchemaEditor.tsx      — JSON schema editor with template picker
  ├── ResultPanel.tsx       — Renders extraction result, error, and timing info
  └── HistoryPanel.tsx      — Sidebar history list

lib/
  ├── types.ts              — Shared TypeScript interfaces
  └── templates.ts          — Built-in schema templates
```

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 18+ |
| npm | 9+ |
| Playwright Chromium | installed via `npx playwright install chromium` |
| Google Colab notebook | running the NuExtract FastAPI server (see below) |

---

## Quick Start

### 1. Install dependencies

```bash
npm install
npx playwright install chromium
```

### 2. Set up your Colab backend

Run your NuExtract Colab notebook and expose it via **ngrok**. The notebook should serve a FastAPI endpoint at `/extract` that accepts:

```json
{
  "text": "...",
  "schema_str": "{\"field\": \"\"}"
}
```

Copy the ngrok URL printed in the Colab output.

### 3. Configure the environment

Create (or edit) `.env.local` in the project root:

```env
# Update this every time you restart your Colab notebook / ngrok tunnel
NUEXTRACT_API_URL=https://<your-ngrok-id>.ngrok-free.app/extract
```

> **Note:** The app falls back to a hardcoded URL if `NUEXTRACT_API_URL` is not set, but using `.env.local` is strongly recommended.

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Usage

1. **Choose a source** — toggle between *URL* and *Text* mode.
2. **Pick or write a schema** — use a built-in template or write your own JSON.
3. **Click "Run Extraction"** — results appear in the right panel.
4. **Browse history** — click any past extraction in the left sidebar to reload it.

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NUEXTRACT_API_URL` | Yes | Full URL of the `/extract` endpoint on your Colab/ngrok backend |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Next.js 16](https://nextjs.org) (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 3 |
| Scraping | [Playwright](https://playwright.dev) (headless Chromium, stealth mode) |
| AI Backend | [NuExtract-tiny](https://huggingface.co/numind/NuExtract-tiny) via FastAPI on Google Colab |
| Runtime | React 19 |

---

## Scripts

```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Production build
npm run start    # Serve production build
npm run lint     # ESLint
```

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---------|-------------|-----|
| "Colab backend 502/503" | ngrok tunnel restarted | Copy new ngrok URL into `.env.local` and restart `npm run dev` |
| "Page returned almost no text" | Bot-wall / Cloudflare block | Switch to *Text* mode and paste the content manually |
| "NuExtract hallucinated" | Scraped garbage fed to model | Use *Text* mode with clean content |
| Playwright launch error | Chromium not installed | Run `npx playwright install chromium` |
| Schema parse error | Invalid JSON in editor | Fix the JSON in the schema editor (errors are highlighted) |

---

## License

MIT
