// Earth staging: a runway departure and arrival played by the Earth view's staging player over a
// flat airfield (staging.ts), on WebGL. Saves frames at moments of each sequence (the roll,
// rotation, lift-off and climb; the final, flare, touchdown and rollout) to .artifacts/staging,
// and checks the airliner is in frame in each, that consecutive frames differ, and that the
// sequences run their course to `completed` with their markers.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../../..');
const { chromium } = createRequire(resolve(root, 'packages/tooling/package.json'))('playwright');
const out = resolve(root, '.artifacts/staging');
await mkdir(out, { recursive: true });
const server = await createServer({
  configFile: false,
  root: here,
  publicDir: false,
  logLevel: 'warn',
  server: { host: '127.0.0.1', port: 0, fs: { allow: [root] } },
});
const png = (url) => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
const MOMENTS = {
  departure: [0.5, 2.6, 4.2, 6.4, 8, 9.4, 10.6, 11.8, 12.9],
  arrival: [0.5, 3, 5.6, 7, 8.6, 9.6, 12, 14.8],
};
let browser;
try {
  await server.listen();
  const port = server.httpServer.address().port;
  browser = await chromium.launch({
    headless: true,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({
    viewport: { width: 960, height: 540 },
    deviceScaleFactor: 1,
  });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(`http://127.0.0.1:${port}/staging.html`);
  await page
    .waitForFunction(() => !!window.stagingQA, undefined, { timeout: 180000 })
    .catch((error) => {
      throw new Error(`${errors.join('; ')}; ${error.message}`);
    });
  const report = [];
  for (const [kind, moments] of Object.entries(MOMENTS)) {
    const started = await page.evaluate((k) => window.stagingQA.play(k), kind);
    assert.equal(started.state, 'playing', `${kind} plays once its model is in`);
    let previous;
    for (const seconds of moments) {
      const frame = await page.evaluate((s) => window.stagingQA.at(s), seconds);
      const name = `${kind}-${String(seconds.toFixed(1)).padStart(4, '0')}s.png`;
      await writeFile(resolve(out, name), png(frame.png));
      report.push(
        `${name}: t=${frame.time.toFixed(2)} s, ${frame.state}, height ${frame.height?.toFixed(1)} m, ` +
          `${frame.speed?.toFixed(1)} m/s, pitch ${frame.pitch?.toFixed(1)}°, in frame ${frame.onScreen}`,
      );
      if (frame.state === 'playing')
        assert(frame.onScreen, `${kind} at ${seconds} s: the airliner is in frame`);
      if (previous !== undefined)
        assert.notEqual(frame.png, previous, `${kind} at ${seconds} s moved on`);
      previous = frame.png;
    }
    const finished = await page.evaluate((s) => window.stagingQA.at(s), 60);
    assert.equal(finished.state, 'completed', `${kind} completes`);
  }
  const events = await page.evaluate(() => window.stagingQA.events);
  assert(events.includes('playing:liftoff'), 'the departure reaches lift-off');
  assert(events.includes('playing:touchdown'), 'the arrival reaches touchdown');
  assert.deepEqual(errors, [], 'no page errors');
  await writeFile(
    resolve(out, 'report.txt'),
    `${report.join('\n')}\n\nevents: ${events.join(', ')}\n`,
  );
  console.log(report.join('\n'));
  console.log(`events: ${events.join(', ')}`);
  console.log(`Frames in ${out}`);
} finally {
  await browser?.close();
  await server.close();
}
