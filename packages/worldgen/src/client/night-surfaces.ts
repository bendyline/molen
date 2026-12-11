/**
 * A placed model's authored night look (`ModelNight`) as geometry the night layers already draw:
 * surfaces become night-window overlay faces that carry an effect instead of window cells, beams
 * become overlay cylinders, and glows a night glow batch. No material, light or draw of its own
 * beyond those layers' one each.
 */
import { createNightGlow, NIGHT_GLOW_STRIDE, nightScheduleIndex } from '@bendyline/molen-client';
import * as THREE from 'three';
import {
  MODEL_NIGHT_EFFECTS,
  MODEL_NIGHT_LIMITS,
  type ModelNight,
  type ModelNightBeam,
  type ModelNightEffect,
  type ModelNightGlow,
  type ModelNightSelect,
  type ModelNightSurface,
} from '../kernel/model-night';

/** The overlay's per-vertex attributes (night-windows.ts). */
const CELL = 'nightCell';
const PANE = 'nightPane';
const TINT = 'nightTint';

/**
 * A pane's kind byte is its schedule row plus this times its effect's code (1 + its index in
 * `MODEL_NIGHT_EFFECTS`); plain windows have code 0.
 */
export const NIGHT_EFFECT_STRIDE = 8;

/** The kind byte of a night surface with `effect`, lit all night. */
export function nightEffectKind(effect: ModelNightEffect): number {
  const code = MODEL_NIGHT_EFFECTS.indexOf(effect) + 1;
  if (code <= 0) throw new Error(`Unknown night effect "${effect}"`);
  return nightScheduleIndex('always') + NIGHT_EFFECT_STRIDE * code;
}

/** Cells round the axis come in multiples of this, so every effect's pattern closes the ring. */
const RING_CELLS = 16;
/** A single cell's coordinate (night-windows.ts ONE_CELL). */
const ONE_CELL = 0.5;
/** Most overlay faces one mesh's surfaces may lay down. */
const MAX_FACES = 400_000;
const COS_60 = 0.5;

const AXES = { x: 0, y: 1, z: 2 } as const;

function linear(color: string): THREE.Color {
  return new THREE.Color(color);
}

function selects(
  select: ModelNightSelect,
  center: THREE.Vector3,
  normal: THREE.Vector3,
  material: string | undefined,
): boolean {
  if (
    select.materials !== undefined &&
    (material === undefined || !select.materials.includes(material))
  )
    return false;
  if (select.box !== undefined) {
    const [min, max] = select.box;
    if (
      center.x < min[0] ||
      center.y < min[1] ||
      center.z < min[2] ||
      center.x > max[0] ||
      center.y > max[1] ||
      center.z > max[2]
    )
      return false;
  }
  if (select.around !== undefined) {
    const { center: c, axis, radius } = select.around;
    const a = AXES[axis];
    const u = (a + 1) % 3,
      v = (a + 2) % 3;
    const du = (center.getComponent(u) as number) - (c[u] as number);
    const dv = (center.getComponent(v) as number) - (c[v] as number);
    const r = Math.hypot(du, dv);
    if (r < radius[0] || r > radius[1]) return false;
  }
  const facing = select.facing;
  if (facing !== undefined) {
    if (facing === 'up' && normal.y < COS_60) return false;
    if (facing === 'down' && normal.y > -COS_60) return false;
    if (facing === 'side' && Math.abs(normal.y) > COS_60) return false;
    if (Array.isArray(facing)) {
      const length = Math.hypot(facing[0], facing[1]) || 1;
      if ((normal.x * facing[0] + normal.z * facing[1]) / length < COS_60) return false;
    }
  }
  return true;
}

/** The frame a chase or screen's cells run in: round an axis, `ring` cells about. */
interface CellFrame {
  axis: 0 | 1 | 2;
  center: THREE.Vector3;
  ring: number;
  up: number;
}

function cellFrame(surface: ModelNightSurface, bounds: THREE.Box3): CellFrame {
  const selections = Array.isArray(surface.select) ? surface.select : [surface.select];
  const [across, up] = surface.cell ?? [8, 8];
  const around = selections.find((s) => s.around !== undefined)?.around;
  let axis: 0 | 1 | 2 = 1;
  const center = new THREE.Vector3();
  let radius: number;
  if (around !== undefined) {
    axis = AXES[around.axis];
    center.fromArray(around.center);
    radius = (around.radius[0] + around.radius[1]) / 2;
  } else {
    const box = selections.find((s) => s.box !== undefined)?.box;
    const extent = box
      ? new THREE.Box3(new THREE.Vector3(...box[0]), new THREE.Vector3(...box[1])).intersect(bounds)
      : bounds;
    const area = extent.isEmpty() ? bounds : extent;
    area.getCenter(center);
    const size = area.getSize(new THREE.Vector3());
    radius = Math.max(size.x, size.z) * 0.4;
  }
  const around2 = Math.max(
    1,
    Math.round((2 * Math.PI * Math.max(radius, 1)) / (across * RING_CELLS)),
  );
  return { axis, center, ring: around2 * RING_CELLS, up: Math.max(up, 0.1) };
}

/** A point's cell in `frame`: [round the axis, along it]. */
function cellOf(frame: CellFrame, p: THREE.Vector3, out: [number, number]): void {
  const a = frame.axis;
  const u = (a + 1) % 3,
    v = (a + 2) % 3;
  const angle = Math.atan2(
    p.getComponent(v) - frame.center.getComponent(v),
    p.getComponent(u) - frame.center.getComponent(u),
  );
  out[0] = ((angle / (2 * Math.PI) + 1) % 1) * frame.ring;
  out[1] = p.getComponent(a) / frame.up;
}

/** A mesh's faces, with the source material name of each group. */
export interface NightSurfaceSource {
  geometry: THREE.BufferGeometry;
  /** The mesh's frame to the model's (night coordinates). */
  toModel: THREE.Matrix4;
  /** Each draw group's source material name, by material index. */
  materialName: (materialIndex: number) => string | undefined;
}

/**
 * Overlay geometry (in the mesh's own frame, night-window attributes) for the `surfaces` that
 * cover any of this mesh's faces, or undefined when none do.
 */
export function createNightSurfaceGeometry(
  source: NightSurfaceSource,
  surfaces: readonly ModelNightSurface[],
): THREE.BufferGeometry | undefined {
  const { geometry, toModel } = source;
  const position = geometry.getAttribute('position');
  if (!position || surfaces.length === 0) return undefined;
  const index = geometry.index;
  const count = index?.count ?? position.count;
  const groups = geometry.groups.length ? geometry.groups : [{ start: 0, count, materialIndex: 0 }];
  // Every vertex in the model's frame, once.
  const model = new Float32Array(position.count * 3);
  const p = new THREE.Vector3();
  const bounds = new THREE.Box3();
  for (let v = 0; v < position.count; v++) {
    p.fromBufferAttribute(position, v).applyMatrix4(toModel);
    model[v * 3] = p.x;
    model[v * 3 + 1] = p.y;
    model[v * 3 + 2] = p.z;
    bounds.expandByPoint(p);
  }
  const positions: number[] = [],
    cells: number[] = [],
    panes: number[] = [],
    tints: number[] = [],
    indices: number[] = [];
  const place = new Int32Array(position.count);
  const a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    c = new THREE.Vector3(),
    centre = new THREE.Vector3(),
    normal = new THREE.Vector3();
  const cell: [number, number] = [0, 0];
  const triangle: [number, number][] = [
    [0, 0],
    [0, 0],
    [0, 0],
  ];
  let faces = 0;
  for (const [s, surface] of surfaces.entries()) {
    const selections = Array.isArray(surface.select) ? surface.select : [surface.select];
    const effect = surface.effect ?? 'wash';
    const kind = nightEffectKind(effect);
    const seed = Math.imul(s + 1, 40503) & 0xffff;
    const color = linear(surface.color);
    const strength = Math.max(0, Math.min(1, surface.strength ?? 0.5));
    const base = Math.max(0, Math.min(1, surface.base ?? 0.35));
    const rise = surface.rise;
    const frame = effect === 'wash' ? undefined : cellFrame(surface, bounds);
    place.fill(-1);
    const push = (v: number, cx: number, cy: number): number => {
      positions.push(position.getX(v), position.getY(v), position.getZ(v));
      cells.push(cx, cy);
      panes.push(seed & 0xff, seed >>> 8, 255, kind);
      const y = model[v * 3 + 1] as number;
      const ramp =
        rise === undefined || rise[1] <= rise[0]
          ? 1
          : base + (1 - base) * Math.max(0, Math.min(1, (y - rise[0]) / (rise[1] - rise[0])));
      const level = strength * ramp;
      tints.push(
        Math.round(Math.min(1, color.r * level) * 255),
        Math.round(Math.min(1, color.g * level) * 255),
        Math.round(Math.min(1, color.b * level) * 255),
        255,
      );
      return positions.length / 3 - 1;
    };
    for (const group of groups) {
      const material = source.materialName(group.materialIndex ?? 0);
      const end = Math.min(count, group.start + group.count);
      for (let i = group.start; i + 2 < end; i += 3) {
        const ia = index ? index.getX(i) : i,
          ib = index ? index.getX(i + 1) : i + 1,
          ic = index ? index.getX(i + 2) : i + 2;
        a.fromArray(model, ia * 3);
        b.fromArray(model, ib * 3);
        c.fromArray(model, ic * 3);
        centre.copy(a).add(b).add(c).divideScalar(3);
        normal.subVectors(c, b).cross(a.clone().sub(b));
        if (normal.lengthSq() === 0) continue;
        normal.normalize();
        if (!selections.some((select) => selects(select, centre, normal, material))) continue;
        if (++faces > MAX_FACES) break;
        if (frame === undefined) {
          for (const v of [ia, ib, ic]) {
            if (place[v] === -1) place[v] = push(v, ONE_CELL, ONE_CELL);
            indices.push(place[v] as number);
          }
          continue;
        }
        // Cells round the axis: a face across the seam takes its own vertices, the near side
        // carried a turn on so the pattern runs on through it.
        const corners = [ia, ib, ic];
        for (const [k, v] of corners.entries()) {
          p.fromArray(model, v * 3);
          cellOf(frame, p, cell);
          (triangle[k] as [number, number])[0] = cell[0];
          (triangle[k] as [number, number])[1] = cell[1];
        }
        const xs = triangle.map((t) => t[0]);
        if (Math.max(...xs) - Math.min(...xs) > frame.ring / 2) {
          for (const [k, v] of corners.entries()) {
            const t = triangle[k] as [number, number];
            indices.push(push(v, t[0] < frame.ring / 2 ? t[0] + frame.ring : t[0], t[1]));
          }
          continue;
        }
        for (const [k, v] of corners.entries()) {
          const t = triangle[k] as [number, number];
          if (place[v] === -1) place[v] = push(v, t[0], t[1]);
          indices.push(place[v] as number);
        }
      }
    }
  }
  if (!indices.length) return undefined;
  return overlayGeometry(positions, cells, panes, tints, indices);
}

function overlayGeometry(
  positions: number[],
  cells: number[],
  panes: number[],
  tints: number[],
  indices: number[],
): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute(CELL, new THREE.Float32BufferAttribute(cells, 2));
  geometry.setAttribute(PANE, new THREE.BufferAttribute(new Uint8Array(panes), 4, true));
  geometry.setAttribute(TINT, new THREE.BufferAttribute(new Uint8Array(tints), 4, true));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return geometry;
}

const BEAM_SIDES = 10;
const BEAM_ROWS = 8;

/**
 * Beams as overlay cylinders (night-window attributes, a steady wash), bright at the lamp and
 * fading to nothing at the top; undefined without beams.
 */
export function createNightBeamGeometry(
  beams: readonly ModelNightBeam[],
): THREE.BufferGeometry | undefined {
  if (beams.length === 0) return undefined;
  const kind = nightEffectKind('wash');
  const positions: number[] = [],
    cells: number[] = [],
    panes: number[] = [],
    tints: number[] = [],
    indices: number[] = [];
  for (const beam of beams.slice(0, MODEL_NIGHT_LIMITS.beams)) {
    const length = Math.max(1, Math.min(MODEL_NIGHT_LIMITS.beamLength, beam.length ?? 3000));
    const [bottom, top] = beam.radius ?? [2, 6];
    const color = linear(beam.color);
    const strength = Math.max(0, Math.min(1, beam.strength ?? 0.6));
    const first = positions.length / 3;
    for (let row = 0; row <= BEAM_ROWS; row++) {
      const t = row / BEAM_ROWS;
      const radius = bottom + (top - bottom) * t;
      const level = strength * (1 - t) ** 2;
      for (let side = 0; side < BEAM_SIDES; side++) {
        const angle = (side / BEAM_SIDES) * Math.PI * 2;
        positions.push(
          beam.from[0] + Math.cos(angle) * radius,
          beam.from[1] + length * t,
          beam.from[2] + Math.sin(angle) * radius,
        );
        cells.push(ONE_CELL, ONE_CELL);
        panes.push(0, 0, 255, kind);
        tints.push(
          Math.round(Math.min(1, color.r * level) * 255),
          Math.round(Math.min(1, color.g * level) * 255),
          Math.round(Math.min(1, color.b * level) * 255),
          255,
        );
      }
    }
    for (let row = 0; row < BEAM_ROWS; row++)
      for (let side = 0; side < BEAM_SIDES; side++) {
        const next = (side + 1) % BEAM_SIDES;
        const a = first + row * BEAM_SIDES + side,
          b = first + row * BEAM_SIDES + next,
          c = first + (row + 1) * BEAM_SIDES + next,
          d = first + (row + 1) * BEAM_SIDES + side;
        // Outward faces, wound counter-clockwise seen from outside.
        indices.push(a, d, c, a, c, b);
      }
  }
  return overlayGeometry(positions, cells, panes, tints, indices);
}

/** Glows as night glow lights (`NIGHT_GLOW_STRIDE` floats each), in the model's frame. */
export function nightGlowLights(glows: readonly ModelNightGlow[]): Float32Array {
  const lights: number[] = [];
  const point = new THREE.Vector3();
  let total = 0;
  for (const glow of glows.slice(0, MODEL_NIGHT_LIMITS.glows)) {
    const color = linear(glow.color);
    const strength = Math.max(0, Math.min(4, glow.strength ?? 1));
    const size = Math.max(0.05, glow.size ?? 1.5);
    const pixels = Math.max(0.5, glow.pixels ?? 1.5);
    const count = glow.kind === 'point' ? 1 : Math.max(1, Math.floor(glow.count ?? 1));
    for (let i = 0; i < count && total < MODEL_NIGHT_LIMITS.points; i++, total++) {
      if (glow.kind === 'point') point.fromArray(glow.at);
      else if (glow.kind === 'line') {
        const to = glow.to ?? glow.at;
        const t = count === 1 ? 0.5 : i / (count - 1);
        point.set(
          glow.at[0] + (to[0] - glow.at[0]) * t,
          glow.at[1] + (to[1] - glow.at[1]) * t,
          glow.at[2] + (to[2] - glow.at[2]) * t,
        );
      } else {
        const angle = (i / count) * Math.PI * 2;
        const r = glow.radius ?? 10;
        const axis = AXES[glow.axis ?? 'y'];
        point.fromArray(glow.at);
        const u = (axis + 1) % 3,
          v = (axis + 2) % 3;
        point.setComponent(u, point.getComponent(u) + Math.cos(angle) * r);
        point.setComponent(v, point.getComponent(v) + Math.sin(angle) * r);
      }
      lights.push(
        point.x,
        point.y,
        point.z,
        size,
        color.r * strength,
        color.g * strength,
        color.b * strength,
        pixels,
      );
    }
  }
  return new Float32Array(lights);
}

/**
 * A placed model's beams and glows, in the model's frame (put it under the placement's
 * transform), or undefined when it has none or the layers to draw them are missing. Its
 * geometry is its own; the materials are borrowed.
 */
export function createModelNightExtras(
  night: ModelNight,
  materials: { windows?: THREE.Material; glow?: THREE.Material },
): THREE.Group | undefined {
  const group = new THREE.Group();
  group.name = 'model-night';
  const beams = materials.windows ? createNightBeamGeometry(night.beams ?? []) : undefined;
  if (beams && materials.windows) {
    const mesh = new THREE.Mesh(beams, materials.windows);
    mesh.name = 'model-night:beams';
    group.add(mesh);
  }
  const lights = materials.glow ? nightGlowLights(night.glows ?? []) : new Float32Array(0);
  if (lights.length >= NIGHT_GLOW_STRIDE && materials.glow)
    group.add(createNightGlow(lights, materials.glow, undefined, 'model-night:glows'));
  if (group.children.length === 0) return undefined;
  group.traverse((object) => {
    object.userData.walkIgnore = true;
    object.userData.shadowCaster = false;
    object.userData.worldgenOwnedGeometry = true;
    object.castShadow = false;
    object.receiveShadow = false;
  });
  return group;
}
