/**
 * Preview one attraction model module without registering it: build its mesh and GLB exactly as
 * generate-attraction-structures.mjs would (attraction-structure-build.mjs), check it against the
 * authoring rules, and render a review sheet beside a 1.7 m figure. Everything lands in
 * `.artifacts/attraction-preview/<id>/` (ignored by Git), so several authors (people or agents)
 * can each work on their own module at once without touching a source bundle or shared index.
 *
 *   node packages/worldgen/scripts/preview-attraction-structure.mjs --module=packages/worldgen/scripts/attraction-skate-park-model.mjs
 *   node packages/worldgen/scripts/preview-attraction-structure.mjs --module=<path> --no-sheet   # report only, seconds
 *   node packages/worldgen/scripts/preview-attraction-structure.mjs --module=<path> --views=q3f,top,clay,far
 *   node packages/worldgen/scripts/preview-attraction-structure.mjs --landmark=<path to a boxes landmark.json>
 *
 * `--landmark` previews box furniture (`molen/landmark@1`, generator `boxes`, the parts its nearest
 * detail tier draws) the same way, under `.artifacts/attraction-preview/landmark-<id>/`.
 * Writes model.glb (what would ship), scale.glb (the same with the figure, for the sheet),
 * report.json and <id>.png: the fitted views (three-quarters front and rear, front, top, clay and a
 * far, pixelated one) and then the model's own `qaCameras` (`cam:<name>`), on ground at Y = 0. The report's `errors` must be empty before a model is registered in
 * attraction-models.mjs; `warnings` are for the reviewer. Exit code 1 when there are errors.
 *
 * The figure stands 1 m off the model's +X side on the ground at z = 0, 0.45 m wide and 1.7 m
 * tall, in red: anything a person uses (a step, a bench, a rail, a doorway) should read against it.
 */
import './install-deterministic-math.mjs';
import { spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildAttractionModel } from './attraction-structure-build.mjs';
import { box, linear } from './attraction-structure-kit.mjs';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)), '../../..');
const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const modulePath = arg('module') ?? arg('landmark');
if (!modulePath)
  throw new Error('Pass --module=<attraction model module> or --landmark=<boxes landmark.json>');
const absolute = resolve(process.cwd(), modulePath);
const errors = [],
  warnings = [];
const landmark = arg('landmark') !== undefined;
const model = landmark
  ? landmarkModel(JSON.parse(await readFile(absolute, 'utf8')))
  : await moduleModel();

async function moduleModel() {
  const exported = Object.values(await import(pathToFileURL(absolute).href)).filter(
    (value) => value && typeof value === 'object' && typeof value.build === 'function',
  );
  const found = arg('id') ? exported.find((entry) => entry.id === arg('id')) : exported[0];
  if (!found || (!arg('id') && exported.length !== 1))
    throw new Error(
      `${modulePath}: export exactly one model object with a build(out) function (or pass --id=)`,
    );
  return found;
}

/** A closed box turned `yaw` radians about +Y around its center, as the boxes generator draws it. */
function yawBox(out, component, center, size, yaw, color) {
  const [hx, hy, hz] = size.map((v) => v / 2);
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  // Rotation about +Y: x' = x cos + z sin, z' = -x sin + z cos.
  const at = (x, y, z) => [center[0] + x * c + z * s, center[1] + y, center[2] - x * s + z * c];
  const dir = (x, z) => [x * c + z * s, 0, -x * s + z * c];
  const uv = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  const faces = [
    [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz], dir(0, 1)],
    [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz], dir(0, -1)],
    [[hx, -hy, hz], [hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz], dir(1, 0)],
    [[-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz], dir(-1, 0)],
    [
      [-hx, hy, hz],
      [hx, hy, hz],
      [hx, hy, -hz],
      [-hx, hy, -hz],
      [0, 1, 0],
    ],
    [
      [-hx, -hy, -hz],
      [hx, -hy, -hz],
      [hx, -hy, hz],
      [-hx, -hy, hz],
      [0, -1, 0],
    ],
  ];
  for (const [a, b, d, e, normal] of faces)
    out.addQuad(
      component,
      'palette:#ffffff',
      [at(...a), at(...b), at(...d), at(...e)],
      normal,
      uv,
      color,
    );
}

/** A boxes landmark as a preview model: its nearest tier's parts in one painted material. */
function landmarkModel(doc) {
  if (doc?.format !== 'molen/landmark@1') errors.push('format must be molen/landmark@1');
  if (doc?.generator !== 'boxes') errors.push('generator must be boxes');
  if (!/^[a-z][a-z0-9_.]*$/.test(String(doc?.id ?? '')))
    errors.push(`id "${doc?.id}" must be lowercase [a-z0-9_.]`);
  if (!Number.isInteger(doc?.version) || doc.version < 1)
    errors.push('version must be a positive integer');
  if (typeof doc?.title !== 'string') errors.push('title is missing');
  const parts = Array.isArray(doc?.parts) ? doc.parts : [];
  if (parts.length < 1 || parts.length > 256)
    errors.push(`${parts.length} parts: 1 to 256 allowed`);
  const allowed = new Set(['center', 'size', 'color', 'yaw', 'tiers']);
  parts.forEach((part, i) => {
    for (const key of Object.keys(part))
      if (!allowed.has(key)) errors.push(`part ${i}: unknown field ${key}`);
    if (!/^#[0-9a-f]{6}$/i.test(part.color ?? '')) errors.push(`part ${i}: color must be #rrggbb`);
    if (!(part.size ?? []).every((v) => v > 0)) errors.push(`part ${i}: size must be positive`);
  });
  const near = parts.filter((part) => !part.tiers || part.tiers.includes(0));
  const far = parts.filter((part) => !part.tiers || part.tiers.includes(2));
  if (far.length === 0) errors.push('nothing is drawn at the far tier (2)');
  return {
    id: `landmark-${doc?.id ?? 'unnamed'}`,
    surfaces: { paint: { name: 'paint', slot: 'trim', roughness: 0.75, metallic: 0 } },
    qaCameras: [],
    build(out) {
      for (const part of near)
        yawBox(out, 'paint', part.center, part.size, part.yaw ?? 0, linear(part.color));
    },
  };
}

const id = String(model.id ?? '');
if (!landmark && !/^attraction_[a-z0-9_]+$/.test(id))
  errors.push(`id "${id}" must match attraction_[a-z0-9_]+`);
const outDir = resolve(root, '.artifacts/attraction-preview', id || 'unnamed');
await mkdir(outDir, { recursive: true });

// The fields the driver writes into spec.json, README and the medium-fi review.
const required = {
  recipe: 'string',
  title: 'string',
  category: 'string',
  brief: 'string',
  origin: 'string',
  scaleBasis: 'string',
  palette: 'object',
  surfaces: 'object',
  maxRelief: 'number',
  hostPlacement: 'object',
  limits: 'string',
  qaCameras: 'object',
  mediumFiContext: 'object',
};
if (!landmark)
  for (const [field, type] of Object.entries(required))
    if (typeof model[field] !== type) errors.push(`${field} is missing (expected a ${type})`);
if (model.recipe && !absolute.replaceAll('\\', '/').endsWith(`/${model.recipe}`))
  errors.push(`recipe "${model.recipe}" is not this module's file name`);
const placement = model.hostPlacement ?? {};
if (!landmark) {
  if (!Array.isArray(placement.overrideSize) || placement.overrideSize.length !== 2)
    errors.push('hostPlacement.overrideSize must be [width, depth] in meters');
  if (typeof placement.surface !== 'string') errors.push('hostPlacement.surface is missing');
  if (typeof placement.notes !== 'string') errors.push('hostPlacement.notes is missing');
  if (!Array.isArray(model.qaCameras) || model.qaCameras.length < 2)
    errors.push('qaCameras needs at least an eye-level and a close camera');
}
for (const [name, surface] of Object.entries(model.surfaces ?? {})) {
  if (!surface.graph && !surface.name) errors.push(`surface ${name}: give a graph or a name`);
  if (!['wall', 'roof', 'trim', 'foundation', 'window', 'door'].includes(surface.slot))
    warnings.push(`surface ${name}: unusual slot "${surface.slot}"`);
  if (
    surface.graph === 'metal_stainless_polished' ||
    (surface.metallic > 0.5 && surface.roughness < 0.3)
  )
    warnings.push(
      `surface ${name}: a mirror metal renders black in molen's Earth view (no reflection map); use metallic <= 0.4, roughness >= 0.35`,
    );
  if (surface.alphaMode === 'BLEND' && !(surface.baseColorFactor?.[3] < 1))
    warnings.push(`surface ${name}: BLEND without an alpha below 1 in baseColorFactor`);
}

// Source rules: deterministic, kit-only imports, no clock or randomness.
const source = landmark
  ? "import './install-deterministic-math.mjs'"
  : await readFile(absolute, 'utf8');
const allowedImports = new Set([
  './install-deterministic-math.mjs',
  './attraction-structure-kit.mjs',
  './authored-structure-mesh.mjs',
  './structure-mesh.mjs',
  'earcut',
]);
for (const match of source.matchAll(/(?:from\s*|import\s*)['"]([^'"]+)['"]/g))
  if (!allowedImports.has(match[1]))
    errors.push(`imports ${match[1]} (allowed: the kit and mesh helpers)`);
if (!source.includes("import './install-deterministic-math.mjs'"))
  errors.push("missing import './install-deterministic-math.mjs' (first import)");
for (const [banned, name] of [
  [/Math\.random/, 'Math.random'],
  [/Date\.now|new Date/, 'the clock'],
  [/performance\.now/, 'performance.now'],
  [/process\.(env|argv|cwd)/, 'process state'],
])
  if (banned.test(source)) errors.push(`uses ${name}: models must be deterministic`);
for (const match of source.matchAll(/Math\.pow\([^,]+,\s*([^)]+)\)/g))
  if (!['2', '0.5'].includes(match[1].trim()))
    warnings.push(`Math.pow(…, ${match[1].trim()}): only exponents 2 and 0.5 are bit-stable`);

let built;
try {
  built = buildAttractionModel(model);
  const again = buildAttractionModel(model);
  if (again.sha256 !== built.sha256)
    errors.push('two builds differ: the model is not deterministic');
} catch (error) {
  errors.push(`build failed: ${error.message}`);
}

const report = { id, module: relative(root, absolute).replaceAll('\\', '/'), errors, warnings };
if (built) {
  const { mesh, glb, sha256, used, min, max } = built;
  const round = (value) => Math.round(value * 100) / 100;
  const size = max.map((value, axis) => round(value - min[axis]));
  if (mesh.triangleCount > 64_000) errors.push(`${mesh.triangleCount} triangles: over 64,000`);
  else if (mesh.triangleCount > 16_000)
    warnings.push(`${mesh.triangleCount} triangles: over the 16,000 street budget`);
  if (mesh.groups.length > 5) warnings.push(`${mesh.groups.length} materials: aim for 2 to 5`);
  if (min[1] > 0.001) errors.push(`lowest point is ${round(min[1])} m: the model floats above Y=0`);
  if (min[1] < -2) warnings.push(`footing reaches ${round(min[1])} m below ground`);
  if (landmark && min[1] < -0.001)
    warnings.push(`lowest part is at ${round(min[1])} m: furniture stands on Y = 0`);
  if (max[1] <= 0) errors.push('nothing above ground');
  const center = [(min[0] + max[0]) / 2, (min[2] + max[2]) / 2];
  if (Math.hypot(...center) > Math.max(size[0], size[2]) * 0.25)
    warnings.push(
      `footprint center is at (${center.map(round).join(', ')}): origin should sit near the middle`,
    );
  const [w, d] = placement.overrideSize ?? [Infinity, Infinity];
  if (size[0] > w || size[2] > d)
    warnings.push(`model (${size[0]} × ${size[2]} m) is larger than overrideSize ${w} × ${d}`);

  // What a walker meets: upward faces are floors (or ramps up to 50°), steeper ones walls;
  // downward faces above head room are overhangs a sunken floor must not sit under.
  let floorArea = 0,
    rampArea = 0,
    steepest = 0,
    overhangArea = 0;
  for (let i = 0; i < mesh.indices.length; i += 3) {
    const p = [0, 1, 2].map((k) => {
      const v = mesh.indices[i + k] * 3;
      return [mesh.positions[v], mesh.positions[v + 1], mesh.positions[v + 2]];
    });
    const u = p[1].map((value, axis) => value - p[0][axis]),
      v = p[2].map((value, axis) => value - p[0][axis]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const length = Math.hypot(...n);
    if (length < 1e-12) continue;
    const area = length / 2,
      up = n[1] / length;
    const slope = (Math.acos(Math.min(1, Math.abs(up))) * 180) / Math.PI;
    if (up > 0.98) floorArea += area;
    else if (up > Math.cos((50 * Math.PI) / 180)) {
      rampArea += area;
      steepest = Math.max(steepest, slope);
    } else if (up < -0.5 && Math.min(p[0][1], p[1][1], p[2][1]) > 0.05) overhangArea += area;
  }
  report.walker = {
    floorArea: round(floorArea),
    rampArea: round(rampArea),
    steepestRampDegrees: round(steepest),
    overhangArea: round(overhangArea),
  };
  report.mesh = {
    triangles: mesh.triangleCount,
    vertices: mesh.vertexCount,
    bytes: glb.length,
    sha256,
    size,
    bounds: { min: min.map(round), max: max.map(round) },
    materials: mesh.groups.map((group) => {
      const surface = used.get(`${group.slot}:${group.materialRef}`);
      return {
        name: `${surface.graph ?? surface.name}-${surface.slot}`,
        triangles: group.count / 3,
        ...(surface.alphaMode ? { alphaMode: surface.alphaMode } : {}),
        ...(surface.extras ? { extras: Object.keys(surface.extras) } : {}),
      };
    }),
  };
  await writeFile(resolve(outDir, 'model.glb'), glb);

  // The same model beside a 1.7 m figure, for the sheet only.
  const figureX = max[0] + 1;
  const scaled = buildAttractionModel({
    ...model,
    surfaces: {
      ...model.surfaces,
      'preview-figure': { name: 'preview-figure', slot: 'trim', roughness: 0.7, metallic: 0 },
    },
    build(out) {
      model.build(out);
      box(
        out,
        'preview-figure',
        [figureX, 0, -0.12],
        [figureX + 0.45, 1.7, 0.12],
        linear('#d23c2c'),
      );
    },
  });
  await writeFile(resolve(outDir, 'scale.glb'), scaled.glb);
  if (!process.argv.includes('--no-sheet')) {
    const views = arg('views');
    // The model's own review cameras beside the sheet's fitted views.
    const cameras = (Array.isArray(model.qaCameras) ? model.qaCameras : []).filter(
      (camera) => camera.reviewLod !== 'skyline',
    );
    const camerasPath = resolve(outDir, 'cameras.json');
    await writeFile(camerasPath, JSON.stringify(cameras));
    const run = spawnSync(
      process.execPath,
      [
        resolve(root, 'packages/entities/scripts/model-sheet.mjs'),
        `--glb=${resolve(outDir, 'scale.glb')}`,
        `--labels=${id}`,
        `--out=${relative(root, outDir)}`,
        `--views=${views ?? 'q3f,q3r,front,top,clay,far'}`,
        `--cameras=${camerasPath}`,
        '--ground=0',
      ],
      { cwd: root, encoding: 'utf8', windowsHide: true },
    );
    if (run.status !== 0)
      warnings.push(`sheet not rendered: ${(run.stderr || run.stdout).trim().split('\n').at(-1)}`);
    else report.sheet = relative(root, resolve(outDir, `${id}.png`)).replaceAll('\\', '/');
  }
}
await writeFile(resolve(outDir, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exitCode = 1;
