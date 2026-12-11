// The scene mirror: a three.js scene graph, forwarded to the GPU engine as a scene stream.
//
// molen builds its world out of three.js objects. Here they are a description, not a drawing:
// each frame the mirror walks the scene as a renderer would (visibility, layers, LOD updates),
// and writes what changed since the last frame. Geometry and textures cross once, a moved mesh
// costs one matrix, and a still scene costs a few bytes. The engine on the other side draws.

import {
  AdditiveBlending,
  BackSide,
  type BufferAttribute,
  type BufferGeometry,
  type Camera,
  Color,
  type DirectionalLight,
  DoubleSide,
  type Fog,
  type FogExp2,
  type HemisphereLight,
  type InstancedMesh,
  type InterleavedBufferAttribute,
  type Light,
  LinearFilter,
  type LOD,
  type Material,
  type Mesh,
  type MeshStandardMaterial,
  MirroredRepeatWrapping,
  NearestFilter,
  NoToneMapping,
  type Object3D,
  RepeatWrapping,
  RGBAFormat,
  type Scene,
  SRGBColorSpace,
  type Texture,
  type ToneMapping,
  UnsignedByteType,
  Vector3,
  WebGPUCoordinateSystem,
} from 'three';
import {
  CameraFlag,
  ComponentType,
  FogKind,
  MaterialFlag,
  MaterialKind,
  MeshFlag,
  Semantic,
  type StreamAttribute,
  type StreamDraw,
  type StreamEnvironment,
  type StreamMaterial,
  StreamWriter,
} from './protocol.js';

export interface SceneMirrorOptions {
  /** three.js's tone mapping constant; a renderer setting, so it lives here. Default none. */
  toneMapping?: ToneMapping;
  /** Tone mapping exposure. Default 1. */
  exposure?: number;
  /** What the picture is cleared to where `scene.background` is not a color. Default black. */
  clearColor?: Color;
  /** Opacity of that clear. Default 1. */
  clearAlpha?: number;
  /**
   * Whether the mirror is the scene's only consumer and so may clear each attribute's update
   * ranges once it has sent them, as a renderer does. Pass false while a three.js renderer draws
   * the same scene. Default true.
   */
  consumeUpdateRanges?: boolean;
  /**
   * How many syncs a mesh may go unreached (hidden, or out of the scene) before the engine
   * frees it. It is sent again if it comes back. Default 300, about five seconds.
   */
  forgetAfter?: number;
  /** Told once about each thing the engine cannot draw yet. Default `console.warn`. */
  onWarning?: (message: string) => void;
}

/** The size of the picture being drawn. */
export interface MirrorTarget {
  /** Pixels. */
  width: number;
  height: number;
  pixelRatio?: number;
}

interface AttributeState {
  semantic: number;
  source: BufferAttribute | InterleavedBufferAttribute;
  version: number;
  type: number;
  components: number;
  /** Bytes one vertex takes in the stream. */
  stride: number;
}

interface GeometryState {
  id: number;
  attributes: AttributeState[];
  vertexCount: number;
  index: BufferAttribute | null;
  indexVersion: number;
  indexCount: number;
  /** The sync that last compared this geometry with what was sent. */
  checked: number;
  dispose: () => void;
}

interface MaterialState {
  id: number;
  /** The parameters last sent, to tell a change. */
  sent: number[];
  /** The sync that last compared this material with what was sent. */
  checked: number;
  dispose: () => void;
}

interface TextureState {
  id: number;
  version: number;
  dispose: () => void;
}

interface MeshState {
  id: number;
  matrix: Float64Array;
  /** What the mesh command last carried besides the matrix, to tell a change. */
  geometry: number;
  renderOrder: number;
  /** The draws last sent, as start, count and material triples. */
  draws: number[];
  flags: number;
  /** The sync that last reached this mesh. */
  seen: number;
  instanceVersion: number;
  instanceColorVersion: number;
  instanceCount: number;
}

const ATTRIBUTES: readonly (readonly [string, number])[] = [
  ['position', Semantic.POSITION],
  ['normal', Semantic.NORMAL],
  ['uv', Semantic.UV],
  ['color', Semantic.COLOR],
];

const scratchColor = new Color();
const scratchPosition = new Vector3();
const scratchTarget = new Vector3();

function isInterleaved(
  attribute: BufferAttribute | InterleavedBufferAttribute,
): attribute is InterleavedBufferAttribute {
  return (attribute as InterleavedBufferAttribute).isInterleavedBufferAttribute === true;
}

function attributeVersion(attribute: BufferAttribute | InterleavedBufferAttribute): number {
  return isInterleaved(attribute) ? attribute.data.version : attribute.version;
}

/** The stream type of a typed array, or undefined where the values must be sent as floats. */
function componentType(array: ArrayLike<number>): number | undefined {
  if (array instanceof Float32Array) return ComponentType.F32;
  if (array instanceof Uint8Array || array instanceof Uint8ClampedArray) return ComponentType.U8;
  if (array instanceof Int8Array) return ComponentType.I8;
  if (array instanceof Uint16Array) return ComponentType.U16;
  if (array instanceof Int16Array) return ComponentType.I16;
  return undefined;
}

/**
 * The bytes of vertices `first` to `first + count` of one attribute, tightly packed: an
 * interleaved attribute is picked out of its buffer, and types the stream has no code for
 * (32-bit integers, doubles) become floats.
 */
function attributeBytes(
  attribute: BufferAttribute | InterleavedBufferAttribute,
  first: number,
  count: number,
): { type: number; bytes: Uint8Array } {
  const size = attribute.itemSize;
  const array = (
    isInterleaved(attribute) ? attribute.data.array : attribute.array
  ) as ArrayLike<number> & ArrayBufferView;
  const type = componentType(array);
  if (type !== undefined && !isInterleaved(attribute)) {
    const width = (array as unknown as { BYTES_PER_ELEMENT: number }).BYTES_PER_ELEMENT;
    return {
      type,
      bytes: new Uint8Array(
        array.buffer,
        array.byteOffset + first * size * width,
        count * size * width,
      ),
    };
  }
  const stride = isInterleaved(attribute) ? attribute.data.stride : size;
  const offset = isInterleaved(attribute) ? attribute.offset : 0;
  const Packed = type === undefined ? Float32Array : (array.constructor as Float32ArrayConstructor);
  const packed = new Packed(count * size);
  for (let vertex = 0; vertex < count; vertex++) {
    const from = (first + vertex) * stride + offset;
    for (let k = 0; k < size; k++) packed[vertex * size + k] = array[from + k] as number;
  }
  return {
    type: type ?? ComponentType.F32,
    bytes: new Uint8Array(packed.buffer, packed.byteOffset, packed.byteLength),
  };
}

function wrapCode(wrap: number): number {
  if (wrap === RepeatWrapping) return 1;
  if (wrap === MirroredRepeatWrapping) return 2;
  return 0;
}

/** RGBA8 texels of a texture, rows from v = 0, or undefined where they cannot be read here. */
function texturePixels(
  texture: Texture,
): { width: number; height: number; bytes: Uint8Array } | undefined {
  const image = texture.image as
    | { data?: ArrayBufferView | null; width?: number; height?: number }
    | CanvasImageSource
    | null
    | undefined;
  if (!image) return undefined;
  const data = (image as { data?: ArrayBufferView | null }).data;
  const width = (image as { width: number }).width;
  const height = (image as { height: number }).height;
  if (!(width > 0 && height > 0)) return undefined;
  let bytes: Uint8Array;
  if (data) {
    if (texture.format !== RGBAFormat || texture.type !== UnsignedByteType) return undefined;
    bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    if (bytes.byteLength !== width * height * 4) return undefined;
  } else {
    // A decoded picture: draw it to read it. Only a page (or a worker) can.
    if (typeof OffscreenCanvas === 'undefined') return undefined;
    const context = new OffscreenCanvas(width, height).getContext('2d', {
      willReadFrequently: true,
    });
    if (!context) return undefined;
    context.drawImage(image as CanvasImageSource, 0, 0);
    const read = context.getImageData(0, 0, width, height).data;
    bytes = new Uint8Array(read.buffer, read.byteOffset, read.byteLength);
  }
  if (!texture.flipY) return { width, height, bytes };
  // three.js flips such a picture as it uploads it, putting its top row at v = 1.
  const flipped = new Uint8Array(bytes.byteLength);
  const row = width * 4;
  for (let y = 0; y < height; y++)
    flipped.set(bytes.subarray(y * row, y * row + row), (height - 1 - y) * row);
  return { width, height, bytes: flipped };
}

/**
 * Forwards a three.js scene to the GPU engine. Call `sync` once a frame and hand the bytes it
 * returns to the engine, whole and in order.
 */
export class SceneMirror {
  toneMapping: ToneMapping;
  exposure: number;
  clearColor: Color;
  clearAlpha: number;

  private readonly writer = new StreamWriter();
  private readonly consumeUpdateRanges: boolean;
  private readonly forgetAfter: number;
  private readonly warn: (message: string) => void;
  private readonly warned = new Set<string>();
  private readonly geometries = new Map<BufferGeometry, GeometryState>();
  private readonly materials = new Map<Material, MaterialState>();
  private readonly textures = new Map<Texture, TextureState>();
  /** Materials of a kind the engine cannot draw: not looked at again. */
  private readonly undrawn = new WeakSet<Material>();
  private readonly meshes = new Map<Object3D, MeshState>();
  private nextGeometry = 1;
  private nextMaterial = 1;
  private nextTexture = 1;
  private nextMesh = 1;
  private frame = 0;
  private opened = false;
  private sentViewport = '';
  private sentCamera: number[] = [];
  private sentEnvironment: number[] = [];
  // Filled during a walk.
  private camera!: Camera;
  private transformIds: number[] = [];
  private transforms: number[] = [];
  private flagPairs: number[] = [];
  private sun: DirectionalLight | undefined;
  private hemisphere: HemisphereLight | undefined;
  private readonly ambient: [number, number, number] = [0, 0, 0];

  constructor(options: SceneMirrorOptions = {}) {
    this.toneMapping = options.toneMapping ?? NoToneMapping;
    this.exposure = options.exposure ?? 1;
    this.clearColor = options.clearColor ?? new Color(0, 0, 0);
    this.clearAlpha = options.clearAlpha ?? 1;
    this.consumeUpdateRanges = options.consumeUpdateRanges ?? true;
    this.forgetAfter = Math.max(1, options.forgetAfter ?? 300);
    this.warn = options.onWarning ?? ((message) => console.warn(`[molen-gpu] ${message}`));
  }

  /** How many of each resource the engine holds for this mirror. */
  get counts(): { geometries: number; materials: number; textures: number; meshes: number } {
    return {
      geometries: this.geometries.size,
      materials: this.materials.size,
      textures: this.textures.size,
      meshes: this.meshes.size,
    };
  }

  /**
   * Walk the scene and return the commands that bring the engine up to date with it, ending in
   * a commit. `time` is the frame's time in seconds, for the engine's animated materials.
   */
  sync(scene: Scene, camera: Camera, target: MirrorTarget, time = 0): Uint8Array {
    const writer = this.writer;
    if (!this.opened) {
      writer.hello();
      this.opened = true;
    }
    const viewport = `${target.width}x${target.height}@${target.pixelRatio ?? 1}`;
    if (viewport !== this.sentViewport) {
      writer.viewport(target.width, target.height, target.pixelRatio ?? 1);
      this.sentViewport = viewport;
    }
    // As a renderer does before it draws.
    if (scene.matrixWorldAutoUpdate) scene.updateMatrixWorld();
    if (camera.parent === null && camera.matrixWorldAutoUpdate) camera.updateMatrixWorld();

    this.frame++;
    this.camera = camera;
    this.sun = undefined;
    this.hemisphere = undefined;
    this.ambient.fill(0);
    this.transformIds.length = 0;
    this.transforms.length = 0;
    this.flagPairs.length = 0;
    this.visit(scene);

    // What the walk did not reach is hidden, not gone: it may be shown again next frame. Left
    // unreached long enough it is freed, so a tile that has streamed out does not stay here.
    for (const [object, state] of this.meshes) {
      if (state.seen === this.frame) continue;
      if (this.frame - state.seen > this.forgetAfter) {
        this.meshes.delete(object);
        writer.meshDispose(state.id);
      } else if (state.flags & MeshFlag.VISIBLE) {
        state.flags &= ~MeshFlag.VISIBLE;
        this.flagPairs.push(state.id, state.flags);
      }
    }
    if (this.transformIds.length > 0) writer.meshTransforms(this.transformIds, this.transforms);
    if (this.flagPairs.length > 0) writer.meshFlags(this.flagPairs);
    this.syncCamera(camera);
    this.syncEnvironment(scene);
    writer.commit(time);
    return writer.finish();
  }

  /** Free the meshes under `object` in the engine at the next sync, without waiting. */
  release(object: Object3D): void {
    object.traverse((child) => {
      const state = this.meshes.get(child);
      if (!state) return;
      this.meshes.delete(child);
      this.writer.meshDispose(state.id);
    });
  }

  private warnOnce(key: string, message: string): void {
    if (this.warned.has(key)) return;
    this.warned.add(key);
    this.warn(message);
  }

  private visit(object: Object3D): void {
    if (!object.visible) return;
    const lod = object as LOD;
    if (lod.isLOD === true && lod.autoUpdate) lod.update(this.camera);
    if (object.layers.test(this.camera.layers)) {
      const mesh = object as Mesh;
      const light = object as Light;
      if (mesh.isMesh === true) this.syncMesh(mesh);
      else if (light.isLight === true) this.collectLight(light);
      else if ((object as { isLine?: boolean }).isLine === true)
        this.warnOnce('line', 'lines are not drawn by the GPU engine yet');
      else if ((object as { isPoints?: boolean }).isPoints === true)
        this.warnOnce('points', 'points are not drawn by the GPU engine yet');
      else if ((object as { isSprite?: boolean }).isSprite === true)
        this.warnOnce('sprite', 'sprites are not drawn by the GPU engine yet');
    }
    const children = object.children;
    for (let i = 0; i < children.length; i++) this.visit(children[i] as Object3D);
  }

  private collectLight(light: Light): void {
    const directional = light as DirectionalLight;
    const hemisphere = light as HemisphereLight;
    if (directional.isDirectionalLight === true) {
      // One sun: the strongest directional light in the scene.
      if (!this.sun || directional.intensity > this.sun.intensity) this.sun = directional;
    } else if (hemisphere.isHemisphereLight === true) {
      this.hemisphere ??= hemisphere;
    } else if ((light as { isAmbientLight?: boolean }).isAmbientLight === true) {
      this.ambient[0] += light.color.r * light.intensity;
      this.ambient[1] += light.color.g * light.intensity;
      this.ambient[2] += light.color.b * light.intensity;
    } else {
      this.warnOnce(
        'light',
        'only directional, hemisphere and ambient lights reach the GPU engine yet',
      );
    }
  }

  private syncGeometry(geometry: BufferGeometry): GeometryState | undefined {
    const position = geometry.getAttribute('position') as
      | BufferAttribute
      | InterleavedBufferAttribute
      | undefined;
    if (!position || position.count === 0) return undefined;
    const state = this.geometries.get(geometry);
    // Many meshes share a geometry: it is compared with what was sent once a sync.
    if (state?.checked === this.frame) return state;
    const index = geometry.getIndex();
    if (state) {
      state.checked = this.frame;
      // The same attributes, the same sizes: only changed contents are sent.
      let same = state.vertexCount === position.count && state.index === index;
      if (same && index && index.count !== state.indexCount) same = false;
      for (const attribute of state.attributes)
        if (
          geometry.getAttribute(ATTRIBUTES[attribute.semantic]?.[0] as string) !== attribute.source
        )
          same = false;
      let known = 0;
      for (const [name] of ATTRIBUTES)
        if (geometry.getAttribute(name)?.count === position.count) known++;
      if (known !== state.attributes.length) same = false;
      if (same) {
        this.updateGeometry(state);
        return state;
      }
    }
    const id = state?.id ?? this.nextGeometry++;
    const attributes: AttributeState[] = [];
    const sent: StreamAttribute[] = [];
    for (const [name, semantic] of ATTRIBUTES) {
      const source = geometry.getAttribute(name) as
        | BufferAttribute
        | InterleavedBufferAttribute
        | undefined;
      if (!source || source.count !== position.count) continue;
      const { type, bytes } = attributeBytes(source, 0, source.count);
      attributes.push({
        semantic,
        source,
        version: attributeVersion(source),
        type,
        components: source.itemSize,
        stride: bytes.byteLength / source.count,
      });
      sent.push({
        semantic,
        type,
        components: source.itemSize,
        normalized: source.normalized,
        bytes,
      });
      if (this.consumeUpdateRanges && !isInterleaved(source)) source.clearUpdateRanges();
    }
    if (geometry.boundingSphere === null) geometry.computeBoundingSphere();
    const sphere = geometry.boundingSphere;
    this.writer.geometry({
      id,
      vertexCount: position.count,
      attributes: sent,
      ...(index ? { indices: this.indexArray(index) } : {}),
      ...(sphere && Number.isFinite(sphere.radius)
        ? { sphere: [sphere.center.x, sphere.center.y, sphere.center.z, sphere.radius] as const }
        : {}),
    });
    if (!state) {
      const created: GeometryState = {
        id,
        attributes,
        vertexCount: position.count,
        index,
        indexVersion: index?.version ?? 0,
        indexCount: index?.count ?? 0,
        checked: this.frame,
        dispose: () => {
          geometry.removeEventListener('dispose', created.dispose);
          this.geometries.delete(geometry);
          this.writer.geometryDispose(id);
        },
      };
      geometry.addEventListener('dispose', created.dispose);
      this.geometries.set(geometry, created);
      return created;
    }
    state.attributes = attributes;
    state.vertexCount = position.count;
    state.index = index;
    state.indexVersion = index?.version ?? 0;
    state.indexCount = index?.count ?? 0;
    return state;
  }

  private indexArray(index: BufferAttribute): Uint16Array | Uint32Array {
    const array = index.array;
    if (array instanceof Uint16Array || array instanceof Uint32Array) return array;
    return Uint32Array.from(array as ArrayLike<number>);
  }

  /** Send the parts of a geometry whose contents changed since they were last sent. */
  private updateGeometry(state: GeometryState): void {
    for (const attribute of state.attributes) {
      const source = attribute.source;
      const version = attributeVersion(source);
      if (version === attribute.version) continue;
      attribute.version = version;
      const ranges = isInterleaved(source) ? [] : source.updateRanges;
      if (ranges.length === 0) {
        const { bytes } = attributeBytes(source, 0, source.count);
        this.writer.geometryUpdate(state.id, attribute.semantic, 0, bytes);
        continue;
      }
      // Ranges count array elements; the stream counts whole vertices.
      for (const range of ranges) {
        const first = Math.floor(range.start / attribute.components);
        const last = Math.min(
          source.count,
          Math.ceil((range.start + range.count) / attribute.components),
        );
        if (last <= first) continue;
        const { bytes } = attributeBytes(source, first, last - first);
        this.writer.geometryUpdate(state.id, attribute.semantic, first * attribute.stride, bytes);
      }
      if (this.consumeUpdateRanges) (source as BufferAttribute).clearUpdateRanges();
    }
    const index = state.index;
    if (index && index.version !== state.indexVersion) {
      state.indexVersion = index.version;
      const array = this.indexArray(index);
      this.writer.geometryUpdate(
        state.id,
        Semantic.INDEX,
        0,
        new Uint8Array(array.buffer, array.byteOffset, array.byteLength),
      );
    }
  }

  private syncTexture(texture: Texture | null | undefined): number {
    if (!texture) return 0;
    const state = this.textures.get(texture);
    if (state && state.version === texture.version) return state.id;
    const pixels = texturePixels(texture);
    if (!pixels) {
      this.warnOnce(
        `texture:${texture.uuid}`,
        `texture "${texture.name || texture.uuid}" cannot be read as RGBA8 here`,
      );
      return state?.id ?? 0;
    }
    const id = state?.id ?? this.nextTexture++;
    const mipmapped = texture.minFilter !== NearestFilter && texture.minFilter !== LinearFilter;
    this.writer.texture({
      id,
      width: pixels.width,
      height: pixels.height,
      bytes: pixels.bytes,
      srgb: texture.colorSpace === SRGBColorSpace,
      wrapS: wrapCode(texture.wrapS),
      wrapT: wrapCode(texture.wrapT),
      magLinear: texture.magFilter !== NearestFilter,
      minLinear: texture.minFilter !== NearestFilter,
      mipmaps: mipmapped && texture.generateMipmaps,
    });
    if (state) {
      state.version = texture.version;
      return id;
    }
    const created: TextureState = {
      id,
      version: texture.version,
      dispose: () => {
        texture.removeEventListener('dispose', created.dispose);
        this.textures.delete(texture);
        this.writer.textureDispose(id);
      },
    };
    texture.addEventListener('dispose', created.dispose);
    this.textures.set(texture, created);
    return id;
  }

  /** A material as the engine draws it, or undefined where it cannot yet. */
  private describeMaterial(material: Material, id: number): StreamMaterial | undefined {
    const standard = material as MeshStandardMaterial;
    const unlit = (material as { isMeshBasicMaterial?: boolean }).isMeshBasicMaterial === true;
    const lit =
      standard.isMeshStandardMaterial === true ||
      (material as { isMeshLambertMaterial?: boolean }).isMeshLambertMaterial === true ||
      (material as { isMeshPhongMaterial?: boolean }).isMeshPhongMaterial === true;
    if (!unlit && !lit) {
      this.warnOnce(
        `material:${material.type}`,
        `${material.type} is not drawn by the GPU engine yet`,
      );
      return undefined;
    }
    let flags = 0;
    if (material.side === DoubleSide) flags |= MaterialFlag.DOUBLE_SIDED;
    else if (material.side === BackSide) flags |= MaterialFlag.BACK_SIDE;
    if (material.transparent) flags |= MaterialFlag.TRANSPARENT;
    if (material.depthWrite) flags |= MaterialFlag.DEPTH_WRITE;
    if (material.depthTest) flags |= MaterialFlag.DEPTH_TEST;
    if (material.vertexColors) flags |= MaterialFlag.VERTEX_COLORS;
    if ((material as { fog?: boolean }).fog !== false) flags |= MaterialFlag.FOG;
    if (standard.flatShading === true) flags |= MaterialFlag.FLAT_SHADING;
    if (material.toneMapped) flags |= MaterialFlag.TONE_MAPPED;
    if (material.blending === AdditiveBlending) flags |= MaterialFlag.ADDITIVE;
    const color = standard.color;
    const emissive = standard.emissive as Color | undefined;
    const intensity = standard.emissiveIntensity ?? 1;
    return {
      id,
      kind: unlit ? MaterialKind.UNLIT : MaterialKind.STANDARD,
      flags,
      map: this.syncTexture(standard.map),
      color: [color.r, color.g, color.b, material.opacity],
      emissive: emissive
        ? [emissive.r * intensity, emissive.g * intensity, emissive.b * intensity]
        : [0, 0, 0],
      // Lambert and Phong surfaces are drawn as fully rough dielectrics.
      roughness: standard.roughness ?? 1,
      metalness: standard.metalness ?? 0,
      alphaTest: material.alphaTest,
    };
  }

  private syncMaterial(material: Material): number {
    const state = this.materials.get(material);
    if (state?.checked === this.frame) return state.id;
    if (this.undrawn.has(material)) return 0;
    const id = state?.id ?? this.nextMaterial;
    const described = this.describeMaterial(material, id);
    if (!described) {
      this.undrawn.add(material);
      return 0;
    }
    const values = [
      described.kind,
      described.flags,
      described.map,
      ...described.color,
      ...described.emissive,
      described.roughness,
      described.metalness,
      described.alphaTest,
    ];
    if (state) {
      // A three.js material announces no change to its values, so they are compared.
      state.checked = this.frame;
      let same = true;
      for (let i = 0; i < values.length; i++) if (values[i] !== state.sent[i]) same = false;
      if (!same) {
        this.writer.material(described);
        state.sent = values;
      }
      return id;
    }
    this.nextMaterial++;
    this.writer.material(described);
    const created: MaterialState = {
      id,
      sent: values,
      checked: this.frame,
      dispose: () => {
        material.removeEventListener('dispose', created.dispose);
        this.materials.delete(material);
        this.writer.materialDispose(id);
      },
    };
    material.addEventListener('dispose', created.dispose);
    this.materials.set(material, created);
    return id;
  }

  private syncMesh(mesh: Mesh): void {
    const geometry = this.syncGeometry(mesh.geometry);
    if (!geometry) return;
    if ((mesh as { isSkinnedMesh?: boolean }).isSkinnedMesh === true)
      this.warnOnce(
        'skinned',
        'skinned meshes are drawn in their rest pose by the GPU engine for now',
      );
    const elements = mesh.matrixWorld.elements;
    let state = this.meshes.get(mesh);
    if (!state) {
      state = {
        id: this.nextMesh++,
        matrix: Float64Array.from(elements),
        geometry: 0,
        renderOrder: 0,
        draws: [],
        flags: 0,
        seen: 0,
        instanceVersion: -1,
        instanceColorVersion: -1,
        instanceCount: -1,
      };
      this.meshes.set(mesh, state);
    }
    state.seen = this.frame;

    // The draws, as start, count and material triples, compared with those last sent as they
    // are worked out: a frame in which nothing changed allocates nothing here.
    const limit = geometry.index ? geometry.indexCount : geometry.vertexCount;
    const range = mesh.geometry.drawRange;
    const sent = state.draws;
    const material = mesh.material;
    let fresh: number[] | undefined;
    let at = 0;
    if (Array.isArray(material)) {
      for (const group of mesh.geometry.groups) {
        const used = material[group.materialIndex ?? 0];
        if (!used?.visible) continue;
        const start = Math.max(group.start, range.start);
        const end = Math.min(group.start + group.count, range.start + range.count, limit);
        if (end <= start) continue;
        const id = this.syncMaterial(used);
        if (id === 0) continue;
        if (!fresh && (sent[at] !== start || sent[at + 1] !== end - start || sent[at + 2] !== id))
          fresh = sent.slice(0, at);
        fresh?.push(start, end - start, id);
        at += 3;
      }
    } else if (material.visible) {
      const start = Math.min(range.start, limit);
      const end = Math.min(range.start + range.count, limit);
      const id = end > start ? this.syncMaterial(material) : 0;
      if (id !== 0) {
        if (sent[0] !== start || sent[1] !== end - start || sent[2] !== id)
          fresh = [start, end - start, id];
        at = 3;
      }
    }
    if (!fresh && at !== sent.length) fresh = sent.slice(0, at);

    let flags = MeshFlag.VISIBLE;
    if (mesh.castShadow) flags |= MeshFlag.CAST_SHADOW;
    if (mesh.receiveShadow) flags |= MeshFlag.RECEIVE_SHADOW;
    if (mesh.frustumCulled) flags |= MeshFlag.FRUSTUM_CULLED;

    if (fresh || state.geometry !== geometry.id || state.renderOrder !== mesh.renderOrder) {
      const triples = fresh ?? sent;
      state.geometry = geometry.id;
      state.renderOrder = mesh.renderOrder;
      state.draws = triples;
      state.flags = flags;
      state.matrix.set(elements);
      const draws: StreamDraw[] = [];
      for (let i = 0; i < triples.length; i += 3)
        draws.push({
          start: triples[i] as number,
          count: triples[i + 1] as number,
          material: triples[i + 2] as number,
        });
      this.writer.mesh({
        id: state.id,
        geometry: geometry.id,
        flags,
        renderOrder: mesh.renderOrder,
        matrix: elements,
        draws,
      });
    } else {
      const last = state.matrix;
      let moved = false;
      for (let i = 0; i < 16; i++) {
        if (last[i] !== elements[i]) {
          moved = true;
          break;
        }
      }
      if (moved) {
        last.set(elements);
        this.transformIds.push(state.id);
        for (let i = 0; i < 16; i++) this.transforms.push(elements[i] as number);
      }
      if (state.flags !== flags) {
        state.flags = flags;
        this.flagPairs.push(state.id, flags);
      }
    }
    const instanced = mesh as InstancedMesh;
    if (instanced.isInstancedMesh === true) this.syncInstances(instanced, state);
  }

  private syncInstances(mesh: InstancedMesh, state: MeshState): void {
    const matrices = mesh.instanceMatrix;
    const colors = mesh.instanceColor;
    const colorVersion = colors ? colors.version : -1;
    if (
      state.instanceCount === mesh.count &&
      state.instanceVersion === matrices.version &&
      state.instanceColorVersion === colorVersion
    )
      return;
    state.instanceCount = mesh.count;
    state.instanceVersion = matrices.version;
    state.instanceColorVersion = colorVersion;
    const matrixArray = matrices.array;
    if (!(matrixArray instanceof Float32Array) || matrices.itemSize !== 16) {
      this.warnOnce(
        'instances',
        'instance matrices in another layout than 16 floats are not drawn yet',
      );
      return;
    }
    const colorArray = colors?.array;
    const sentColors =
      colorArray instanceof Float32Array && colors?.itemSize === 3 ? colorArray : undefined;
    if (colors && !sentColors)
      this.warnOnce('instance-colors', 'instance colors other than 3 floats are ignored');
    this.writer.instances(state.id, mesh.count, matrixArray, sentColors);
    if (this.consumeUpdateRanges) {
      matrices.clearUpdateRanges();
      colors?.clearUpdateRanges();
    }
  }

  private syncCamera(camera: Camera): void {
    let flags = 0;
    if (camera.coordinateSystem === WebGPUCoordinateSystem) flags |= CameraFlag.DEPTH_ZERO_TO_ONE;
    if ((camera as { reversedDepth?: boolean }).reversedDepth === true)
      flags |= CameraFlag.REVERSED_DEPTH;
    const view = camera.matrixWorldInverse.elements;
    const projection = camera.projectionMatrix.elements;
    const sent = this.sentCamera;
    let same = sent.length === 33 && sent[32] === flags;
    for (let i = 0; same && i < 16; i++)
      if (sent[i] !== view[i] || sent[16 + i] !== projection[i]) same = false;
    if (same) return;
    this.sentCamera = [...view, ...projection, flags];
    this.writer.camera(view, projection, flags);
  }

  private syncEnvironment(scene: Scene): void {
    const environment: StreamEnvironment = {
      sunDirection: [0, 1, 0],
      sunColor: [0, 0, 0],
      skyColor: [0, 0, 0],
      groundColor: [0, 0, 0],
      ambientColor: [this.ambient[0], this.ambient[1], this.ambient[2]],
      fogColor: [0, 0, 0],
      fogKind: FogKind.NONE,
      fogNear: 0,
      fogFar: 0,
      fogDensity: 0,
      clear: [0, 0, 0, this.clearAlpha],
      toneMapping: this.toneMapping,
      exposure: this.exposure,
    };
    const sun = this.sun;
    if (sun) {
      scratchPosition.setFromMatrixPosition(sun.matrixWorld);
      scratchTarget.setFromMatrixPosition(sun.target.matrixWorld);
      scratchPosition.sub(scratchTarget).normalize();
      environment.sunDirection = [scratchPosition.x, scratchPosition.y, scratchPosition.z];
      environment.sunColor = [
        sun.color.r * sun.intensity,
        sun.color.g * sun.intensity,
        sun.color.b * sun.intensity,
      ];
    }
    const hemisphere = this.hemisphere;
    if (hemisphere) {
      const k = hemisphere.intensity;
      environment.skyColor = [
        hemisphere.color.r * k,
        hemisphere.color.g * k,
        hemisphere.color.b * k,
      ];
      environment.groundColor = [
        hemisphere.groundColor.r * k,
        hemisphere.groundColor.g * k,
        hemisphere.groundColor.b * k,
      ];
    }
    // Fog and the clear are mixed into the finished picture, so they are sent as display colors.
    const fog = scene.fog as (Fog & FogExp2) | null;
    if (fog) {
      fog.color.getRGB(scratchColor, SRGBColorSpace);
      environment.fogColor = [scratchColor.r, scratchColor.g, scratchColor.b];
      if ((fog as FogExp2).isFogExp2 === true) {
        environment.fogKind = FogKind.EXP2;
        environment.fogDensity = fog.density;
      } else {
        environment.fogKind = FogKind.LINEAR;
        environment.fogNear = fog.near;
        environment.fogFar = fog.far;
      }
    }
    const background = scene.background as Color | null;
    const clear = background && background.isColor === true ? background : this.clearColor;
    clear.getRGB(scratchColor, SRGBColorSpace);
    environment.clear = [scratchColor.r, scratchColor.g, scratchColor.b, this.clearAlpha];

    const values = [
      ...environment.sunDirection,
      ...environment.sunColor,
      ...environment.skyColor,
      ...environment.groundColor,
      ...environment.ambientColor,
      ...environment.fogColor,
      environment.fogKind,
      environment.fogNear,
      environment.fogFar,
      environment.fogDensity,
      ...environment.clear,
      environment.toneMapping,
      environment.exposure,
    ];
    const sent = this.sentEnvironment;
    let same = sent.length === values.length;
    for (let i = 0; same && i < values.length; i++) if (sent[i] !== values[i]) same = false;
    if (same) return;
    this.sentEnvironment = values;
    this.writer.environment(environment);
  }
}
