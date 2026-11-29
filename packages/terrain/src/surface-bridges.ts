/** Lightweight inferred bridge decks. Source bridge flags, never water overlap, select spans. */
import * as THREE from 'three';
import { bridgeDeckHeightFn } from './bridge-profile';
import { sampleTerrainLine, type TerrainSurfaceMeshBuilder } from './linear-features';
import type { TerrainSemanticPoint } from './semantic-types';
import type { SurfaceRoad } from './surface-network';

/** Unbroken stretches of sections marked `clear`, as [start, end] distances along the road. */
function runsOf(
  sections: readonly { start: number; end: number; clear: boolean }[],
): [number, number][] {
  const runs: [number, number][] = [];
  for (const section of sections) {
    if (!section.clear) continue;
    const last = runs.at(-1);
    if (last !== undefined && Math.abs(last[1] - section.start) < 1e-6) last[1] = section.end;
    else runs.push([section.start, section.end]);
  }
  return runs;
}

/**
 * Distances from `start` to `end` to draw a straight piece between: every path vertex in
 * between (so a piece never cuts a bend) and pieces at most `step` meters long.
 */
function stations(
  distances: readonly number[],
  start: number,
  end: number,
  step: number,
): number[] {
  const breaks = [start, ...distances.filter((d) => d > start && d < end), end];
  const out = [start];
  for (let i = 1; i < breaks.length; i++) {
    const a = breaks[i - 1] as number,
      b = breaks[i] as number;
    const pieces = Math.max(1, Math.ceil((b - a) / step - 1e-9));
    for (let k = 1; k <= pieces; k++) out.push(k === pieces ? b : a + ((b - a) * k) / pieces);
  }
  return out;
}

/** A tile fragment cannot establish the elevation of an entire bridge. Use a bank-to-bank
 * profile for complete spans and deterministic terrain clearance at clipped ends. Hosts
 * with surveyed heights can supply deckElevation (absolute world Y). */
export function bridgeDeckProfile(
  road: SurfaceRoad,
  builder: TerrainSurfaceMeshBuilder,
  groundEnds: ReadonlySet<string> = new Set(),
): (x: number, z: number) => number {
  const { context } = builder;
  const connects = ([x, z]: TerrainSemanticPoint): boolean =>
    groundEnds.has(`${Math.round(x * 10)}/${Math.round(z * 10)}`);
  const a = road.path.points[0] as TerrainSemanticPoint,
    b = road.path.points.at(-1) as TerrainSemanticPoint;
  return bridgeDeckHeightFn(
    road.path,
    // The rendered ground, which the land cover beside the road is draped on: an approach that
    // follows it then lies exactly on the drape, as any road on the ground does.
    (x, z) => builder.groundHeight(x, z),
    {
      ...(road.feature.deckElevation !== undefined
        ? { deckElevation: road.feature.deckElevation }
        : {}),
      clearance: road.kind === 'path' ? 3 : 6,
      approachLift: road.feature.bridge ? road.elevation - 4 : road.elevation,
      groundApproach: !road.feature.bridge,
      approachProfile: road.feature.bridgeApproachProfile?.map((sample) => ({
        ...sample,
        point: [sample.point[0] * context.tileSize, sample.point[1] * context.tileSize],
      })),
      connects: [connects(a), connects(b)],
      bounds: [0, 0, context.tileSize, context.tileSize],
      connections: (road.feature.bridgeConnections ?? []).map((connection) => ({
        point: [
          connection.point[0] * context.tileSize,
          connection.point[1] * context.tileSize,
        ] as TerrainSemanticPoint,
        elevation: connection.elevation,
        radius: connection.radius,
      })),
    },
  );
}

/** How deep a bridge's slab reaches below its surface, meters. */
export function bridgeDeckDepth(road: SurfaceRoad): number {
  return road.kind === 'path' ? 0.45 : 1.1;
}

/** Half the width of a bridge's slab, barriers included, for a road with `shoulder` meters. */
export function bridgeDeckHalfWidth(road: SurfaceRoad, shoulder = 0.2): number {
  return road.width / 2 + shoulder + 0.2;
}

/** Half the width between a raised approach's retaining walls, for a road with `shoulder` meters. */
function approachWallHalfWidth(road: SurfaceRoad, shoulder: number): number {
  return Math.max(0.3, road.width / 2 + shoulder - 0.05);
}

/** The parapet along the top of a tall retaining wall: a rail beside a footpath, else concrete. */
function approachGuard(road: SurfaceRoad): { width: number; height: number } {
  return road.kind === 'path' ? { width: 0.1, height: 1.1 } : { width: 0.3, height: 0.9 };
}

/**
 * Half the width of a raised approach's retaining volume with its parapets, for a road with
 * `shoulder` meters: everything under the ramp, down to the ground, is solid.
 */
export function approachSupportHalfWidth(road: SurfaceRoad, shoulder = 0): number {
  return approachWallHalfWidth(road, shoulder) + approachGuard(road).width;
}

export function appendBridgeStructure(
  builder: TerrainSurfaceMeshBuilder,
  road: SurfaceRoad,
  heightAt: (x: number, z: number) => number,
  sampleSpacing = 6,
  options: {
    shoulder?: number;
    /** Whether the barrier opens at a point (`dx`, `dz`: the deck's direction there). */
    covered?: (x: number, z: number, dx: number, dz: number) => boolean;
    supportBlocked?: (x: number, z: number) => boolean;
  } = {},
): void {
  // A sub-metre map/model endpoint discrepancy leaves a connector strip, not an
  // independent bridge. Its road surface still joins the authored deck, but a
  // full-width inferred pier or tall parapet would protrude into the landmark.
  if (road.path.length < 2 && road.feature.bridgeConnections?.length) return;
  const concrete = new THREE.Color('#9b9c94');
  const rail = new THREE.Color('#bfc1b8');
  const thickness = bridgeDeckDepth(road);
  const width = bridgeDeckHalfWidth(road, options.shoulder) * 2;
  const point = (d: number, offset: number, y: number): [number, number, number] => {
    const p = sampleTerrainLine(road.path, d, offset);
    return [p.x, heightAt(p.x, p.z) + y, p.z];
  };
  const prism = (
    d0: number,
    d1: number,
    offset: number,
    w: number,
    bottom: number,
    top: number,
    color: THREE.Color,
    cover = true,
    capStart = d0 === 0,
    capEnd = d1 === road.path.length,
  ): void => {
    const a = point(d0, offset - w / 2, bottom),
      b = point(d1, offset - w / 2, bottom);
    const c = point(d1, offset + w / 2, bottom),
      d = point(d0, offset + w / 2, bottom);
    const e = point(d0, offset - w / 2, top),
      f = point(d1, offset - w / 2, top);
    const g = point(d1, offset + w / 2, top),
      h = point(d0, offset + w / 2, top);
    const faces = [
      [a, b, c, d],
      [a, e, f, b],
      [d, c, g, h],
    ];
    if (capStart) faces.push([a, d, h, e]);
    if (capEnd) faces.push([b, f, g, c]);
    if (cover) faces.push([e, h, g, f]);
    for (const face of faces) builder.face(face, color);
  };
  // Preserve mapped bends and sample vertical approaches at the road mesh resolution.
  for (let i = 1; i < road.path.distances.length; i++) {
    const start = road.path.distances[i - 1] as number,
      end = road.path.distances[i] as number;
    for (let d = start; d < end; d += sampleSpacing) {
      const next = Math.min(end, d + sampleSpacing);
      // Asphalt and shoulders are the slab's top. A second interpolated top face
      // can poke through the road where an approach profile curves vertically.
      prism(d, next, 0, width, -thickness, -0.06, concrete, false);
    }
  }
  // Barriers sit outside the paved shoulder and stop where a ramp's pavement opens into the
  // deck. Short samples (2 m) keep the merge opening close to the actual gore; each unbroken
  // stretch is then drawn as one barrier, cut at the road's bends and every `sampleSpacing`
  // meters like the deck. A prism per 2 m sample made barriers nine-tenths of a bridge's
  // vertices: in Seattle, half the geometry of every tile it crossed.
  for (const sign of [-1, 1]) {
    const offset = sign * (width / 2 - 0.15);
    const sections: { start: number; end: number; clear: boolean }[] = [];
    for (let i = 1; i < road.path.distances.length; i++) {
      const start = road.path.distances[i - 1] as number,
        end = road.path.distances[i] as number;
      for (let d = start; d < end; d += 2) {
        const next = Math.min(end, d + 2);
        sections.push({
          start: d,
          end: next,
          clear: ![d, (d + next) / 2, next].some((station) => {
            const p = sampleTerrainLine(road.path, station, offset);
            return options.covered?.(p.x, p.z, p.dx, p.dz);
          }),
        });
      }
    }
    for (const [start, end] of runsOf(sections)) {
      const cuts = stations(road.path.distances, start, end, sampleSpacing);
      for (let k = 1; k < cuts.length; k++)
        prism(
          cuts[k - 1] as number,
          cuts[k] as number,
          offset,
          0.3,
          0,
          road.kind === 'rail' ? 0.55 : 1.1,
          rail,
          true,
          k === 1,
          k === cuts.length - 1,
        );
    }
  }
  // Anchor piers to a world-coordinate grid, keeping their phase through clipped tiles.
  const spacing = road.kind === 'path' ? 32 : 64;
  for (let i = 1; i < road.path.points.length; i++) {
    const a = road.path.points[i - 1] as TerrainSemanticPoint,
      b = road.path.points[i] as TerrainSemanticPoint;
    const axis = Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]) ? 0 : 1;
    const origin = builder.context.origin[axis];
    const lo = Math.min(a[axis], b[axis]) + origin,
      hi = Math.max(a[axis], b[axis]) + origin;
    for (let v = Math.ceil(lo / spacing) * spacing; v < hi; v += spacing) {
      const t = (v - origin - a[axis]) / (b[axis] - a[axis]);
      const x = a[0] + (b[0] - a[0]) * t,
        z = a[1] + (b[1] - a[1]) * t;
      if (options.supportBlocked?.(x, z)) continue;
      const y =
        builder.context.heightfield.sampleHeight(
          builder.context.origin[0] + x,
          builder.context.origin[1] + z,
        ) - 1;
      const top = heightAt(x, z) - thickness;
      if (top <= y) continue;
      const half = road.kind === 'path' ? 0.65 : 1.25;
      const base: [number, number, number][] = [
        [x - half, y, z - half],
        [x + half, y, z - half],
        [x + half, y, z + half],
        [x - half, y, z + half],
      ];
      for (let j = 0; j < 4; j++) {
        const p = base[j] as [number, number, number],
          q = base[(j + 1) % 4] as [number, number, number];
        builder.face([p, q, [q[0], top, q[2]], [p[0], top, p[2]]], concrete);
      }
    }
  }
}

/** Meters a retaining wall stands before the ramp on it gets a parapet. */
const PARAPET_FROM = 1;
/** Longest straight piece of a parapet run, meters (the bridge deck's detailed spacing). */
const PARAPET_PIECE = 6;

/**
 * A lifted ground approach needs a retaining volume, not a road floating above its bank, and
 * where that wall is tall enough to fall from, a parapet along its top: 0.9 m of concrete
 * beside a road, a 1.1 m rail beside a footpath. `parapet.covered` opens it where another
 * carriageway or a footpath joins at the same height.
 */
export function appendBridgeApproachSupport(
  builder: TerrainSurfaceMeshBuilder,
  road: SurfaceRoad,
  heightAt: (x: number, z: number) => number,
  sampleSpacing = 2,
  shoulder = 0,
  parapet?: { covered?: (x: number, z: number, dx: number, dz: number) => boolean },
): void {
  const stone = new THREE.Color('#aaa79c');
  const rail = new THREE.Color('#bfc1b8');
  const halfWidth = approachWallHalfWidth(road, shoulder);
  const guard = approachGuard(road);
  /**
   * Where each side has a parapet, found per sample. Each unbroken stretch is drawn afterwards as
   * one rail, in pieces of up to PARAPET_PIECE meters (a piece per 2 m sample made parapets most
   * of a ramp's vertices).
   */
  const guarded: { start: number; end: number; clear: boolean }[][] = [[], []];
  const support = (
    distance: number,
    offset: number,
  ): [[number, number, number], [number, number, number]] => {
    const p = sampleTerrainLine(road.path, distance, offset);
    const ground = builder.context.heightfield.sampleHeight(
      builder.context.origin[0] + p.x,
      builder.context.origin[1] + p.z,
    );
    const soffit = heightAt(p.x, p.z) - 0.08;
    // Collapse the uphill wall so an end cap cannot rise through the carriageway.
    return [
      [p.x, Math.min(ground - 0.15, soffit), p.z],
      [p.x, soffit, p.z],
    ];
  };
  for (let i = 1; i < road.path.distances.length; i++) {
    const start = road.path.distances[i - 1] as number,
      end = road.path.distances[i] as number;
    for (let d = start; d < end; d += sampleSpacing) {
      const next = Math.min(end, d + sampleSpacing);
      const [a, A] = support(d, -halfWidth),
        [b, B] = support(next, -halfWidth),
        [c, C] = support(next, halfWidth),
        [e, E] = support(d, halfWidth);
      if (Math.max(A[1] - a[1], B[1] - b[1], C[1] - c[1], E[1] - e[1]) < 0.6) continue;
      // Pavement supplies the top. Do not duplicate internal end faces at every sample:
      // opposite coplanar normals made the retaining walls stripe at their seams.
      for (const face of [
        [a, A, B, b],
        [e, c, C, E],
      ])
        builder.face(face, stone);
      if (d === 0) builder.face([a, e, E, A], stone);
      if (next === road.path.length) builder.face([b, B, C, c], stone);
      if (!parapet) continue;
      // Each side on its own: a ramp cut into a slope has a wall on its downhill side only.
      for (const [side, sign, low0, low1, top0, top1] of [
        [0, -1, a, b, A, B],
        [1, 1, e, c, E, C],
      ] as const) {
        const tall = Math.min(top0[1] - low0[1], top1[1] - low1[1]) >= PARAPET_FROM;
        const outer = sign * (halfWidth + guard.width);
        const open =
          !tall ||
          [d, (d + next) / 2, next].some((station) => {
            const p = sampleTerrainLine(road.path, station, outer);
            return parapet.covered?.(p.x, p.z, p.dx, p.dz) === true;
          });
        guarded[side]?.push({ start: d, end: next, clear: !open });
      }
    }
  }
  if (!parapet) return;
  const at = (station: number, offset: number, lift: number): [number, number, number] => {
    const p = sampleTerrainLine(road.path, station, offset);
    return [p.x, heightAt(p.x, p.z) + lift, p.z];
  };
  for (const [side, sign] of [
    [0, -1],
    [1, 1],
  ] as const) {
    const inner = sign * halfWidth,
      outer = sign * (halfWidth + guard.width);
    for (const [start, end] of runsOf(guarded[side] ?? [])) {
      const cuts = stations(
        road.path.distances,
        start,
        end,
        Math.max(sampleSpacing, PARAPET_PIECE),
      );
      for (let k = 1; k < cuts.length; k++) {
        const d = cuts[k - 1] as number,
          next = cuts[k] as number;
        const i0 = at(d, inner, -0.08),
          i1 = at(next, inner, -0.08),
          o0 = at(d, outer, -0.08),
          o1 = at(next, outer, -0.08);
        const I0 = at(d, inner, guard.height),
          I1 = at(next, inner, guard.height),
          O0 = at(d, outer, guard.height),
          O1 = at(next, outer, guard.height);
        builder.face([i0, I0, I1, i1], rail);
        builder.face([o0, o1, O1, O0], rail);
        builder.face([I0, O0, O1, I1], rail);
        if (k === 1) builder.face([i0, o0, O0, I0], rail);
      }
    }
  }
}
