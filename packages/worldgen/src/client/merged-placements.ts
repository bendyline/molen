/**
 * Distant plants of every species drawn at once (WebGL).
 *
 * A placement set is one batch a cell for each model, so a stand of a dozen species is a dozen
 * draws wherever it stands. From a few hundred meters out each of those draws is a few hundred
 * instances of a model of thirty to sixty triangles: over Osaka 570 of a frame's 1,360 draws were
 * plants, all but 30 of them at their distant levels, and issuing them took 2.8 ms of the main
 * thread. Here the sets of a cell keep their instances one after another in a buffer they share,
 * and one more batch draws that buffer's first so many: every species whose distant level the
 * camera is far enough for, in one draw of the same models at the same places. Nearer, each set
 * draws its own part of the buffer as before.
 *
 * One draw covers several models because its vertices are not attributes: `ModelTexture` holds
 * the distant models' vertices, each instance names its model (`placedModel`), and the vertex
 * shader fetches the vertex it is at. Instances of a model with fewer triangles than the cell's
 * largest spend the rest on triangles of no size (2 to 6% more vertices, measured over Osaka and
 * a Seattle suburb). Everything after the fetch is the sets' own material.
 *
 * Cost: eight bytes an instance and about 400 KB of texture, whatever the number of cells. The
 * matrices and colors are shared, so what moves an instance (ground opened under it, a crown
 * easing to its finer size) moves it in both.
 *
 * WebGL only: a WebGPU vertex buffer cannot be read from the middle, and that backend replays its
 * draws from recorded bundles.
 *
 * Related: `./instanced-lod.ts` (the sets, and `PlacementSetGroup`, which owns these and decides
 * before three visits any of them), `./scatter-material.ts` (what is marked `worldgenMergeable`).
 */
import { InstanceBatch, keepsViewLevels } from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import { SCATTER_CANOPY_ATTRIBUTE, SCATTER_FETCHED_DEFINE } from './scatter-material';

/** The per-instance attribute naming the model an instance is drawn with. */
const PLACED_MODEL = 'placedModel';
/**
 * Triangles a merged model may have. Every instance of a cell costs as many vertices as the
 * largest model in it, and the distant and horizon levels have 10 to 56.
 */
const MODEL_TRIANGLES = 80;
/** A model's first triangle and its count are packed into one float: `first * PACK + count`. */
const PACK = 128;
/** The texture's layout: vertices to a row and texels to a vertex. Both are in the shader too. */
const ROW_VERTICES = 256;
const VERTEX_TEXELS = 3;
const FIRST_ROWS = 32;
/** Most rows: past them `first * PACK` would no longer be exact in a float. */
const MOST_ROWS = 1024;

/** Share of a handover's distance a level is kept to on the way back in (as the sets keep theirs). */
const HYSTERESIS = 0.85;
/** How far past a handover hidden sets keep their own levels up to date, as a factor of it. */
const APPROACH = 1.25;

/** The vertices of models, in a texture a vertex shader reads them from. */
export class ModelTexture {
  readonly texture: THREE.DataTexture;
  private readonly held = new Map<THREE.BufferGeometry, number>();
  private vertices = 0;

  constructor() {
    const rows = FIRST_ROWS;
    const width = ROW_VERTICES * VERTEX_TEXELS;
    this.texture = new THREE.DataTexture(
      new Float32Array(width * rows * 4),
      width,
      rows,
      THREE.RGBAFormat,
      THREE.FloatType,
    );
    this.texture.name = 'worldgen:distant-models';
  }

  /**
   * What names `geometry` to the shader, adding it the first time; undefined for one that cannot
   * be drawn from here (too many triangles, or no room).
   */
  add(geometry: THREE.BufferGeometry): number | undefined {
    const known = this.held.get(geometry);
    if (known !== undefined) return known;
    const position = geometry.getAttribute('position');
    const count = geometry.index?.count ?? position?.count ?? 0;
    if (count === 0 || count % 3 !== 0 || count > MODEL_TRIANGLES * 3) return undefined;
    const first = this.vertices;
    if (!this.reserve(first + count)) return undefined;
    const data = this.texture.image.data as Float32Array;
    const normal = geometry.getAttribute('normal'),
      color = geometry.getAttribute('color'),
      uv = geometry.getAttribute('uv'),
      canopy = geometry.getAttribute(SCATTER_CANOPY_ATTRIBUTE);
    for (let i = 0; i < count; i++) {
      const v = geometry.index?.getX(i) ?? i;
      // What a missing attribute reads as in a shader is zero; a missing color, white.
      data.set(
        [
          position.getX(v),
          position.getY(v),
          position.getZ(v),
          canopy?.getX(v) ?? 0,
          normal?.getX(v) ?? 0,
          normal?.getY(v) ?? 0,
          normal?.getZ(v) ?? 0,
          uv?.getX(v) ?? 0,
          color?.getX(v) ?? 1,
          color?.getY(v) ?? 1,
          color?.getZ(v) ?? 1,
          uv?.getY(v) ?? 0,
        ],
        (first + i) * VERTEX_TEXELS * 4,
      );
    }
    this.vertices = first + count;
    this.texture.needsUpdate = true;
    const name = (first / 3) * PACK + count / 3;
    this.held.set(geometry, name);
    return name;
  }

  dispose(): void {
    this.texture.dispose();
    this.held.clear();
  }

  private reserve(vertices: number): boolean {
    const image = this.texture.image as { data: Float32Array; width: number; height: number };
    let rows = image.height;
    while (rows * ROW_VERTICES < vertices) rows *= 2;
    if (rows === image.height) return true;
    if (rows > MOST_ROWS) return false;
    const data = new Float32Array(image.width * rows * 4);
    data.set(image.data);
    // A texture's storage is sized when first uploaded: let that go for one of the new size.
    this.texture.dispose();
    this.texture.image = { data, width: image.width, height: rows };
    return true;
  }
}

/** Triangles of the model a name stands for (`ModelTexture.add`). */
const trianglesOf = (name: number): number => name % PACK;

/**
 * Reads the vertex from the texture in place of the attributes: they keep their names in the
 * rest of the shader, whatever hooks have added to it.
 */
const FETCH = /* glsl */ `
uniform highp sampler2D worldgenDistantModels;
attribute float ${PLACED_MODEL};
vec3 fetchedPosition;
vec3 fetchedNormal;
vec3 fetchedColor;
vec2 fetchedUv;
float fetchedCanopy;
void fetchModel() {
  int model = int( ${PLACED_MODEL} );
  // Past the model's own triangles, all three corners at its last vertex: nothing is drawn.
  int vertex = ( model / ${PACK} ) * 3 + min( gl_VertexID, ( model % ${PACK} ) * 3 - 1 );
  ivec2 at = ivec2( ( vertex % ${ROW_VERTICES} ) * ${VERTEX_TEXELS}, vertex / ${ROW_VERTICES} );
  vec4 a = texelFetch( worldgenDistantModels, at, 0 );
  vec4 b = texelFetch( worldgenDistantModels, at + ivec2( 1, 0 ), 0 );
  vec4 c = texelFetch( worldgenDistantModels, at + ivec2( 2, 0 ), 0 );
  fetchedPosition = a.xyz;
  fetchedCanopy = a.w;
  fetchedNormal = b.xyz;
  fetchedColor = c.xyz;
  fetchedUv = vec2( b.w, c.w );
}
#define position fetchedPosition
#define normal fetchedNormal
#define color fetchedColor
#define uv fetchedUv
#define ${SCATTER_CANOPY_ATTRIBUTE} fetchedCanopy
`;

const MAIN = /void\s+main\s*\(\s*(?:void)?\s*\)\s*\{/;

/** A material that draws merged models, and the texture it reads them from. */
interface MergedMaterial {
  readonly material: THREE.Material;
  readonly models: ModelTexture;
}

const mergedMaterials = new WeakMap<THREE.Material, MergedMaterial>();

/** `base` drawing models from a texture, one per material; undefined for one that cannot. */
function mergedMaterial(base: THREE.Material): MergedMaterial | undefined {
  if (base.userData.worldgenMergeable !== true) return undefined;
  if ((base as { isNodeMaterial?: boolean }).isNodeMaterial === true) return undefined;
  let made = mergedMaterials.get(base);
  if (made !== undefined) return made;
  const models = new ModelTexture();
  const uniform = { value: models.texture };
  const material = base.clone();
  const hook = base.onBeforeCompile;
  material.onBeforeCompile = function (this: THREE.Material, shader, renderer): void {
    hook.call(this, shader, renderer);
    shader.uniforms.worldgenDistantModels = uniform;
    shader.vertexShader = `${FETCH}\n${shader.vertexShader.replace(
      MAIN,
      (main) => `${main}\n\tfetchModel();`,
    )}`;
  };
  const key = base.customProgramCacheKey.bind(base);
  material.customProgramCacheKey = (): string => `${key()}|merged@1`;
  material.defines = { ...(base.defines ?? {}), [SCATTER_FETCHED_DEFINE]: '' };
  material.name = `${base.name}:merged`;
  base.addEventListener('dispose', () => {
    material.dispose();
    models.dispose();
    mergedMaterials.delete(base);
  });
  made = { material, models };
  mergedMaterials.set(base, made);
  return made;
}

/** One of a cell's sets, as far as merging goes. */
export interface MergeableBatch {
  /** The set's own batch there. Its instances are placed about the same point as every other's. */
  readonly batch: InstanceBatch;
  /** What it is in the scene: hidden while the merged batch draws it. */
  readonly cell: THREE.Object3D;
  readonly bounds: THREE.Box3;
  readonly material: THREE.Material;
  /** The models it draws from its first distant level and from its last. */
  readonly distant: THREE.BufferGeometry;
  readonly horizon: THREE.BufferGeometry;
  /** The projected errors (meters) those levels take over at; no horizon level: 0. */
  readonly distantError: number;
  readonly horizonError: number;
  /** Whether it draws anything now, as its latest choice of level left it. */
  readonly draws: () => boolean;
  /** Choose its level for a view camera, and ask for what the next one needs. */
  readonly choose: (camera: THREE.Camera) => void;
  /** Move its instances on with the host's handover, where they ease. */
  readonly ease: (() => void) | undefined;
}

/** The view a merged batch decides for: the camera, and how its projection measures error. */
export interface MergeView {
  readonly camera: THREE.Camera;
  /** Pixels per unit of tangent, times the camera's zoom; undefined where nothing is merged. */
  readonly focal: number | undefined;
  /** The policy's error budgets, pixels. */
  readonly error: number;
  readonly horizonError: number;
}

interface Member extends MergeableBatch {
  /** Instances in the buffer up to and including its own. */
  readonly end: number;
  /** The largest horizon error up to and including its own. */
  readonly horizonBy: number;
}

/**
 * A vertex for each corner a draw may ask for. The shader reads none of them, but three does: it
 * bounds a draw by its geometry's positions, and shades one without normals flat.
 */
let corners: THREE.BufferAttribute | undefined;

const eye = new THREE.Vector3();

/** A cell's sets drawn as one from a distance: see the module comment. */
export class MergedPlacements {
  /** The one draw. Its owner adds it beside the sets, in their frame. */
  readonly mesh: InstanceBatch;
  /** In order of the distance they join at, so that those joined are always the first so many. */
  private readonly members: readonly Member[];
  private readonly bounds = new THREE.Box3();
  private readonly levels: readonly [THREE.BufferGeometry, THREE.BufferGeometry];
  /** Members the merged batch draws, and those it has been given over by (hidden). */
  private drawn = 0;
  private hidden = 0;
  private started = false;
  private atHorizon = false;
  private readonly inverse = new THREE.Matrix4();
  private readonly inverseOf = new Float64Array(16).fill(Number.NaN);

  private constructor(
    batches: readonly (MergeableBatch & { names: readonly [number, number] })[],
    material: THREE.Material,
    name: string,
  ) {
    let total = 0;
    for (const { batch } of batches) total += batch.count;
    const matrices = new Float32Array(total * 16);
    const colors = new Float32Array(total * 3).fill(1);
    const names = new Float32Array(total * 2);
    const matrixBuffer = new THREE.InstancedInterleavedBuffer(matrices, 16, 1);
    const colorBuffer = new THREE.InstancedInterleavedBuffer(colors, 3, 1);
    const nameBuffer = new THREE.InstancedInterleavedBuffer(names, 2, 1);
    let end = 0,
      horizonBy = 0;
    const triangles = [0, 0] as [number, number];
    this.members = batches.map((member) => {
      const { batch } = member;
      const start = end;
      end += batch.count;
      matrices.set(batch.instanceMatrix.array.subarray(0, batch.count * 16), start * 16);
      if (batch.instanceColor !== null)
        colors.set(batch.instanceColor.array.subarray(0, batch.count * 3), start * 3);
      for (let i = start; i < end; i++) names.set(member.names, i * 2);
      batch.shareInstances(matrixBuffer, colorBuffer, start, batch.count);
      horizonBy = Math.max(horizonBy, member.horizonError);
      for (const level of [0, 1] as const)
        triangles[level] = Math.max(triangles[level], trianglesOf(member.names[level]));
      this.bounds.union(member.bounds);
      return { ...member, end, horizonBy };
    });
    corners ??= new THREE.BufferAttribute(new Float32Array(MODEL_TRIANGLES * 9), 3);
    const level = (index: 0 | 1): THREE.BufferGeometry => {
      const geometry = new THREE.BufferGeometry();
      for (const unread of ['position', 'normal'])
        geometry.setAttribute(unread, corners as THREE.BufferAttribute);
      geometry.setAttribute(
        PLACED_MODEL,
        new THREE.InterleavedBufferAttribute(nameBuffer, 1, index),
      );
      geometry.setDrawRange(0, triangles[index] * 3);
      geometry.boundingBox = this.bounds;
      geometry.boundingSphere = this.bounds.getBoundingSphere(new THREE.Sphere());
      return geometry;
    };
    this.levels = [level(0), level(1)];
    this.mesh = new InstanceBatch(this.levels[0], material, 0);
    this.mesh.shareInstances(matrixBuffer, colorBuffer, 0, total);
    this.mesh.name = name;
    this.mesh.boundingBox = this.bounds.clone();
    this.mesh.boundingSphere = this.bounds.getBoundingSphere(new THREE.Sphere());
    this.mesh.visible = false;
    // As the sets' distant levels: they neither cast nor receive. Nor is it anything to walk
    // into, pick or measure, which its vertices could not answer: the sets are.
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = false;
    Object.assign(this.mesh.userData, {
      shadowCaster: false,
      shadowReceiver: false,
      walkIgnore: true,
    });
    this.mesh.raycast = (): void => {};
    this.mesh.position.copy((batches[0] as MergeableBatch).cell.position);
    this.mesh.updateMatrix();
    this.mesh.matrixAutoUpdate = false;
  }

  /**
   * The batches of a cell as one, or undefined where that saves nothing or cannot be: fewer than
   * two of them share a material that draws merged models, or are placed about one point.
   */
  static of(batches: readonly MergeableBatch[], name: string): MergedPlacements | undefined {
    const first = batches[0];
    const merged = first && mergedMaterial(first.material);
    if (first === undefined || merged === undefined) return undefined;
    const taken: (MergeableBatch & { names: readonly [number, number] })[] = [];
    for (const batch of batches) {
      if (batch.material !== first.material || batch.batch.count === 0) continue;
      if (!batch.cell.position.equals(first.cell.position)) continue;
      const distant = merged.models.add(batch.distant),
        horizon = merged.models.add(batch.horizon);
      if (distant !== undefined && horizon !== undefined)
        taken.push({ ...batch, names: [distant, horizon] });
    }
    if (taken.length < 2) return undefined;
    taken.sort((a, b) => a.distantError - b.distantError);
    return new MergedPlacements(taken, merged.material, name);
  }

  /** Sets drawn by the merged batch alone now. */
  get joined(): number {
    return this.hidden;
  }

  /**
   * Choose for a view's frame, before three visits the sets or this. The distance is to the
   * bounds of them all, never farther than to any one, so a set joins only once its own batch
   * would be at its distant level. Sets change hands over two updates, drawn both ways in
   * between: what takes over may be held back by a renderer still preparing it, which hides it
   * after this has shown it, and the same plants at the same depth twice look like themselves.
   */
  update(view: MergeView): void {
    if (keepsViewLevels(view.camera)) return;
    const { mesh, members } = this;
    const held = this.drawn > 0 && !mesh.visible;
    const distance = view.focal === undefined ? 0 : this.distanceTo(view.camera);
    const perError = (view.focal ?? 0) / view.error;
    const joins = (index: number, factor: number): boolean =>
      view.focal !== undefined &&
      distance >= (members[index] as Member).distantError * perError * factor;
    let wanted = 0;
    while (wanted < members.length && joins(wanted, wanted < this.hidden ? HYSTERESIS : 1))
      wanted++;
    if (!this.started) {
      // Nothing of either is on screen yet.
      this.started = true;
      this.drawn = wanted;
      this.hidden = wanted;
    } else if (wanted > this.hidden) {
      if (this.drawn >= wanted && !held) this.hidden = wanted;
      else this.drawn = Math.max(this.drawn, wanted);
    } else if (wanted < this.hidden) this.hidden = wanted;
    else if (this.drawn > this.hidden && this.shown(this.hidden, this.drawn))
      this.drawn = this.hidden;

    for (let i = 0; i < members.length; i++) {
      const member = members[i] as Member;
      const hide = i < this.hidden;
      member.cell.visible = !hide;
      if (!hide) continue;
      // Hidden, it is not visited: what it needs to be right when it is shown again.
      if (!joins(i, APPROACH)) member.choose(view.camera);
      else member.ease?.();
    }
    const last = members[this.drawn - 1];
    mesh.visible = last !== undefined;
    if (last === undefined) return;
    mesh.count = last.end;
    if (view.focal === undefined) return;
    const horizonAt = (last.horizonBy * view.focal) / view.horizonError;
    this.atHorizon = distance >= (this.atHorizon ? horizonAt * HYSTERESIS : horizonAt);
    const level = this.levels[this.atHorizon ? 1 : 0];
    if (mesh.sourceGeometry !== level) mesh.geometry = level;
  }

  /** Whether the members from one to another are all on screen for themselves. */
  private shown(from: number, to: number): boolean {
    for (let i = from; i < to; i++) {
      const { cell, draws } = this.members[i] as Member;
      if (!cell.visible || cell.parent?.visible === false || !draws()) return false;
    }
    return true;
  }

  /** From the camera to the sets' bounds, in their frame (see `InstancedDetailSwitch.reach`). */
  private distanceTo(camera: THREE.Camera): number {
    const own = this.mesh.matrixWorld.elements,
      of = this.inverseOf;
    let same = true;
    for (let i = 0; same && i < 16; i++) same = of[i] === own[i];
    if (!same) {
      this.inverse.copy(this.mesh.matrixWorld).invert();
      of.set(own);
    }
    return this.bounds.distanceToPoint(
      eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(this.inverse),
    );
  }
}
