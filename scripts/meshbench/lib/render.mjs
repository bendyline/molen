/**
 * The render session: one headless Chromium (SwiftShader, as Molen's capture paths use) serving
 * render.html, three.js and the model being drawn from a loopback server. It draws any GLB to the
 * fixed views, and runs a model's three.js build function in a page of its own with every request
 * outside the loopback server refused and a time limit, then exports what it built as a GLB.
 */
import { randomBytes } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { Script } from 'node:vm';
import { here, playwright, threeRoot } from './deps.mjs';

export const VIEWS = ['front3q', 'rear3q', 'clay', 'front', 'side', 'top'];
/** The views a model is shown of its own work, in this order. */
export const CONTESTANT_VIEWS = ['front3q', 'rear3q', 'front', 'side', 'top'];

const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.glb': 'model/gltf-binary',
};

/** A short random code drawn on a judge's sheet, which the judge must read back. */
export function sheetCode() {
  const alphabet = 'ACDEFHJKMNPRTUVWXY3479';
  return Array.from(randomBytes(5), (b) => alphabet[b % alphabet.length]).join('');
}

function withTimeout(promise, ms, message) {
  let timer;
  return Promise.race([
    promise.finally(() => clearTimeout(timer)),
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(message)), ms);
    }),
  ]);
}

/** Strips module syntax a classic script cannot hold; returns the source and what was changed. */
export function prepareThreeSource(source) {
  const notes = [];
  let text = source;
  if (/^\s*import\s[^;]*?from\s*['"][^'"]+['"];?\s*$/m.test(text)) {
    text = text.replace(/^\s*import\s[^;]*?from\s*['"][^'"]+['"];?\s*$/gm, '');
    notes.push('import lines removed: THREE is passed to build(THREE)');
  }
  if (/^\s*export\s+(default\s+)?/m.test(text)) {
    text = text.replace(/^(\s*)export\s+default\s+/gm, '$1').replace(/^(\s*)export\s+/gm, '$1');
    notes.push('export keywords removed');
  }
  return { text, notes };
}

/**
 * A syntax error in the wrapped source with the model's own line number, or null. Compiling a
 * vm.Script parses without running anything.
 */
export function syntaxError(wrapped) {
  try {
    new Script(wrapped, { filename: 'model.js' });
    return null;
  } catch (error) {
    const line = /model\.js:(\d+)/.exec(String(error?.stack ?? ''))?.[1];
    return `${error?.name ?? 'SyntaxError'}: ${error?.message ?? String(error)}${line ? ` (line ${Math.max(1, Number(line) - 1)})` : ''}`;
  }
}

export async function openRenderer({ gpu = false } = {}) {
  const models = new Map();
  const server = createServer((request, response) => {
    const url = decodeURIComponent(new URL(request.url ?? '/', 'http://x').pathname);
    if (url === '/' || url === '/page.html') {
      response.writeHead(200, { 'content-type': 'text/html' });
      createReadStream(resolve(here, 'render.html')).pipe(response);
      return;
    }
    if (url.startsWith('/model/') && models.has(url)) {
      response.writeHead(200, { 'content-type': 'model/gltf-binary' });
      response.end(models.get(url));
      return;
    }
    if (url.startsWith('/three/')) {
      const path = resolve(threeRoot, url.slice('/three/'.length));
      if (path.startsWith(threeRoot + sep)) {
        response.writeHead(200, {
          'content-type': MIME[extname(path)] ?? 'application/octet-stream',
        });
        createReadStream(path)
          .on('error', () => response.end())
          .pipe(response);
        return;
      }
    }
    response.writeHead(404).end();
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const chromium = await playwright();
  const launch = () =>
    chromium.launch(
      gpu
        ? { args: ['--enable-unsafe-webgpu', '--ignore-gpu-blocklist'] }
        : {
            args: [
              '--use-gl=angle',
              '--use-angle=swiftshader',
              '--enable-unsafe-swiftshader',
              '--disable-gpu-sandbox',
            ],
          },
    );
  let browser = await launch();
  let renderPage = null;
  let counter = 0;

  const isolate = async (context) => {
    await context.route('**/*', (route) => {
      const url = route.request().url();
      return url.startsWith(`${origin}/`) ? route.continue() : route.abort();
    });
  };

  async function page() {
    if (renderPage && !renderPage.isClosed()) return renderPage;
    const context = await browser.newContext({
      viewport: { width: 800, height: 800 },
      deviceScaleFactor: 1,
    });
    await isolate(context);
    renderPage = await context.newPage();
    await renderPage.goto(`${origin}/page.html`);
    await renderPage.waitForFunction(() => globalThis.meshbenchReady === true, null, {
      timeout: 60_000,
    });
    return renderPage;
  }

  const decode = (dataUrl) => Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');

  return {
    origin,
    /**
     * Draw a GLB. Returns PNG buffers per view and a sheet, the grid step, per-part visibility
     * (pixels seen from 13 directions above the ground) and triangle counts.
     */
    async render(
      glb,
      { views = VIEWS, size = 512, code = null, sheetColumns = 3, timeoutMs = 120_000 } = {},
    ) {
      const key = `/model/${++counter}.glb`;
      models.set(key, Buffer.from(glb));
      try {
        const p = await page();
        const result = await withTimeout(
          p.evaluate((request) => globalThis.renderModel(request), {
            url: key,
            views,
            size,
            code,
            sheetColumns,
          }),
          timeoutMs,
          'render timed out',
        );
        return {
          views: Object.fromEntries(
            Object.entries(result.views).map(([view, data]) => [view, decode(data)]),
          ),
          sheet: decode(result.sheet),
          gridStep: result.gridStep,
          visibility: result.visibility,
          stats: result.stats,
        };
      } catch (error) {
        if (renderPage)
          await renderPage
            .context()
            .close()
            .catch(() => undefined);
        renderPage = null;
        throw error;
      } finally {
        models.delete(key);
      }
    },

    /**
     * Run a three.js build function and export its result. Never throws for the model's own
     * mistakes: returns `{ ok: false, error }` with the line a syntax or runtime error points at.
     */
    async buildThree(source, { timeoutMs = 20_000 } = {}) {
      const { text, notes } = prepareThreeSource(source);
      const wrapped = `globalThis.__meshbenchBuild = function (THREE) {\n${text}\n;return typeof build === 'function' ? build(THREE) : undefined;\n};`;
      const syntax = syntaxError(wrapped);
      if (syntax) return { ok: false, error: syntax, notes };
      const context = await browser.newContext({ viewport: { width: 400, height: 400 } });
      try {
        await isolate(context);
        const tab = await context.newPage();
        await tab.goto(`${origin}/page.html`);
        await tab.waitForFunction(() => globalThis.meshbenchReady === true, null, {
          timeout: 60_000,
        });
        await tab.addScriptTag({ content: wrapped });
        const base64 = await withTimeout(
          tab.evaluate(async () => {
            try {
              return { ok: true, data: await globalThis.exportBuilt() };
            } catch (error) {
              const stack = String(error?.stack ?? '');
              const line = /:(\d+):\d+\)?\s*$/m.exec(
                stack
                  .split('\n')
                  .find((l) => l.includes('page.html') || l.includes('<anonymous>')) ?? '',
              )?.[1];
              return {
                ok: false,
                error: `${error?.name ?? 'Error'}: ${error?.message ?? String(error)}${line ? ` (line ${Math.max(1, Number(line) - 1)})` : ''}`,
              };
            }
          }),
          timeoutMs,
          `build(THREE) did not finish within ${timeoutMs / 1000} s`,
        );
        if (!base64.ok) return { ok: false, error: base64.error, notes };
        return { ok: true, bytes: Buffer.from(base64.data, 'base64'), notes };
      } catch (error) {
        return { ok: false, error: error instanceof Error ? error.message : String(error), notes };
      } finally {
        const closed = await withTimeout(context.close(), 10_000, 'close').then(
          () => true,
          () => false,
        );
        if (!closed) {
          // A stuck page can hold the browser; start a fresh one.
          await browser.close().catch(() => undefined);
          browser = await launch();
          renderPage = null;
        }
      }
    },

    async close() {
      await browser.close().catch(() => undefined);
      await new Promise((ok) => server.close(() => ok()));
    },
  };
}
