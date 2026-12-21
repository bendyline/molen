/** Hash-bound, resumable lit and turntable captures. Images still require visual inspection. */
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import {
  readModelChecks,
  structureModels,
  uncheckedModels,
  uncheckedProblem,
} from '../../../scripts/structure-model-checks.mjs';
import { screenshotAsset, screenshotScene } from '../../tooling/dist/index.mjs';
import { hashEvidenceText, matchesEvidenceText } from './evidence-text-hash.mjs';
import {
  authoredModels,
  content,
  hashBytes,
  projectPath,
  readOptionalJson,
  registerSourceDocuments,
  root,
} from './structure-model-files.mjs';

const usage =
  'Usage: node packages/worldgen/scripts/capture-structure-models.mjs [--ids=stari_most,pont_de_normandie] [--reflections] [--antialias] [--fit-shadows] [--force] [--skip-model-check]\n       Add --color-review with --ids for a matched-camera color comparison in .artifacts.\n       Add --camera=<qa-camera-name> to use an existing detail view, or --front-light to illuminate the visible façade.';
if (process.argv.includes('--help')) {
  console.log(usage);
  process.exit(0);
}
for (const arg of process.argv.slice(2)) {
  if (
    ![
      '--reflections',
      '--antialias',
      '--fit-shadows',
      '--force',
      '--skip-model-check',
      '--color-review',
      '--front-light',
    ].includes(arg) &&
    !/^--ids=[A-Za-z0-9_,.-]+$/.test(arg) &&
    !/^--camera=[A-Za-z0-9_-]+$/.test(arg)
  ) {
    throw new Error(`Unknown argument ${arg}. ${usage}`);
  }
}

const project = await readOptionalJson(projectPath);
const reflections = process.argv.includes('--reflections');
const antialias = process.argv.includes('--antialias');
const fitShadows = process.argv.includes('--fit-shadows');
const colorReview = process.argv.includes('--color-review');
const frontLight = process.argv.includes('--front-light');
const colorCamera = process.argv
  .find((arg) => arg.startsWith('--camera='))
  ?.slice('--camera='.length);
if (colorReview && !process.argv.some((arg) => arg.startsWith('--ids='))) {
  throw new Error('--color-review requires --ids. Choose the landmarks whose colors need review.');
}
if (frontLight && !colorReview) throw new Error('--front-light requires --color-review');
if (colorCamera && !colorReview) throw new Error('--camera requires --color-review');

async function captureColorComparison(dir, id, scene, inputs) {
  const environment = scene.entities.find((entity) => entity.components?.environment)?.components
    .environment;
  if (!environment?.sun) throw new Error(`${id}: color review requires a scene with daylight`);

  let frontDirection;
  if (frontLight) {
    const { position, lookAt } = scene.camera ?? {};
    if (!position || !lookAt) throw new Error(`${id}: front lighting requires a fixed camera`);
    const x = position[0] - lookAt[0];
    const z = position[2] - lookAt[2];
    const distance = Math.hypot(x, z);
    if (distance === 0) throw new Error(`${id}: front lighting requires an oblique camera`);
    const [sunX, sunY, sunZ] = environment.sun.direction ?? [5, 10, 7];
    const scale = Math.hypot(sunX, sunZ) / distance;
    frontDirection = [x * scale, sunY, z * scale];
  }

  const output = resolve(root, '.artifacts/structure-color-review', id, colorCamera ?? '');
  const options = { projectPath, ticks: 30, size: [1200, 750], reflections, antialias, fitShadows };
  if (scene.terrain?.heightmap) {
    // Inline captures resolve scene inputs relative to the project, not the source bundle.
    for (const field of ['descriptor', 'heightmap']) {
      scene.terrain[field] = relative(content, resolve(dir, scene.terrain[field])).replaceAll(
        '\\',
        '/',
      );
    }
  }

  let baselineTriangles;
  const frames = [];
  async function capture(label, terrain) {
    const file = `${label}.png`;
    const outPath = resolve(output, file);
    const shot = await screenshotScene({
      ...options,
      scene,
      terrain,
      outPath,
    });
    if (!shot.ok || !shot.renderStats?.triangles) {
      throw new Error(`${id}: ${label} capture failed: ${shot.error ?? 'empty render'}`);
    }
    const { triangles } = shot.renderStats;
    baselineTriangles ??= triangles;
    if (triangles !== baselineTriangles) {
      throw new Error(`${id}: ${label} drew ${triangles} triangles; expected ${baselineTriangles}`);
    }
    frames.push({ file, hash: hashBytes(await readFile(outPath)) });
  }

  await capture('01-authored-preview');
  environment.toneMapping = 'neutral';
  await capture('02-neutral-tone-mapping');
  environment.sun.color = '#ffffff';
  environment.ambient = {
    ...environment.ambient,
    sky: '#e5ecf4',
    ground: '#888e96',
  };
  const groundColor = '#858d97';
  const ground = scene.entities.find((entity) => entity.id === 'ground')?.components.renderable;
  if (ground) ground.materialRef = `palette:${groundColor}`;

  let terrain;
  if (scene.terrain?.heightmap) {
    const descriptor = JSON.parse(
      await readFile(resolve(content, scene.terrain.descriptor), 'utf8'),
    );
    // Scenes without layers use the default height-based palette. Override it here too.
    descriptor.layers = [{ name: 'ground', color: groundColor }];
    terrain = { descriptor, heightmapPath: resolve(content, scene.terrain.heightmap) };
  }
  await capture('03-neutral-daylight', terrain);
  if (frontDirection) {
    environment.sun.direction = frontDirection;
    await capture('04-neutral-front-light', terrain);
  }
  const report = {
    id,
    ...inputs,
    camera: scene.camera,
    settings: { reflections, antialias, fitShadows, frontLight },
    triangles: baselineTriangles,
    frames,
  };
  await writeFile(resolve(output, 'comparison.json'), `${JSON.stringify(report, null, 2)}\n`);
  console.log(`${id}: color comparison in ${output}`);
}

const models = await authoredModels();
// Pictures of a new model that still has to be mended are wasted, and so is the look at them.
if (!colorReview && !process.argv.includes('--skip-model-check')) {
  const wanted = new Set(models.map(({ spec }) => spec.assetId));
  const built = (await structureModels(root)).filter(({ assetId }) => wanted.has(assetId));
  const problem = uncheckedProblem(uncheckedModels(built, await readModelChecks(root)));
  if (problem) throw new Error(`${problem}\n(--skip-model-check takes the pictures anyway.)`);
}
for (const { dir, spec, sourceHash, inputHash } of models) {
  const sidecarPath = project?.assets?.[spec.assetId];
  if (!sidecarPath) throw new Error(`${spec.id}: runtime asset is not registered`);
  const sidecar = await readOptionalJson(resolve(content, sidecarPath));
  if (!sidecar || sidecar.sourceHash !== sourceHash)
    throw new Error(`${spec.id}: import current model first`);
  const scenePath = resolve(dir, 'scene.json');
  const sceneBytes = await readFile(scenePath);
  const cameras = Array.isArray(spec.qaCameras)
    ? spec.qaCameras.map(({ name, position, lookAt }) => [name, { position, lookAt }])
    : Object.entries(spec.qaCameras ?? {});
  if (colorReview) {
    const runtimePath = resolve(dirname(resolve(content, sidecarPath)), sidecar.files.main);
    if (hashBytes(await readFile(runtimePath)) !== sidecar.hash) {
      throw new Error(`${spec.id}: runtime model hash mismatch; import current model first`);
    }
    const scene = JSON.parse(sceneBytes);
    if (colorCamera) {
      const camera = cameras.find(([name]) => name === colorCamera)?.[1];
      if (!camera) throw new Error(`${spec.id}: no QA camera named ${colorCamera}`);
      scene.camera = { ...scene.camera, ...camera };
    }
    await captureColorComparison(dir, spec.id, scene, {
      inputHash,
      sourceHash,
      runtimeHash: sidecar.hash,
      sceneHash: hashEvidenceText(sceneBytes),
    });
    continue;
  }
  const sceneHash = hashEvidenceText(sceneBytes);
  const reportPath = resolve(dir, 'capture-report.json');
  const previous = await readOptionalJson(reportPath);
  const current =
    previous?.inputHash === inputHash &&
    previous?.sourceHash === sourceHash &&
    previous?.runtimeHash === sidecar.hash &&
    matchesEvidenceText(sceneBytes, previous?.sceneHash) &&
    previous?.captureVersion === 3 &&
    (previous?.antialias ?? false) === antialias &&
    (previous?.fitShadows ?? false) === fitShadows &&
    (previous?.reflectionMode ?? 'none') === (reflections ? 'sky-pmrem' : 'none') &&
    previous?.qaCamerasHash === hashBytes(JSON.stringify(spec.qaCameras ?? {}));
  if (current && !process.argv.includes('--force')) {
    let complete = true;
    for (const frame of previous.frames) {
      try {
        if (hashBytes(await readFile(resolve(dir, frame.path))) !== frame.hash) complete = false;
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        complete = false;
      }
    }
    if (complete) {
      console.log(`${spec.id}: current captures retained`);
      continue;
    }
  }
  const scene = await screenshotScene({
    fitShadows,
    antialias,
    reflections,
    scenePath,
    projectPath,
    ticks: 30,
    size: [1600, 1000],
    outPath: resolve(dir, 'preview.png'),
  });
  if (!scene.ok || (scene.renderStats?.triangles ?? 0) < 100)
    throw new Error(
      `${spec.id}: lit capture failed: ${scene.error ?? JSON.stringify(scene.renderStats)}`,
    );
  const turntable = await screenshotAsset({
    antialias,
    reflections,
    ref: spec.assetId,
    projectPath,
    angles: 4,
    size: [1200, 900],
    outDir: resolve(dir, 'shots/turntable'),
  });
  if (!turntable.ok || turntable.frames?.length !== 4)
    throw new Error(`${spec.id}: turntable failed: ${turntable.error ?? 'missing frames'}`);
  const paths = [scene.imagePath, ...turntable.frames.map((frame) => frame.path)];
  if (new Set(cameras.map(([name]) => name.toLowerCase())).size !== cameras.length)
    throw new Error(`${spec.id}: duplicate QA camera name`);
  for (const [name, camera] of cameras) {
    if (!/^[a-z0-9_-]+$/i.test(name)) throw new Error(`${spec.id}: invalid QA camera name`);
    const shot = await screenshotScene({
      fitShadows,
      antialias,
      reflections,
      scenePath,
      projectPath,
      ticks: 30,
      camera,
      size: [1600, 1000],
      outPath: resolve(dir, `shots/${name.toLowerCase()}.png`),
    });
    if (!shot.ok || (shot.renderStats?.triangles ?? 0) < 100)
      throw new Error(`${spec.id}: ${name} capture failed: ${shot.error ?? 'empty render'}`);
    paths.push(shot.imagePath);
  }
  const frames = await Promise.all(
    paths.map(async (path) => ({
      path: relative(dir, path).replaceAll('\\', '/'),
      hash: hashBytes(await readFile(path)),
    })),
  );
  await writeFile(
    reportPath,
    `${JSON.stringify(
      {
        format: 'molen/structure-capture-report@1',
        captureVersion: 3,
        ...(antialias ? { antialias: true } : {}),
        ...(fitShadows ? { fitShadows: true } : {}),
        ...(reflections ? { reflectionMode: 'sky-pmrem' } : {}),
        assetId: spec.assetId,
        qaCamerasHash: hashBytes(JSON.stringify(spec.qaCameras ?? {})),
        inputHash,
        sourceHash,
        runtimeHash: sidecar.hash,
        sceneHash,
        frames,
        stateHash: scene.stateHash,
        renderStats: scene.renderStats,
        review: 'Captured; images require inspection. This is not visual or placement approval.',
      },
      null,
      2,
    )}\n`,
  );
  await registerSourceDocuments(dir, ['capture-report.json']);
  console.log(`${spec.id}: lit preview + ${turntable.frames.length} turntable views`);
}
