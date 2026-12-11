/**
 * Scratch typed arrays, reused between mesh builds.
 *
 * A tile's surface builders grow their vertex lists as they write, weld them, and hand over arrays
 * of the exact size. Allocated fresh each time, the working arrays were several times the size of
 * what a tile kept: a worker building Sedona's tiles for a flight allocated 1.7 GB of them in its
 * first 14 seconds. Chromium frees a dropped typed array's bytes quickly; WebKit frees them when
 * its collector next sweeps, so on an iPhone that garbage stood as real memory, and the page was
 * ended at its 1.5 GB limit while the world loaded. Working arrays are taken from here and given
 * back instead, so a build allocates what it keeps.
 *
 * What a taken array holds is undefined: write before reading. An array given back must not be
 * used again, and must own its whole buffer (a view, or an array whose buffer was transferred, is
 * ignored). The pool keeps at most `SCRATCH_POOL_BYTES`, dropping the smallest arrays first:
 * large ones are the costly ones to grow again. One pool per realm (the page, each worker).
 *
 * An array the pool does not keep (too large, or dropped for room) has its bytes freed on the
 * spot, by detaching its buffer. Left to the collector, WebKit holds a dropped typed array's
 * storage until it sweeps the heap block its header lives in, which can be long: in a test,
 * 300 MB of dropped `Float32Array`s was still held 16 s and several collections later, while
 * `buffer.transfer(0)` gave it back at once. That is safe here because the pool is the arrays'
 * only owner. It is not safe for a tile's geometry at eviction, which was tried: some of those
 * arrays are read again, and tiles then stayed loading.
 */

/** Free a dropped array's bytes now (`ArrayBuffer.prototype.transfer`, where the engine has it). */
function releaseBytes(array: ScratchArray): void {
  const buffer = array.buffer as ArrayBufferLike & { transfer?: (length?: number) => ArrayBuffer };
  if (typeof SharedArrayBuffer !== 'undefined' && buffer instanceof SharedArrayBuffer) return;
  if (array.byteOffset !== 0 || array.byteLength !== buffer.byteLength) return;
  try {
    buffer.transfer?.(0);
  } catch {
    // Not detachable: the collector has it.
  }
}

type ScratchArray = Float32Array | Float64Array | Int32Array | Uint32Array | Uint16Array;
type ScratchType<T extends ScratchArray> = new (length: number) => T;

/**
 * Most bytes the pool holds: 32 MiB in a worker, where the building is done, and 4 MiB on a page.
 * The page builds little (building shells, street fitting), and what a pool holds there is live
 * data on the thread whose heap WebKit sizes at about 2.3 times its live data: over Seattle the
 * page's pool sat at 22 MiB, worth about 50 MB of an iPhone's footprint, to save a few MiB a
 * second of garbage.
 */
export const SCRATCH_POOL_BYTES: number = (typeof document === 'undefined' ? 32 : 4) * 1024 * 1024;
let poolLimit = SCRATCH_POOL_BYTES;
/** An array larger than this is not kept: one giant must not push out the working set. */
let largestKept = Math.min(12 * 1024 * 1024, poolLimit / 2);

/**
 * Change how much this realm's pool keeps (default `SCRATCH_POOL_BYTES`). What a pool holds is
 * live data to the collector, and WebKit sizes a worker's heap at about twice its live data: the
 * one worker of a page short of memory keeps 8 MiB (earth's shared worker entry), not 32.
 */
export function setScratchPoolBytes(bytes: number): void {
  if (!(bytes >= 0) || !Number.isFinite(bytes))
    throw new RangeError('scratch pool size must be a finite number of bytes, zero or more');
  poolLimit = bytes;
  largestKept = Math.min(12 * 1024 * 1024, poolLimit / 2);
  while (pooledBytes > poolLimit && pooledCount > 0) dropSmallest();
}
/** Arrays smaller than this cost less to allocate than to track. */
const SMALLEST_KEPT_BYTES = 4096;
const MOST_KEPT = 128;

/** Per array type, ascending by length. */
const pools = new Map<ScratchType<ScratchArray>, ScratchArray[]>();
const pooled = new WeakSet<ScratchArray>();
let pooledBytes = 0;
let pooledCount = 0;

/** The first index in `pool` whose array holds at least `length` elements. */
function firstAtLeast(pool: readonly ScratchArray[], length: number): number {
  let low = 0;
  let high = pool.length;
  while (low < high) {
    const mid = (low + high) >> 1;
    if ((pool[mid] as ScratchArray).length < length) low = mid + 1;
    else high = mid;
  }
  return low;
}

/** An array of `type` with at least `minLength` elements, its contents undefined. */
export function takeScratch<T extends ScratchArray>(type: ScratchType<T>, minLength: number): T {
  const pool = pools.get(type as ScratchType<ScratchArray>);
  if (pool !== undefined) {
    const at = firstAtLeast(pool, minLength);
    if (at < pool.length) {
      const array = pool[at] as T;
      pool.splice(at, 1);
      pooled.delete(array);
      pooledBytes -= array.byteLength;
      pooledCount--;
      return array;
    }
  }
  return new type(minLength);
}

function dropSmallest(): void {
  let smallest: ScratchArray[] | undefined;
  for (const pool of pools.values()) {
    const first = pool[0];
    if (first === undefined) continue;
    if (smallest === undefined || first.byteLength < (smallest[0] as ScratchArray).byteLength)
      smallest = pool;
  }
  const dropped = smallest?.shift();
  if (dropped === undefined) return;
  pooled.delete(dropped);
  pooledBytes -= dropped.byteLength;
  pooledCount--;
  releaseBytes(dropped);
}

/** Give a working array back. The caller must not touch it again. */
export function releaseScratch(array: ScratchArray): void {
  const bytes = array.byteLength;
  if (pooled.has(array) || bytes < SMALLEST_KEPT_BYTES) return;
  if (array.byteOffset !== 0 || bytes !== array.buffer.byteLength) return;
  if (bytes > largestKept) {
    // Too large to keep, and the caller is done with it: its bytes go now.
    releaseBytes(array);
    return;
  }
  const type = array.constructor as ScratchType<ScratchArray>;
  let pool = pools.get(type);
  if (pool === undefined) {
    pool = [];
    pools.set(type, pool);
  }
  pool.splice(firstAtLeast(pool, array.length), 0, array);
  pooled.add(array);
  pooledBytes += bytes;
  pooledCount++;
  while (pooledBytes > poolLimit || pooledCount > MOST_KEPT) dropSmallest();
}

/** What the pool holds now. */
export function scratchPoolStats(): { bytes: number; arrays: number } {
  return { bytes: pooledBytes, arrays: pooledCount };
}

/** Empty the pool (tests, and a host that wants the memory back). */
export function clearScratchPool(): void {
  for (const pool of pools.values()) for (const array of pool) releaseBytes(array);
  pools.clear();
  pooledBytes = 0;
  pooledCount = 0;
}
