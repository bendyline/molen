import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';

// A data-only diorama (a scene without scripts) is built through @bendyline/molen-kernel/data and
// must never load SES: a host page that embeds the Earth view next to its own code forbids
// `lockdown`, and an Electron page without unsafe-eval cannot run it. Only a scripted scene loads
// the kernel root, and only when the host allows scripts.
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const dist = join(root, 'dist');
const SPECIFIERS = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*['"]([^'"]+)['"]/g;

/**
 * Every bare specifier reachable from `entry` through static imports, following relative imports
 * and the published entries of other molen packages (dynamic `import()` is not followed).
 */
function staticallyReached(entry: string): Set<string> {
  const seen = new Set<string>([entry]);
  const external = new Set<string>();
  const queue = [entry];
  for (let file = queue.shift(); file !== undefined; file = queue.shift()) {
    for (const match of readFileSync(file, 'utf8').matchAll(SPECIFIERS)) {
      const spec = match[1] ?? match[2] ?? '';
      let next: string | undefined;
      if (spec.startsWith('.')) next = join(dirname(file), spec);
      else {
        external.add(spec);
        if (spec.startsWith('@bendyline/molen-')) next = createRequire(file).resolve(spec);
      }
      if (next !== undefined && !seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return external;
}

const chunk = (prefix: string): string => {
  const name = readdirSync(dist).find((file) => file.startsWith(prefix) && file.endsWith('.mjs'));
  expect(name, `build before testing: dist/${prefix}*.mjs is missing`).toBeDefined();
  return join(dist, name as string);
};

/** Run `body` in a fresh Node process with the built client, three.js and a data-only scene. */
function inFreshProcess(body: string): Record<string, unknown> {
  const client = pathToFileURL(join(dist, 'client.mjs')).href;
  const code = `
    const THREE = await import('three');
    const { createDioramaVisual } = await import(${JSON.stringify(client)});
    const bounds = { min: [-8, -2, -8], max: [8, 8, 8] };
    const ride = {
      format: 'molen/scene@3', name: 'ride', seed: 'ride', tickRate: 30,
      entities: [
        { id: 'config', components: { vars: { speed: 1 } } },
        { id: 'rotor', components: { transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] },
          cues: { loop: 60, cues: [{ tick: 0, do: [{ tween: { component: 'transform', path: 'rot',
            from: [0, 0, 0, 1], to: [0, -0.258819, 0, 0.965926], ticks: 30 } }] }] } } },
        { id: 'seat', components: { transform: { pos: [3, 1, 0], rot: [0, 0, 0, 1] },
          parent: { id: 'rotor' }, localTransform: { pos: [3, 1, 0], rot: [0, 0, 0, 1] },
          renderable: { kind: 'primitive', ref: 'box' },
          tween: { tweens: [{ id: 'bob', component: 'localTransform', path: 'pos[1]', from: 1,
            to: 1.5, ticks: 20, loop: 'pingpong' }] } } },
        { id: 'rider', components: { transform: { pos: [3, 1.4, 0], rot: [0, 0, 0, 1] },
          parent: { id: 'seat' }, localTransform: { pos: [0, 0.4, 0], rot: [0, 0, 0, 1] },
          renderable: { kind: 'figure', ref: 'procedural', lod: 1 },
          figure: { preset: 'human.adult', facing: 'manual' }, figureIntent: { mode: 'sit' } } },
      ],
    };
    const scripted = {
      format: 'molen/scene@3', name: 'scripted', seed: 's', tickRate: 30,
      entities: [{ id: 'box', components: { transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] } } }],
      scripts: [{ id: 'move', code: "molen.on('tick', () => molen.patch('box', 'transform', { pos: [molen.tick * 0.01, 0, 0] }));" }],
    };
    const place = (id, definition) => ({ id, position: [0, 0, 0], load: async () => definition });
    const out = {};
    ${body}
    out.lockdown = 'lockdown' in globalThis;
    out.harden = 'harden' in globalThis;
    console.log(JSON.stringify(out));
  `;
  const stdout = execFileSync(process.execPath, ['--input-type=module', '-e', code], {
    cwd: root,
    encoding: 'utf8',
  });
  return JSON.parse(stdout.trim().split('\n').at(-1) as string);
}

describe('data-only dioramas without SES', () => {
  it('the client and the data-only chunk never statically reach the SES runtime', () => {
    expect(existsSync(join(dist, 'client.mjs')), 'build before testing').toBe(true);
    for (const entry of [join(dist, 'client.mjs'), chunk('data-diorama-')])
      expect([...staticallyReached(entry)].filter((spec) => spec === 'ses')).toEqual([]);
    // Not vacuous: the scripted path does reach it.
    expect(staticallyReached(join(dist, 'kernel.mjs')).has('ses')).toBe(true);
  });

  it('plays a data-only scene with figures, tweens and cues without installing lockdown', () => {
    const result = inFreshProcess(`
      const root = new THREE.Group();
      const instance = await createDioramaVisual({ scene: ride, bounds, config: { speed: 2 } },
        place('ride', ride), { root, allowScripts: false });
      const seat = () => root.getObjectByName('diorama:ride');
      for (let i = 0; i < 20; i++) instance.update(1 / 30);
      out.attached = root.children.length;
      out.meshes = 0;
      seat().traverse((object) => { if (object.isMesh || object.isSkinnedMesh) out.meshes++; });
      instance.dispose();
      out.after = root.children.length;
    `);
    expect(result).toMatchObject({ attached: 1, after: 0, lockdown: false, harden: false });
    expect(result.meshes as number).toBeGreaterThan(1);
  });

  it('refuses a scripted scene when scripts are not allowed, still without SES', () => {
    const result = inFreshProcess(`
      try {
        await createDioramaVisual({ scene: scripted, bounds }, place('s', scripted),
          { root: new THREE.Group(), allowScripts: false });
        out.refused = false;
      } catch (error) {
        out.refused = String(error.message);
      }
    `);
    expect(result.refused).toMatch(/has scripts.*allowScripts: false/);
    expect(result).toMatchObject({ lockdown: false, harden: false });
  });

  it('loads the script runtime for a scripted scene when scripts are allowed', () => {
    const result = inFreshProcess(`
      const root = new THREE.Group();
      const instance = await createDioramaVisual({ scene: scripted, bounds }, place('s', scripted), { root });
      instance.update(1 / 30);
      instance.dispose();
      out.played = true;
    `);
    expect(result).toMatchObject({ played: true, lockdown: true });
  });
});
