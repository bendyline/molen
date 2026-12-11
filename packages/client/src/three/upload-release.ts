/**
 * Vertex data the page gives up once it is on the GPU.
 *
 * Three keeps every attribute's array after uploading it, and so did molen: over Seattle in
 * flight a page held 127 MiB of them, half of it normals, colors, texture coordinates and
 * surface detail that only a shader reads. On a desktop that copy is cheap and useful (a lost
 * graphics context is restored from it, and tools read it). On a phone it is not: WebKit sizes
 * its heap at about 2.3 times the page's live data, and iOS ends a page at about 1.5 GB.
 *
 * So the builder of a mesh says which of its attributes nothing reads or writes again once they
 * are uploaded (`markUploadOnly`), and a renderer asked to (`RendererOptions.releaseUploadedGeometry`,
 * which the Earth view turns on in its low-memory profile only) frees those arrays when its own
 * upload of them has finished. Unmarked attributes are never touched: positions and indices,
 * which collision and bounds read, and all of a ground mesh's, which is cut again whenever an
 * opening changes and takes new border normals as its neighbors load.
 *
 * Freeing is detaching (`ArrayBuffer.prototype.transfer`): the attribute keeps its `count`,
 * `itemSize` and GPU buffer, and its `array` becomes empty. Left to the collector instead, WebKit
 * holds a dropped typed array's bytes until it sweeps the heap block its header is in (300 MB
 * stood for 16 s in a test). The freed size stays readable (`geometryBufferBytes`), so a cache
 * that budgets by geometry bytes counts a tile the same before and after: the bytes are still
 * on the GPU.
 *
 * What it costs: a released attribute cannot be uploaded again. After a lost graphics context
 * is restored, the host must build such meshes again (the Earth view refreshes its terrain
 * layers); setting `needsUpdate` on one is an error (three reports the size mismatch).
 *
 * Marks and sizes are properties under registered symbols on the objects themselves, not a
 * module's own table, so they hold across packages even where a bundler gives each its own copy
 * of this module.
 *
 * Related: renderer.ts (`prepareWebGlGeometries` uploads, then releases), terrain's
 * pyramid-stream.ts (byte accounting), surface-worker.ts and semantic-client.ts (the marks).
 */
import type * as THREE from 'three';

const UPLOAD_ONLY = Symbol.for('molen.uploadOnly');
const UPLOADED = Symbol.for('molen.uploaded');
const RELEASED_BYTES = Symbol.for('molen.releasedBytes');

type Marked = THREE.BufferAttribute & { [UPLOAD_ONLY]?: true; [UPLOADED]?: true };
type Sized = ArrayBufferLike & {
  [RELEASED_BYTES]?: number;
  transfer?: (length?: number) => ArrayBuffer;
};

/** Attributes that are never upload-only: collision, bounds and picking read them. */
const ALWAYS_KEPT: ReadonlySet<string> = new Set(['position']);

/**
 * Declare that nothing reads or writes these attributes of `geometry` once they are on the GPU:
 * no cut, merge, clone, raycast or `needsUpdate`. Each must own its whole buffer, shared with no
 * other attribute. `position` is refused (collision and bounds read it), as is an interleaved
 * attribute. Marking costs nothing by itself; a renderer acts on it only when asked.
 */
export function markUploadOnly(geometry: THREE.BufferGeometry, names: readonly string[]): void {
  for (const name of names) {
    if (ALWAYS_KEPT.has(name)) continue;
    const attribute = geometry.getAttribute(name) as Marked | undefined;
    if (attribute === undefined) continue;
    if ((attribute as { isInterleavedBufferAttribute?: boolean }).isInterleavedBufferAttribute)
      continue;
    attribute[UPLOAD_ONLY] = true;
  }
}

/** Whether `markUploadOnly` named this attribute. */
export function isUploadOnly(attribute: object): boolean {
  return (attribute as Marked)[UPLOAD_ONLY] === true;
}

/**
 * Have three report this attribute's upload, so `releaseUploaded` frees it only once its data is
 * on the GPU. A renderer calls it before the frame that uploads; a marked attribute no renderer
 * armed keeps its array.
 */
export function armUploadRelease(attribute: object): void {
  const marked = attribute as Marked;
  if (marked[UPLOAD_ONLY] !== true || marked[UPLOADED] === true) return;
  marked.onUpload(function (this: Marked): void {
    this[UPLOADED] = true;
  } as () => void);
}

/**
 * Free a marked attribute's array if its upload has been reported. Returns the bytes freed, 0
 * when it stays: not marked, not uploaded yet, already freed, a view of part of a buffer, or an
 * engine that cannot detach a buffer.
 */
export function releaseUploaded(attribute: object): number {
  const marked = attribute as Marked;
  if (marked[UPLOAD_ONLY] !== true || marked[UPLOADED] !== true) return 0;
  const array = marked.array as ArrayBufferView | undefined;
  if (array === undefined || !ArrayBuffer.isView(array)) return 0;
  const buffer = array.buffer as Sized;
  const bytes = buffer.byteLength;
  if (bytes === 0 || array.byteOffset !== 0 || array.byteLength !== bytes) return 0;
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

/** Whether this attribute's array was freed after upload. */
export function isUploadReleased(attribute: object): boolean {
  const array = (attribute as Marked).array as ArrayBufferView | undefined;
  return array !== undefined && (array.buffer as Sized)[RELEASED_BYTES] !== undefined;
}

/**
 * The bytes of vertex data a geometry buffer stands for: its own length, or what it held when it
 * was freed after upload. Budget and report geometry with this, not `byteLength`, so a released
 * buffer still counts (its data is on the GPU) and comes off the books at the size it went on.
 */
export function geometryBufferBytes(buffer: ArrayBufferLike): number {
  return buffer.byteLength || ((buffer as Sized)[RELEASED_BYTES] ?? 0);
}
