import { NextRequest, NextResponse } from "next/server";
import { chromium } from "playwright";

// ─── Config ─────────────────────────────────────────────────────────────────
const AI_API_URL =
  process.env.NUEXTRACT_API_URL ??
  "https://a722-104-198-163-124.ngrok-free.app/extract";

// ─── UA pool ─────────────────────────────────────────────────────────────────
const USER_AGENTS = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36 Edg/123.0.0.0",
];
const randomUA = () => USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];

// ─── All stealth patches applied inline via addInitScript ────────────────────
// This is equivalent to playwright-extra-plugin-stealth but has zero deps and
// no CJS/ESM compatibility issues with Next.js / Turbopack.
const STEALTH_SCRIPT = `
  // 1. Hide navigator.webdriver
  Object.defineProperty(navigator, 'webdriver', { get: () => undefined });

  // 2. Fake a non-empty plugins array (headless Chrome has 0 plugins)
  Object.defineProperty(navigator, 'plugins', {
    get: () => {
      const arr = [
        { name: 'Chrome PDF Plugin', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
        { name: 'Chrome PDF Viewer', filename: 'mhjfbmdgcfjbbpaeojofohoefgiehjai', description: '' },
        { name: 'Native Client', filename: 'internal-nacl-plugin', description: '' },
      ];
      arr.__proto__ = PluginArray.prototype;
      return arr;
    }
  });

  // 3. Fake languages (headless often returns empty)
  Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en'] });

  // 4. Fix chrome runtime — headless has window.chrome undefined
  if (!window.chrome) {
    window.chrome = { runtime: {} };
  }

  // 5. Permissions API — headless returns 'denied' for notifications
  const originalQuery = window.navigator.permissions.query.bind(window.navigator.permissions);
  window.navigator.permissions.query = (parameters) =>
    parameters.name === 'notifications'
      ? Promise.resolve({ state: Notification.permission })
      : originalQuery(parameters);

  // 6. Hide automation-related properties
  delete window.cdc_adoQpoasnfa76pfcZLmcfl_Array;
  delete window.cdc_adoQpoasnfa76pfcZLmcfl_Promise;
  delete window.cdc_adoQpoasnfa76pfcZLmcfl_Symbol;
`;

// ─── Helper: stealth scrape (Shopee / Lazada / Cloudflare-protected sites) ───
async function scrapeUrl(url: string): Promise<string> {
  const browser = await chromium.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-blink-features=AutomationControlled",
      "--disable-features=IsolateOrigins,site-per-process",
      "--disable-infobars",
    ],
  });

  try {
    const context = await browser.newContext({
      userAgent: randomUA(),
      locale: "en-US",
      timezoneId: "Asia/Singapore",
      viewport: { width: 1366, height: 768 },
      extraHTTPHeaders: {
        "Accept-Language": "en-US,en;q=0.9",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
        "sec-ch-ua": '"Chromium";v="125", "Not.A/Brand";v="24", "Google Chrome";v="125"',
        "sec-ch-ua-mobile": "?0",
        "sec-ch-ua-platform": '"Windows"',
      },
    });

    // Block images/fonts/media — keep JS & XHR so the page renders
    await context.route(
      /\.(png|jpg|jpeg|gif|webp|svg|woff2?|ttf|eot|mp4|webm)(\?.*)?$/,
      (r) => r.abort()
    );

    // Inject stealth script before any page JS runs
    await context.addInitScript(STEALTH_SCRIPT);

    const page = await context.newPage();

    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });

    // Simulate human scrolling
    await page.waitForTimeout(1500 + Math.random() * 1000);
    await page.mouse.move(300 + Math.random() * 200, 200 + Math.random() * 100);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(800);
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(1200);

    // Wait for network to settle (best-effort — busy pages may not reach idle)
    await page
      .waitForLoadState("networkidle", { timeout: 15000 })
      .catch(() => {});

    const text = await page.evaluate(() => {
      // Remove noise: sidebars, nav, header, footer
      const noise = document.querySelectorAll("nav, header, footer, aside, [class*='sidebar'], [id*='sidebar']");
      noise.forEach(n => n.remove());

      const target = document.querySelector("main") || document.body;
      return (target as HTMLElement).innerText;
    });

    const cleaned = text.replace(/\s{2,}/g, " ").trim();

    // ── Bot wall detection ──────────────────────────────────────────────────
    // If we got almost nothing, it's almost certainly a bot challenge page.
    if (cleaned.length < 100) {
      const html = await page.content();
      console.warn("[scrapeUrl] Suspiciously short text — possible bot wall:", html.slice(0, 800));
      throw new Error(
        `The page returned almost no text (${cleaned.length} chars). ` +
        `The site may have blocked the scraper (bot-wall) or the page is empty. Try pasting the text manually.`
      );
    }

    // Detect highly repetitive / looping content (another bot wall symptom)
    const sample = cleaned.slice(0, 200);
    const chunk = sample.slice(0, 40);
    const repetitions = (cleaned.match(new RegExp(chunk.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) ?? []).length;
    if (repetitions > 5) {
      throw new Error(
        `Scraped text looks like a bot-wall loop (the same phrase repeats ${repetitions}× in the first 1000 chars). ` +
        `Please paste the product text manually instead.`
      );
    }

    console.info(`[scrapeUrl] Scraped ${cleaned.length} chars from ${url}`);
    return cleaned.slice(0, 2000);
  } finally {
    await browser.close();
  }
}

// ─── Helper: call the live NuExtract Colab backend ──────────────────────────
async function callNuExtract(
  text: string,
  schema: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const aiResponse = await fetch(AI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
    },
    body: JSON.stringify({
      text,
      schema_str: JSON.stringify(schema),
    }),
    signal: AbortSignal.timeout(120000),
  });

  const rawBody = await aiResponse.text();

  if (!aiResponse.ok) {
    let detail = rawBody.slice(0, 500);
    try {
      const parsed = JSON.parse(rawBody);
      if (parsed?.detail) detail = String(parsed.detail).slice(0, 500);
    } catch {}

    let hint = "";
    if (aiResponse.status === 500) {
      hint =
        " — Check your Colab notebook: the model may have run out of memory, " +
        "the runtime may have disconnected, or an exception was thrown inside extract_data().";
    } else if (aiResponse.status === 502 || aiResponse.status === 503) {
      hint =
        " — The ngrok tunnel is up but the Colab runtime appears to be offline. Re-run your notebook cells.";
    }

    throw new Error(`Colab backend ${aiResponse.status}: ${detail}${hint}`);
  }

  // ── Hallucination guard ─────────────────────────────────────────────────
  // NuExtract sometimes loops (e.g. "Human: I have a problem...") when the
  // input text is garbage. Detect this before trying to JSON-parse.
  const HALLUCINATION_PATTERNS = [
    /^(Human:|Assistant:|I have a problem)/i,
    /(Human: .{5,60}\1){3}/s,  // same sentence repeated 3+ times
  ];
  const isHallucination = HALLUCINATION_PATTERNS.some((p) => p.test(rawBody.slice(0, 300)));
  if (isHallucination) {
    throw new Error(
      "NuExtract hallucinated instead of returning JSON. " +
      "This usually means the scraped page text was garbage (bot-wall). " +
      "Please paste the product text manually and try again."
    );
  }

  let data: unknown;
  try {
    data = JSON.parse(rawBody);
  } catch {
    throw new Error(
      `Colab returned non-JSON.\n` +
      `First 300 chars: ${rawBody.slice(0, 300)}`
    );
  }

  if (data && typeof data === "object" && !Array.isArray(data)) {
    const obj = data as Record<string, unknown>;
    
    // Check if the Colab notebook itself returned a structured error
    if ("error" in obj && typeof obj.error === "string") {
      let msg = `NuExtract API Error: ${obj.error}`;
      if (typeof obj.raw === "string") {
        msg += `\nThe model hallucinated or returned invalid JSON. Raw output preview: ${obj.raw.slice(0, 200)}...`;
      }
      throw new Error(msg);
    }

    if ("result" in obj) return obj.result as Record<string, unknown>;
    if ("extraction" in obj) return obj.extraction as Record<string, unknown>;
    if ("output" in obj) return obj.output as Record<string, unknown>;
    return obj;
  }

  throw new Error("Unexpected response shape from Colab backend.");
}

// ─── POST /api/extract ───────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { url, text: rawText, schema: schemaStr } = body as {
      url?: string;
      text?: string;
      schema: string;
    };

    let schema: Record<string, unknown>;
    try {
      schema = JSON.parse(schemaStr);
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON schema — check your schema editor." },
        { status: 400 }
      );
    }

    // Resolve source text
    let text = rawText ?? "";
    if (url && url.trim()) {
      try {
        // Playwright scrape: renders full JavaScript before extracting text
        text = await scrapeUrl(url.trim());
      } catch (e) {
        return NextResponse.json(
          { error: `Could not scrape URL: ${(e as Error).message}` },
          { status: 422 }
        );
      }
    }

    if (!text.trim()) {
      return NextResponse.json(
        { error: "No text to extract from. Provide a URL or paste some text." },
        { status: 400 }
      );
    }

    const start = Date.now();
    const result = await callNuExtract(text, schema);
    const duration = Date.now() - start;

    // Include a preview of what was scraped so the user can debug
    const scrapedPreview = text.slice(0, 300);
    return NextResponse.json({ result, duration, textLength: text.length, scrapedPreview });
  } catch (err) {
    const msg = (err as Error).message ?? "Internal server error.";
    console.error("[/api/extract]", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// ─── GET /api/extract  →  Colab connection health check ─────────────────────
export async function GET() {
  try {
    const colabBase = AI_API_URL.replace(/\/extract$/, "");
    const res = await fetch(`${colabBase}/openapi.json`, {
      headers: { "ngrok-skip-browser-warning": "true" },
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) {
      return NextResponse.json({ ok: true, url: AI_API_URL });
    }
    return NextResponse.json(
      { ok: false, status: res.status, url: AI_API_URL },
      { status: 502 }
    );
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: (e as Error).message, url: AI_API_URL },
      { status: 503 }
    );
  }
}
