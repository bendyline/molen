/**
 * Auditorio GNP Seguros (opened as Acrópolis): a black paneled bowl leaning out under a white roof,
 * with blue portals between black piers, a white entrance box, a broad stair and round concrete towers.
 * Local +Z faces the main entrance. Measures: site-controls.json and reference-rights/open-review.md.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from './site-controls.json' with { type: 'json' };

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  tower: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.68 },
  panel: { slot: 'trim', graph: 'metal_painted', roughness: 0.5 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.12 },
};
const black = rgb('2c2f32');
const seam = rgb('5b6165');
const lattice = rgb('4a4f53');
const blue = rgb('1f4a94');
const blueDeep = rgb('163567');
const dark = rgb('1d2023');
const cream = rgb('e4dfd0');
const white = rgb('e6e8ea');
const whiteShade = rgb('c2c6ca');
const roofPaint = rgb('dfe3e1');
const stone = rgb('bdbab1');
const joint = rgb('8f8d86');
const paving = rgb('c6c2b8');
const wallBase = rgb('b5b2a9');

const { center, roofRadius, roofEdge, roofTop, shell, terrace, footing } = controls;
const portalTop = shell.portalTop[1];
const shellTop = shell.top[1];
/** Radius of the leaning shell at a height. */
const lean = (y) =>
  shell.portalTop[0] +
  ((y - portalTop) * (shell.top[0] - shell.portalTop[0])) / (shellTop - portalTop);
const at = (degrees, r, y) => {
  const a = (degrees * Math.PI) / 180;
  return [center[0] + r * Math.sin(a), y, center[1] + r * Math.cos(a)];
};
/** A strip round the arena between two (radius, height) circles; angles grow toward +X. */
function band(out, slot, [a0, a1], step, [r0, y0], [r1, y1], paint) {
  const count = Math.max(1, Math.round((a1 - a0) / step));
  for (let i = 0; i < count; i++) {
    const a = a0 + ((a1 - a0) * i) / count;
    const b = a0 + ((a1 - a0) * (i + 1)) / count;
    quad4(out, slot, at(a, r0, y0), at(b, r0, y0), at(b, r1, y1), at(a, r1, y1), paint);
  }
}
const all = [0, 360];

function platform(out, tier, step) {
  const edge = roofRadius + 0.4;
  band(out, 'concrete', all, step, [edge, footing], [edge, terrace], wallBase);
  band(out, 'concrete', all, step, [edge, terrace], [40, terrace], paving);
  // The stair in front of the main entrance.
  const [x0, x1] = [center[0] - 12, center[0] + 17];
  const [near, far] = [center[1] + 58.6, center[1] + 50.6];
  const risers = [2, 5, 10][Math.min(tier, 2)];
  const run = 3.6;
  for (let j = 0; j < risers; j++) {
    const z = near - (run * j) / risers;
    const y0 = (terrace * j) / risers;
    const y1 = (terrace * (j + 1)) / risers;
    const back = j === risers - 1 ? far : near - (run * (j + 1)) / risers;
    quad4(out, 'concrete', [x0, j ? y0 : footing, z], [x1, j ? y0 : footing, z], [x1, y1, z], [x0, y1, z], j ? wallBase : stone);
    quad4(out, 'concrete', [x0, y1, z], [x1, y1, z], [x1, y1, back], [x0, y1, back], paving);
  }
  for (const [x, turn] of [[x0, 1], [x1, 0]]) {
    const side = [[x, footing, near], [x, footing, far], [x, terrace, far], [x, terrace, near - run], [x, terrace / risers, near]];
    const ring = turn ? side.toReversed() : side;
    for (let k = 1; k < ring.length - 1; k++) tri(out, 'concrete', ring[0], ring[k], ring[k + 1], wallBase);
  }
}

/** Half angles of the entrance portal and of its piers, at the terrace and at the portal's head. */
const pierAngles = [
  [26, 38.5],
  [22, 37],
];
const pierAxes = [0, 60, 120, 180, 240, 300];
function shellWall(out, tier, step) {
  const rows = [1, 3, 12][Math.min(tier, 2)];
  // The closed ring.
  band(out, 'panel', all, step, [lean(portalTop), portalTop], [lean(28.2), 28.2], black);
  band(out, 'panel', all, step, [lean(28.2), 28.2], [lean(shellTop), shellTop], tier > 1 ? lattice : black);
  band(out, 'panel', all, step, [45.7, portalTop], [lean(portalTop), portalTop], dark);
  band(out, 'panel', all, step, [lean(shellTop), shellTop], [49.6, shellTop], black);
  // The piers: each leans with the ring and grows a little narrower upward.
  for (const [n, axis] of pierAxes.entries()) {
    const mid = axis + 30;
    const lowHalf = (pierAngles[0][1] - pierAngles[0][0]) / 2;
    const highHalf = (pierAngles[1][1] - pierAngles[1][0]) / 2;
    const shift = (portal) => (n === 0 ? portal : n === 5 ? -portal : 0);
    const half = (t) => lowHalf + (highHalf - lowHalf) * t;
    const axisAt = (t) => mid + shift(2.25 - 2.75 * t);
    const count = [2, 3, 5][Math.min(tier, 2)];
    const p = (u, t, inset = 0) => {
      const y = terrace + (portalTop - terrace) * t;
      return at(axisAt(t) + half(t) * u, lean(y) - inset, y);
    };
    for (let i = 0; i < count; i++) {
      const [u0, u1] = [-1 + (2 * i) / count, -1 + (2 * (i + 1)) / count];
      quad4(out, 'panel', p(u0, 0), p(u1, 0), p(u1, 1), p(u0, 1), black);
    }
    quad4(out, 'panel', p(-1, 0, 2.2), p(-1, 0), p(-1, 1), p(-1, 1, 1.4), dark);
    quad4(out, 'panel', p(1, 0), p(1, 0, 2.2), p(1, 1, 1.4), p(1, 1), dark);
    if (tier < 2) continue;
    for (let i = 0; i <= count; i++) {
      const u = -1 + (2 * i) / count;
      const w = 0.012;
      const [u0, u1] = [Math.max(-1, u - w), Math.min(1, u + w)];
      quad4(out, 'panel', p(u0, 0, -0.05), p(u1, 0, -0.05), p(u1, 1, -0.05), p(u0, 1, -0.05), seam);
    }
    for (let j = 1; j < 13; j++) {
      const [t0, t1] = [j / 13, j / 13 + 0.007];
      for (let i = 0; i < count; i++) {
        const [u0, u1] = [-1 + (2 * i) / count, -1 + (2 * (i + 1)) / count];
        quad4(out, 'panel', p(u0, t0, -0.09), p(u1, t0, -0.09), p(u1, t1, -0.09), p(u0, t1, -0.09), seam);
      }
    }
  }
  // Panel seams on the ring.
  for (let j = 0; j <= rows; j++) {
    if (tier === 0) break;
    const y = portalTop + ((28.2 - portalTop) * j) / rows;
    const thick = tier > 1 ? 0.1 : 0.2;
    band(out, 'panel', all, step, [lean(y) + 0.09, y], [lean(y + thick) + 0.09, y + thick], seam);
  }
  if (tier < 2) return;
  const columns = 120;
  for (let i = 0; i < columns; i++) {
    const a = (i * 360) / columns;
    band(out, 'panel', [a - 0.05, a + 0.05], 1, [lean(portalTop) + 0.05, portalTop], [lean(shellTop) + 0.05, shellTop], seam);
  }
}

/** Blue glass behind the portals, the white entrance boxes and the doors. */
function portals(out, tier, step) {
  band(out, 'glass', all, step, [40.9, 7.4], [45.7, portalTop], blue);
  band(out, 'glass', all, step, [40, terrace], [40.9, 7.4], blueDeep);
  const [cx, cz] = center;
  const box = (slot, x0, x1, z0, z1, y0, y1, paint) =>
    abox(out, slot, [cx + x0, y0, cz + z0], [cx + x1, y1, cz + z1], paint, { bottom: y0 > terrace });
  box('render', -18.4, 18.4, 30, 41.4, terrace, 7.4, whiteShade);
  box('glass', -13, 9, 41, 41.5, terrace, 4.9, dark);
  if (tier < 2) box('render', -15.6, 11.6, 41.4, 44.6, 4.9, 7, white);
  else {
    box('render', -9.8, 11.6, 41.4, 44.6, 4.9, 7, white);
    for (const x of [-15.6, -14.1, -12.6, -11.1]) box('render', x, x + 1.05, 41.4, 44.6, 4.9, 7, white);
    for (let x = -13; x <= 9; x += 2.2) box('panel', x - 0.05, x + 0.05, 41.5, 41.56, terrace, 4.9, seam);
  }
  if (tier === 0) return;
  // The smaller entrances beside the piers.
  for (const side of [-1, 1]) {
    const span = (a, b) => (side > 0 ? [a, b] : [-b, -a]);
    band(out, 'render', span(39, 53), 2.8, [43, terrace], [43, 7.4], white);
    band(out, 'render', span(39, 53), 2.8, [43, 7.4], [40.9, 7.4], whiteShade);
    band(out, 'glass', span(45, 49.5), 2.25, [43.06, terrace], [43.06, 4.7], dark);
  }
}

function roof(out, tier, step) {
  band(out, 'render', all, step, [49.6, shellTop - 0.3], [49.6, 30.9], cream);
  band(out, 'render', all, step, [49.6, 30.9], [roofRadius, roofEdge[0]], cream);
  band(out, 'render', all, step, [roofRadius, roofEdge[0]], [roofRadius, roofEdge[1]], white);
  const rings = [2, 3, 6][Math.min(tier, 2)];
  const height = (r) => roofTop + (roofEdge[1] - roofTop) * (r / roofRadius) ** 2;
  for (let k = 0; k < rings; k++) {
    const r0 = roofRadius * (1 - k / rings);
    const r1 = roofRadius * (1 - (k + 1) / rings);
    if (k < rings - 1) {
      band(out, 'roof', all, step, [r0, height(r0)], [r1, height(r1)], roofPaint);
      continue;
    }
    for (let a = 0; a < 360; a += step) {
      tri(out, 'roof', at(a, r0, height(r0)), at(a + step, r0, height(r0)), at(0, 0, roofTop), roofPaint);
    }
  }
  if (tier === 0) return;
  // Brackets under the overhang.
  const every = tier === 1 ? 30 : 15;
  for (let a = every / 2; a < 360; a += every) {
    const w = 0.17;
    const foot = (d) => at(a + d, 50.4, shellTop + 0.05);
    const head = (d) => at(a + d, roofRadius - 0.35, roofEdge[0] - 0.1);
    quad4(out, 'render', foot(-w), foot(w), head(w), head(-w), white);
    for (const s of [-w, w]) {
      const inner = at(a + s, 49.7, 30.8);
      const face = [foot(s), head(s), inner];
      tri(out, 'render', ...(s > 0 ? face : face.toReversed()), white);
    }
  }
}

/** Round concrete towers beside the entrance front. */
function towers(out, tier) {
  const sides = [8, 14, 24][Math.min(tier, 2)];
  for (const angle of [-62, 62]) {
    const [cx, , cz] = at(angle, 50, 0);
    const p = (i, r, y) => {
      const t = (i / sides) * Math.PI * 2;
      return [cx + r * Math.sin(t), y, cz + r * Math.cos(t)];
    };
    const wall = (r, y0, y1, paint) => {
      for (let i = 0; i < sides; i++) quad4(out, 'tower', p(i, r, y0), p(i + 1, r, y0), p(i + 1, r, y1), p(i, r, y1), paint);
    };
    wall(5, footing, 23.6, stone);
    for (let i = 0; i < sides; i++) tri(out, 'tower', p(i, 5, 23.6), p(i + 1, 5, 23.6), [cx, 23.6, cz], stone);
    if (tier > 1) for (let y = 4.4; y < 23; y += 2.75) wall(5.04, y, y + 0.09, joint);
  }
}

function build(out, tier) {
  const step = [15, 9, 5, 3][tier];
  platform(out, tier, step);
  shellWall(out, tier, step);
  portals(out, tier, step);
  roof(out, tier, step);
  towers(out, tier);
}
const level = (tier, maxTriangles) =>
  layered(outward((out) => build(out, tier), { grade: -14, maxTriangles }));
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
