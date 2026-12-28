import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer, { type Browser, type Page } from 'puppeteer-core';

const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

/** Serves dist/ in a subfolder, like GitHub Pages does. */
async function serve(): Promise<{ url: string; close: () => void }> {
  const root = fileURLToPath(new URL('../dist/', import.meta.url));
  const server = createServer(async (request, response) => {
    const path = decodeURIComponent(new URL(request.url ?? '/', 'http://x').pathname);
    if (path === '/favicon.ico') return void response.writeHead(204).end();
    try {
      const file = join(root, normalize(path.replace('/math-4d/', '/')).replace(/^\/$/, 'index.html'));
      const body = await readFile(file);
      response.setHeader('content-type', TYPES[extname(file)] ?? 'application/octet-stream').end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}/math-4d/`,
    close: () => {
      server.close();
      server.closeAllConnections();
    },
  };
}

const BROWSERS = ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/firefox'];

async function launch(): Promise<Browser> {
  const executablePath = process.env.BROWSER_PATH ?? BROWSERS.find(existsSync);
  if (!executablePath) throw new Error('No browser found: set BROWSER_PATH');
  const firefox = executablePath.includes('firefox');
  return puppeteer.launch({
    executablePath,
    browser: firefox ? 'firefox' : 'chrome',
    headless: true,
    args: firefox ? [] : ['--no-sandbox'],
  });
}

export const DESKTOP = { width: 1280, height: 900 };
export const PHONE = { width: 390, height: 800 };
export const sleep = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));

export type App = { page: Page; errors: string[]; open: (route: string) => Promise<void>; close: () => Promise<void> };

/** The built site in a real browser, with everything it complains about. */
export async function start(viewport = DESKTOP): Promise<App> {
  const [server, browser] = await Promise.all([serve(), launch()]);
  const page = await browser.newPage();
  await page.setViewport(viewport);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String((e as Error).stack ?? e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto(server.url);
  await page.waitForSelector('h1');
  const open = async (route: string) => {
    await page.evaluate((hash) => {
      location.hash = hash;
    }, `#/${route}`);
    await settle(page);
  };
  return {
    page,
    errors,
    open,
    close: async () => {
      await browser.close();
      server.close();
    },
  };
}

/** Waits until the page is drawn and lazy figures are loaded. */
export async function settle(page: Page): Promise<void> {
  await page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
  await page.waitForFunction(() => !document.querySelector('.figure-loading'));
}

/** Problems that can be seen in the document itself. */
export const flaws = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const found: string[] = [];
    if (!document.querySelector('main h1')) found.push('no heading');
    if (document.querySelector('.katex-error')) found.push(`TeX error: ${document.querySelector('.katex-error')?.textContent}`);
    const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    if (wide > 0) {
      const culprit = [...document.querySelectorAll('main *')].find(
        (e) =>
          e.getBoundingClientRect().right > document.documentElement.clientWidth + 1 &&
          !e.closest('.math-block, .preview, .formula-list, .table-scroll, svg'),
      );
      found.push(`wider than the screen by ${wide}px: ${culprit?.outerHTML.slice(0, 160)}`);
    }
    for (const e of document.querySelectorAll('svg *'))
      for (const a of e.attributes)
        if (/NaN|Infinity|undefined/.test(a.value)) found.push(`${e.tagName} ${a.name}=${a.value.slice(0, 60)}`);
    const text = (document.querySelector('main') as HTMLElement).innerText;
    if (/NaN|undefined|\[object|\$/.test(text)) found.push(`strange text: ${/.{0,30}(NaN|undefined|\[object|\$).{0,30}/.exec(text)?.[0]}`);
    return found.slice(0, 5);
  });

/** Clicks the first visible button with this text. */
export async function press(page: Page, text: string): Promise<void> {
  const done = await page.evaluate((wanted) => {
    const button = [...document.querySelectorAll<HTMLElement>('main button, main a.button, aside button')].find(
      (b) => (b.innerText.trim() || b.getAttribute('aria-label')) === wanted,
    );
    button?.click();
    return button !== undefined;
  }, text);
  if (!done) throw new Error(`No button "${text}"`);
  await settle(page);
}
