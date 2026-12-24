/**
 * Ghosts of map overrides (`view.overrides.preview`): what an override would put on the map,
 * drawn translucent over the live map before the host commits to it, and the mapped buildings it
 * would clear in red. Nothing on the map changes.
 *
 * An override's real content is generated into the merged tiles of the features layer by worker
 * output, so a ghost cannot be part of them: it is a separate main-thread `THREE.Group` under the
 * stream root that staging and dioramas also use, in world coordinates, built again when the view
 * re-anchors (a new stream root and frame), as `EarthDioramaDirector.update` does. Per ghost:
 * - the rectangle as a faint fill draped on the ground (sampled about every 4 m), a ribbon along
 *   its edge sampled every 2 m and a low wall above the ribbon, so it reads from eye height;
 * - its buildings as prisms from their footprint and height (or floors), its models and scene as
 *   boxes (a model 8 m on a side times its scale, a scene its ground footprint and 6 m tall) or,
 *   given, the host's `silhouette` solids; trees as low-poly cones, other props as small boxes;
 * - `removals` (mapped building ids, from `SiteFit.removes`) as red prisms over the buildings.
 * Each kind of part is one mesh with its own material (five per ghost), so a ghost is five draw
 * calls whatever it holds. Every mesh is `walkIgnore` (never solid to walkers and vehicles: their
 * collision scans the same root), casts and takes no shadow, writes no depth and is transparent.
 * The group is prepared (`renderer.prepareObject`) before it is first shown.
 *
 * Updating is cheap enough for a few times a second: a change of state or opacity only recolors
 * the materials; a change of the override rebuilds plain position buffers, reusing each geometry
 * whose vertex and index counts did not change. While the ground under a ghost has not streamed,
 * missing heights take the mean of the known ones and the ghost drapes itself again every half
 * second until every sample is known.
 *
 * Related: overrides.ts (the public types), earth-view.ts (wiring: `overrides.preview`, the frame
 * loop), dioramas.ts (the same root and re-anchor policy), worldgen-earth's map-overrides.ts
 * (`resolveMapOverride`, the frame every part is laid out in).
 *
 * Gotchas: world +X is east, +Z south, and a compass heading turns clockwise seen from above, so a
 * frame axis at heading h is (cos h, sin h) for x and (-sin h, cos h) for z, as an override's.
 * Model boxes are stand-ins: the preview does not load models.
 */
import {
  type ResolvedMapOverride,
  resolveMapOverride,
} from '@bendyline/molen-worldgen-earth/kernel';
import * as THREE from 'three';
import type {
  EarthOverride,
  EarthOverridePreview,
  EarthOverridePreviewOptions,
  EarthOverridePreviewShape,
} from './overrides';

/** A mapped building to draw as a removal: see {@link EarthOverridePreviewFrame.buildings}. */
export interface EarthPreviewFootprint {
  id: string;
  /** Outer rings, world X/Z. */
  outlines: [x: number, z: number][][];
  /** Meters. */
  height?: number;
  levels?: number;
}

/** What the previews need of a frame of the view. */
export interface EarthOverridePreviewFrame {
  /** The stream root ghosts hang under (world coordinates). */
  root: THREE.Object3D;
  /** World units per Web Mercator meter: the view's frame factor. */
  metersPerUnit: number;
  /** Ground height at world X/Z, undefined until it has streamed. */
  groundHeight(x: number, z: number): number | undefined;
  /** Mapped buildings near world X/Z, for drawing removals. */
  buildings?(x: number, z: number, radius: number): readonly EarthPreviewFootprint[];
  /** Milliseconds, for pacing a retried drape (default `performance.now()`). */
  now?: number;
}

/** How the previews prepare a ghost and report trouble. */
export interface EarthOverridePreviewHost {
  prepareObject?: (
    object: THREE.Object3D,
    signal?: AbortSignal,
    parent?: THREE.Object3D,
  ) => Promise<void>;
  onError?: (error: unknown) => void;
}

const COLORS: Readonly<Record<'ok' | 'blocked' | 'neutral' | 'removal', number>> = {
  ok: 0x2ed3a8,
  blocked: 0xff4a3d,
  neutral: 0xffffff,
  removal: 0xff3b30,
};
/** Each part's opacity before `options.opacity`. */
const OPACITY = { fill: 0.16, ribbon: 0.85, wall: 0.3, solid: 0.38, removal: 0.42 } as const;
/** Meters between drape samples: along the edge, and across the fill. */
const EDGE_STEP = 2;
const FILL_STEP = 4;
const MAX_FILL_CELLS = 32;
/** Meters above the ground: the fill, the ribbon, and the wall's top. */
const FILL_LIFT = 0.12;
const RIBBON_LIFT = 0.18;
const RIBBON_WIDTH = 0.8;
const WALL_HEIGHT = 1.2;
/** Meters a floor counts for, a model box's side, a scene box's height, a default tree and lamp. */
const STOREY = 3.2;
const MODEL_SIDE = 8;
const SCENE_HEIGHT = 6;
const TREE_HEIGHT = 8;
const TREE_CROWN = 5;
const LAMP_HEIGHT = 6;
const SEGMENTS = 16;
/** Milliseconds between drapes while some ground is missing. */
const REDRAPE_MS = 500;
const RENDER_ORDER = 20;

type Part = 'fill' | 'ribbon' | 'wall' | 'solid' | 'removal';
const PARTS: readonly Part[] = ['fill', 'ribbon', 'wall', 'solid', 'removal'];

/**
 * Positions and triangle indices, appended to as a ghost is built. Positions are kept about the
 * ghost's origin (world X/Z run to millions of meters, past what a float32 vertex holds to the
 * centimeter); the group stands at that origin.
 */
class Mesh {
  positions: number[] = [];
  indices: number[] = [];
  constructor(
    private readonly originX: number,
    private readonly originZ: number,
  ) {}
  /** Add a vertex at world X/Z and height `y`; returns its index. */
  vertex(x: number, y: number, z: number): number {
    this.positions.push(x - this.originX, y, z - this.originZ);
    return this.positions.length / 3 - 1;
  }
  quad(a: number, b: number, c: number, d: number): void {
    this.indices.push(a, b, c, a, c, d);
  }
}

function sceneKey(scene: EarthOverride['scene']): string {
  if (scene === undefined) return '';
  // Its data as JSON (which leaves the loader out).
  return JSON.stringify(scene) ?? '';
}

class Ghost implements EarthOverridePreview {
  readonly ready: Promise<void>;
  private settle: () => void = () => {};
  override: EarthOverride;
  private resolved: ResolvedMapOverride;
  private state: 'ok' | 'blocked' | 'neutral' = 'neutral';
  private opacity = 1;
  private removals: readonly string[] = [];
  private silhouette: readonly EarthOverridePreviewShape[] | undefined;
  readonly group: THREE.Group = new THREE.Group();
  private readonly meshes = new Map<
    Part,
    THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>
  >();
  private root: THREE.Object3D | undefined;
  private key = '';
  private builtKey: string | undefined;
  private draped = false;
  private drapedAt = Number.NEGATIVE_INFINITY;
  private prepared = false;
  private preparing = false;
  private shown = false;
  disposed = false;

  constructor(
    override: EarthOverride,
    options: EarthOverridePreviewOptions,
    private readonly host: EarthOverridePreviewHost,
    private readonly release: (ghost: Ghost) => void,
  ) {
    this.ready = new Promise<void>((resolve) => {
      this.settle = resolve;
    });
    this.override = override;
    this.resolved = resolveMapOverride(override);
    this.group.name = `override-preview:${override.id}`;
    this.group.userData.walkIgnore = true;
    this.group.visible = false;
    for (const part of PARTS) {
      const material = new THREE.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        // Drawn over what it lies on or wraps: the ground, the buildings it marks.
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
      mesh.name = `override-preview:${part}`;
      mesh.userData.walkIgnore = true;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      mesh.renderOrder = RENDER_ORDER;
      mesh.visible = false;
      this.meshes.set(part, mesh);
      this.group.add(mesh);
    }
    this.apply(options);
    this.key = this.geometryKey();
  }

  private apply(options: EarthOverridePreviewOptions): void {
    if (options.state !== undefined) this.state = options.state;
    if (options.opacity !== undefined)
      this.opacity = Number.isFinite(options.opacity)
        ? Math.max(0, Math.min(1, options.opacity))
        : 1;
    if (options.removals !== undefined) this.removals = [...options.removals];
    if (options.silhouette !== undefined) this.silhouette = [...options.silhouette];
    for (const part of PARTS) {
      const material = this.meshes.get(part)?.material;
      if (material === undefined) continue;
      material.color.setHex(part === 'removal' ? COLORS.removal : COLORS[this.state]);
      material.opacity = OPACITY[part] * this.opacity;
    }
  }

  private geometryKey(): string {
    return `${this.resolved.hash}|${sceneKey(this.override.scene)}|${this.removals.join(',')}|${
      JSON.stringify(this.silhouette ?? null) ?? ''
    }`;
  }

  update(override?: EarthOverride, options: EarthOverridePreviewOptions = {}): void {
    if (this.disposed) return;
    // Checked first: an invalid one changes nothing.
    const resolved = override !== undefined ? resolveMapOverride(override) : this.resolved;
    if (override !== undefined) {
      this.override = override;
      this.resolved = resolved;
      this.group.name = `override-preview:${override.id}`;
    }
    this.apply(options);
    this.key = this.geometryKey();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.group.removeFromParent();
    for (const mesh of this.meshes.values()) {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    this.root = undefined;
    this.release(this);
    this.settle();
  }

  /** Hide it while the view has no frame (a re-anchor). */
  detach(): void {
    this.group.removeFromParent();
    this.root = undefined;
  }

  frame(frame: EarthOverridePreviewFrame): void {
    if (this.disposed) return;
    if (this.root !== frame.root) {
      this.group.removeFromParent();
      this.root = frame.root;
      frame.root.add(this.group);
      // A new frame: everything moves.
      this.builtKey = undefined;
    }
    const now = frame.now ?? performance.now();
    if (this.builtKey !== this.key || (!this.draped && now - this.drapedAt >= REDRAPE_MS)) {
      this.drapedAt = now;
      this.builtKey = this.key;
      this.build(frame);
    }
    if (this.shown && !this.prepared && !this.preparing) this.prepare();
    this.group.visible = this.shown && this.prepared;
  }

  private prepare(): void {
    const prepare = this.host.prepareObject;
    if (prepare === undefined) {
      this.prepared = true;
      this.settle();
      return;
    }
    this.preparing = true;
    const parent = this.root;
    prepare(this.group, undefined, parent)
      .catch((error: unknown) => {
        if (!this.disposed) this.host.onError?.(error);
      })
      .finally(() => {
        this.preparing = false;
        if (this.disposed) return;
        this.prepared = true;
        this.group.visible = this.shown;
        this.settle();
      });
  }

  /** Lay every part out in world coordinates over the ground as it is now. */
  private build(frame: EarthOverridePreviewFrame): void {
    const resolved = this.resolved;
    const k = frame.metersPerUnit;
    // Override frame meters to world X/Z.
    const place = (x: number, z: number): [number, number] => [
      (resolved.origin[0] + resolved.axisX[0] * x + resolved.axisZ[0] * z) * k,
      (resolved.origin[1] + resolved.axisX[1] * x + resolved.axisZ[1] * z) * k,
    ];
    // World meters per frame meter (the axes are mercator meters per frame meter).
    const scale = Math.hypot(resolved.axisX[0], resolved.axisX[1]) * k;
    const heights: (number | undefined)[] = [];
    const sample = (x: number, z: number): number => {
      heights.push(frame.groundHeight(x, z));
      return heights.length - 1;
    };
    const [originX, originZ] = place(0, 0);
    this.group.position.set(originX, 0, originZ);
    const meshes = new Map<Part, Mesh>(PARTS.map((part) => [part, new Mesh(originX, originZ)]));
    const mesh = (part: Part): Mesh => meshes.get(part) as Mesh;
    // Vertices whose height is a ground sample plus a lift, resolved once every sample is in.
    const lifted: { part: Part; vertex: number; sample: number; lift: number }[] = [];
    const draped = (part: Part, x: number, z: number, lift: number): number => {
      const vertex = mesh(part).vertex(x, 0, z);
      lifted.push({ part, vertex, sample: sample(x, z), lift });
      return vertex;
    };

    // Half the override's extents: what a scene without a footprint stands on.
    const [hx, hz] = resolved.half;
    for (const part of resolved.parts) {
      const corridor = resolved.parts.length > 1 || part.ring.length > 4;
      const [wide, deep] = part.half;
      // The part's own frame, meters, to world X/Z.
      const on = (x: number, z: number): [number, number] => [
        (part.origin[0] + part.axisX[0] * x + part.axisZ[0] * z) * k,
        (part.origin[1] + part.axisX[1] * x + part.axisZ[1] * z) * k,
      ];
      // The fill.
      const cellsX = Math.max(1, Math.min(MAX_FILL_CELLS, Math.ceil((wide * 2) / FILL_STEP)));
      const cellsZ = Math.max(1, Math.min(MAX_FILL_CELLS, Math.ceil((deep * 2) / FILL_STEP)));
      const grid: number[] = [];
      for (let j = 0; j <= cellsZ; j++)
        for (let i = 0; i <= cellsX; i++) {
          const [x, z] = on(-wide + (2 * wide * i) / cellsX, -deep + (2 * deep * j) / cellsZ);
          grid.push(draped('fill', x, z, FILL_LIFT));
        }
      for (let j = 0; j < cellsZ; j++)
        for (let i = 0; i < cellsX; i++) {
          const at = j * (cellsX + 1) + i;
          mesh('fill').quad(
            grid[at] as number,
            grid[at + 1] as number,
            grid[at + cellsX + 2] as number,
            grid[at + cellsX + 1] as number,
          );
        }
      // The edge: a ribbon inside it and a low wall above it.
      const corners: [number, number][] = [
        [-wide, -deep],
        [wide, -deep],
        [wide, deep],
        [-wide, deep],
      ];
      for (let c = 0; c < 4; c++) {
        // The segments of a corridor run into each other: only their long sides are its edge.
        if (corridor && c % 2 === 0) continue;
        const [ax, az] = corners[c] as [number, number];
        const [bx, bz] = corners[(c + 1) % 4] as [number, number];
        const length = Math.hypot(bx - ax, bz - az);
        const steps = Math.max(1, Math.ceil(length / EDGE_STEP));
        // The corners run clockwise seen from above (+x east, +z south), so (-dz, dx) points in.
        const inward = Math.min(RIBBON_WIDTH, wide, deep);
        const nx = -(bz - az) / length;
        const nz = (bx - ax) / length;
        let previous: [number, number, number, number] | undefined;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const px = ax + (bx - ax) * t;
          const pz = az + (bz - az) * t;
          const ix = px + nx * inward;
          const iz = pz + nz * inward;
          const [ex, ez] = on(px, pz);
          const [jx, jz] = on(ix, iz);
          const outer = draped('ribbon', ex, ez, RIBBON_LIFT);
          const inner = draped('ribbon', jx, jz, RIBBON_LIFT);
          const low = draped('wall', ex, ez, RIBBON_LIFT);
          const high = draped('wall', ex, ez, WALL_HEIGHT);
          if (previous !== undefined) {
            mesh('ribbon').quad(previous[0], outer, inner, previous[1]);
            mesh('wall').quad(previous[2], low, high, previous[3]);
          }
          previous = [outer, inner, low, high];
        }
      }
    }

    // Solids stand on the lowest ground under their footprint.
    interface Solid {
      part: Part;
      ring: [number, number][];
      samples: number[];
      bottom: number;
      top: number;
    }
    const solids: Solid[] = [];
    const prism = (part: Part, ring: [number, number][], bottom: number, top: number): void => {
      if (ring.length < 3 || !(top > bottom)) return;
      solids.push({ part, ring, samples: ring.map(([x, z]) => sample(x, z)), bottom, top });
    };
    interface Shape {
      /** Shape-local (a along the heading's x, b up, c along its z) to world, about `center`. */
      center: [number, number];
      heading: number;
      /** Height of the shape's middle above the ground at `center`. */
      middle: number;
      points: [number, number, number][];
      faces: number[];
      sample: number;
    }
    const shapes: Shape[] = [];
    const box = (
      center: [number, number],
      heading: number,
      size: readonly [number, number, number],
      middle: number,
    ): void => {
      const [sx, sy, sz] = [size[0] / 2, size[1] / 2, size[2] / 2];
      const points: [number, number, number][] = [];
      for (const b of [-sy, sy])
        for (const [a, c] of [
          [-sx, -sz],
          [sx, -sz],
          [sx, sz],
          [-sx, sz],
        ] as const)
          points.push([a, b, c]);
      const faces = [
        0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6, 0, 4, 5, 0, 5, 1, 1, 5, 6, 1, 6, 2, 2, 6, 7, 2, 7, 3, 3,
        7, 4, 3, 4, 0,
      ];
      shapes.push({ center, heading, middle, points, faces, sample: sample(center[0], center[1]) });
    };
    const cylinder = (
      center: [number, number],
      heading: number,
      size: readonly [number, number, number],
      axis: 'x' | 'y' | 'z',
      middle: number,
      topScale = 1,
    ): void => {
      const [sx, sy, sz] = [size[0] / 2, size[1] / 2, size[2] / 2];
      const points: [number, number, number][] = [];
      const ends = [-1, 1];
      for (const end of ends)
        for (let i = 0; i < SEGMENTS; i++) {
          const angle = (i / SEGMENTS) * Math.PI * 2;
          const r = end > 0 ? topScale : 1;
          const p = Math.cos(angle) * r;
          const q = Math.sin(angle) * r;
          points.push(
            axis === 'y'
              ? [p * sx, end * sy, q * sz]
              : axis === 'x'
                ? [end * sx, p * sy, q * sz]
                : [p * sx, q * sy, end * sz],
          );
        }
      // Centers of the caps.
      const caps = points.length;
      points.push(axis === 'y' ? [0, -sy, 0] : axis === 'x' ? [-sx, 0, 0] : [0, 0, -sz]);
      points.push(axis === 'y' ? [0, sy, 0] : axis === 'x' ? [sx, 0, 0] : [0, 0, sz]);
      const faces: number[] = [];
      for (let i = 0; i < SEGMENTS; i++) {
        const j = (i + 1) % SEGMENTS;
        faces.push(i, j, SEGMENTS + j, i, SEGMENTS + j, SEGMENTS + i);
        faces.push(caps, j, i, caps + 1, SEGMENTS + i, SEGMENTS + j);
      }
      shapes.push({ center, heading, middle, points, faces, sample: sample(center[0], center[1]) });
    };

    for (const building of resolved.buildings) {
      const ring = building.ring.map(([x, z]): [number, number] => [x * k, z * k]);
      const top = building.height ?? (building.levels ?? 1) * STOREY;
      prism('solid', ring, building.minHeight ?? 0, top);
    }
    const silhouette = this.silhouette;
    if (silhouette !== undefined) {
      for (const shape of silhouette) {
        const center = place(shape.center[0], shape.center[2]);
        const heading = resolved.heading + (shape.heading ?? 0);
        const size: [number, number, number] = [
          shape.size[0] * scale,
          shape.size[1],
          shape.size[2] * scale,
        ];
        if (shape.shape === 'cylinder')
          cylinder(center, heading, size, shape.axis ?? 'y', shape.center[1]);
        else box(center, heading, size, shape.center[1]);
      }
    } else {
      const declared = this.override.models ?? [];
      for (const model of declared) {
        const factor =
          model.scale === undefined
            ? [1, 1, 1]
            : typeof model.scale === 'number'
              ? [model.scale, model.scale, model.scale]
              : model.scale;
        const size: [number, number, number] = [
          MODEL_SIDE * (factor[0] ?? 1) * scale,
          MODEL_SIDE * (factor[1] ?? 1),
          MODEL_SIDE * (factor[2] ?? 1) * scale,
        ];
        box(
          place(model.position[0], model.position[1]),
          resolved.heading + (model.heading ?? 0),
          size,
          (model.elevation ?? 0) + size[1] / 2,
        );
      }
      const scene = this.override.scene;
      if (scene !== undefined) {
        const [fx, fz] = scene.groundFootprint ?? [hx, hz];
        const at = scene.position ?? [0, 0];
        box(
          place(at[0], at[1]),
          // A diorama's yaw turns the other way round from a compass heading.
          resolved.heading - (scene.yaw ?? 0),
          [fx * 2 * scale, SCENE_HEIGHT, fz * 2 * scale],
          SCENE_HEIGHT / 2,
        );
      }
    }
    for (const prop of resolved.props) {
      const center: [number, number] = [prop.point[0] * k, prop.point[1] * k];
      // `rotation` is the three.js sense: the compass heading turned the other way.
      const heading = -prop.rotation;
      if (prop.poiClass === 'tree') {
        const height = prop.height ?? TREE_HEIGHT;
        const crown = prop.crownDiameter ?? TREE_CROWN;
        box(center, heading, [0.35, height * 0.35, 0.35], height * 0.175);
        cylinder(center, heading, [crown, height * 0.7, crown], 'y', height * 0.65, 0.04);
      } else if (prop.poiClass === 'street_lamp') {
        const height = prop.height ?? LAMP_HEIGHT;
        box(center, heading, [0.25, height, 0.25], height / 2);
      } else box(center, heading, [1.2, 0.9, 0.6], 0.45);
    }
    // Boards: the panel as a thin slab where it hangs, on its clearance.
    for (const board of resolved.boards) {
      const spec = JSON.parse(board.spec) as { width: number; height: number; clearance: number };
      const center: [number, number] = [board.point[0] * k, board.point[1] * k];
      box(
        center,
        -board.rotation,
        [spec.width, spec.height, 0.15],
        spec.clearance + spec.height / 2,
      );
    }

    // Removals: the mapped buildings the override would clear, slightly larger than they stand.
    if (this.removals.length > 0 && frame.buildings !== undefined) {
      const [cx, cz] = place(0, 0);
      const reach = Math.hypot(hx, hz) * scale + 60;
      const wanted = new Set(this.removals);
      for (const footprint of frame.buildings(cx, cz, reach)) {
        if (!wanted.has(footprint.id)) continue;
        const height =
          footprint.height ?? (footprint.levels !== undefined ? footprint.levels * STOREY : 10);
        for (const outline of footprint.outlines) {
          if (outline.length < 3) continue;
          let mx = 0;
          let mz = 0;
          for (const [x, z] of outline) {
            mx += x;
            mz += z;
          }
          mx /= outline.length;
          mz /= outline.length;
          const grown = outline.map(([x, z]): [number, number] => {
            const d = Math.hypot(x - mx, z - mz);
            return d > 1e-6 ? [x + ((x - mx) / d) * 0.3, z + ((z - mz) / d) * 0.3] : [x, z];
          });
          prism('removal', grown, -0.3, height + 0.4);
        }
      }
    }

    // Heights: missing ones take the mean of those known; with none known yet, nothing shows.
    const known = heights.filter((height): height is number => height !== undefined);
    this.draped = known.length === heights.length;
    if (known.length === 0) {
      this.shown = false;
      for (const part of PARTS) {
        const target = this.meshes.get(part);
        if (target !== undefined) target.visible = false;
      }
      return;
    }
    const fallback = known.reduce((sum, height) => sum + height, 0) / known.length;
    const ground = (index: number): number => heights[index] ?? fallback;
    for (const { part, vertex, sample: at, lift } of lifted)
      (meshes.get(part) as Mesh).positions[vertex * 3 + 1] = ground(at) + lift;
    for (const solid of solids) {
      const base = Math.min(...solid.samples.map(ground));
      const target = mesh(solid.part);
      const lows = solid.ring.map(([x, z]) => target.vertex(x, base + solid.bottom, z));
      const highs = solid.ring.map(([x, z]) => target.vertex(x, base + solid.top, z));
      for (let i = 0; i < solid.ring.length; i++) {
        const j = (i + 1) % solid.ring.length;
        target.quad(lows[i] as number, lows[j] as number, highs[j] as number, highs[i] as number);
      }
      const contour = solid.ring.map(([x, z]) => new THREE.Vector2(x, z));
      for (const face of THREE.ShapeUtils.triangulateShape(contour, []))
        target.indices.push(
          highs[face[0] as number] as number,
          highs[face[1] as number] as number,
          highs[face[2] as number] as number,
        );
    }
    for (const shape of shapes) {
      const target = mesh('solid');
      const c = Math.cos(shape.heading);
      const s = Math.sin(shape.heading);
      const y = ground(shape.sample) + shape.middle;
      const base = target.positions.length / 3;
      for (const [a, b, d] of shape.points)
        target.vertex(shape.center[0] + a * c - d * s, y + b, shape.center[1] + a * s + d * c);
      for (const index of shape.faces) target.indices.push(base + index);
    }
    for (const part of PARTS) this.write(part, mesh(part));
    this.shown = true;
  }

  /** Put a part's buffers on its mesh, reusing the geometry when its counts did not change. */
  private write(part: Part, built: Mesh): void {
    const target = this.meshes.get(part);
    if (target === undefined) return;
    const empty = built.indices.length === 0;
    target.visible = !empty;
    const geometry = target.geometry;
    const position = geometry.getAttribute('position') as THREE.BufferAttribute | undefined;
    const index = geometry.getIndex();
    if (
      position !== undefined &&
      index !== null &&
      position.count * 3 === built.positions.length &&
      index.count === built.indices.length
    ) {
      (position.array as Float32Array).set(built.positions);
      position.needsUpdate = true;
      (index.array as Uint32Array).set(built.indices);
      index.needsUpdate = true;
    } else {
      const next = new THREE.BufferGeometry();
      next.setAttribute(
        'position',
        new THREE.BufferAttribute(new Float32Array(built.positions), 3),
      );
      next.setIndex(new THREE.BufferAttribute(new Uint32Array(built.indices), 1));
      target.geometry = next;
      geometry.dispose();
    }
    target.geometry.computeBoundingSphere();
    target.geometry.computeBoundingBox();
  }
}

/** Every ghost of a view, kept across re-anchors: see the module comment. */
export class EarthOverridePreviews {
  private readonly ghosts = new Set<Ghost>();
  private disposed = false;

  constructor(private readonly host: EarthOverridePreviewHost = {}) {}

  /** A new ghost of `override`; throws when it is invalid. */
  create(override: EarthOverride, options: EarthOverridePreviewOptions = {}): EarthOverridePreview {
    if (this.disposed) throw new Error('Earth override previews are disposed');
    const ghost = new Ghost(override, options, this.host, (gone) => this.ghosts.delete(gone));
    this.ghosts.add(ghost);
    return ghost;
  }

  /** Lay the ghosts out in this frame of the view (each frame); undefined hides them. */
  update(frame: EarthOverridePreviewFrame | undefined): void {
    for (const ghost of this.ghosts) {
      if (frame === undefined) ghost.detach();
      else ghost.frame(frame);
    }
  }

  /** Ghosts not yet disposed. */
  get size(): number {
    return this.ghosts.size;
  }

  dispose(): void {
    this.disposed = true;
    for (const ghost of [...this.ghosts]) ghost.dispose();
  }
}
