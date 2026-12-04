/** Close the gap between mapped water and the coarse, rendered elevation triangles. */
import * as THREE from 'three';
import { ringSignedArea } from './polygon';
import type { TerrainPyramidTileLayerContext } from './pyramid-stream';
import { renderedGroundSampler } from './rendered-ground';
import type { TerrainSemanticPolygon } from './semantic-types';
import { TERRAIN_WATER_BED_LIP } from './water-depth';
import {
  coLevelWaterEdges,
  ringMiters,
  WATER_SHORE_MAX_DROP,
  type WaterShore,
  waterBeachRun,
  waterEdgeKey,
} from './water-shore';

type Water = {
  polygon: TerrainSemanticPolygon;
  height: number;
  fixedStage?: boolean;
  sea?: boolean;
};

/**
 * Banks in earth tones; a beach's face is the beach's sand (the ecology palette's `beach`), a
 * little darker at its foot. Wet sand is laid over it (see WaterShore.wetSand).
 */
const BANK_COLOR = new THREE.Color('#77725b');
const BEACH_DRY = new THREE.Color('#dac99e');
const BEACH_WET = new THREE.Color('#c7b48a');

/**
 * Where the shore is higher than the water, a bank from the ground down to it: a wall, or on a
 * beach (`shore` knows which shores are) a sloped face of sand that runs into the water. Where
 * the shore is lower, the water's surface drops to meet it (see WaterShore) and a short skirt
 * under its edge closes what the water's straight edge and the ground's triangles leave between
 * them; an edge the drop cannot reach (or an authored stage, which is not lowered) is banked
 * from the water's edge down to the ground.
 */
export function buildTerrainWaterBanks(
  waters: readonly Water[],
  context: TerrainPyramidTileLayerContext,
  groundOffset: number,
  shore?: WaterShore,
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
  const joined = coLevelWaterEdges(waters);
  // One rim per cut point: the bank's top and bottom there, and how far into the water its
  // bottom lies (a beach's face).
  const p = { top: 0, bottom: 0, inset: 0, beach: false };
  const q = { top: 0, bottom: 0, inset: 0, beach: false };
  for (const [body, { polygon, height, fixedStage, sea }] of waters.entries()) {
    // Where a walker's bed starts: just under the surface (see water-depth.ts).
    const bottom = height - TERRAIN_WATER_BED_LIP;
    const rim = (ground: number, beach: boolean, out: typeof p): void => {
      out.beach = false;
      out.inset = 0;
      if (ground > height) {
        out.top = ground;
        // Fixed inland stages can be higher than the DEM on the dry side of the shore.
        // Extend the bank to the original ground so the flat water has a closed edge.
        out.bottom = fixedStage ? Math.min(bottom, ground - groundOffset - 0.05) : bottom;
        if (beach) {
          out.beach = true;
          out.inset = waterBeachRun(ground - height, sea === true);
        }
        return;
      }
      out.top = fixedStage ? height : Math.max(ground, height - WATER_SHORE_MAX_DROP);
      out.bottom = ground - groundOffset - 0.05;
    };
    const sameStage = joined.get(height);
    for (const [ringIndex, ring] of [polygon.outer, ...(polygon.holes ?? [])].entries()) {
      const waterOnLeft = sameStage && ringSignedArea(ring) > 0 === (ringIndex === 0);
      // Where a beach's face runs into the water: at each corner along the miter of the two
      // edges' normals, so neighbouring faces meet instead of leaving a wedge of water between
      // their feet, and between corners blended from one end's miter to the other's.
      const miters = shore ? ringMiters(ring, ringSignedArea(ring) > 0 === (ringIndex === 0)) : [];
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i] as readonly [number, number];
        const b = ring[(i + 1) % ring.length] as readonly [number, number];
        // Matching direction alone can come from duplicate geometry. The reversed edge,
        // oriented with water on its left, proves that both sides are wet at this elevation.
        if (sameStage?.has(waterOnLeft ? waterEdgeKey(b, a) : waterEdgeKey(a, b))) continue;
        const ax = a[0] * size,
          az = a[1] * size,
          bx = b[0] * size,
          bz = b[1] * size;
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
        rim(sample(ox + px, oz + pz) + groundOffset, beach, p);
        for (let j = 1; j < cuts.length; j++) {
          const t = cuts[j] as number;
          if (t === pt) continue;
          const qx = ax + (bx - ax) * t,
            qz = az + (bz - az) * t;
          const qnx = ax0 + (ax1 - ax0) * t,
            qnz = az0 + (az1 - az0) * t;
          rim(sample(ox + qx, oz + qz) + groundOffset, beach, q);
          const face = p.beach || q.beach;
          const top = face ? BEACH_DRY : BANK_COLOR,
            foot = face ? BEACH_WET : BANK_COLOR;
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
        }
      }
    }
  }
  if (written === 0) return undefined;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions.slice(0, written), 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors.slice(0, written), 3));
  geometry.computeVertexNormals();
  return geometry;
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
