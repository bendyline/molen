/**
 * Vertex data the page gives up once it is on the GPU.
 *
 * Three keeps every attribute's array after uploading it, and so did molen: in flight over central
 * Osaka a page held 1.8 GiB of them, a second copy of what the GPU draws from. Nearly none of it
 * is read again. Normals, colors, texture coordinates and surface detail are only a shader's;
 * positions and indices matter to collision within a few hundred meters of the player, and to a
 * ground cut when an opening changes.
 *
 * So the builder of a mesh says what becomes of its arrays once they are uploaded:
 *
 * - `markUploadOnly` (and `markIndexUploadOnly`, `markOverlayUploadOnly`): nothing reads them
 *   again. A renderer asked to (`RendererOptions.releaseUploadedGeometry`) frees them as soon as
 *   its own upload of them has finished.
 * - `markRecoverable`: something reads them now and then. They may be freed while nothing near
 *   needs them (`releaseRecoverable`, which the terrain stream calls for tiles away from the
 *   player), and whoever reads them calls `recoverGeometry` first, which reads back from the GPU
 *   what was freed.
 *
 * Unmarked attributes are never touched.
 *
 * Freeing is detaching (`ArrayBuffer.prototype.transfer`): the attribute keeps its `count`,
 * `itemSize` and GPU buffer, and its `array` becomes empty. Left to the collector instead, WebKit
 * holds a dropped typed array's bytes until it sweeps the heap block its header is in (300 MB
 * stood for 16 s in a test), and V8 until its next full collection. The freed size stays readable
 * (`geometryBufferBytes`), so a cache that budgets by geometry bytes counts a tile the same before
 * and after: the bytes are still on the GPU.
 *
 * Reading back is `getBufferSubData`: 0.3 to 0.9 ms for each buffer of up to a megabyte in Chrome
 * and WebKit on a Mac whose GPU keeps up with its frames. Behind on them, the first read of a
 * batch also waits for the frames already queued and the rest do not, so read a batch together.
 *
 * What it costs: freed data cannot be uploaded again. After a lost graphics context is restored,
 * the host must build such meshes again (the Earth view refreshes its terrain layers), and until
 * then `recoverGeometry` answers false; setting `needsUpdate` on a freed attribute is an error
 * (three reports the size mismatch).
 *
 * Marks and sizes are properties under registered symbols on the objects themselves, not a
 * module's own table, so they hold across packages even where a bundler gives each its own copy
 * of this module.
 *
 * Related: renderer.ts (`prepareWebGlGeometries` uploads, then releases), terrain's
 * pyramid-stream.ts (byte accounting, and which tiles keep their copies), surface-worker.ts,
 * landcover-worker.ts and semantic-client.ts, and worldgen's building-lod.ts (the marks),
 * walk-collision.ts and terrain's ground-cutout.ts (the readers).
 */
import type * as THREE from 'three';
import { geometryBounds } from './geometry-bounds';

const UPLOAD_ONLY = Symbol.for('molen.uploadOnly');
const RECOVERABLE = Symbol.for('molen.recoverable');
const INDEX_DATA = Symbol.for('molen.indexData');
const UPLOADED = Symbol.for('molen.uploaded');
const GPU_COPY = Symbol.for('molen.gpuCopy');
const READ_AT = Symbol.for('molen.readAt');
const RELEASED_BYTES = Symbol.for('molen.releasedBytes');

type VertexArray =
  | Float32Array
  | Int8Array
  | Uint8Array
  | Uint8ClampedArray
  | Int16Array
  | Uint16Array
  | Int32Array
  | Uint32Array;

/** What reading a buffer back takes of a WebGL 2 context. */
export type UploadReadback = Pick<
  WebGL2RenderingContext,
  | 'ARRAY_BUFFER_BINDING'
  | 'ELEMENT_ARRAY_BUFFER_BINDING'
  | 'COPY_READ_BUFFER'
  | 'getParameter'
  | 'isContextLost'
  | 'isBuffer'
  | 'bindBuffer'
  | 'getBufferSubData'
>;

/** Where an attribute's data is on the GPU, as of one version of it. */
interface GpuCopy {
  gl: UploadReadback;
  buffer: WebGLBuffer;
  version: number;
  type: new (length: number) => VertexArray;
  length: number;
}

/** A buffer attribute, or the buffer an interleaved attribute reads: what three uploads. */
type VertexData = (THREE.BufferAttribute | THREE.InterleavedBuffer) & {
  [UPLOAD_ONLY]?: true;
  [RECOVERABLE]?: true;
  [INDEX_DATA]?: true;
  [UPLOADED]?: true;
  [GPU_COPY]?: GpuCopy | undefined;
};
type MarkedGeometry = THREE.BufferGeometry & { [RECOVERABLE]?: true; [READ_AT]?: number };
type Sized = ArrayBufferLike & {
  [RELEASED_BYTES]?: number;
  transfer?: (length?: number) => ArrayBuffer;
};

/** Attributes `markUploadOnly` refuses: collision, bounds and picking read them. */
const ALWAYS_KEPT: ReadonlySet<string> = new Set(['position']);

/** The object three uploads for an attribute: an interleaved one's buffer, or itself. */
function dataOf(attribute: object): VertexData {
  const interleaved = attribute as THREE.InterleavedBufferAttribute;
  return (
    interleaved.isInterleavedBufferAttribute === true ? interleaved.data : attribute
  ) as VertexData;
}

/**
 * Declare that nothing reads or writes these attributes of `geometry` once they are on the GPU:
 * no cut, merge, clone, raycast or `needsUpdate`. Each must own its whole buffer. `position` is
 * refused (collision and bounds read it), as is an attribute interleaved with one not named.
 * Marking costs nothing by itself; a renderer acts on it only when asked.
 */
export function markUploadOnly(geometry: THREE.BufferGeometry, names: readonly string[]): void {
  const kept = new Set<object>();
  for (const [name, attribute] of Object.entries(geometry.attributes))
    if (ALWAYS_KEPT.has(name) || !names.includes(name)) kept.add(dataOf(attribute));
  for (const name of names) {
    const attribute = geometry.getAttribute(name);
    if (attribute === undefined || kept.has(dataOf(attribute))) continue;
    dataOf(attribute)[UPLOAD_ONLY] = true;
  }
}

/** `markUploadOnly` for the index: collision reads another geometry's, or none is wanted. */
export function markIndexUploadOnly(geometry: THREE.BufferGeometry): void {
  if (geometry.index !== null) dataOf(geometry.index)[UPLOAD_ONLY] = true;
}

/**
 * `markUploadOnly` for the whole of an overlay, its positions and index too: something drawn over
 * a surface that nothing collides with, cuts, picks or measures. Its bounds are worked out here,
 * while there are positions to work them out from.
 */
export function markOverlayUploadOnly(geometry: THREE.BufferGeometry): void {
  ensureBounds(geometry);
  for (const attribute of Object.values(geometry.attributes)) dataOf(attribute)[UPLOAD_ONLY] = true;
  markIndexUploadOnly(geometry);
}

/**
 * Declare that whoever reads `geometry`'s arrays after they are uploaded calls `recoverGeometry`
 * first, and that nobody writes them. `releaseRecoverable` may then free them. Attributes already
 * marked upload-only stay so: they are freed for good.
 */
export function markRecoverable(geometry: THREE.BufferGeometry): void {
  (geometry as MarkedGeometry)[RECOVERABLE] = true;
  for (const attribute of Object.values(geometry.attributes)) {
    const data = dataOf(attribute);
    if (data[UPLOAD_ONLY] !== true) data[RECOVERABLE] = true;
  }
  if (geometry.index !== null) {
    const data = dataOf(geometry.index);
    data[INDEX_DATA] = true;
    if (data[UPLOAD_ONLY] !== true) data[RECOVERABLE] = true;
  }
}

/** Whether `markUploadOnly` named this attribute. */
export function isUploadOnly(attribute: object): boolean {
  return dataOf(attribute)[UPLOAD_ONLY] === true;
}

/** Whether `markRecoverable` was called on this geometry. */
export function isRecoverable(geometry: THREE.BufferGeometry): boolean {
  return (geometry as MarkedGeometry)[RECOVERABLE] === true;
}

/**
 * Have three report this attribute's upload, so its array is freed only once its data is on the
 * GPU. A renderer calls it before the frame that uploads; a marked attribute no renderer armed
 * keeps its array. A recoverable one also needs `gl`, the context it is uploaded to: what was
 * bound when three reported the upload is where the data is read back from.
 */
export function armUploadRelease(attribute: object, gl?: UploadReadback): void {
  const data = dataOf(attribute);
  if (data[UPLOAD_ONLY] === true) {
    if (data[UPLOADED] === true) return;
    data.onUpload(function (this: VertexData): void {
      this[UPLOADED] = true;
    } as () => void);
    return;
  }
  if (data[RECOVERABLE] !== true || gl === undefined || data[GPU_COPY]?.gl === gl) return;
  data.onUpload(function (this: VertexData): void {
    const array = this.array as VertexArray;
    const buffer = gl.getParameter(
      this[INDEX_DATA] === true ? gl.ELEMENT_ARRAY_BUFFER_BINDING : gl.ARRAY_BUFFER_BINDING,
    ) as WebGLBuffer | null;
    // Uploaded empty, as after a lost context: what was freed is nowhere now.
    this[GPU_COPY] =
      buffer === null || array.length === 0
        ? undefined
        : {
            gl,
            buffer,
            version: this.version,
            type: array.constructor as GpuCopy['type'],
            length: array.length,
          };
  } as () => void);
}

/** Detach the whole buffer `array` views, keeping its size readable. Returns the bytes freed. */
function detach(array: ArrayBufferView): number {
  const buffer = array.buffer as Sized;
  const bytes = buffer.byteLength;
  if (bytes === 0) return 0;
  if (typeof SharedArrayBuffer !== 'undefined' && buffer instanceof SharedArrayBuffer) return 0;
  if (typeof buffer.transfer !== 'function') return 0;
  try {
    buffer[RELEASED_BYTES] = bytes;
    buffer.transfer(0);
  } catch {
    // Not detachable (a WebAssembly memory, say): it stays as it was.
    delete buffer[RELEASED_BYTES];
    return 0;
  }
  return bytes;
}

/** Whether `array` spans its buffer: other views may read the rest of one it does not. */
function spansBuffer(array: ArrayBufferView): boolean {
  return array.byteOffset === 0 && array.byteLength === array.buffer.byteLength;
}

/**
 * Free an upload-only attribute's array if its upload has been reported. Returns the bytes freed,
 * 0 when it stays: not marked, not uploaded yet, already freed, a view of part of a buffer, or an
 * engine that cannot detach a buffer.
 */
export function releaseUploaded(attribute: object): number {
  const data = dataOf(attribute);
  if (data[UPLOAD_ONLY] !== true || data[UPLOADED] !== true) return 0;
  const array = data.array as ArrayBufferView | undefined;
  if (array === undefined || !ArrayBuffer.isView(array) || !spansBuffer(array)) return 0;
  return detach(array);
}

/** Each recoverable buffer of a geometry, once. */
function recoverableData(geometry: THREE.BufferGeometry): Set<VertexData> {
  const found = new Set<VertexData>();
  for (const attribute of Object.values(geometry.attributes)) {
    const data = dataOf(attribute);
    if (data[RECOVERABLE] === true) found.add(data);
  }
  if (geometry.index !== null && dataOf(geometry.index)[RECOVERABLE] === true)
    found.add(dataOf(geometry.index));
  return found;
}

export interface RecoverableRelease {
  /** Bytes freed now. */
  freed: number;
  /** Why some of it stays for now, if it does: not uploaded yet, or read too lately. */
  waiting: false | 'upload' | 'read';
}

/**
 * Free a recoverable geometry's arrays, those whose data is on the GPU to be read back. With
 * `idleMs`, not until that long after `recoverGeometry` was last called for it. Bounds are worked
 * out first: they are what culling and collision ask of geometry they do not go on to read.
 */
export function releaseRecoverable(
  geometry: THREE.BufferGeometry,
  options: { idleMs?: number; now?: number } = {},
): RecoverableRelease {
  if (!isRecoverable(geometry)) return { freed: 0, waiting: false };
  const readAt = (geometry as MarkedGeometry)[READ_AT];
  if (readAt !== undefined && options.idleMs !== undefined)
    if ((options.now ?? performance.now()) - readAt < options.idleMs)
      return { freed: 0, waiting: 'read' };
  const ready: VertexData[] = [];
  let waiting: RecoverableRelease['waiting'] = false;
  for (const data of recoverableData(geometry)) {
    const array = data.array as VertexArray;
    if (isReleasedArray(array) || !spansBuffer(array)) continue;
    if (onGpu(data)) ready.push(data);
    else waiting = 'upload';
  }
  let freed = 0;
  if (ready.length > 0) {
    ensureBounds(geometry);
    for (const data of ready) freed += detach(data.array as VertexArray);
  }
  return { freed, waiting };
}

/** Whether `data` could be read back from the GPU as it now is. */
function onGpu(data: VertexData): boolean {
  const copy = data[GPU_COPY];
  if (copy === undefined || copy.version !== data.version) return false;
  const array = data.array as VertexArray;
  return isReleasedArray(array) || array.length === copy.length;
}

/** Whether all a recoverable geometry would give up is on the GPU to be read back. */
export function isRecoverableFromGpu(geometry: THREE.BufferGeometry): boolean {
  if (!isRecoverable(geometry)) return false;
  for (const data of recoverableData(geometry)) if (!onGpu(data)) return false;
  return true;
}

/**
 * Mark `derived`, made from `source` and about to be drawn in its place, recoverable as `source`
 * is, on the graphics context `source` was uploaded to. Nothing happens for a source that is not
 * recoverable or was never uploaded.
 */
export function deriveRecoverable(
  source: THREE.BufferGeometry,
  derived: THREE.BufferGeometry,
): void {
  if (!isRecoverable(source)) return;
  let gl: UploadReadback | undefined;
  for (const data of recoverableData(source)) gl ??= data[GPU_COPY]?.gl;
  if (gl === undefined) return;
  markRecoverable(derived);
  for (const data of recoverableData(derived)) armUploadRelease(data, gl);
}

/** Read an attribute's data back from the GPU into a new array. */
function readBack(data: VertexData): boolean {
  const copy = data[GPU_COPY];
  if (copy === undefined || copy.version !== data.version) return false;
  const { gl, buffer } = copy;
  if (gl.isContextLost() || !gl.isBuffer(buffer)) return false;
  const array = new copy.type(copy.length);
  gl.bindBuffer(gl.COPY_READ_BUFFER, buffer);
  gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, array);
  gl.bindBuffer(gl.COPY_READ_BUFFER, null);
  (data as { array: VertexArray }).array = array;
  return true;
}

/**
 * Have a recoverable geometry's arrays in the page again: call before reading them. Returns
 * whether they are all there, which they always are for a geometry not marked recoverable. False
 * after a lost graphics context, until the host has built the mesh again: leave it unread.
 * `readAt` is what `releaseRecoverable`'s `idleMs` counts from; `-Infinity` for a host that has it
 * back for others to read, and gives it up by a rule of its own.
 */
export function recoverGeometry(
  geometry: THREE.BufferGeometry,
  readAt: number = performance.now(),
): boolean {
  if (!isRecoverable(geometry)) return true;
  const marked = geometry as MarkedGeometry;
  marked[READ_AT] = Math.max(marked[READ_AT] ?? Number.NEGATIVE_INFINITY, readAt);
  let whole = true;
  for (const data of recoverableData(geometry))
    if (isReleasedArray(data.array as VertexArray) && !readBack(data)) whole = false;
  return whole;
}

/**
 * Free every marked array of a geometry that is being disposed, uploaded or not: `inUse` says
 * whether a buffer still belongs to something else. Returns the bytes freed.
 */
export function discardGeometry(
  geometry: THREE.BufferGeometry,
  inUse: (buffer: ArrayBufferLike) => boolean = () => false,
): number {
  let freed = 0;
  const discard = (attribute: object): void => {
    const data = dataOf(attribute);
    if (data[UPLOAD_ONLY] !== true && data[RECOVERABLE] !== true) return;
    data[GPU_COPY] = undefined;
    const array = data.array as VertexArray;
    if (!inUse(array.buffer)) freed += detach(array);
  };
  for (const attribute of Object.values(geometry.attributes)) discard(attribute);
  if (geometry.index !== null) discard(geometry.index);
  return freed;
}

/** Whether this attribute's array was freed after upload. */
export function isUploadReleased(attribute: object): boolean {
  const array = dataOf(attribute).array as ArrayBufferView | undefined;
  return array !== undefined && isReleasedArray(array);
}

/** Whether the buffer under an array was freed here: a cache that shares arrays asks. */
export function isReleasedArray(array: ArrayBufferView): boolean {
  return (array.buffer as Sized)[RELEASED_BYTES] !== undefined;
}

/**
 * The bytes of vertex data a geometry buffer stands for: its own length, or what it held when it
 * was freed after upload. Budget and report geometry with this, not `byteLength`, so a released
 * buffer still counts (its data is on the GPU) and comes off the books at the size it went on.
 */
export function geometryBufferBytes(buffer: ArrayBufferLike): number {
  return buffer.byteLength || ((buffer as Sized)[RELEASED_BYTES] ?? 0);
}

/** Bounds, worked out while there are positions to work them out from. */
function ensureBounds(geometry: THREE.BufferGeometry): void {
  if (geometry.getAttribute('position') === undefined) return;
  geometryBounds(geometry);
  if (geometry.boundingSphere === null) geometry.computeBoundingSphere();
}
