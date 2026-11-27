/**
 * TruthScan render smoke test (run: node --import tsx scripts/smoke-render.ts)
 * Renders every page inside jsdom against the DEMO snapshot backend and fails
 * if any route throws during render/effects — i.e. the "blank page" crash class.
 */
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'https://truthscan.demo/login',
  pretendToBeVisual: true,
});

const g = globalThis as unknown as Record<string, unknown>;
const def = (k: string, v: unknown) => {
  try {
    Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
  } catch { /* leave as-is */ }
};
def('window', dom.window);
def('document', dom.window.document);
def('navigator', dom.window.navigator);
g.HTMLElement = dom.window.HTMLElement;
g.HTMLInputElement = dom.window.HTMLInputElement;
g.Element = dom.window.Element;
g.Node = dom.window.Node;
g.CustomEvent = dom.window.CustomEvent;
g.Event = dom.window.Event;
g.KeyboardEvent = dom.window.KeyboardEvent;
g.MouseEvent = dom.window.MouseEvent;
g.getComputedStyle = dom.window.getComputedStyle;
g.requestAnimationFrame = (cb: FrameRequestCallback) => dom.window.setTimeout(() => cb(Date.now()), 0);
g.cancelAnimationFrame = (id: number) => dom.window.clearTimeout(id);
g.scrollTo = () => undefined;
dom.window.scrollTo = () => undefined;
dom.window.matchMedia =
  dom.window.matchMedia ??
  ((query: string) => ({
    matches: false, media: query, onchange: null,
    addListener: () => undefined, removeListener: () => undefined,
    addEventListener: () => undefined, removeEventListener: () => undefined, dispatchEvent: () => false,
  }));
class IO {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return []; }
}
g.IntersectionObserver = IO;
dom.window.IntersectionObserver = IO as unknown as typeof dom.window.IntersectionObserver;

// in-memory localStorage
const store = new Map<string, string>();
g.localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, String(v)),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
};
dom.window.localStorage as unknown; // jsdom provides its own for window-context code

// force demo snapshot backend
g.__TRUTHSCAN_DEMO__ = true;

// signed-in demo session so protected routes render
store.set('truthscan_demo_session', JSON.stringify({
  id: 1000, email: '9876543210@mobile.truthscan.in', role: 'admin', phone: '9876543210', displayName: '+91 9876543210',
}));

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const React = (await import('react')).default;
  const { createRoot } = await import('react-dom/client');
  const { MemoryRouter } = await import('react-router-dom');
  const { default: App } = await import('../src/App');

  const report: Record<string, string> = {};
  let failed = 0;

  const slugs = (await import('../src/demo/snapshot.json')).default as Record<string, any>;
  const firstProduct = Object.keys(slugs.reports)[0];
  const firstIngredient = Object.keys(slugs.ingredient_details)[0];
  const reportA = firstProduct;
  const reportB = Object.keys(slugs.reports)[1];

  const routes: [string, string][] = [
    ['/login', 'login gate'],
    ['/', 'home'],
    ['/search?q=parle', 'search'],
    ['/search?category=food', 'search category'],
    [`/product/${reportA}`, 'product report A'],
    [`/product/${reportB}`, 'product report B'],
    [`/ingredient/${firstIngredient}`, 'ingredient'],
    [`/compare?slugs=${reportA},${reportB}`, 'compare'],
    ['/scan', 'scan'],
    ['/upload', 'upload'],
    ['/banned', 'banned & alerts'],
    ['/sources', 'sources'],
    ['/coverage', 'coverage'],
    ['/methodology', 'methodology'],
    ['/quantum', 'quantum'],
    ['/account', 'account'],
    ['/admin', 'admin'],
    ['/nope-does-not-exist', 'not found'],
  ];

  for (const [path, label] of routes) {
    const container = dom.window.document.createElement('div');
    dom.window.document.body.appendChild(container);
    const root = createRoot(container);
    const errors: string[] = [];
    const origError = console.error;
    console.error = (...args: unknown[]) => {
      const msg = String(args[0] ?? '');
      if (!msg.includes('act(') && !msg.includes('not wrapped in act')) errors.push(msg.slice(0, 200));
      origError(...args);
    };
    try {
      root.render(React.createElement(MemoryRouter, { initialEntries: [path] }, React.createElement(App)));
      await sleep(250); // let effects + demoRequest settle
      const text = container.textContent ?? '';
      root.unmount();
      await sleep(20);
      if (text.trim().length < 80) {
        report[label] = `FAIL (blank/near-blank: ${text.trim().length} chars)`;
        failed++;
      } else if (errors.length > 0) {
        report[label] = `FAIL (console errors: ${errors[0]})`;
        failed++;
      } else {
        report[label] = `ok (${text.trim().length} chars)`;
      }
    } catch (e) {
      report[label] = `FAIL (threw: ${(e as Error).message})`;
      failed++;
    } finally {
      console.error = origError;
      container.remove();
    }
  }

  for (const [label, result] of Object.entries(report)) {
    console.log(`${result.startsWith('ok') ? '✓' : '✗'} ${label.padEnd(20)} ${result}`);
  }
  console.log(failed === 0 ? '\nALL ROUTES RENDER CLEAN' : `\n${failed} ROUTE(S) FAILED`);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error('smoke harness error:', e);
  process.exit(2);
});
