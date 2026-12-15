// Fixed time, altitude, and lighting. No streamed content or weather clock in these comparisons.
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import { createServer } from 'vite';
import { compareCloudCompute } from './cloud-compute.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const output = resolve(
  root,
  '.artifacts/graphics-review',
  new Date().toISOString().replaceAll(':', '-'),
);
console.log(output);
await mkdir(output, { recursive: true });
const server = await createServer({
  root,
  server: { port: 0, host: '127.0.0.1', watch: null },
  logLevel: 'error',
  plugins: [
    {
      name: 'style-review',
      configureServer(s) {
        s.middlewares.use((req, res, next) => {
          if (req.url !== '/style-review') return next();
          res.setHeader('Content-Type', 'text/html');
          res.end(
            '<link rel="icon" href="data:,"><style>body{margin:0}</style><canvas></canvas><script type=module src="/@id/virtual:style-review"></script>',
          );
        });
      },
      resolveId(id) {
        if (id === 'virtual:style-review') return id;
      },
      load(id) {
        if (id === 'virtual:style-review')
          return "import * as T from 'three';import {Renderer,applyEnvironment} from '@bendyline/molen-client';Object.assign(window,{T,Renderer,applyEnvironment})";
      },
    },
  ],
});
const width = 960,
  height = 540;
const metrics = {};
const frames = new Map();
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  // Hardware ANGLE for the platform: D3D11 on Windows, Metal on macOS, the default elsewhere.
  args: [
    '--enable-unsafe-webgpu',
    '--ignore-gpu-blocklist',
    ...(process.platform === 'win32'
      ? ['--use-angle=d3d11']
      : process.platform === 'darwin'
        ? ['--use-angle=metal']
        : []),
  ],
});
try {
  await server.listen();
  for (const backend of ['webgl', 'webgpu']) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (
        (m.type() === 'error' || /Error while parsing WGSL|validation error/i.test(m.text())) &&
        !m.text().includes('favicon')
      ) {
        const msg = m.text().slice(0, 600);
        if (!errors.includes(msg) && errors.length < 5) {
          console.log(msg);
          errors.push(msg);
        }
      }
    });
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/style-review`);
    await page.waitForFunction(() => !!window.Renderer);
    await page.evaluate(
      async ({ backend, width, height }) => {
        const r = await Renderer.create({
          backend,
          width,
          height,
          reflections: true,
          canvas: document.querySelector('canvas'),
        });
        if (r.backend !== backend || r.softwareRasterizer) throw Error('Wrong adapter');
        window.r = r;
        // Retain the original study's second key light for matched comparisons.
        window.sky = { mode: 'custom', sunBody: { direction: [0.75, 0.52, -0.41] } };
        r.setSky(window.sky);
        r.setWeatherTimeOverride(0);
        r.camera.far = 100000;
        r.camera.fov = 56;
        r.camera.updateProjectionMatrix();
        window.pose = (h, pitch) => {
          r.camera.position.set(0, h, 0);
          r.camera.lookAt(0, h + Math.tan(pitch), -1);
          r.camera.updateMatrixWorld();
        };
        window.draw = async (n = 3) => {
          for (let i = 0; i < n; i++) {
            await new Promise(requestAnimationFrame);
            r.render();
          }
        };
      },
      { backend, width, height },
    );
    for (const [name, y, pitch, quality] of [
      ['low', 0, 0.32, 'low'],
      ['bases', 0, 0.32, 'medium'],
      ['side', 1060, 0.08, 'medium'],
      ['above', 2600, -0.24, 'high'],
      ['inside', 1510, 0, 'high'],
      ['sheets', 0, 0.42, 'high'],
      ['materials', 0, 0, 'medium'],
    ]) {
      await page.evaluate(
        async ({ name, y, pitch, quality }) => {
          const { r, T, pose, draw } = window;
          r.setCloudQuality(quality);
          r.setWeather({
            clouds: {
              type: 'cumulus',
              baseAltitude: 1250,
              thickness: 900,
              scale: 24000,
              coverage: 0.32,
              density: 0.55,
            },
          });
          pose(y, pitch);
          if (name === 'sheets') {
            r.setWeather({
              clouds: {
                coverage: 0,
                middle: { type: 'altocumulus', coverage: 0.48 },
                high: { type: 'cirrus', coverage: 0.36 },
              },
            });
            for (let i = 0; i < 400 && !r.scene.getObjectByName('molen:cloud-high')?.visible; i++)
              await draw(1);
            if (
              !r.scene.getObjectByName('molen:cloud-middle')?.visible ||
              !r.scene.getObjectByName('molen:cloud-high')?.visible
            )
              throw Error('Missing sheets');
          }
          if (name === 'materials') {
            // One sky PMREM, no subject probe. Check the horizon, paint, chrome, tinted clear coat and matte fill.
            r.camera.position.set(0, 1.6, 5.2);
            r.camera.lookAt(0, 0.75, 0);
            const plane = new T.Mesh(
              new T.PlaneGeometry(90, 90),
              new T.MeshStandardMaterial({ color: 0x999586, roughness: 0.95 }),
            );
            plane.rotation.x = -Math.PI / 2;
            r.scene.add(plane);
            const samples = new T.Group();
            samples.name = 'finish samples';
            r.scene.add(samples);
            const materials = [
              {
                color: 0xd7471f,
                roughness: 0.32,
                metalness: 0.32,
                clearcoat: 1,
                clearcoatRoughness: 0.08,
              },
              { metalness: 1, roughness: 0.085 },
              { color: 0x426073, metalness: 0.2, roughness: 0.12, ior: 1.52, clearcoat: 0.9 },
              { color: 0xeae7db, roughness: 0.9 },
            ];
            for (const [i, options] of materials.entries()) {
              const o = new T.Mesh(
                new T.SphereGeometry(1, 32, 20),
                new T.MeshPhysicalMaterial(options),
              );
              o.position.set((i - 1.5) * 2.23, 1, 0);
              samples.add(o);
            }
          }
          await draw();
          for (
            let i = 0;
            i < 400 && !r.scene.getObjectByName('molen:cloud-deck')?.visible && name === 'low';
            i++
          )
            await draw(1);
          if (name === 'low' && !r.scene.getObjectByName('molen:cloud-deck')?.visible)
            throw Error('Clouds never appeared');
          await draw(6);
        },
        { name, y, pitch, quality },
      );
      if (backend === 'webgpu' && name === 'side' && process.argv.includes('--compute')) {
        const trial = await page.evaluate(compareCloudCompute);
        for (const name of ['reference', 'full', 'half'])
          await writeFile(resolve(output, `${name}.png`), Buffer.from(trial[name], 'base64'));
        const adapter = await page.evaluate(() => {
          const info = window.r.three.backend.device.adapterInfo;
          return info ? `${info.vendor} ${info.architecture} ${info.description}`.trim() : '';
        });
        const { times, quality } = trial;
        await writeFile(
          resolve(output, 'compute.json'),
          JSON.stringify({ adapter, times, quality }, null, 2),
        );
        console.log('Compute trial', adapter, JSON.stringify(times));
        for (const [flight, methods] of Object.entries(quality))
          for (const [method, { sky, edges }] of Object.entries(methods))
            console.log(
              `  ${flight} ${method}: sky ${sky.mean.toFixed(2)} (${(sky.over8 * 100).toFixed(2)}% over 8), edges ${edges.mean.toFixed(2)} (${(edges.over8 * 100).toFixed(2)}% over 8)`,
            );
      }
      const image = PNG.sync.read(
        await page.screenshot({ path: resolve(output, `${backend}-${name}.png`) }),
      );
      assert.deepEqual(errors, []);
      if (backend === 'webgl') frames.set(name, image);
      else {
        const other = frames.get(name);
        let total = 0,
          over = 0;
        for (let i = 0; i < image.data.length; i += 4) {
          let d = 0;
          for (let j = i; j < i + 3; j++) d += Math.abs(image.data[j] - other.data[j]);
          total += d / 3;
          if (d > 60) over++;
        }
        metrics[name] = { meanRGB: total / width / height, over20: over / width / height };
        console.log(name, metrics[name]);
        // The two engines jitter from opposite framebuffer origins. Allow thin
        // edge differences while rejecting a missing or displaced layer.
        assert(metrics[name].meanRGB < 5 && metrics[name].over20 < 0.06, `${name} cloud parity`);
        if (name === 'side') {
          // Both images could agree because the cloud disappeared. Check
          // the lit crown and its cooler base against the clear sky above.
          const red = (y) => {
            let value = 0;
            for (let row = y; row < y + 12; row++)
              for (let x = 194; x < 266; x++) value += image.data[(row * width + x) * 4];
            return value / (12 * 72);
          };
          assert(red(163) > red(24) + 50 && red(163) > red(224) + 25, 'Missing cloud relief');
        }
      }
    }
    // Test local reflections separately. The wall and pillars are outside the
    // camera's view. They should become visible in the sample materials only.
    await page.evaluate(async () => {
      const { r, T, draw } = window;
      const object = r.scene.getObjectByName('finish samples');
      for (const [x, color] of [
        [-5, 0xc05724],
        [0, 0xe4c894],
        [5, 0x366685],
      ]) {
        const wall = new T.Mesh(
          new T.BoxGeometry(3.5, 6, 1),
          new T.MeshStandardMaterial({ color }),
        );
        wall.position.set(x, 3, 8);
        r.scene.add(wall);
      }
      // Place the sample at glass height, above the 1.35 m near plane.
      const subject = { object, center: [0, 1.6, 0], radius: 4.5 };
      const camera = r.reflectionProbe.camera;
      const fov = camera.fov;
      window.captureCorrected = async () => {
        camera.fov = fov;
        camera.updateProjectionMatrix();
        r.setReflectionSubject(undefined);
        r.setReflectionSubject(subject);
        await draw(27);
        return r.reflectionSubjectInfo;
      };
      // Isolate the old face orientation in the same light, scene and backend.
      camera.fov = 90;
      camera.updateProjectionMatrix();
      if (!r.setReflectionSubject(subject)) throw Error('No local reflection');
      await draw(27);
      // WebGL compiles first-seen capture variants asynchronously. Ask for a
      // second complete cube at the same position once their programs are warm.
      r.setReflectionSubject(undefined);
      r.setReflectionSubject(subject);
      await draw(27);
    });
    await page.screenshot({ path: resolve(output, `${backend}-inverted.png`) });
    const probe = await page.evaluate(() => window.captureCorrected());
    console.log(backend, 'probe', probe);
    assert(probe.refreshes >= 1 && probe.materials === 3);
    const local = PNG.sync.read(
      await page.screenshot({ path: resolve(output, `${backend}-probe.png`) }),
    );
    const base = PNG.sync.read(await readFile(resolve(output, `${backend}-materials.png`)));
    let changed = 0;
    for (let y = 172; y < 361; y++)
      for (let x = 310; x < 420; x++) {
        const i = (y * width + x) * 4;
        if (Math.abs(local.data[i] - base.data[i]) > 10) changed++;
      }
    assert(changed > 1000, 'Missing local reflection on chrome');
    // The left panel is terracotta, the right panel blue, seen in chrome.
    const warmth = (x, y) => {
      const i = (y * width + x) * 4;
      return local.data[i] - local.data[i + 2];
    };
    assert(warmth(333, 240) > 45 && warmth(389, 240) < -15, 'Incorrect reflection orientation');
    // The glass sample must qualify on transparency alone, without
    // relying on either clear coat or metalness to select the material.
    await page.evaluate(async () => {
      const { r, T, draw } = window;
      r.setReflectionSubject(undefined);
      // Replace the two studio lights with a single authored sky as in the viewer.
      window.applyEnvironment(r, { sky: window.sky });
      const sample = r.scene.getObjectByName('finish samples').children[2];
      sample.material.dispose();
      sample.material = new T.MeshPhysicalMaterial({
        color: 0xbcd9dd,
        roughness: 0.08,
        transparent: true,
        opacity: 0.55,
        ior: 1.52,
        depthWrite: false,
      });
      await draw(6);
    });
    const glass = PNG.sync.read(
      await page.screenshot({ path: resolve(output, `${backend}-glass-sky.png`) }),
    );
    const refreshed = await page.evaluate(async () => {
      // Warm the new light count before inspecting the filtered cube.
      await window.captureCorrected();
      return window.captureCorrected();
    });
    assert(refreshed.materials === 3 && refreshed.refreshes > probe.refreshes);
    const reflected = PNG.sync.read(
      await page.screenshot({ path: resolve(output, `${backend}-glass-probe.png`) }),
    );
    // Compare matching 145 × 160 crops within the glass and the adjacent matte control.
    const affected = (left) => {
      let changed = 0;
      for (let y = 175; y < 335; y++)
        for (let x = left; x < left + 145; x++) {
          const i = (y * width + x) * 4;
          if (Math.abs(reflected.data[i] - glass.data[i]) > 3) changed++;
        }
      return changed;
    };
    const glassChanges = affected(530);
    const matteChanges = affected(755);
    console.log(backend, 'pixels changed by more than 3 red levels', {
      glassChanges,
      matteChanges,
    });
    assert(glassChanges > 2320, 'Missing local reflection on transparent glass');
    assert(matteChanges < 232, 'Local reflection spilled onto the matte reference');
    assert.deepEqual(errors, []);
    await page.evaluate(() => window.r.dispose());
    await page.close();
  }
  await writeFile(resolve(output, 'differences.json'), JSON.stringify(metrics, null, 2));
} finally {
  await browser.close();
  await server.close();
}
