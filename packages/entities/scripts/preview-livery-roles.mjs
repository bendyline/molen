/**
 * Review sheets for livery roles: every type with roles, in each of its variants, wearing a test
 * emblem and a test title through its roles (molen-schema's `withLiveryMarkings`), seen from the
 * left front and the right rear. The test art is a teal plate with a white arrow pointing right,
 * so a sheet shows where each role lands, how big, and that it reads the right way on both sides.
 *
 *   node packages/entities/scripts/preview-livery-roles.mjs [--ids=sedan,cessna_172s] [--variants=all]
 *
 * Writes .artifacts/livery-roles/<type>.png (one row per variant, at most four unless
 * --variants=all). Run after building molen-schema, molen-client and the tooling's capture harness
 * (`node packages/tooling/scripts/build-capture.mjs`); it renders through tooling's screenshotScene.
 * Roles come from content/entities/liveries/livery-roles.json merged into the types
 * (`applyLiveryRoles`), so a sheet shows what the next `generate-models.mjs` will ship.
 */
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { withLiveryMarkings } from '@bendyline/molen-schema';
import { applyLiveryRoles } from './livery-roles.mjs';

const repo = fileURLToPath(new URL('../../../', import.meta.url));
const root = resolve(repo, 'content/entities');
const out = resolve(repo, '.artifacts/livery-roles');
const read = async (path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));
const project = await read('project.json');
const definitions = {};
for (const path of project.types) Object.assign(definitions, (await read(path)).types);
const roles = (await read('liveries/livery-roles.json')).types;
const { screenshotScene } = await import('../../tooling/dist/index.mjs');
const sharp = createRequire(new URL('../../tooling/package.json', import.meta.url))('sharp');

const selected = process.argv
  .find((arg) => arg.startsWith('--ids='))
  ?.slice(6)
  .split(',');
const allVariants = process.argv.includes('--variants=all');

/** A teal plate with a white arrow pointing right: `aspect` wide to 1 tall. */
function testArt(aspect) {
  const tip = 0.9,
    shaft = 0.62;
  const arrow = [
    [0.12, 0.42],
    [shaft, 0.42],
    [shaft, 0.25],
    [tip, 0.5],
    [shaft, 0.75],
    [shaft, 0.58],
    [0.12, 0.58],
  ];
  return {
    aspect,
    shapes: [
      {
        color: '#1f7a7a',
        points: [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
      },
      { color: '#ffffff', points: arrow },
    ],
  };
}

await mkdir(out, { recursive: true });
for (const [type, entry] of Object.entries(roles)) {
  const key = type.split('.').at(-1);
  if (selected && !selected.includes(key) && !selected.includes(type)) continue;
  const definition = definitions[type];
  if (!definition) throw new Error(`${type}: not a type of the project`);
  const livery = applyLiveryRoles(definition.components.livery, entry);
  const asset = await read(project.assets[type]);
  const lo = asset.bounds.aabb.min,
    hi = asset.bounds.aabb.max;
  const center = lo.map((v, i) => (v + hi[i]) / 2);
  const distance = Math.max(...hi.map((v, i) => v - lo[i])) * 1.15;
  const views = [
    // Left front and right rear, a little above.
    [center[0] + distance * 0.75, center[1] + distance * 0.22, center[2] + distance * 0.6],
    [center[0] - distance * 0.75, center[1] + distance * 0.22, center[2] - distance * 0.6],
  ];
  const variants = allVariants ? livery.variants : livery.variants.slice(0, 4);
  const tiles = [];
  for (const [row, variant] of variants.entries()) {
    const data = {
      ...livery,
      selected: variant.id,
      markings: [
        { role: 'emblem', graphic: testArt(1) },
        { role: 'title', graphic: testArt(3) },
      ],
    };
    const placed = withLiveryMarkings(data).variants.find((v) => v.id === variant.id);
    const roleMarks = (placed?.markings ?? []).filter((m) => m.anchor.startsWith('role:')).length;
    for (const [column, camera] of views.entries()) {
      const shot = resolve(out, `${key}-${variant.id}-${column}.png`);
      const result = await screenshotScene({
        scene: {
          format: 'molen/scene@3',
          name: 'Livery roles',
          seed: 'roles',
          tickRate: 30,
          camera: { mode: 'fixed', position: camera, lookAt: center, fov: 40 },
          entities: [
            {
              id: 'vehicle',
              components: { ...definition.components, transform: { pos: [0, 0, 0] }, livery: data },
            },
            {
              id: 'light',
              components: {
                environment: {
                  ambient: { sky: '#f1f3f2', ground: '#a3a29e', intensity: 2 },
                  sun: { direction: [7, 12, 6], color: '#ffffff', intensity: 3 },
                  toneMapping: 'aces',
                  exposure: 1,
                  background: '#b2cde4',
                },
              },
            },
          ],
        },
        projectPath: resolve(root, 'project.json'),
        ticks: 0,
        outPath: shot,
        size: [900, 600],
        reflections: false,
        antialias: true,
      });
      if (!result.ok) throw new Error(`${key} ${variant.id}: ${JSON.stringify(result)}`);
      tiles.push({
        input: await sharp(shot).resize(450, 300).png().toBuffer(),
        left: column * 450,
        top: row * 300,
      });
    }
    console.log(`${key} ${variant.id}: ${roleMarks} role markings placed`);
  }
  await sharp({
    create: { width: 900, height: variants.length * 300, channels: 3, background: '#b2cde4' },
  })
    .composite(tiles)
    .png()
    .toFile(resolve(out, `${key}.png`));
  console.log(`${key}: .artifacts/livery-roles/${key}.png`);
}
