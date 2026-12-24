/**
 * What every facade element is drawn with: a wall edge as a frame of its own (distance along it,
 * height, depth proud of it), quads and mouldings in that frame, glass and its night seeds, and
 * the storeys that fit under the wall's top. facade.ts places windows and bands with these;
 * facade-ornament.ts carves a front with them.
 */

import type { FacadeInput } from './facade';
import type { MeshBufferBuilder } from './mesh-buffers';
import { hashCoord } from './seed';
import type { RGB, Vec2, Vec3 } from './types';
import type { WallSurface } from './walls';

/** How far glass stands proud of its wall, meters. */
export const WINDOW_PROUD: number = 0.03;

export interface Edge {
  a: Vec2;
  dir: Vec2;
  normal: Vec3;
  length: number;
  top: number;
  flatTop: boolean;
  key: number;
}

export function edgeOf(
  ring: readonly Vec2[],
  index: number,
  ringIndex: number,
  input: Pick<FacadeInput, 'topAt'>,
): Edge {
  const a = ring[index] as Vec2;
  const b = ring[(index + 1) % ring.length] as Vec2;
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const length = Math.hypot(dx, dz) || 1;
  const topA = input.topAt(a);
  const topB = input.topAt(b);
  return {
    a,
    dir: [dx / length, dz / length],
    normal: [dz / length, 0, -dx / length],
    length,
    top: Math.min(topA, topB),
    flatTop: Math.abs(topA - topB) < 0.01,
    key: ringIndex * 4096 + index,
  };
}

/**
 * Quad on the wall plane between distances s0..s1 along the edge and heights y0..y1. Glass
 * passes its `nightSeed`: which of its windows are lit at night.
 */
export function wallQuad(
  edge: Edge,
  proud: number,
  s0: number,
  s1: number,
  y0: number,
  y1: number,
  uv: readonly [Vec2, Vec2, Vec2, Vec2],
  surface: WallSurface,
  out: MeshBufferBuilder,
  sill?: RGB,
  seed?: number,
): void {
  const ox = edge.normal[0] * proud;
  const oz = edge.normal[2] * proud;
  const p = (s: number, y: number): Vec3 => [
    edge.a[0] + edge.dir[0] * s + ox,
    y,
    edge.a[1] + edge.dir[1] * s + oz,
  ];
  if (seed !== undefined) out.setNightSeed(seed);
  out.addQuad(
    surface.slot,
    surface.ref,
    [p(s0, y0), p(s1, y0), p(s1, y1), p(s0, y1)],
    edge.normal,
    uv,
    sill ?? surface.color,
    surface.color,
  );
  if (seed !== undefined) out.setNightSeed(0);
}

const NIGHT_SALT = 0x6e1647;

/**
 * The night seed (`MeshBufferBuilder.setNightSeed`, 1-65535) of a wall's glass on one floor, or
 * at one `spot` on it (a door's light): from the building's facade salt and the wall alone. A
 * renderer lights each window by a hash of its glass's seed and its cell, and each window is its
 * bay's cell of the floor (`bayUv`), drawn as a pane of its own or as one of a strip's. So a
 * window keeps its light when the batch around the building changes, when the building is drawn
 * at another tier, and when its floor turns from punched windows to a budget strip. Seeded by
 * the window's place in the batch instead, every window in view was lit afresh each time a
 * host built the batch again round a moving viewer.
 */
export function nightSeed(salt: number, edgeKey: number, floor: number, spot = 0): number {
  const floorKey = Math.imul(floor | 0, 0x9e3779b1) ^ (spot | 0);
  return (hashCoord(edgeKey, floorKey, salt ^ NIGHT_SALT) % 65535) + 1;
}

/** UVs of a single window: its bay's cell of its floor's row (`nightSeed`). */
export function bayUv(bay: number): [Vec2, Vec2, Vec2, Vec2] {
  return [
    [bay, 0],
    [bay + 1, 0],
    [bay + 1, 1],
    [bay, 1],
  ];
}

/** A display or curtain catches warm light below a cooler reflection. The glass stays
 * in its existing material group and the four vertices continue to form one night pane. */
export function windowSill(color: RGB, pick: number): RGB {
  const [r, g, b] = color;
  return pick < 0.33
    ? recessed(color, 0.68)
    : [Math.min(1, r * (1.16 + 0.32 * pick)), g * (0.94 + 0.14 * pick), b * 0.77];
}

export const UNIT_UV: readonly [Vec2, Vec2, Vec2, Vec2] = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
];

export function metricUv(s0: number, s1: number, y0: number, y1: number): [Vec2, Vec2, Vec2, Vec2] {
  return [
    [s0, y0],
    [s1, y0],
    [s1, y1],
    [s0, y1],
  ];
}

/** Contact shade baked into existing trim vertices, preserving the style's own paint. */
export function recessed([r, g, b]: RGB, amount: number): RGB {
  return [r * amount, g * amount, b * amount];
}

/**
 * Front plus exposed returns of a rectangular moulding; no hidden back face. `mitre` shortens the
 * outer edge of its top and bottom at the start and the end (see `bandMitre`).
 */
export function moulding(
  edge: Edge,
  s0: number,
  s1: number,
  y0: number,
  y1: number,
  depth: number,
  surface: WallSurface,
  out: MeshBufferBuilder,
  foot?: RGB,
  mitre: readonly [number, number] = [0, 0],
): void {
  wallQuad(edge, depth, s0, s1, y0, y1, metricUv(s0, s1, y0, y1), surface, out, foot);
  const p = (s: number, y: number, d: number): Vec3 => [
    edge.a[0] + edge.dir[0] * s + edge.normal[0] * d,
    y,
    edge.a[1] + edge.dir[1] * s + edge.normal[2] * d,
  ];
  const o0 = s0 + mitre[0];
  const o1 = s1 - mitre[1];
  for (const [y, sign] of [
    [y0, -1],
    [y1, 1],
  ] as const)
    out.addQuad(
      surface.slot,
      surface.ref,
      [p(s0, y, 0), p(s1, y, 0), p(o1, y, depth), p(o0, y, depth)],
      [0, sign, 0],
      [
        [s0, 0],
        [s1, 0],
        [o1, depth],
        [o0, depth],
      ],
      // Vertices 0/1 meet the wall, 2/3 face open sky.
      recessed(surface.color, sign < 0 ? 0.52 : 0.8),
      sign < 0 ? recessed(surface.color, 0.78) : surface.color,
    );
}

/**
 * How far short of the corner it shares with `other` the outer edge of a band `depth` proud of
 * `edge` stops, so that the two walls' bands meet on the corner's bisector. At an inner corner
 * each band ran on over the other's for `depth` (a 90° corner), their tops and undersides in one
 * plane: the two faces fought for the same pixels, and with their contact shade running at right
 * angles the corner of a flat roof's cornice flickered as the camera moved. An outer corner
 * leaves the bands apart, as before: 0.
 */
export function bandMitre(edge: Edge, other: Edge, depth: number, end: 'start' | 'end'): number {
  // The outer edges, `depth` out from each wall, cross `t` along this edge from the corner:
  // dir·t − other.dir·u = (other.normal − normal)·depth.
  const [dx, dz] = edge.dir;
  const [ox, oz] = other.dir;
  const det = ox * dz - dx * oz;
  // Walls running on in a straight line (or a degenerate edge) have no corner to meet at.
  if (Math.abs(det) < 1e-3) return 0;
  const nx = (other.normal[0] - edge.normal[0]) * depth;
  const nz = (other.normal[2] - edge.normal[2]) * depth;
  const t = (ox * nz - nx * oz) / det;
  // Short of the end is before it along the edge; short of the start, after it.
  return Math.max(0, end === 'end' ? -t : t);
}

/** A continuous surround with an open center. Simplified frames use only 3–4 front quads. */
export function windowFrame(
  edge: Edge,
  s0: number,
  s1: number,
  y0: number,
  y1: number,
  surface: WallSurface,
  out: MeshBufferBuilder,
  relief: boolean,
  door = false,
): void {
  const width = 0.1;
  const depth = relief ? (door ? 0.22 : 0.14) : 0.045;
  const strips = [
    [s0 - width, s0, y0, y1],
    [s1, s1 + width, y0, y1],
    [s0 - width, s1 + width, y1, y1 + width],
    ...(!door ? [[s0 - width, s1 + width, y0 - width, y0]] : []),
  ];
  for (const [a, b, c, d] of strips as Array<[number, number, number, number]>)
    wallQuad(edge, depth, a, b, c, d, metricUv(a, b, c, d), surface, out);
  if (!relief) return;
  const p = (s: number, y: number, forward: number): Vec3 => [
    edge.a[0] + edge.dir[0] * s + edge.normal[0] * forward,
    y,
    edge.a[1] + edge.dir[1] * s + edge.normal[2] * forward,
  ];
  const reveal = recessed(surface.color, door ? 0.62 : 0.78);
  for (const [s, sign] of [
    [s0, 1],
    [s1, -1],
  ] as const)
    out.addQuad(
      surface.slot,
      surface.ref,
      [p(s, y0, 0), p(s, y1, 0), p(s, y1, depth), p(s, y0, depth)],
      [edge.dir[0] * sign, 0, edge.dir[1] * sign],
      metricUv(0, depth, y0, y1),
      recessed(reveal, 0.76),
      reveal,
    );
  out.addQuad(
    surface.slot,
    surface.ref,
    [p(s0, y1, 0), p(s1, y1, 0), p(s1, y1, depth), p(s0, y1, depth)],
    [0, -1, 0],
    metricUv(s0, s1, 0, depth),
    recessed(reveal, 0.62),
    recessed(reveal, 0.88),
  );
  if (!door)
    out.addQuad(
      surface.slot,
      surface.ref,
      [
        p(s0 - width, y0, 0),
        p(s1 + width, y0, 0),
        p(s1 + width, y0, depth + 0.06),
        p(s0 - width, y0, depth + 0.06),
      ],
      [0, 1, 0],
      metricUv(s0, s1, 0, depth + 0.06),
      recessed(surface.color, 0.76),
      surface.color,
    );
}

/** Floors that fit under the edge top: [floor base, floor height] pairs. */
export function floorsUnder(edge: Edge, input: FacadeInput): Array<[number, number]> {
  const floors: Array<[number, number]> = [];
  let y = input.base;
  for (let floor = 0; floor < Math.min(200, input.floorCount ?? 200); floor++) {
    const height = floor === 0 ? input.groundFloorHeight : input.floorHeight;
    if (y + Math.min(height, 1.2) > edge.top) break;
    floors.push([y, Math.min(height, edge.top - y)]);
    y += height;
  }
  return floors;
}
