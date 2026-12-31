/** Close the gap between mapped water and the coarse, rendered elevation triangles. */
import * as THREE from 'three';
import { polygonArea, ringSignedArea } from './polygon';
import type { TerrainPyramidTileLayerContext } from './pyramid-stream';
import { renderedGroundSampler } from './rendered-ground';
import type { TerrainSemanticPolygon } from './semantic-types';
import { TERRAIN_WATER_BED_LIP } from './water-depth';
import {
  ringMiters,
  WATER_SHORE_MAX_DROP,
  type WaterShore,
  waterBeachRun,
  waterHeightAt,
  waterJoins,
} from './water-shore';

type Water = {
  polygon: TerrainSemanticPolygon;
  height: number;
  heightAt?: (x: number, z: number) => number;
  fixedStage?: boolean;
  sea?: boolean;
};

/**
 * Banks in earth tones, or as `TerrainBankColor` paints them; a beach's face is the beach's sand
 * (the ecology palette's `beach`), a little darker at its foot. Wet sand is laid over it (see WaterShore.wetSand).
 */
const BANK_COLOR = new THREE.Color('#77725b');
const BEACH_DRY = new THREE.Color('#dac99e');
const BEACH_WET = new THREE.Color('#c7b48a');
/** The low step where one water runs down into the next: broken water over it, not earth. */
const RIFFLE = new THREE.Color('#8b9c9c');
/** Waters less than this apart, in metres, leave no step to close. */
const LEVEL = 0.02;

/**
 * What a shore's face is: the `beach` its sand or shingle runs down, a `bank` low enough to hold
 * soil, or a `cliff` (see `CLIFF_SEA`), which is rock whatever grows on top of it. The inland shore
 * of a wood is `woods` however tall it stands: trees and brush cover it down to the water, and much
 * of its height is theirs, since elevation measured from above has the canopy in it.
 */
export type TerrainBankKind = 'bank' | 'beach' | 'cliff' | 'woods';

/**
 * What a shore's face at a tile-local point is covered with, from its top to the water: grass and
 * brush on open land, so a river valley is green to its water; a beach's sand or shingle; a
 * cliff's rock. Undefined for the bare earth and stone of a built shore. It may reuse one color
 * between calls.
 */
export type TerrainBankColor = (
  x: number,
  z: number,
  kind: TerrainBankKind,
) => THREE.Color | undefined;

/**
 * Meters above the water from which a shore's face is a cliff. The sea keeps its shores washed
 * bare well above the tide; a river or lake undercuts only its tallest ones.
 */
const CLIFF_SEA = 4;
const CLIFF_INLAND = 12;

/**
 * How far a wood's bank leans out over the water: this share of its rise, no more than the meters,
 * nor than the share of the water's mean width, so the two banks of a creek stay apart.
 */
const WOODS_RUN = 0.7;
const WOODS_RUN_MOST = 5;
const WOODS_RUN_WIDTH = 0.15;

/** What is left of a grown bank's color at the water, where it is wet and in its own shade. */
const BANK_FOOT = 0.72;

/** What is left of a beach's color where its face runs into the water. */
const BEACH_FOOT = 0.81;

/**
 * How far a grown bank's light is that of level ground: grass and brush scatter the sun much as
 * the meadow over them does, where a bare plane facing it stood out of a valley as a bright strip.
 */
const BANK_LEVEL = 0.75;

/**
 * Where the shore is higher than the water, a bank from the ground down to it: a wall, or on a
 * beach (`shore` knows which shores are) a sloped face of sand that runs into the water. Where
 * the shore is lower, the water's surface drops to meet it (see WaterShore) and a short skirt
 * under its edge closes what the water's straight edge and the ground's triangles leave between
 * them; an edge the drop cannot reach (or an authored stage, which is not lowered) is banked
 * from the water's edge down to the ground. Inland, where `wooded` says a point of the shore is a
 * wood's, the bank leans out over the water: a river through forest has no wall along it.
 *
 * Where one water runs on into another a little lower (see `waterJoins`), only the step between the
 * two is closed, by the higher one, whatever ground the elevation has there.
 */
export function buildTerrainWaterBanks(
  waters: readonly Water[],
  context: TerrainPyramidTileLayerContext,
  groundOffset: number,
  shore?: WaterShore,
  bankColor?: TerrainBankColor,
  wooded?: (x: number, z: number) => boolean,
): THREE.BufferGeometry | undefined {
  const size = context.tileSize;
  const spacing = size / Math.max(1, (context.surfaceResolution ?? context.heightfield.cols) - 1);
  const [ox, oz] = context.origin;
  const sample = renderedGroundSampler(
    context.heightfield,
    context.origin,
    size,
    context.surfaceResolution,
  );
  // Written straight into one growing buffer, each cut point's height reused by the next
  // segment: arrays per edge and segment cost a river tile's banks 60 ms on the main thread.
  let positions = new Float32Array(3 * 1024);
  let colors = new Float32Array(3 * 1024);
  let written = 0;
  const push = (x: number, y: number, z: number, color: THREE.Color): void => {
    if (written + 3 > positions.length) {
      const grown = new Float32Array(positions.length * 2);
      grown.set(positions);
      positions = grown;
      const tinted = new Float32Array(colors.length * 2);
      tinted.set(colors);
      colors = tinted;
    }
    colors[written] = color.r;
    colors[written + 1] = color.g;
    colors[written + 2] = color.b;
    positions[written++] = x;
    positions[written++] = y;
    positions[written++] = z;
  };
  // Where each grown quad starts, and the side of its winding that faces the water: +1 or -1.
  const grownQuads: number[] = [];
  const cuts: number[] = [];
  // The current segment's parameter range over the tile (see tileSpan).
  const span = new Float64Array(2);
  const addCuts = (u: number, v: number): void => {
    if (Math.abs(v - u) < 1e-10) return;
    for (let k = Math.floor(Math.min(u, v) / spacing) + 1; k * spacing < Math.max(u, v); k++) {
      const t = (k * spacing - u) / (v - u);
      if (t > (span[0] as number) && t < (span[1] as number)) cuts.push(t);
    }
  };
  const edge = (value: number): number =>
    Math.abs(value) < 1e-7 ? 0 : Math.abs(value - size) < 1e-7 ? 1 : -1;
  const joined = waterJoins(waters, size);
  // One rim per cut point: the bank's top and bottom there, and how far into the water its
  // bottom lies (a beach's face).
  const p = { top: 0, bottom: 0, inset: 0, beach: false, woods: false, rise: 0 };
  const q = { top: 0, bottom: 0, inset: 0, beach: false, woods: false, rise: 0 };
  const bankTop = new THREE.Color();
  const bankFoot = new THREE.Color();
  for (const [body, water] of waters.entries()) {
    const { polygon, fixedStage, sea } = water;
    // Clear of the far bank: a wood's leans out over the water by a share of its width at most.
    const woodsRun =
      wooded !== undefined && shore !== undefined && sea !== true
        ? Math.min(WOODS_RUN_MOST, meanWidth(polygon) * size * WOODS_RUN_WIDTH)
        : 0;
    const rim = (ground: number, beach: boolean, x: number, z: number, out: typeof p): void => {
      const height = waterHeightAt(water, x, z);
      // Where a walker's bed starts: just under the surface (see water-depth.ts).
      const bottom = height - TERRAIN_WATER_BED_LIP;
      out.beach = false;
      out.woods = false;
      out.inset = 0;
      out.rise = ground - height;
      if (ground > height) {
        out.top = ground;
        // Fixed inland stages can be higher than the DEM on the dry side of the shore.
        // Extend the bank to the original ground so the flat water has a closed edge.
        out.bottom = fixedStage ? Math.min(bottom, ground - groundOffset - 0.05) : bottom;
        if (beach) {
          out.beach = true;
          out.inset = waterBeachRun(ground - height, sea === true);
        } else if (woodsRun > 0 && wooded?.(x, z) === true) {
          out.woods = true;
          out.inset = Math.min(woodsRun, (ground - height) * WOODS_RUN);
        }
        return;
      }
      out.top = fixedStage ? height : Math.max(ground, height - WATER_SHORE_MAX_DROP);
      out.rise = out.top - height;
      out.bottom = ground - groundOffset - 0.05;
    };
    // Down to the water the body runs on into; nothing from the lower of the two.
    const step = (next: Water, x: number, z: number, out: typeof p): void => {
      out.top = waterHeightAt(water, x, z);
      out.bottom = Math.min(out.top, waterHeightAt(next, x, z) - TERRAIN_WATER_BED_LIP);
      out.beach = false;
      out.woods = false;
      out.inset = 0;
      out.rise = 0;
    };
    for (const [ringIndex, ring] of [polygon.outer, ...(polygon.holes ?? [])].entries()) {
      const wetLeft = ringSignedArea(ring) > 0 === (ringIndex === 0);
      // Where a beach's face runs into the water: at each corner along the miter of the two
      // edges' normals, so neighbouring faces meet instead of leaving a wedge of water between
      // their feet, and between corners blended from one end's miter to the other's.
      const miters = shore ? ringMiters(ring, wetLeft) : [];
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i] as readonly [number, number];
        const b = ring[(i + 1) % ring.length] as readonly [number, number];
        const ax = a[0] * size,
          az = a[1] * size,
          bx = b[0] * size,
          bz = b[1] * size;
        // Water on both sides, at about this elevation.
        const beyond = joined(body, ringIndex, i);
        const next = beyond === undefined ? undefined : (waters[beyond] as Water);
        if (
          next !== undefined &&
          waterHeightAt(water, ax, az) - waterHeightAt(next, ax, az) < LEVEL &&
          waterHeightAt(water, bx, bz) - waterHeightAt(next, bx, bz) < LEVEL
        )
          continue;
        // Only the part over this tile's ground. Decoded and overzoomed areas reach a buffer past
        // the tile, where the sampler clamps to the edge cells: banks there stood in open water,
        // as tall as the edge ground (hundreds of metres on a coarse tile). Shore in the buffer
        // is the neighbour's, built from its own polygon over its own ground.
        if (!tileSpan(ax, az, bx, bz, size, span)) continue;
        const t0 = span[0] as number,
          t1 = span[1] as number;
        // Tile clipping is not a physical bank. Adjacent water tiles meet without curtains.
        const sx = ax + (bx - ax) * t0,
          sz = az + (bz - az) * t0,
          tx = ax + (bx - ax) * t1,
          tz = az + (bz - az) * t1;
        const ex = edge(sx),
          ez = edge(sz);
        if ((ex >= 0 && ex === edge(tx)) || (ez >= 0 && ez === edge(tz))) continue;
        const beach = shore?.shoreEdge(body, ringIndex, i)?.beach === true;
        const j = (i + 1) % ring.length;
        const ax0 = miters[i * 2] ?? 0,
          az0 = miters[i * 2 + 1] ?? 0,
          ax1 = miters[j * 2] ?? 0,
          az1 = miters[j * 2 + 1] ?? 0;
        // Split at every grid edge and cell diagonal so the upper edge follows actual triangles
        // (both diagonals: each cell is split along whichever joins its closer heights).
        cuts.length = 0;
        cuts.push(t0, t1);
        addCuts(ax, bx);
        addCuts(az, bz);
        addCuts(ax + az, bx + bz);
        addCuts(ax - az, bx - bz);
        cuts.sort((left, right) => left - right);
        let pt = cuts[0] as number;
        let px = ax + (bx - ax) * pt,
          pz = az + (bz - az) * pt;
        let pnx = ax0 + (ax1 - ax0) * pt,
          pnz = az0 + (az1 - az0) * pt;
        if (next) step(next, px, pz, p);
        else rim(sample(ox + px, oz + pz) + groundOffset, beach, px, pz, p);
        for (let j = 1; j < cuts.length; j++) {
          const t = cuts[j] as number;
          if (t === pt) continue;
          const qx = ax + (bx - ax) * t,
            qz = az + (bz - az) * t;
          const qnx = ax0 + (ax1 - ax0) * t,
            qnz = az0 + (az1 - az0) * t;
          if (next) step(next, qx, qz, q);
          else rim(sample(ox + qx, oz + qz) + groundOffset, beach, qx, qz, q);
          const face = p.beach || q.beach;
          const kind = face
            ? 'beach'
            : p.woods && q.woods
              ? 'woods'
              : (p.rise + q.rise) / 2 > (sea === true ? CLIFF_SEA : CLIFF_INLAND)
                ? 'cliff'
                : 'bank';
          const cover = next ? RIFFLE : bankColor?.((px + qx) / 2, (pz + qz) / 2, kind);
          if (cover !== undefined) {
            bankTop.copy(cover);
            bankFoot.copy(cover).multiplyScalar(face ? BEACH_FOOT : BANK_FOOT);
            if (!next && (kind === 'bank' || kind === 'woods'))
              grownQuads.push(written, wetLeft ? 1 : -1);
          }
          const top = cover !== undefined ? bankTop : face ? BEACH_DRY : BANK_COLOR,
            foot = cover !== undefined ? bankFoot : face ? BEACH_WET : BANK_COLOR;
          const pbx = px + pnx * p.inset,
            pbz = pz + pnz * p.inset,
            qbx = qx + qnx * q.inset,
            qbz = qz + qnz * q.inset;
          push(px, p.top, pz, top);
          push(pbx, p.bottom, pbz, foot);
          push(qx, q.top, qz, top);
          push(qx, q.top, qz, top);
          push(pbx, p.bottom, pbz, foot);
          push(qbx, q.bottom, qbz, foot);
          pt = t;
          px = qx;
          pz = qz;
          pnx = qnx;
          pnz = qnz;
          p.top = q.top;
          p.bottom = q.bottom;
          p.inset = q.inset;
          p.beach = q.beach;
          p.woods = q.woods;
          p.rise = q.rise;
        }
      }
    }
  }
  if (written === 0) return undefined;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions.slice(0, written), 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors.slice(0, written), 3));
  geometry.computeVertexNormals();
  // Two-sided faces turn their normal to whoever looks, so "up" is up only on the side of the
  // winding that is seen: from over the water.
  const normals = geometry.getAttribute('normal').array;
  for (let i = 0; i < grownQuads.length; i += 2) {
    const start = grownQuads[i] as number;
    const up = (grownQuads[i + 1] as number) * BANK_LEVEL;
    for (let v = start; v < start + 18; v += 3) {
      const x = (normals[v] as number) * (1 - BANK_LEVEL);
      const y = (normals[v + 1] as number) * (1 - BANK_LEVEL) + up;
      const z = (normals[v + 2] as number) * (1 - BANK_LEVEL);
      const length = Math.hypot(x, y, z) || 1;
      normals[v] = x / length;
      normals[v + 1] = y / length;
      normals[v + 2] = z / length;
    }
  }
  return geometry;
}

/** About how wide a water is, in its own units: a channel's width, half a round lake's. */
function meanWidth(polygon: TerrainSemanticPolygon): number {
  let length = 0;
  for (const ring of [polygon.outer, ...(polygon.holes ?? [])])
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i] as readonly [number, number];
      const b = ring[(i + 1) % ring.length] as readonly [number, number];
      length += Math.hypot(b[0] - a[0], b[1] - a[1]);
    }
  return length > 0 ? (2 * polygonArea(polygon)) / length : 0;
}

/**
 * Liang–Barsky: the parameter range of segment a→b inside the tile square [0, size]², written to
 * `span`. False when the segment misses the tile or only touches it.
 */
function tileSpan(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  size: number,
  span: Float64Array,
): boolean {
  span[0] = 0;
  span[1] = 1;
  return (
    clipSide(ax - bx, ax, span) &&
    clipSide(bx - ax, size - ax, span) &&
    clipSide(az - bz, az, span) &&
    clipSide(bz - az, size - az, span) &&
    (span[1] as number) > (span[0] as number)
  );
}

/** Narrow `span` to the t where p·t ≤ q; false when no t qualifies. */
function clipSide(p: number, q: number, span: Float64Array): boolean {
  if (p === 0) return q >= 0;
  const r = q / p;
  if (p < 0) span[0] = Math.max(span[0] as number, r);
  else span[1] = Math.min(span[1] as number, r);
  return true;
}
