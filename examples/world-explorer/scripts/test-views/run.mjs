// Draw the fixed test views (views.json) on this computer's GPU, and hold each to its limits.
//
//   pnpm views                          every view, held to the limits in views.json
//   pnpm views --views=osaka-street     some of them (comma-separated ids)
//   pnpm views --label=after --compare=before
//                                       keep the run as `after`, and set it beside an earlier one
//   pnpm views --extra=cull:0,drawLists:0
//                                       the same views with World Explorer switches added
//   pnpm views --record                 write what was measured, and some room, as the new limits
//
// Each view leaves a picture and its numbers in `.artifacts/test-views/<label>/`, with a page
// (`index.html`) that shows them all, beside the earlier run's with `--compare`. The numbers:
//
// - what the frame asks of the GPU: draws and triangles, in the frame and in a redraw of the sun's
//   shadow maps (the near and the focused one; the far one is drawn once a second or so);
// - time: the GPU's and the main thread's for one frame of a view that has finished loading: of 60,
//   what the quickest 15 stay within, since other programs only ever add. Each frame is drawn and
//   timed on its own turn of the display, at the display's own pace: drawn flat out, or with long
//   gaps, a GPU changes its clock and the same frame costs half or twice as much. One frame still
//   differs by a third from run to run, so times have wide limits: to weigh a change, switch it on
//   and off frame by frame in one page. On a Mac, Chrome's timer counts part of a frame twice while
//   another program keeps the GPU busy: a GPU time that doubles there is not more work until a
//   quiet run says so too (three/frame-effects.ts);
// - memory: the buffers and textures WebGL holds, counted as they are made and deleted, and the
//   page's own memory after a garbage collection (JavaScript objects, and typed arrays).
//
// Counts and memory hold on any computer. Times are only held to their limits on the GPU the limits
// were recorded on. This needs a real GPU and Google Chrome, so it is not one of CI's checks.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const here = dirname(fileURLToPath(import.meta.url));
const explorer = resolve(here, '../..');
const repository = resolve(explorer, '../..');
const output = resolve(repository, '.artifacts/test-views');
const viewsPath = resolve(here, 'views.json');

/**
 * Every number a view is measured by: how to print it, and the room `--record` leaves above it. In
 * a street (`streetRoom`) more of what is drawn is traffic and people, who stand elsewhere each run.
 */
const MEASURES = {
  draws: { title: 'Draws', room: 1.1, streetRoom: 1.5 },
  triangles: { title: 'Triangles', unit: 'M', scale: 1e6, room: 1.1, streetRoom: 1.25 },
  shadowDraws: { title: 'Shadow draws', room: 1.15 },
  shadowTriangles: { title: 'Shadow triangles', unit: 'M', scale: 1e6, room: 1.15 },
  gpuMs: { title: 'GPU', unit: 'ms', timed: true, room: 1.5 },
  cpuMs: { title: 'Main thread', unit: 'ms', timed: true, room: 1.5 },
  bufferBytes: { title: 'GPU buffers', unit: 'MB', scale: 2 ** 20, room: 1.1 },
  textureBytes: { title: 'GPU textures', unit: 'MB', scale: 2 ** 20, room: 1.1 },
  heapBytes: { title: 'JS objects', unit: 'MB', scale: 2 ** 20, room: 1.15 },
  arrayBytes: { title: 'Typed arrays', unit: 'MB', scale: 2 ** 20, room: 1.15 },
};
/** A view is given this long to finish loading, seconds; then it is measured as it stands. */
const SETTLE_SECONDS = 60;
/**
 * So is one with the same few things left to load for this long, seconds. As many as load at once
 * are not a few: on a busy computer that many are left for a while, one after another.
 */
const STUCK_SECONDS = 10;
/** A view that takes longer than this in all, seconds, is stuck: it is tried once more. */
const VIEW_SECONDS = 120;

const args = new Map(
  process.argv
    .slice(2)
    .map((arg) => /^--([\w-]+)(?:=(.*))?$/.exec(arg))
    .filter(Boolean)
    .map(([, name, value]) => [name, value ?? 'true']),
);
const label = args.get('label') ?? 'latest';
const compare = args.get('compare');
if (!/^[\w.-]+$/.test(label)) throw new Error(`--label=${label}: letters, digits, "." and "-"`);
const config = JSON.parse(await readFile(viewsPath, 'utf8'));
const wanted = args.get('views')?.split(',');
const unknown = wanted?.filter((id) => !config.views.some((view) => view.id === id)) ?? [];
if (unknown.length > 0)
  throw new Error(
    `No such view: ${unknown.join(', ')}. Views: ${config.views.map((v) => v.id).join(', ')}`,
  );
const views = config.views.filter((view) => wanted?.includes(view.id) ?? true);

function viewUrl(base, view) {
  const url = new URL(base);
  const query = {
    ...(view.region ? { region: view.region } : {}),
    lat: view.lat,
    lon: view.lon,
    alt: view.alt ?? 40,
    yaw: view.yaw ?? -Math.PI / 2,
    pitch: view.pitch,
    tier: view.tier,
    date: view.date ?? config.date,
    weather: 'sunny',
    backend: 'webgl',
    mode: 'human',
    audio: 0,
    hud: 0,
    probe: 1,
  };
  for (const pair of (args.get('extra') ?? '').split(',').filter(Boolean)) {
    const [key, value = ''] = pair.split(':');
    query[key] = value;
  }
  for (const [key, value] of Object.entries(query)) url.searchParams.set(key, String(value));
  return url.href;
}

/**
 * Before the page's own scripts: count the bytes of every WebGL buffer and texture as they are made
 * and deleted, and let the runner hold the page's frame loop.
 */
function instrument() {
  const frame = globalThis.requestAnimationFrame.bind(globalThis);
  const held = [];
  const views = {
    hold: false,
    bufferBytes: 0,
    textureBytes: 0,
    frame: () => new Promise((done) => frame(done)),
    release: () => {
      views.hold = false;
      for (const callback of held.splice(0)) globalThis.requestAnimationFrame(callback);
    },
  };
  globalThis.molenTestViews = views;
  globalThis.requestAnimationFrame = (callback) =>
    frame((time) => {
      if (views.hold) held.push(callback);
      else callback(time);
    });
  const gl = WebGL2RenderingContext.prototype;
  const wrap = (name, before) => {
    const original = gl[name];
    gl[name] = function (...values) {
      before.call(this, ...values);
      return original.apply(this, values);
    };
  };
  const bound = new Map();
  const sizes = new WeakMap();
  const resize = (key, object, bytes) => {
    if (!object) return;
    views[key] += bytes - (sizes.get(object) ?? 0);
    sizes.set(object, bytes);
  };
  wrap('bindBuffer', (target, buffer) => bound.set(target, buffer));
  wrap('bufferData', (target, source) => {
    const bytes = typeof source === 'number' ? source : (source?.byteLength ?? 0);
    resize('bufferBytes', bound.get(target), bytes);
  });
  wrap('deleteBuffer', (buffer) => resize('bufferBytes', buffer, 0));
  // Bytes a texel, for the formats that are not four: by WebGL's own names.
  const texel = new Map(
    Object.entries({
      R8: 1,
      RED: 1,
      R16F: 2,
      RG8: 2,
      DEPTH_COMPONENT16: 2,
      RGBA16F: 8,
      RGBA32F: 16,
    })
      .map(([name, bytes]) => [gl[name], bytes])
      .filter(([format]) => format !== undefined),
  );
  // Compressed formats of 4x4 blocks: 8 bytes a block (BC1, BC4, ETC2 without alpha) or 16 (BC2,
  // BC3, BC5, BC7, ETC2 with alpha, ASTC 4x4). Their names are in extensions, their numbers fixed.
  for (const format of [
    0x83f0, 0x83f1, 0x8c4c, 0x8c4d, 0x8dbb, 0x8dbc, 0x9274, 0x9275, 0x9276, 0x9277,
  ])
    texel.set(format, 0.5);
  for (const format of [
    0x83f2, 0x83f3, 0x8c4e, 0x8c4f, 0x8dbd, 0x8dbe, 0x8e8c, 0x8e8d, 0x9278, 0x9279, 0x93b0, 0x93d0,
  ])
    texel.set(format, 1);
  const isFace = (target) =>
    target >= gl.TEXTURE_CUBE_MAP_POSITIVE_X && target < gl.TEXTURE_CUBE_MAP_POSITIVE_X + 6;
  wrap('bindTexture', (target, texture) => bound.set(target, texture));
  const storage =
    (faces) =>
    (target, levels, format, width, height, depth = 1) => {
      let texels = 0;
      for (let level = 0; level < levels; level++)
        texels += Math.max(1, width >> level) * Math.max(1, height >> level) * depth;
      const cube = target === gl.TEXTURE_CUBE_MAP ? 6 : faces;
      resize('textureBytes', bound.get(target), texels * cube * (texel.get(format) ?? 4));
    };
  wrap('texStorage2D', storage(1));
  wrap('texStorage3D', storage(1));
  const levels = new WeakMap();
  wrap('texImage2D', (target, level, format, ...rest) => {
    const texture = bound.get(isFace(target) ? gl.TEXTURE_CUBE_MAP : target);
    if (!texture) return;
    // (width, height, border, format, type, pixels) or (format, type, source).
    const source = rest.length >= 5 ? undefined : rest[2];
    const width = source ? (source.width ?? 0) : rest[0];
    const height = source ? (source.height ?? 0) : rest[1];
    const parts = levels.get(texture) ?? new Map();
    levels.set(texture, parts);
    parts.set(`${target}/${level}`, width * height * (texel.get(format) ?? 4));
    let bytes = 0;
    for (const part of parts.values()) bytes += part;
    resize('textureBytes', texture, bytes);
  });
  wrap('deleteTexture', (texture) => resize('textureBytes', texture, 0));
}

/** In the page, once the view has loaded: count one frame, then time 60. */
async function measure() {
  const views = globalThis.molenTestViews;
  const { viewer } = globalThis.molenExplorerProbe;
  const renderer = viewer.renderer;
  const three = renderer.three;
  const gl = three.getContext();
  const quick = (values) => [...values].sort((a, b) => a - b)[values.length >> 2];
  views.hold = true;
  for (let i = 0; i < 3; i++) await views.frame();
  const suns = [];
  renderer.scene.traverse((object) => {
    if (object.isDirectionalLight && object.castShadow) suns.push(object);
  });
  const count = { draws: 0, triangles: 0, shadowDraws: 0, shadowTriangles: 0 };
  // Drawn about once a second, in whichever frame that falls: left out, or the count is a matter of
  // luck. So is traffic, which counts: a train under the view over Osaka is 18 shadow draws.
  const far = renderer.farShadow?.light.shadow.camera;
  const draw = three.renderBufferDirect;
  three.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
    const total = (geometry.index ?? geometry.attributes.position)?.count ?? 0;
    const start = Math.max(geometry.drawRange.start, group?.start ?? 0);
    const end = Math.min(
      total,
      geometry.drawRange.start + geometry.drawRange.count,
      group ? group.start + group.count : total,
    );
    const instances = object.isInstancedMesh ? object.count : (geometry.instanceCount ?? 1);
    const triangles = object.isMesh ? (Math.max(0, end - start) / 3) * instances : 0;
    if (camera !== far) {
      // Three draws a shadow map's casters without a scene.
      count[scene === null ? 'shadowDraws' : 'draws']++;
      count[scene === null ? 'shadowTriangles' : 'triangles'] += triangles;
    }
    return draw.call(this, camera, scene, geometry, material, object, group);
  };
  for (const sun of suns) sun.shadow.needsUpdate = true;
  renderer.render();
  three.renderBufferDirect = draw;
  const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const cpu = [];
  const pending = [];
  // The first frames bring the clocks up to the pace that follows, and are not counted.
  for (let i = 0; i < 80; i++) {
    await views.frame();
    const query = timer ? gl.createQuery() : undefined;
    if (query) gl.beginQuery(timer.TIME_ELAPSED_EXT, query);
    const from = performance.now();
    renderer.render();
    const spent = performance.now() - from;
    if (query) gl.endQuery(timer.TIME_ELAPSED_EXT);
    if (i < 20) continue;
    cpu.push(spent);
    if (query) pending.push(query);
  }
  const last = pending.at(-1);
  for (let i = 0; last && i < 120; i++) {
    if (gl.getQueryParameter(last, gl.QUERY_RESULT_AVAILABLE)) break;
    await views.frame();
  }
  const gpu = pending.map((query) => gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6);
  views.release();
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return {
    ...count,
    triangles: Math.round(count.triangles),
    shadowTriangles: Math.round(count.shadowTriangles),
    ...(gpu.length > 0 ? { gpuMs: quick(gpu) } : {}),
    cpuMs: quick(cpu),
    bufferBytes: views.bufferBytes,
    textureBytes: views.textureBytes,
    gpu: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unknown',
    size: [gl.drawingBufferWidth, gl.drawingBufferHeight],
    culling: renderer.hiddenCullingInfo,
  };
}

async function settle(page, view) {
  const loading = () =>
    page.evaluate(() => {
      const { stream } = globalThis.molenExplorerProbe;
      const { tiles, layers } = stream.loading?.() ?? { tiles: 0, layers: 0 };
      return { tiles, layers, full: layers >= stream.getBudget().maxConcurrentLayerLoads };
    });
  const stand = () =>
    page.evaluate((eye) => {
      const { stream, camera } = globalThis.molenExplorerProbe;
      const ground = stream.sampleHeight(camera.pos[0], camera.pos[2]);
      if (ground !== undefined) camera.pos[1] = ground + eye;
    }, view.eye);
  const started = Date.now();
  let quiet = 0;
  let still = 0;
  let state = { tiles: 0, layers: 0, full: false };
  while (quiet < 4 && still < STUCK_SECONDS && Date.now() - started < SETTLE_SECONDS * 1000) {
    await page.waitForTimeout(1000);
    // Down to the street, and again as the ground under the camera refines.
    if (view.eye !== undefined && Date.now() - started > 5000) await stand();
    const before = state;
    state = await loading();
    const same = state.tiles === before.tiles && state.layers === before.layers;
    still = same && !state.full && Date.now() - started > 12_000 ? still + 1 : 0;
    const busy = state.tiles + state.layers > 0 || Date.now() - started < 12_000;
    quiet = busy ? 0 : quiet + 1;
  }
  return { seconds: (Date.now() - started) / 1000, ...state };
}

const format = (key, value) => {
  const { scale = 1, unit = '' } = MEASURES[key];
  const shown = value / scale;
  return `${shown.toFixed(scale === 1 && unit === '' ? 0 : shown < 100 ? 2 : 0)}${unit && ` ${unit}`}`;
};

/** The limits a view's numbers pass: times only on the GPU they were recorded on. */
function overLimits(view, result) {
  const over = [];
  for (const [key, limit] of Object.entries(view.limits ?? {})) {
    if (MEASURES[key]?.timed && result.gpu !== config.recordedOn) continue;
    if (result[key] > limit) over.push(key);
  }
  return over;
}

function page(results, before) {
  const escaped = (text) => String(text).replace(/[&<"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const sections = results.map(({ view, result, over }) => {
    const earlier = before?.[view.id];
    const rows = Object.entries(MEASURES).map(([key, { title }]) => {
      if (result[key] === undefined) return '';
      const was = earlier?.[key];
      const change = was ? `${(100 * (result[key] / was - 1)).toFixed(0)}%` : '';
      const limit = view.limits?.[key];
      return `<tr${over.includes(key) ? ' class="over"' : ''}><th scope="row">${title}</th>${
        before ? `<td>${was === undefined ? '' : format(key, was)}</td>` : ''
      }<td>${format(key, result[key])}</td>${before ? `<td>${change}</td>` : ''}<td>${
        limit === undefined ? '' : format(key, limit)
      }</td></tr>`;
    });
    const picture = (path, name) =>
      `<figure><img src="${escaped(path)}" alt="${escaped(`${view.title}, ${name}`)}"><figcaption>${escaped(name)}</figcaption></figure>`;
    return `<section><h2>${escaped(view.title)}</h2><div class="pictures">${
      earlier ? picture(`../${compare}/${view.id}.jpg`, compare) : ''
    }${picture(`${view.id}.jpg`, label)}</div><table><thead><tr><th scope="col">Measure</th>${
      before ? `<th scope="col">${escaped(compare)}</th>` : ''
    }<th scope="col">${escaped(label)}</th>${
      before ? '<th scope="col">Change</th>' : ''
    }<th scope="col">Limit</th></tr></thead><tbody>${rows.join('')}</tbody></table></section>`;
  });
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Molen test views: ${escaped(label)}</title>
<meta name="viewport" content="width=device-width"><style>
body{font:15px/1.5 system-ui,sans-serif;margin:2rem auto;max-width:1500px;padding:0 1rem;color:#1c1c1c;background:#fff}
.pictures{display:flex;gap:1rem;flex-wrap:wrap}figure{margin:0;flex:1 1 560px}img{width:100%;display:block}
table{border-collapse:collapse;margin:1rem 0 3rem}td,th{padding:.2rem .9rem .2rem 0;text-align:right}
th[scope=row],th:first-child{text-align:left;font-weight:500}.over td{color:#b00020;font-weight:600}
</style></head><body><h1>Molen test views: ${escaped(label)}</h1>
<p>${escaped(results[0]?.result.gpu ?? '')}, ${escaped(results[0]?.result.size.join(' × ') ?? '')} pixels.</p>
${sections.join('\n')}
</body></html>
`;
}

const directory = resolve(output, label);
await mkdir(directory, { recursive: true });
const read = async (name) => {
  try {
    return JSON.parse(await readFile(resolve(output, name, 'results.json'), 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  }
};
const before = compare === undefined ? undefined : await read(compare);
if (compare !== undefined && before === undefined)
  throw new Error(`No run called ${compare} in ${relative(repository, output)}`);

let base = args.get('base');
let server;
if (base === undefined) {
  const require = createRequire(resolve(explorer, 'package.json'));
  const { createServer } = await import(pathToFileURL(require.resolve('vite')).href);
  server = await createServer({
    configFile: resolve(explorer, 'vite.config.ts'),
    root: explorer,
    cacheDir: resolve(output, 'vite-cache'),
    // No watching: a build under way elsewhere must not reload a view being measured.
    server: { host: '127.0.0.1', port: 0, watch: null },
    logLevel: 'error',
  });
  await server.listen();
  base = `http://127.0.0.1:${server.httpServer.address().port}/`;
}
const browser = await chromium.launch({
  headless: true,
  channel: 'chrome',
  args: [
    ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
    '--ignore-gpu-blocklist',
    '--force_high_performance_gpu',
    '--disable-backgrounding-occluded-windows',
    '--disable-renderer-backgrounding',
  ],
});

/** `work`, or an error once `seconds` have passed without its result. */
async function within(seconds, work) {
  let timer;
  const late = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`no result in ${seconds} s`)), seconds * 1000);
  });
  try {
    return await Promise.race([work, late]);
  } finally {
    clearTimeout(timer);
  }
}

/** Load a view in a page of its own (nothing of the view before is left in memory), and measure. */
async function look(view) {
  const context = await browser.newContext({
    viewport: { width: config.viewport[0], height: config.viewport[1] },
    deviceScaleFactor: config.deviceScaleFactor,
  });
  const work = async () => {
    const page = await context.newPage();
    const errors = new Set();
    page.on('pageerror', (error) => errors.add(error.message));
    page.on('console', (message) => {
      const { url } = message.location();
      // The browser asks for an icon by itself; the page has none.
      if (message.type() !== 'error' || url.endsWith('/favicon.ico')) return;
      errors.add(`${message.text().slice(0, 300)} (${url})`);
    });
    await page.addInitScript(instrument);
    await page.goto(viewUrl(base, view), { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => globalThis.molenExplorerProbe !== undefined);
    const loaded = await settle(page, view);
    await page.screenshot({
      path: resolve(directory, `${view.id}.jpg`),
      type: 'jpeg',
      quality: 85,
    });
    const result = await page.evaluate(measure);
    const session = await context.newCDPSession(page);
    await session.send('HeapProfiler.collectGarbage');
    const heap = await session.send('Runtime.getHeapUsage');
    result.heapBytes = heap.usedSize;
    if (heap.backingStorageSize !== undefined) result.arrayBytes = heap.backingStorageSize;
    return { ...result, loaded, errors: [...errors] };
  };
  try {
    return await within(VIEW_SECONDS, work());
  } finally {
    // A page that is stuck may not close either: the browser goes in the end.
    await within(10, context.close()).catch(() => {});
  }
}

const results = [];
const kept = (await read(label)) ?? {};
let failed = false;
try {
  for (const view of views) {
    console.log(`\n${view.id}: ${view.title}`);
    let result;
    for (let attempt = 1; result === undefined && attempt <= 2; attempt++)
      try {
        result = await look(view);
      } catch (error) {
        console.log(`  attempt ${attempt} failed: ${error.message.split('\n')[0]}`);
      }
    if (result === undefined) {
      failed = true;
      continue;
    }
    const over = overLimits(view, result);
    results.push({ view, result, over });
    kept[view.id] = result;
    await writeFile(resolve(directory, 'results.json'), `${JSON.stringify(kept, null, 2)}\n`);
    const { loaded, errors } = result;
    if (loaded.tiles + loaded.layers > 0)
      console.log(
        `  still loading after ${loaded.seconds.toFixed(0)} s: ${loaded.tiles} tiles, ${loaded.layers} layers`,
      );
    for (const [key, { title }] of Object.entries(MEASURES)) {
      if (result[key] === undefined) continue;
      const was = before?.[view.id]?.[key];
      const change = was
        ? `  was ${format(key, was)} (${result[key] >= was ? '+' : ''}${(100 * (result[key] / was - 1)).toFixed(0)}%)`
        : '';
      const limit = over.includes(key)
        ? `  OVER its limit of ${format(key, view.limits[key])}`
        : '';
      console.log(`  ${title.padEnd(17)}${format(key, result[key]).padStart(10)}${change}${limit}`);
    }
    if (result.culling) console.log(`  ${JSON.stringify(result.culling)}`);
    for (const error of errors) console.log(`  page error: ${error}`);
    if (over.length > 0 || errors.length > 0) failed = true;
  }
} finally {
  await browser.close();
  await server?.close();
}

await writeFile(resolve(directory, 'index.html'), page(results, before));
if (args.has('record')) {
  for (const { view, result } of results) {
    view.limits = {};
    for (const [key, { room, streetRoom = room, scale = 1 }] of Object.entries(MEASURES)) {
      if (result[key] === undefined) continue;
      // Rounded up to a readable number: three figures.
      const limit = result[key] * (view.eye === undefined ? room : streetRoom);
      const step = 10 ** (Math.floor(Math.log10(Math.max(limit, 1e-3))) - 1);
      const rounded = Math.ceil(limit / (step / 2)) * (step / 2);
      view.limits[key] = scale === 1 ? Number(rounded.toFixed(2)) : Math.round(rounded);
    }
  }
  config.recordedOn = results[0]?.result.gpu;
  const { biomeFormat } = await import(
    pathToFileURL(resolve(repository, 'scripts/biome-format.mjs'))
  );
  await writeFile(viewsPath, biomeFormat(JSON.stringify(config, null, 2), 'views.json'));
  console.log(`\nLimits recorded in ${relative(repository, viewsPath)}`);
} else if (results.some(({ result }) => result.gpu !== config.recordedOn))
  console.log(
    `\nTimes were not held to their limits: those were recorded on ${config.recordedOn ?? 'no GPU yet'}.`,
  );
console.log(`\nPictures and numbers: ${relative(repository, resolve(directory, 'index.html'))}`);
if (failed && !args.has('record')) process.exitCode = 1;
