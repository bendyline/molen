// The scene stream: everything a host tells the GPU engine, as bytes.
//
// A stream is a run of commands. Each is an 8-byte header (u16 opcode, u16 reserved, u32 payload
// length) and its payload, padded with zeros to a multiple of 8 bytes. Numbers are little-endian.
// Inside a payload, fields sit at their natural alignment and byte blobs are padded to 4 bytes.
//
// The host owns every id: u32, unique per kind (geometry, texture, material, mesh), 0 for "none".
// A command naming an id the engine holds replaces that resource, so one command creates and
// updates.
//
// The reader is `crates/molen-gpu/src/protocol.rs`, where each payload's layout is documented.
// The two are kept in step by hand: change one, change the other, and bump VERSION.

/** `MGPU`, little-endian, opening every stream. */
export const MAGIC = 0x5550474d;
/** Bumped on any change a reader of the previous version would misread. */
export const VERSION = 1;

export const Op = {
  HELLO: 0x0001,
  COMMIT: 0x0002,
  VIEWPORT: 0x0003,
  GEOMETRY: 0x0010,
  GEOMETRY_UPDATE: 0x0011,
  GEOMETRY_DISPOSE: 0x0012,
  TEXTURE: 0x0020,
  TEXTURE_DISPOSE: 0x0021,
  MATERIAL: 0x0030,
  MATERIAL_DISPOSE: 0x0031,
  MESH: 0x0040,
  MESH_TRANSFORMS: 0x0041,
  MESH_FLAGS: 0x0042,
  MESH_DISPOSE: 0x0043,
  INSTANCES: 0x0044,
  CAMERA: 0x0050,
  ENVIRONMENT: 0x0051,
} as const;

/** What a vertex attribute is for. The number is also its shader location. */
export const Semantic = {
  POSITION: 0,
  NORMAL: 1,
  UV: 2,
  COLOR: 3,
  /** In a geometry update: the index, not an attribute. */
  INDEX: 0xff,
} as const;

/** The stored type of one attribute component. */
export const ComponentType = { F32: 0, U8: 1, I8: 2, U16: 3, I16: 4 } as const;

export const MeshFlag = {
  VISIBLE: 1,
  CAST_SHADOW: 2,
  RECEIVE_SHADOW: 4,
  FRUSTUM_CULLED: 8,
} as const;

export const MaterialFlag = {
  DOUBLE_SIDED: 1,
  BACK_SIDE: 2,
  TRANSPARENT: 4,
  DEPTH_WRITE: 8,
  DEPTH_TEST: 16,
  VERTEX_COLORS: 32,
  FOG: 64,
  FLAT_SHADING: 128,
  TONE_MAPPED: 256,
  ADDITIVE: 512,
} as const;

export const MaterialKind = { UNLIT: 0, STANDARD: 1 } as const;

export const FogKind = { NONE: 0, LINEAR: 1, EXP2: 2 } as const;

export const CameraFlag = {
  /** The projection maps depth to 0..1 (WebGPU) instead of -1..1 (WebGL). */
  DEPTH_ZERO_TO_ONE: 1,
  /** The projection already puts the near plane at 1. */
  REVERSED_DEPTH: 2,
} as const;

/** One vertex attribute as sent: `bytes` holds `components` values of `type` per vertex. */
export interface StreamAttribute {
  semantic: number;
  type: number;
  components: number;
  /** Integer components read as 0..1 (unsigned) or -1..1 (signed), not as their values. */
  normalized: boolean;
  bytes: Uint8Array;
}

export interface StreamGeometry {
  id: number;
  vertexCount: number;
  attributes: readonly StreamAttribute[];
  /** 16- or 32-bit indices, or none. */
  indices?: Uint16Array | Uint32Array;
  /** Center and radius in the geometry's own space, when known. */
  sphere?: readonly [number, number, number, number];
}

export interface StreamTexture {
  id: number;
  width: number;
  height: number;
  /** RGBA8, rows from v = 0. */
  bytes: Uint8Array;
  srgb: boolean;
  /** 0 clamp, 1 repeat, 2 mirror. */
  wrapS: number;
  wrapT: number;
  magLinear: boolean;
  minLinear: boolean;
  mipmaps: boolean;
}

export interface StreamMaterial {
  id: number;
  kind: number;
  flags: number;
  /** Base color texture id, or 0. */
  map: number;
  /** Linear rgb and opacity. */
  color: readonly [number, number, number, number];
  /** Linear rgb, already times its intensity. */
  emissive: readonly [number, number, number];
  roughness: number;
  metalness: number;
  alphaTest: number;
}

/** A run of indices (or of vertices, without an index) and the material that draws it. */
export interface StreamDraw {
  start: number;
  count: number;
  material: number;
}

export interface StreamMesh {
  id: number;
  geometry: number;
  flags: number;
  renderOrder: number;
  /** Column-major, to world: 16 numbers. */
  matrix: ArrayLike<number>;
  draws: readonly StreamDraw[];
}

export interface StreamEnvironment {
  /** Unit, from a surface toward the sun. */
  sunDirection: readonly [number, number, number];
  /** Linear rgb times intensity, as are the three below. */
  sunColor: readonly [number, number, number];
  skyColor: readonly [number, number, number];
  groundColor: readonly [number, number, number];
  ambientColor: readonly [number, number, number];
  /** Display sRGB: fog is mixed after tone mapping and encoding, as three.js mixes it. */
  fogColor: readonly [number, number, number];
  fogKind: number;
  fogNear: number;
  fogFar: number;
  fogDensity: number;
  /** Display sRGB and alpha. */
  clear: readonly [number, number, number, number];
  /** three.js's tone mapping constant. */
  toneMapping: number;
  exposure: number;
}

/**
 * Writes commands into one growing buffer. Call the command methods in any order, then `finish`
 * for the bytes written since the last `finish`.
 */
export class StreamWriter {
  private buffer: ArrayBuffer;
  private u8: Uint8Array;
  private u32: Uint32Array;
  private f32: Float32Array;
  private view: DataView;
  private at = 0;
  private payloadStart = 0;

  constructor(initialBytes: number = 65536) {
    this.buffer = new ArrayBuffer(Math.max(64, (initialBytes + 7) & ~7));
    this.u8 = new Uint8Array(this.buffer);
    this.u32 = new Uint32Array(this.buffer);
    this.f32 = new Float32Array(this.buffer);
    this.view = new DataView(this.buffer);
  }

  /** Bytes written since the last `finish`. */
  get length(): number {
    return this.at;
  }

  /** The commands written since the last `finish`, in a buffer of their own. */
  finish(): Uint8Array {
    const out = this.u8.slice(0, this.at);
    this.at = 0;
    return out;
  }

  hello(): void {
    this.begin(Op.HELLO, 8);
    this.putU32(MAGIC);
    this.putU32(VERSION);
    this.end();
  }

  commit(time: number): void {
    this.begin(Op.COMMIT, 8);
    this.putF64(time);
    this.end();
  }

  viewport(width: number, height: number, pixelRatio: number): void {
    this.begin(Op.VIEWPORT, 16);
    this.putU32(width);
    this.putU32(height);
    this.putF32(pixelRatio);
    this.putU32(0);
    this.end();
  }

  geometry(geometry: StreamGeometry): void {
    const { attributes, indices } = geometry;
    let bytes = 32 + attributes.length * 8;
    for (const attribute of attributes) bytes += (attribute.bytes.byteLength + 3) & ~3;
    if (indices) bytes += (indices.byteLength + 3) & ~3;
    this.begin(Op.GEOMETRY, bytes);
    this.putU32(geometry.id);
    this.putU32(geometry.vertexCount);
    this.putU32(indices ? indices.length : 0);
    this.putU8(indices ? indices.BYTES_PER_ELEMENT : 0);
    this.putU8(attributes.length);
    this.putU8(0);
    this.putU8(0);
    const sphere = geometry.sphere ?? [0, 0, 0, -1];
    for (let i = 0; i < 4; i++) this.putF32(sphere[i] as number);
    for (const attribute of attributes) {
      this.putU8(attribute.semantic);
      this.putU8(attribute.type);
      this.putU8(attribute.components);
      this.putU8(attribute.normalized ? 1 : 0);
      this.putU32(attribute.bytes.byteLength);
    }
    for (const attribute of attributes) this.putBlob(attribute.bytes);
    if (indices)
      this.putBlob(new Uint8Array(indices.buffer, indices.byteOffset, indices.byteLength));
    this.end();
  }

  /** Overwrite part of an attribute (or, with `Semantic.INDEX`, of the index) as it was sent. */
  geometryUpdate(id: number, semantic: number, byteOffset: number, bytes: Uint8Array): void {
    this.begin(Op.GEOMETRY_UPDATE, 16 + ((bytes.byteLength + 3) & ~3));
    this.putU32(id);
    this.putU8(semantic);
    this.putU8(0);
    this.putU8(0);
    this.putU8(0);
    this.putU32(byteOffset);
    this.putU32(bytes.byteLength);
    this.putBlob(bytes);
    this.end();
  }

  geometryDispose(id: number): void {
    this.id(Op.GEOMETRY_DISPOSE, id);
  }

  texture(texture: StreamTexture): void {
    if (texture.bytes.byteLength !== texture.width * texture.height * 4)
      throw new RangeError('a texture is width x height RGBA8 texels');
    this.begin(Op.TEXTURE, 24 + ((texture.bytes.byteLength + 3) & ~3));
    this.putU32(texture.id);
    this.putU32(texture.width);
    this.putU32(texture.height);
    this.putU8(0);
    this.putU8(texture.srgb ? 1 : 0);
    this.putU8(texture.wrapS);
    this.putU8(texture.wrapT);
    this.putU8(texture.magLinear ? 1 : 0);
    this.putU8(texture.minLinear ? 1 : 0);
    this.putU8(texture.mipmaps ? 1 : 0);
    this.putU8(0);
    this.putU32(texture.bytes.byteLength);
    this.putBlob(texture.bytes);
    this.end();
  }

  textureDispose(id: number): void {
    this.id(Op.TEXTURE_DISPOSE, id);
  }

  material(material: StreamMaterial): void {
    this.begin(Op.MATERIAL, 64);
    this.putU32(material.id);
    this.putU32(material.kind);
    this.putU32(material.flags);
    this.putU32(material.map);
    for (let i = 0; i < 4; i++) this.putF32(material.color[i] as number);
    for (let i = 0; i < 3; i++) this.putF32(material.emissive[i] as number);
    this.putF32(0);
    this.putF32(material.roughness);
    this.putF32(material.metalness);
    this.putF32(material.alphaTest);
    this.putF32(0);
    this.end();
  }

  materialDispose(id: number): void {
    this.id(Op.MATERIAL_DISPOSE, id);
  }

  mesh(mesh: StreamMesh): void {
    this.begin(Op.MESH, 88 + mesh.draws.length * 12);
    this.putU32(mesh.id);
    this.putU32(mesh.geometry);
    this.putU32(mesh.flags);
    this.putU32(mesh.renderOrder | 0);
    this.putU32(mesh.draws.length);
    this.putU32(0);
    this.putMatrix(mesh.matrix);
    for (const draw of mesh.draws) {
      this.putU32(draw.start);
      this.putU32(draw.count);
      this.putU32(draw.material);
    }
    this.end();
  }

  /** New matrices for meshes the engine holds: `ids[i]` takes `matrices[16 * i ..]`. */
  meshTransforms(ids: ArrayLike<number>, matrices: ArrayLike<number>): void {
    const count = ids.length;
    this.begin(Op.MESH_TRANSFORMS, 4 + count * 68);
    this.putU32(count);
    for (let i = 0; i < count; i++) {
      this.putU32(ids[i] as number);
      const from = i * 16;
      const to = this.at >> 2;
      for (let k = 0; k < 16; k++) this.f32[to + k] = matrices[from + k] as number;
      this.at += 64;
    }
    this.end();
  }

  /** New flags for meshes the engine holds, as id and flags pairs. */
  meshFlags(pairs: ArrayLike<number>): void {
    const count = pairs.length >> 1;
    this.begin(Op.MESH_FLAGS, 4 + count * 8);
    this.putU32(count);
    for (let i = 0; i < count * 2; i++) this.putU32(pairs[i] as number);
    this.end();
  }

  meshDispose(id: number): void {
    this.id(Op.MESH_DISPOSE, id);
  }

  /**
   * Draw a mesh once per matrix, each within the mesh's own. `matrices` holds 16 floats an
   * instance and `colors`, when given, 3. A count of 0 makes the mesh a single draw again.
   */
  instances(mesh: number, count: number, matrices: Float32Array, colors?: Float32Array): void {
    if (matrices.length < count * 16) throw new RangeError('an instance takes 16 matrix floats');
    if (colors && colors.length < count * 3)
      throw new RangeError('an instance takes 3 color floats');
    this.begin(Op.INSTANCES, 16 + count * 64 + (colors ? count * 12 : 0));
    this.putU32(mesh);
    this.putU32(count);
    this.putU32(colors ? 1 : 0);
    this.putU32(0);
    this.putBlob(new Uint8Array(matrices.buffer, matrices.byteOffset, count * 64));
    if (colors) this.putBlob(new Uint8Array(colors.buffer, colors.byteOffset, count * 12));
    this.end();
  }

  /**
   * `view` takes world to camera and `projection` is three.js's own matrix, both column-major
   * and sent as doubles: the engine reverses depth in double precision before it narrows them.
   */
  camera(view: ArrayLike<number>, projection: ArrayLike<number>, flags: number): void {
    this.begin(Op.CAMERA, 264);
    for (let i = 0; i < 16; i++) this.putF64(view[i] as number);
    for (let i = 0; i < 16; i++) this.putF64(projection[i] as number);
    this.putU32(flags);
    this.putU32(0);
    this.end();
  }

  environment(environment: StreamEnvironment): void {
    this.begin(Op.ENVIRONMENT, 144);
    this.putTriple(environment.sunDirection);
    this.putTriple(environment.sunColor);
    this.putTriple(environment.skyColor);
    this.putTriple(environment.groundColor);
    this.putTriple(environment.ambientColor);
    this.putTriple(environment.fogColor);
    this.putU32(environment.fogKind);
    this.putF32(environment.fogNear);
    this.putF32(environment.fogFar);
    this.putF32(environment.fogDensity);
    for (let i = 0; i < 4; i++) this.putF32(environment.clear[i] as number);
    this.putU32(environment.toneMapping);
    this.putF32(environment.exposure);
    this.putU32(0);
    this.putU32(0);
    this.end();
  }

  private id(opcode: number, id: number): void {
    this.begin(opcode, 4);
    this.putU32(id);
    this.end();
  }

  /** Open a command whose payload is at most `payloadBytes` long. */
  private begin(opcode: number, payloadBytes: number): void {
    this.reserve(8 + payloadBytes + 8);
    this.view.setUint16(this.at, opcode, true);
    this.view.setUint16(this.at + 2, 0, true);
    this.at += 8;
    this.payloadStart = this.at;
  }

  /** Close the open command: write its length and pad to 8 bytes. */
  private end(): void {
    this.view.setUint32(this.payloadStart - 4, this.at - this.payloadStart, true);
    const padded = (this.at + 7) & ~7;
    this.u8.fill(0, this.at, padded);
    this.at = padded;
  }

  private reserve(bytes: number): void {
    const needed = this.at + bytes;
    if (needed <= this.buffer.byteLength) return;
    let size = this.buffer.byteLength;
    while (size < needed) size *= 2;
    const grown = new ArrayBuffer(size);
    new Uint8Array(grown).set(this.u8.subarray(0, this.at));
    this.buffer = grown;
    this.u8 = new Uint8Array(grown);
    this.u32 = new Uint32Array(grown);
    this.f32 = new Float32Array(grown);
    this.view = new DataView(grown);
  }

  private putU8(value: number): void {
    this.u8[this.at++] = value;
  }

  // Every command starts on a multiple of 8 and blobs are padded to 4, so a 32-bit field is
  // always aligned and can be written through a typed array.
  private putU32(value: number): void {
    this.u32[this.at >> 2] = value;
    this.at += 4;
  }

  private putF32(value: number): void {
    this.f32[this.at >> 2] = value;
    this.at += 4;
  }

  private putF64(value: number): void {
    this.view.setFloat64(this.at, value, true);
    this.at += 8;
  }

  private putTriple(value: readonly [number, number, number]): void {
    this.putF32(value[0]);
    this.putF32(value[1]);
    this.putF32(value[2]);
    this.putF32(0);
  }

  private putMatrix(matrix: ArrayLike<number>): void {
    const to = this.at >> 2;
    for (let i = 0; i < 16; i++) this.f32[to + i] = matrix[i] as number;
    this.at += 64;
  }

  private putBlob(bytes: Uint8Array): void {
    this.u8.set(bytes, this.at);
    const end = this.at + bytes.byteLength;
    const padded = (end + 3) & ~3;
    this.u8.fill(0, end, padded);
    this.at = padded;
  }
}
