/**
 * model.html: one model from Molen's content packs, alone on a lit stage, to orbit. molen.dev's
 * model catalog (/models/) opens it in an iframe as `model.html?asset=<id>&embed=1`; without
 * `embed` it is a page of its own.
 *
 *   ?asset=<id>    the model's asset id (required), e.g. molen.worldgen.structure.space_needle
 *   ?level=<name>  a landmark's runtime detail level (closeup, street, district, skyline) in
 *                  place of its full-detail master
 *   ?title=<text>  the name to show (the catalog passes it; otherwise the asset id is shown)
 *   ?embed=1       no title bar, for an iframe that shows the name itself
 *
 * Only the pack that holds the model is opened: the default style pack for landmarks and
 * reusable structures, whose model bytes come from its regional archives through the core's
 * routes, or the entities pack for vehicles, aircraft and nature models. A landmark's shared
 * surfaces are bound the way the Earth view binds them (StructureModelLibrary with the style
 * pack's material graphs), under the Earth view's sun, sky fill and exposure.
 */

import { createGltfLoader, MaterialResolver } from '@bendyline/molen-client';
import {
  EARTH_EXPOSURE,
  EARTH_LIGHTING,
  EARTH_PACK_IDS,
  EARTH_SKY_PALETTE,
  openPacksFromIndex,
} from '@bendyline/molen-earth/client';
import type { Pack } from '@bendyline/molen-pack';
import { createResolvedMaterialSet, StructureModelLibrary } from '@bendyline/molen-worldgen/client';
import { checkAssetSidecar } from '@bendyline/molen-worldgen/kernel';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { packIndex } from './content';

interface Level {
  name: string;
  label: string;
  /** Path inside the pack. */
  path: string;
}

interface LoadedModel {
  object: THREE.Object3D;
  bytes: ArrayBuffer;
  release(): void;
}

interface ModelSource {
  kind: string;
  levels: Level[];
  load(level: Level): Promise<LoadedModel>;
}

const element = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const ui = {
  canvas: element<HTMLCanvasElement>('view'),
  kind: element('kind'),
  title: element('title'),
  status: element('status'),
  bar: element('bar'),
  levelLabel: element('level-label'),
  level: element<HTMLSelectElement>('level'),
  rotate: element<HTMLButtonElement>('rotate'),
  wire: element<HTMLButtonElement>('wire'),
  reset: element<HTMLButtonElement>('reset'),
  download: element<HTMLAnchorElement>('download'),
  stats: element('stats'),
  hint: element('hint'),
};

const params = new URLSearchParams(location.search);
const assetId = params.get('asset')?.trim() ?? '';
document.body.classList.toggle('embed', params.has('embed'));
// The back link returns to this model in molen.dev's catalog, /models/, two levels above this
// page's /play/world-explorer/. Relative, like every URL in a sample, so its build can be staged.
element<HTMLAnchorElement>('back').href = `../../models/#${encodeURIComponent(assetId)}`;

const KINDS: Record<string, string> = {
  vehicle: 'Road vehicle',
  transit: 'Transit vehicle',
  rail: 'Rail vehicle',
  aircraft: 'Aircraft',
  boat: 'Watercraft',
  watercraft: 'Watercraft',
  cycle: 'Cycle',
  tree: 'Nature',
  rock: 'Nature',
};
const FULL_DETAIL = 'Full detail';
const LEVEL_LABELS: Record<string, string> = {
  closeup: 'Close-up',
  street: 'Street',
  district: 'District',
  skyline: 'Skyline',
};

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  const mb = bytes / (1024 * 1024);
  return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
}

function triangles(object: THREE.Object3D): number {
  let count = 0;
  object.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (!mesh.isMesh) return;
    const geometry = mesh.geometry;
    count += (geometry.index?.count ?? geometry.getAttribute('position').count) / 3;
  });
  return Math.round(count);
}

function materialsOf(object: THREE.Object3D): THREE.Material[] {
  const out = new Set<THREE.Material>();
  object.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (mesh.isMesh) for (const material of [mesh.material].flat()) out.add(material);
  });
  return [...out];
}

// ---- Sources --------------------------------------------------------------------------------

const loader = createGltfLoader();

async function openPack(id: string): Promise<Pack> {
  const [pack] = await openPacksFromIndex(packIndex(new URL('.', location.href)), [id]);
  if (pack === undefined) throw new Error(`The pack index lists no ${id} pack`);
  return pack;
}

/** A landmark or reusable structure from the default style pack. */
async function styleSource(id: string): Promise<ModelSource> {
  const pack = await openPack(EARTH_PACK_IDS.style);
  // The stylepack root alone: resolving every style document would be hundreds of requests.
  const root = await pack.readJson<{
    assets: Record<string, string>;
    materials: Record<string, string>;
  }>(pack.manifest.provides.stylepack?.[0] ?? 'stylepack.json');
  const sidecarPath = root.assets[id];
  if (sidecarPath === undefined) throw new Error(`${id} is not a model in ${pack.manifest.id}`);
  const sidecar = checkAssetSidecar(await pack.readJson(sidecarPath), id, sidecarPath);
  const directory = sidecarPath.slice(0, sidecarPath.lastIndexOf('/') + 1);

  // Material graphs by id, as the Earth view's asset provider resolves them (stylePackAssetIndex).
  const materialPaths = new Map(Object.entries(root.materials));
  const sharedRefs = new Set<string>();
  for (const [materialId, path] of materialPaths) {
    const kind = /\.(matgraph|pixelgrid)\.json$/.exec(path)?.[1];
    if (kind) sharedRefs.add(`${kind}:${materialId}`);
  }
  const provider = {
    load: (ref: string, options?: { signal?: AbortSignal }) => {
      const path = materialPaths.get(ref);
      return path ? pack.readBytes(path, options) : pack.readBytes(ref, options);
    },
    loadText: (ref: string, options?: { signal?: AbortSignal }) => {
      const path = materialPaths.get(ref);
      return path ? pack.readText(path, options) : pack.readText(ref, options);
    },
  };
  const materials = createResolvedMaterialSet(new MaterialResolver(provider));
  const bytesByKey = new Map<string, ArrayBuffer>();
  const library = new StructureModelLibrary(
    async (key) => {
      const path = key.slice(key.indexOf('#') + 1);
      const bytes = await pack.readBytes(path);
      bytesByKey.set(key, bytes);
      const parsed = await loader.parseAsync(bytes, '');
      // Bake the shared surfaces the model uses before they are bound, so it appears textured.
      const refs = new Set<string>();
      for (const material of materialsOf(parsed.scene)) {
        const ref = (material.userData.molenSurface as { ref?: string } | undefined)?.ref;
        if (ref && sharedRefs.has(ref)) refs.add(ref);
      }
      await materials.prepare([...refs]);
      return parsed.scene;
    },
    {
      resolveSurface: ({ ref, slot }) =>
        sharedRefs.has(ref) ? materials.materialFor(slot, ref) : undefined,
    },
  );

  const levels: Level[] = [{ name: 'full', label: FULL_DETAIL, path: `${directory}model.glb` }];
  for (const level of [...(sidecar.runtimeLods?.levels ?? [])].reverse()) {
    levels.push({
      name: level.name,
      label: LEVEL_LABELS[level.name] ?? level.name,
      path: `${directory}${level.file}`,
    });
  }
  return {
    kind: 'Structure',
    levels,
    async load(level) {
      const key = `${id}#${level.path}`;
      const model = await library.acquire(key);
      return {
        object: library.instantiate(model),
        bytes: bytesByKey.get(key) ?? new ArrayBuffer(0),
        release: () => library.release(key),
      };
    },
  };
}

/** A vehicle, aircraft or nature model from the entities pack. */
async function entitySource(id: string): Promise<ModelSource> {
  const pack = await openPack(EARTH_PACK_IDS.entities);
  const path = pack.manifest.ids[id];
  if (path === undefined) throw new Error(`${id} is not a model in ${pack.manifest.id}`);
  const kind = id.split('.')[2] ?? '';
  return {
    kind: KINDS[kind] ?? 'Model',
    levels: [{ name: 'full', label: FULL_DETAIL, path }],
    async load(level) {
      const bytes = await pack.readBytes(level.path);
      const parsed = await loader.parseAsync(bytes, '');
      return {
        object: parsed.scene,
        bytes,
        release: () => {
          parsed.scene.traverse((node) => {
            const mesh = node as THREE.Mesh;
            if (mesh.isMesh) mesh.geometry.dispose();
          });
          for (const material of materialsOf(parsed.scene)) material.dispose();
        },
      };
    },
  };
}

// ---- The stage ------------------------------------------------------------------------------

const renderer = new THREE.WebGLRenderer({ canvas: ui.canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
// The Earth view's sun, sky fill and tone mapping, so a model looks the way it does in the world.
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = EARTH_EXPOSURE;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.add(
  new THREE.HemisphereLight(
    EARTH_SKY_PALETTE.dayHorizon,
    EARTH_SKY_PALETTE.ground,
    EARTH_LIGHTING.dayAmbient,
  ),
);
const sun = new THREE.DirectionalLight(EARTH_SKY_PALETTE.sun, EARTH_LIGHTING.sunIntensity);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0003;
sun.shadow.normalBias = 0.05;
scene.add(sun, sun.target);

/** A round ground that fades out at its edge, so the model stands on something. */
function groundTexture(): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const context = canvas.getContext('2d') as CanvasRenderingContext2D;
  const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.55, 'rgba(255,255,255,0.9)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(1, 96),
  new THREE.MeshStandardMaterial({
    color: '#d6d3c3',
    roughness: 1,
    transparent: true,
    alphaMap: groundTexture(),
    depthWrite: false,
  }),
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
ground.renderOrder = -1;
scene.add(ground);

const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 1000);
const controls = new OrbitControls(camera, ui.canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI * 0.495;
controls.autoRotateSpeed = 0.8;

let needsRender = true;
controls.addEventListener('change', () => {
  needsRender = true;
});

function resize(): void {
  const width = ui.canvas.clientWidth;
  const height = ui.canvas.clientHeight;
  if (width === 0 || height === 0) return;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  needsRender = true;
}
new ResizeObserver(resize).observe(ui.canvas);

function loop(): void {
  if (controls.update() || needsRender) {
    needsRender = false;
    renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);
}

let bounds = new THREE.Box3();

/** Frame the model from the south-east, a little above, filling most of the view. */
function frame(): void {
  const sphere = bounds.getBoundingSphere(new THREE.Sphere());
  const radius = Math.max(sphere.radius, 0.5);
  const fov = THREE.MathUtils.degToRad(camera.fov);
  const fit = radius / Math.sin(Math.min(fov, fov * camera.aspect) / 2);
  const distance = fit * 1.08;
  const direction = new THREE.Vector3(Math.sin(0.68), 0.42, Math.cos(0.68)).normalize();
  controls.target.copy(sphere.center);
  camera.position.copy(sphere.center).addScaledVector(direction, distance);
  camera.near = Math.max(distance / 200, 0.01);
  camera.far = distance * 20 + radius * 10;
  camera.updateProjectionMatrix();
  controls.minDistance = radius * 0.2;
  controls.maxDistance = distance * 6;
  controls.update();
  needsRender = true;
}

/** Put the ground under the model and aim the sun's shadow at it. */
function stage(object: THREE.Object3D): void {
  bounds = new THREE.Box3().setFromObject(object);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const extent = Math.max(size.x, size.y, size.z, 1);
  const footprint = Math.max(size.x, size.z, 1);
  ground.position.set(center.x, bounds.min.y - Math.max(extent * 0.0005, 0.005), center.z);
  ground.scale.setScalar(footprint * 1.6 + extent * 0.4);
  sun.position.copy(center).add(new THREE.Vector3(-extent, extent * 1.8, extent * 0.9));
  sun.target.position.copy(center);
  const reach = extent * 1.2;
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach });
  sun.shadow.camera.near = 0.1;
  sun.shadow.camera.far = extent * 6;
  sun.shadow.camera.updateProjectionMatrix();
  object.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
  });
}

// ---- Controls -------------------------------------------------------------------------------

let source: ModelSource | undefined;
let shown: (LoadedModel & { level: Level }) | undefined;
let downloadUrl: string | undefined;
let wireframe = false;
let loadRevision = 0;

function applyWireframe(): void {
  if (!shown) return;
  for (const material of materialsOf(shown.object)) {
    (material as THREE.MeshStandardMaterial).wireframe = wireframe;
  }
  needsRender = true;
}

async function show(level: Level, reframe: boolean): Promise<void> {
  if (!source) return;
  const revision = ++loadRevision;
  ui.status.hidden = false;
  ui.status.textContent = `Loading ${level.label.toLowerCase()}…`;
  ui.level.disabled = true;
  try {
    const loaded = await source.load(level);
    if (revision !== loadRevision) {
      loaded.release();
      return;
    }
    if (shown) {
      scene.remove(shown.object);
      shown.release();
    }
    shown = { ...loaded, level };
    scene.add(loaded.object);
    stage(loaded.object);
    if (reframe) frame();
    applyWireframe();
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    downloadUrl = URL.createObjectURL(new Blob([loaded.bytes], { type: 'model/gltf-binary' }));
    ui.download.href = downloadUrl;
    ui.download.download = `${assetId}${level.name === 'full' ? '' : `.${level.name}`}.glb`;
    ui.download.textContent = `Download GLB · ${formatBytes(loaded.bytes.byteLength)}`;
    ui.stats.textContent = `${triangles(loaded.object).toLocaleString('en')} triangles`;
    ui.status.hidden = true;
    ui.bar.hidden = false;
  } catch (error) {
    if (revision !== loadRevision) return;
    ui.status.textContent = `This model could not be loaded: ${(error as Error).message}`;
    console.error(error);
  } finally {
    if (revision === loadRevision) ui.level.disabled = false;
  }
}

ui.level.addEventListener('change', () => {
  const level = source?.levels.find((candidate) => candidate.name === ui.level.value);
  if (level) void show(level, false);
});
ui.rotate.addEventListener('click', () => {
  controls.autoRotate = !controls.autoRotate;
  ui.rotate.setAttribute('aria-pressed', String(controls.autoRotate));
});
ui.wire.addEventListener('click', () => {
  wireframe = !wireframe;
  ui.wire.setAttribute('aria-pressed', String(wireframe));
  applyWireframe();
});
ui.reset.addEventListener('click', frame);
// Interacting stops the turntable, as a person taking hold of the model would expect.
controls.addEventListener('start', () => {
  if (!controls.autoRotate) return;
  controls.autoRotate = false;
  ui.rotate.setAttribute('aria-pressed', 'false');
});

async function main(): Promise<void> {
  resize();
  loop();
  if (!assetId) {
    ui.title.textContent = 'No model named';
    ui.status.textContent =
      'Name a model with ?asset=<asset id>, for example ?asset=molen.worldgen.structure.space_needle.';
    return;
  }
  const title = params.get('title')?.trim() || assetId;
  ui.title.textContent = title;
  document.title = `${title} · Molen model viewer`;
  try {
    source = assetId.startsWith('molen.entities.')
      ? await entitySource(assetId)
      : await styleSource(assetId);
  } catch (error) {
    ui.status.textContent = `This model could not be loaded: ${(error as Error).message}`;
    console.error(error);
    return;
  }
  ui.kind.textContent = source.kind;
  ui.level.replaceChildren(...source.levels.map((level) => new Option(level.label, level.name)));
  ui.levelLabel.hidden = source.levels.length < 2;
  const requested = source.levels.find((level) => level.name === params.get('level'));
  const level = requested ?? (source.levels[0] as Level);
  ui.level.value = level.name;
  await show(level, true);
}

void main();
