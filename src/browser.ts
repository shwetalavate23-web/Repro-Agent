// Step 2: open the app under test in a real browser and read the page.
import { chromium, type Browser, type Page } from "playwright";

const LOAD_TIMEOUT_MS = 30_000;
const SETTLE_TIMEOUT_MS = 5_000;

export interface AppSession {
  browser: Browser;
  page: Page;
  httpStatus: number | null; // status of the first page load, e.g. 200
}

export interface PageView {
  url: string;
  title: string;
  snapshot: string; // accessibility tree as YAML-like text, with a [ref=e1] on each element
}

/** Launch Chromium and open the app. The caller must close `session.browser` when done. */
export async function openApp(url: string): Promise<AppSession> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const response = await page.goto(url, { timeout: LOAD_TIMEOUT_MS });
    return { browser, page, httpStatus: response?.status() ?? null };
  } catch (err) {
    await browser.close(); // otherwise the open browser keeps the process alive
    const reason = err instanceof Error ? err.message : String(err);
    throw new Error(`Could not open ${url} (check APP_URL and that the app is running)\n${reason}`);
  }
}

/**
 * Describe the current page as text, so Claude can "see" it without an image.
 * "ai" mode adds element refs, which Step 3's tools can use to say what to click or fill.
 */
export async function readPage(page: Page): Promise<PageView> {
  // Many apps draw their content after the load event, so give requests a moment to finish.
  // Some apps never go quiet (polling, open streams); in that case read what is there.
  await page.waitForLoadState("networkidle", { timeout: SETTLE_TIMEOUT_MS }).catch(() => {});

  return {
    url: page.url(),
    title: await page.title(),
    snapshot: await page.ariaSnapshot({ mode: "ai" }),
  };
}
