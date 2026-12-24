import type { FrameAdmissionQueue, Renderer } from '@bendyline/molen-client';
import { geometryBufferBytes } from '@bendyline/molen-client/instancing';
import type {
  TerrainPyramidStream,
  TerrainPyramidStreamPressure,
} from '@bendyline/molen-terrain/client';
import type { BuildingDetailBudget, BuildingDetailStats } from '@bendyline/molen-worldgen/client';
import type * as THREE from 'three';
import type { SharedEarthWorkers } from './shared-workers';

// A pressure signal, not a measure of unique allocations or of process memory.
const peakDetail = new WeakMap<object, number>();
function sampleDetail(admission: object, committed: number): number {
  const peak = Math.max(peakDetail.get(admission) ?? 0, committed);
  peakDetail.set(admission, peak);
  return peak;
}

/** Both Earth hosts spend only the space left after waiting jobs and the host's next burst.
 * Hidden terrain can be evicted separately. Never trade local coverage for window lights.
 * `camera` (its world position, in the scene's frame) has lights built nearest it first.
 * The stream counts the lights' buffers as they come and go (`trackObjects`); only those it
 * cannot place make it walk their tiles again. */
export function updateEarthDetail(
  buildings: BuildingDetailBudget,
  stream: TerrainPyramidStream,
  admission: Pick<FrameAdmissionQueue, 'pendingBytes' | 'reservedBytes'>,
  night: number,
  now: number,
  memoryBudget: number,
  camera?: { readonly x: number; readonly y: number; readonly z: number },
): void {
  // Use the same displayed budget as adaptive quality. The resident cap includes warm
  // terrain and may exceed the host's requested budget.
  const committed =
    stream.pressure().displayedBytes + admission.pendingBytes + admission.reservedBytes;
  sampleDetail(admission, committed);
  const changed = buildings.update(
    memoryBudget > 0 ? committed / memoryBudget : 0,
    night,
    now,
    stream.object,
    { allocations: stream, ...(camera !== undefined ? { camera } : {}) },
  );
  if (changed.size) stream.refreshMemoryUsage(changed);
}

interface ResourceOwner {
  cpuBufferBytes: number;
  gpuBufferBytes: number;
  textureBytes: number;
}

export interface EarthResourceReport extends ResourceOwner {
  /** Distinct nonempty backing stores, potential uploads and referenced textures. */
  allocations: {
    cpuBuffers: number;
    uploads: number;
    textures: number;
    uploadsUnder16KiB: number;
    uploadsOver1MiB: number;
  };
  /** Attached scene only. Each shared allocation goes to the first referring family. */
  owners: Record<string, ResourceOwner>;
  drawingBufferBytes: number;
  shadowTargetBytes: number;
  releasedUploadBytes: number;
  pendingBytes: number;
  peakPendingBytes: number;
  /** Simultaneous queue + reservation high water. May overlap attached buffers. */
  peakInFlightBytes: number;
  /** The waiting job labels and host reservations at that same instant. */
  peakInFlightByLabel: Record<string, number>;
  /** Simultaneous displayed + queued + reserved high water sampled at detail updates. */
  peakDetailBytes: number;
  reservedBytes: number;
  /** Independent counters. Terrain and caches can include the same scene arrays. */
  terrain?: TerrainPyramidStreamPressure;
  worldgenCacheBytes?: number;
  semanticCache?: SharedEarthWorkers['semanticCache'];
  buildings?: BuildingDetailStats;
}

interface ReportOptions {
  renderer: Pick<Renderer, 'scene' | 'admission' | 'uploadRelease'>;
  canvas: { width: number; height: number };
  terrain?: TerrainPyramidStreamPressure | undefined;
  worldgenCacheBytes?: number | undefined;
  /** The worldgen's `materialLayerBytes()`: textures no material names, so no walk finds them. */
  materialLayerBytes?: number | undefined;
  semanticCache?: SharedEarthWorkers['semanticCache'];
  buildings?: BuildingDetailBudget | undefined;
}

function family(object: THREE.Object3D): string {
  if (object.name.startsWith('semantic:tunnel')) return 'tunnels';
  if (object.name.startsWith('worldgen:interior:')) return 'interiors';
  if (object.name === 'worldgen:night-windows') return 'windows';
  if (object.name.includes(':buildings:')) return 'buildings';
  if (object.userData.worldgenOwnedGeometry || object.name.startsWith('worldgen:'))
    return 'worldgen';
  for (let p: THREE.Object3D | null = object; p; p = p.parent) {
    if (p.name.startsWith('tile:') || p.name.startsWith('terrain:')) return 'terrain';
  }
  return 'other';
}

/** On-demand diagnostics, including hidden LODs. GPU columns estimate potential uploads
 * from attribute views and image sizes. They cannot measure driver or process memory. */
export function earthResourceReport(options: ReportOptions): EarthResourceReport {
  const { renderer, canvas, terrain, buildings, semanticCache, worldgenCacheBytes } = options;
  const { admission, scene } = renderer;
  const owners: Record<string, ResourceOwner> = {};
  const cpu = new Set<ArrayBufferLike>();
  const gpu = new Set<object>();
  const textures = new Set<THREE.Texture>();
  const materials = new Set<THREE.Material>();
  let shadowTargetBytes = 0;
  let cpuBuffers = 0,
    uploadsUnder16KiB = 0,
    uploadsOver1MiB = 0;
  function attribute(
    owner: ResourceOwner,
    attr: THREE.BufferAttribute | THREE.InterleavedBufferAttribute | null | undefined,
  ): void {
    if (!attr?.array) return;
    const array = attr.array;
    if (!cpu.has(array.buffer)) {
      cpu.add(array.buffer);
      if (array.buffer.byteLength) cpuBuffers++;
      owner.cpuBufferBytes += array.buffer.byteLength;
    }
    const upload = 'data' in attr ? attr.data : attr;
    if (!gpu.has(upload)) {
      gpu.add(upload);
      const bytes = array.byteLength || geometryBufferBytes(array.buffer);
      if (bytes < 16384) uploadsUnder16KiB++;
      if (bytes > 1048576) uploadsOver1MiB++;
      owner.gpuBufferBytes += bytes;
    }
  }
  function texture(owner: ResourceOwner, value: unknown): void {
    const map = value as THREE.Texture | null;
    if (!map?.isTexture || textures.has(map)) return;
    textures.add(map);
    // Explicit mip chains, including compressed textures, carry their own lengths.
    let explicit = 0;
    for (const mip of map.mipmaps ?? [])
      explicit += (mip as { data?: ArrayBufferView }).data?.byteLength ?? 0;
    const images = Array.isArray(map.image) ? map.image : [map.image];
    let base = 0;
    for (const image of images) {
      if (!image) continue;
      base +=
        image.data?.byteLength ?? (image.width ?? 0) * (image.height ?? 0) * (image.depth ?? 1) * 4;
    }
    owner.textureBytes += explicit || Math.ceil(base * (map.generateMipmaps ? 4 / 3 : 1));
  }
  function inspect(owner: ResourceOwner, material: THREE.Material): void {
    if (materials.has(material)) return;
    materials.add(material);
    for (const value of Object.values(material)) texture(owner, value);
    const shader = material as THREE.ShaderMaterial;
    if (shader.isShaderMaterial)
      for (const uniform of Object.values(shader.uniforms)) {
        if (Array.isArray(uniform.value)) {
          for (const value of uniform.value) texture(owner, value);
        } else texture(owner, uniform.value);
      }
  }
  const ownerFor = (name: string): ResourceOwner =>
    (owners[name] ??= { cpuBufferBytes: 0, gpuBufferBytes: 0, textureBytes: 0 });
  if (scene.background) texture(ownerFor('sky'), scene.background);
  if (scene.environment) texture(ownerFor('sky'), scene.environment);
  scene.traverse((object) => {
    const light = object as THREE.DirectionalLight;
    if (light.isLight && light.shadow?.map) {
      const { width, height } = light.shadow.map;
      shadowTargetBytes += width * height * 8;
    }
    const mesh = object as THREE.Mesh;
    if (!mesh.geometry) return;
    const owner = ownerFor(family(mesh));
    const geometry = mesh.geometry;
    for (const attr of Object.values(geometry.attributes)) attribute(owner, attr);
    for (const group of Object.values(geometry.morphAttributes))
      for (const attr of group ?? []) attribute(owner, attr);
    attribute(owner, geometry.index);
    const instances = mesh as THREE.InstancedMesh;
    if (instances.isInstancedMesh) {
      attribute(owner, instances.instanceMatrix);
      attribute(owner, instances.instanceColor);
    }
    if (Array.isArray(mesh.material)) {
      for (const material of mesh.material) inspect(owner, material);
    } else if (mesh.material) inspect(owner, mesh.material);
  });
  if (options.materialLayerBytes) ownerFor('buildings').textureBytes += options.materialLayerBytes;
  const total: ResourceOwner = { cpuBufferBytes: 0, gpuBufferBytes: 0, textureBytes: 0 };
  for (const owner of Object.values(owners)) {
    total.cpuBufferBytes += owner.cpuBufferBytes;
    total.gpuBufferBytes += owner.gpuBufferBytes;
    total.textureBytes += owner.textureBytes;
  }
  return {
    ...total,
    allocations: {
      cpuBuffers,
      uploads: gpu.size,
      textures: textures.size,
      uploadsUnder16KiB,
      uploadsOver1MiB,
    },
    owners,
    drawingBufferBytes: canvas.width * canvas.height * 8,
    shadowTargetBytes,
    releasedUploadBytes: renderer.uploadRelease.bytes,
    pendingBytes: admission.pendingBytes,
    peakPendingBytes: admission.peakPendingBytes,
    peakInFlightBytes: admission.peakInFlightBytes,
    peakInFlightByLabel: admission.peakInFlightByLabel,
    peakDetailBytes: sampleDetail(
      admission,
      (terrain?.displayedBytes ?? 0) + admission.pendingBytes + admission.reservedBytes,
    ),
    reservedBytes: admission.reservedBytes,
    ...(terrain ? { terrain } : {}),
    ...(worldgenCacheBytes !== undefined ? { worldgenCacheBytes } : {}),
    ...(semanticCache ? { semanticCache } : {}),
    ...(buildings ? { buildings: buildings.stats() } : {}),
  };
}
