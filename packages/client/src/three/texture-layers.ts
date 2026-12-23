/**
 * One texture array whose layers arrive one at a time, block-compressed: the colors (or normals)
 * of many surfaces behind a single texture, so meshes of different surfaces share a material and
 * a draw.
 *
 * The array grows by being made again: WebGL cannot copy compressed layers from one texture to
 * another, so each layer's blocks are kept as a `Blob`, which the browser holds outside the
 * page's heap and may write to disk. The same copies restore the array after a lost context.
 *
 * Related: the materials package's surface-bake.ts (what a layer holds) and worldgen's
 * surface-materials.ts (the materials that sample it).
 */
import * as THREE from 'three';

/** What a layer is compressed as: BC7 with sRGB color, or two linear channels as BC5. */
export type TextureLayerFormat = 'bc7-srgb' | 'bc5';

export interface TextureLayersOptions {
  /** Pixels along each side of every layer, a power of two. */
  size: number;
  format: TextureLayerFormat;
  /** Layers to make room for at first (default 8). */
  capacity?: number;
}

/** Room grows by doubling up to this many layers, then by this many at a time. */
const GROWTH = 8;
const ANISOTROPY = 16;

type Gl = WebGL2RenderingContext;

function blockFormat(gl: Gl, format: TextureLayerFormat): number | undefined {
  // Asked for each time: enabling an extension is also what lets the context use its formats.
  if (format === 'bc5')
    return gl.getExtension('EXT_texture_compression_rgtc')?.COMPRESSED_RED_GREEN_RGTC2_EXT;
  return gl.getExtension('EXT_texture_compression_bptc')?.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT;
}

/** Bytes of one level: 16 for each 4x4 block, a small level taking one whole block. */
function levelBytes(size: number): number {
  return Math.max(1, size >> 2) ** 2 * 16;
}

/** Whether a renderer's context reads both layer formats (Macs and PCs do; phones do not). */
export function supportsTextureLayers(renderer: THREE.WebGLRenderer): boolean {
  const gl = renderer.getContext() as Partial<Gl>;
  if (typeof gl.getExtension !== 'function' || typeof gl.texStorage3D !== 'function') return false;
  return (
    blockFormat(gl as Gl, 'bc7-srgb') !== undefined && blockFormat(gl as Gl, 'bc5') !== undefined
  );
}

export class TextureLayers {
  readonly size: number;
  /** The array, for a `sampler2DArray` uniform. The same object throughout, as the array grows. */
  readonly texture: THREE.Texture;
  /** Bytes of one layer with its smaller levels. */
  readonly layerBytes: number;
  private readonly levels: number;
  private readonly gl: Gl;
  private readonly blobs: Blob[] = [];
  private capacity = 0;
  private wanted: number;
  /** Layers uploaded to the current array. */
  private uploaded = 0;
  private growing: Promise<void> | undefined;
  private epoch = 0;
  private disposed = false;
  private readonly onRestored = (): void => {
    // The old array went with the context: make it again from the copies.
    this.external.sourceTexture = null;
    this.capacity = 0;
    this.uploaded = 0;
    this.epoch++;
    if (this.blobs.length > 0) void this.settle();
  };

  constructor(
    private readonly renderer: THREE.WebGLRenderer,
    private readonly options: TextureLayersOptions,
  ) {
    if (!Number.isInteger(Math.log2(options.size)) || options.size < 4)
      throw new Error(`layer size must be a power of two of at least 4, got ${options.size}`);
    if (!supportsTextureLayers(renderer))
      throw new Error('this WebGL context does not read BC7 and BC5 textures');
    this.size = options.size;
    this.gl = renderer.getContext() as Gl;
    this.levels = Math.log2(options.size) + 1;
    let bytes = 0;
    for (let level = 0; level < this.levels; level++) bytes += levelBytes(this.size >> level);
    this.layerBytes = bytes;
    this.wanted = Math.max(1, options.capacity ?? 8);
    this.texture = new THREE.ExternalTexture(null);
    this.texture.name = `layers:${options.format}`;
    renderer.domElement.addEventListener?.('webglcontextrestored', this.onRestored);
  }

  /** Bytes on the GPU, the room not yet used included. */
  get bytes(): number {
    return this.capacity * this.layerBytes;
  }

  /** Bytes on the GPU once `count` more layers are added. */
  bytesWith(count: number): number {
    return this.roomFor(this.blobs.length + count) * this.layerBytes;
  }

  /** Add a layer (every level, the largest first); resolves with its index once it can be drawn. */
  async add(data: Uint8Array): Promise<number> {
    if (this.disposed) throw new Error('texture layers are disposed');
    if (data.byteLength !== this.layerBytes)
      throw new Error(`a layer of ${this.size} pixels takes ${this.layerBytes} bytes`);
    const index = this.blobs.length;
    this.blobs.push(new Blob([data as Uint8Array<ArrayBuffer>]));
    if (this.growing === undefined && index < this.capacity && this.uploaded === index) {
      this.upload(this.source as WebGLTexture, index, data);
      this.uploaded++;
      return index;
    }
    await this.settle();
    return index;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.epoch++;
    this.renderer.domElement.removeEventListener?.('webglcontextrestored', this.onRestored);
    if (this.source !== null) this.gl.deleteTexture(this.source);
    this.external.sourceTexture = null;
    this.texture.dispose();
    this.blobs.length = 0;
    this.capacity = 0;
  }

  private get external(): THREE.ExternalTexture {
    return this.texture as THREE.ExternalTexture;
  }

  private get source(): WebGLTexture | null {
    return this.external.sourceTexture as WebGLTexture | null;
  }

  private roomFor(layers: number): number {
    let room = Math.max(this.capacity, this.wanted);
    while (room < layers) room += Math.min(room, GROWTH);
    return room;
  }

  /** Bring every added layer into the array, growing it first if they do not fit. */
  private async settle(): Promise<void> {
    while (!this.disposed && this.uploaded < this.blobs.length) {
      this.growing ??= this.fill().finally(() => {
        this.growing = undefined;
      });
      await this.growing;
    }
  }

  private async fill(): Promise<void> {
    const { epoch, gl } = this;
    const old = this.source;
    const room = this.roomFor(this.blobs.length);
    const grow = old === null || room > this.capacity;
    const target = grow ? this.allocate(room) : old;
    let layer = grow ? 0 : this.uploaded;
    // The old array goes on drawing until the new one holds everything it does.
    for (; layer < Math.min(room, this.blobs.length); layer++) {
      const data = new Uint8Array(await (this.blobs[layer] as Blob).arrayBuffer());
      if (this.epoch !== epoch) {
        // Disposed, or the context was lost: this array is nobody's.
        if (grow) gl.deleteTexture(target);
        return;
      }
      this.upload(target, layer, data);
      if (!grow) this.uploaded = layer + 1;
    }
    if (!grow) return;
    this.uploaded = layer;
    this.external.sourceTexture = target;
    this.capacity = room;
    if (old !== null) gl.deleteTexture(old);
  }

  /** An empty array of `layers` layers that repeats and filters as building surfaces need. */
  private allocate(layers: number): WebGLTexture {
    const { gl, renderer, size } = this;
    const texture = gl.createTexture() as WebGLTexture;
    renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
    gl.texStorage3D(
      gl.TEXTURE_2D_ARRAY,
      this.levels,
      blockFormat(gl, this.options.format) as number,
      size,
      size,
      layers,
    );
    const parameter = (name: number, value: number): void =>
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, name, value);
    parameter(gl.TEXTURE_WRAP_S, gl.REPEAT);
    parameter(gl.TEXTURE_WRAP_T, gl.REPEAT);
    parameter(gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    parameter(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    // Roofs and streets of walls are mostly seen at grazing angles.
    const anisotropic = gl.getExtension('EXT_texture_filter_anisotropic');
    if (anisotropic)
      parameter(
        anisotropic.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(ANISOTROPY, renderer.capabilities.getMaxAnisotropy()),
      );
    return texture;
  }

  private upload(texture: WebGLTexture, layer: number, data: Uint8Array): void {
    const { gl, renderer, size } = this;
    const format = blockFormat(gl, this.options.format) as number;
    renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
    let offset = 0;
    for (let level = 0; level < this.levels; level++) {
      const side = size >> level;
      const bytes = levelBytes(side);
      gl.compressedTexSubImage3D(
        gl.TEXTURE_2D_ARRAY,
        level,
        0,
        0,
        layer,
        side,
        side,
        1,
        format,
        data.subarray(offset, offset + bytes),
      );
      offset += bytes;
    }
  }
}

/** The two arrays that surfaces baked by `bakeSurface` fill. */
export interface MaterialLayers {
  /** Pixels along each side of a layer: what to bake at. */
  readonly size: number;
  readonly color: TextureLayers;
  readonly normal: TextureLayers;
}

/**
 * Texture arrays for building surfaces (worldgen's `createLayeredMaterialSet`), or undefined for a
 * renderer that cannot read them: WebGPU, and WebGL on a phone. A layer of the default 512 pixels
 * takes 350 KB.
 */
export function createMaterialLayers(
  renderer: { readonly backend: string; readonly three: object },
  options: { size?: number } = {},
): MaterialLayers | undefined {
  if (renderer.backend !== 'webgl') return undefined;
  const three = renderer.three as THREE.WebGLRenderer;
  if (!supportsTextureLayers(three)) return undefined;
  const size = options.size ?? 512;
  return {
    size,
    color: new TextureLayers(three, { size, format: 'bc7-srgb' }),
    normal: new TextureLayers(three, { size, format: 'bc5' }),
  };
}
