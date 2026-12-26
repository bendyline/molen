/**
 * San Diego Central Library: a dome of louvred sails on eight trussed ribs over a glass core, a
 * slatted block on a tall arcade, a slatted corner tower over the lettered canopy, and concrete slabs.
 * Local +X is north, +Z is east (Park Boulevard). Heights and plan positions of the parts were read
 * from open photographs fitted to the mapped outline: reference-rights/open-review.md.
 */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { landing, outline } from './plan.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
  dark: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.94 },
};

const concrete = rgb('cdc9bd');
const shadow = rgb('a9a79d');
const roofing = rgb('b4b3aa');
const pane = rgb('5d7d92');
const paneDeep = rgb('45606f');
const slat = rgb('a9adab');
const behindSlats = rgb('5b6264');
const frame = rgb('4b5357');
const silver = rgb('c3cacc');
const silverDim = rgb('aab2b5');
const steel = rgb('98a3a7');
const letterRed = rgb('c24a30');
const cylinderRed = rgb('9c3f2c');
const teal = rgb('3aa3b0');

const foot = -4.4;
const floor = 0.31;
const glassLine = 23.56;
/** On the west a mapped sidewalk runs under the building as well. */
const westWall = -29.6;

/** A rectangle on a wall that looks east (+z), west, north (+x) or south; a < b run along the wall. */
function pane4(out, slot, side, at, a, b, y0, y1, paint) {
  const p = (u, y) => (side === 'E' || side === 'W' ? [u, y, at] : [at, y, u]);
  const [l, r] = side === 'E' || side === 'S' ? [a, b] : [b, a];
  tri(out, slot, p(l, y0), p(r, y0), p(r, y1), paint);
  tri(out, slot, p(l, y0), p(r, y1), p(l, y1), paint);
}
const lift = (side, at, by) => (side === 'E' || side === 'N' ? at + by : at - by);
function mass(out, [x0, x1], [z0, z1], [y0, y1], paint = concrete, slot = 'wall') {
  pane4(out, slot, 'E', z1, x0, x1, y0, y1, paint);
  pane4(out, slot, 'W', z0, x0, x1, y0, y1, paint);
  pane4(out, slot, 'N', x1, z0, z1, y0, y1, paint);
  pane4(out, slot, 'S', x0, z0, z1, y0, y1, paint);
  tri(out, 'membrane', [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], roofing);
  tri(out, 'membrane', [x0, y1, z1], [x1, y1, z0], [x0, y1, z0], roofing);
}
function box(out, slot, [x0, x1], [z0, z1], [y0, y1], paint, bottom = true) {
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], paint, { bottom });
}
/** Rows and columns of windows; near by they get dark frames with a cross bar. */
function windows(out, detail, side, at, spans, rows, paint = pane) {
  if (detail === 0) return;
  for (const [a, b] of spans) {
    for (const [y0, y1] of rows) {
      pane4(out, 'glass', side, lift(side, at, 0.05), a, b, y0, y1, paint);
      if (detail < 2) continue;
      const near = lift(side, at, 0.09);
      const bays = Math.max(1, Math.round((b - a) / 1.6));
      for (let i = 0; i <= bays; i++) {
        const u = a + ((b - a) * i) / bays;
        pane4(out, 'trim', side, near, u - 0.06, u + 0.06, y0, y1, frame);
      }
      for (const y of [y0, y0 + (y1 - y0) * 0.62, y1 - 0.1]) {
        pane4(out, 'trim', side, near + (side === 'E' || side === 'N' ? 0.03 : -0.03), a, b, y, y + 0.1, frame);
      }
    }
  }
}
/** Gray horizontal slats before a dark wall. */
function slats(out, detail, side, at, a, b, y0, y1, pitch = 0.62) {
  pane4(out, 'dark', side, lift(side, at, 0.04), a, b, y0, y1, behindSlats);
  const rows = Math.max(1, Math.round((y1 - y0) / [2.6, 1.3, pitch][detail]));
  const step = (y1 - y0) / rows;
  for (let j = 0; j < rows; j++) {
    const low = y0 + j * step + step * 0.3;
    const high = y0 + (j + 1) * step;
    if (detail < 2) {
      pane4(out, 'trim', side, lift(side, at, 0.2), a, b, low, high, slat);
      continue;
    }
    // Each slat leans: its lower edge stands out farther and shows a shaded underside.
    const p = (u, y, off) =>
      side === 'E' || side === 'W' ? [u, y, lift(side, at, off)] : [lift(side, at, off), y, u];
    const [l, r] = side === 'E' || side === 'S' ? [a, b] : [b, a];
    const face = [p(l, low, 0.34), p(r, low, 0.34), p(r, high, 0.2), p(l, high, 0.2)];
    tri(out, 'trim', face[0], face[1], face[2], slat);
    tri(out, 'trim', face[0], face[2], face[3], slat);
    const under = [p(l, low, 0.06), p(r, low, 0.06), p(r, low, 0.34), p(l, low, 0.34)];
    tri(out, 'trim', under[0], under[1], under[2], behindSlats);
    tri(out, 'trim', under[0], under[2], under[3], behindSlats);
  }
}
function cap(out, slot, plan, height, up, paint) {
  const indices = earcut(plan.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const pts = indices.slice(i, i + 3).map((j) => [plan[j][0], height, plan[j][1]]);
    tri(out, slot, ...(normalFor(...pts)[1] > 0 === up ? pts : pts.toReversed()), paint);
  }
}

/** The foundation follows the mapped outline; the arcades keep the two mapped sidewalks free. */
function foundation(out) {
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    const covered = a[1] > glassLine || b[1] > glassLine;
    const passage = Math.min(a[1], b[1]) < westWall;
    const top = covered ? -0.18 : passage ? -3.4 : floor;
    const p = (q, y) => [q[0], y, q[1]];
    tri(out, 'base', p(b, foot), p(a, foot), p(a, top), shadow);
    tri(out, 'base', p(b, foot), p(a, top), p(b, top), shadow);
  }
  cap(out, 'base', outline, foot, false, shadow);
  const { points, inner, reach } = landing;
  for (let i = 1; i < points.length; i++) {
    const [x0, z0, y0] = points[i - 1];
    const [x1, z1, y1] = points[i];
    const a = [x0, y0, z0];
    const b = [x1, y1, z1];
    tri(out, 'base', a, b, [x1, y1 + reach, inner], concrete);
    tri(out, 'base', a, [x1, y1 + reach, inner], [x0, y0 + reach, inner], concrete);
    tri(out, 'base', [x0, -1.3, z0], [x1, -1.3, z1], b, shadow);
    tri(out, 'base', [x0, -1.3, z0], b, a, shadow);
  }
}

/** The arcade on Park Boulevard, the two-story glazing over it and the slatted block on top. */
function northEast(out, detail) {
  const [x0, x1] = [-15.5, 36.4];
  const face = 30;
  box(out, 'wall', [x0 + 0.1, x1], [20.3, face], [9.6, 22.3], concrete);
  pane4(out, 'glass', 'E', glassLine, x0, x1, floor, 9.6, paneDeep);
  pane4(out, 'wall', 'S', x0 + 0.1, 20.3, glassLine, floor, 9.6, concrete);
  const piers = detail ? [-14.4, -4.7, 5, 14.7, 24.3, 35.3] : [-14.4, 10, 35.3];
  for (const x of piers) {
    box(out, 'wall', [x - 1.05, x + 1.05], [28.4, 30.5], [-0.3, 22.3], concrete, false);
  }
  for (let i = 1; i < piers.length; i++) {
    windows(out, detail, 'E', face, [[piers[i - 1] + 1.35, piers[i] - 1.35]], [[11.3, 21.9]]);
    if (detail > 0) box(out, 'wall', [piers[i - 1] + 1.05, piers[i] - 1.05], [face, face + 0.12], [16.1, 16.7], frame);
    if (detail > 1) {
      for (const x of [-0.3, 0.3]) {
        const c = (piers[i - 1] + piers[i]) / 2 + x * 9;
        pane4(out, 'trim', 'E', glassLine + 0.06, c - 0.08, c + 0.08, floor, 9.6, frame);
      }
      pane4(out, 'trim', 'E', glassLine + 0.09, piers[i - 1], piers[i], 4.6, 4.8, frame);
    }
  }
  windows(out, detail, 'S', x0 + 0.1, [[21.4, 28]], [[11.3, 21.9]]);
  windows(out, detail, 'N', x1, [[21.4, 28]], [[11.3, 21.9]]);
  // The slab reaches over the piers; its edge is cut into a grid like a pergola.
  box(out, 'wall', [-17.1, 36.4], [19.4, 32.9], [22.3, 23.3], concrete);
  if (detail > 1) {
    for (let x = -16.2; x < 36; x += 1.6) pane4(out, 'dark', 'E', 32.94, x, x + 0.9, 22.5, 22.85, shadow);
  }
  const [a, b, near, far] = [-13.4, 33.6, 32.2, 13];
  mass(out, [a, b], [far, near], [23.3, 38.3], behindSlats, 'dark');
  slats(out, detail, 'E', near, a, b, 23.4, 38.6);
  slats(out, detail, 'S', a, far, near, 23.4, 38.6);
  slats(out, detail, 'N', b, far, near, 23.4, 38.6);
  // Rooms on its roof under three tilted canopies between concrete fins.
  mass(out, [-2.6, 32.4], [21, 31], [38.3, 41.7], concrete);
  const fins = [-3.2, 9, 21.2, 33.4];
  for (let i = 1; i < fins.length; i++) {
    const [l, r] = [fins[i - 1] + 0.7, fins[i] - 0.7];
    windows(out, detail, 'E', 31, [[l, r]], [[38.7, 41.5]]);
    tilted(out, [l - 0.5, r + 0.5], [[20.5, 41.8], [34.2, 43.6]], 0.45);
  }
  windows(out, detail, 'N', 32.4, [[21.5, 30.5]], [[38.7, 41.5]]);
  box(out, 'trim', [33.8, 36.6], [20.4, 30.8], [42, 42.45], shadow);
  for (const [i, x] of fins.entries()) {
    box(out, 'wall', [x - 0.6, x + 0.6], [30.2, 31.9], [38.3, i % 3 ? 43.7 : 46.4], concrete, false);
  }
}
/** A flat roof slab that rises along z between two (z, y) points. */
function tilted(out, [x0, x1], [[z0, y0], [z1, y1]], thick) {
  const p = (x, z, y) => [x, y, z];
  const top = [p(x0, z1, y1), p(x1, z1, y1), p(x1, z0, y0), p(x0, z0, y0)];
  const low = top.map(([x, y, z]) => [x, y - thick, z]);
  const quad = (a, b, c, d, paint) => {
    tri(out, 'trim', a, b, c, paint);
    tri(out, 'trim', a, c, d, paint);
  };
  quad(...top, concrete);
  quad(...low.toReversed(), shadow);
  for (let i = 0; i < 4; i++) quad(low[i], low[(i + 1) % 4], top[(i + 1) % 4], top[i], concrete);
}
/** The rust-red slatted drum with its concrete fins. */
function drum(out, detail) {
  const [cx, cz, r] = [-6.6, 26, 3.8];
  const sides = [8, 10, 14][detail];
  const at = (i, radius, y) => {
    const t = (i / sides) * Math.PI * 2;
    return [cx + radius * Math.cos(t), y, cz - radius * Math.sin(t)];
  };
  const rows = detail > 1 ? 14 : 1;
  for (let i = 0; i < sides; i++) {
    const quad = (radius, y0, y1, slot, paint) => {
      tri(out, slot, at(i, radius, y0), at(i + 1, radius, y0), at(i + 1, radius, y1), paint);
      tri(out, slot, at(i, radius, y0), at(i + 1, radius, y1), at(i, radius, y1), paint);
    };
    quad(r, 38.3, 46.2, detail > 1 ? 'dark' : 'trim', detail > 1 ? rgb('5a2a20') : cylinderRed);
    if (detail > 1) {
      for (let j = 0; j < rows; j++) quad(r + 0.12, 39.4 + j * 0.48, 39.72 + j * 0.48, 'trim', cylinderRed);
    }
    tri(out, 'membrane', at(i, r, 46.2), at(i + 1, r, 46.2), [cx, 46.2, cz], shadow);
    if (detail > 0) {
      const [x, , z] = at(i, r + 0.35, 0);
      box(out, 'wall', [x - 0.28, x + 0.28], [z - 0.28, z + 0.28], [38.3, 47.2], concrete, false);
    }
  }
}

/** The corner tower of slats and strip windows, over the canopy with the name. */
function cornerTower(out, detail) {
  const [x0, x1, z0, z1] = [-33.7, -24.5, 9.8, 20.6];
  box(out, 'wall', [x0 + 0.4, x1], [z0 + 0.1, z1 - 0.4], [13.5, 28.2], concrete);
  const posts = [
    [x0, z1 - 1, 32.2],
    [x0, z0, 39.4],
    [x1 - 1, z1 - 1, 39.4],
  ];
  for (const [x, z, top] of posts) box(out, 'wall', [x, x + 1], [z, z + 1], [13.5, top], concrete, false);
  const bands = [
    [13.5, 16.4, 0],
    [16.4, 19.5, 1],
    [19.5, 21.4, 0],
    [21.4, 24.6, 1],
    [24.6, 32, 0],
  ];
  for (const [y0, y1, glazed] of bands) {
    if (glazed) {
      windows(out, Math.max(1, detail), 'E', z1 - 0.2, [[x0 + 1, x1 - 1]], [[y0, y1]]);
      windows(out, Math.max(1, detail), 'S', x0 + 0.2, [[z0 + 1, z1 - 1]], [[y0, y1]]);
    } else {
      slats(out, detail, 'E', z1 - 0.3, x0 + 1, x1 - 1, y0, y1, 0.5);
      slats(out, detail, 'S', x0 + 0.3, z0 + 1, z1 - 1, y0, y1, 0.5);
    }
  }
  // Beside it a lower concrete frame joins the arcade block.
  box(out, 'wall', [x1, -15.4], [8, 20.4], [13.5, 23.5], concrete);
  windows(out, detail, 'E', 20.4, [[-23.4, -16.6]], [[14.7, 17.8], [19.3, 22.4]]);
  if (detail > 0) box(out, 'trim', [x1, -13.6], [15.4, 19.2], [23.7, 24.2], letterRed);

  // Below: a recessed glass floor with leaning bays, and an open entry between square columns.
  box(out, 'wall', [-33.5, -15.4], [6, 19.4], [7.6, 8.2], concrete);
  box(out, 'glass', [-33, -15.4], [6, 18.9], [8.2, 12.5], pane);
  box(out, 'glass', [-31, -15.4], [6, 14.4], [floor, 7.6], paneDeep);
  box(out, 'base', [-33.6, -15.6], [6, 20.6], [0.02, floor], shadow, false);
  for (const [x, z] of [[-33.6, 18.6], [-24.9, 18.6], [-17.3, 18.6], [-33.6, 9.2]]) {
    box(out, 'wall', [x, x + 1.9], [z, z + 1.9], [floor, 12.5], concrete, false);
  }
  if (detail > 0) {
    for (const span of [[-31.4, -25.4], [-22.8, -17.6]]) bay(out, detail, 'E', 19.4, span);
    bay(out, detail, 'S', -33.5, [11.6, 17.9]);
  }
  box(out, 'wall', [-35.8, -13.8], [4.4, 22.3], [12.5, 13.5], concrete);
  if (detail > 0) {
    lettering(out, 'S', -35.7, 6, 'SAN DIEGO', 1.6, 1.4);
    lettering(out, 'E', 22.2, -34.9, 'CENTRAL LIBRARY', 1.6, 1);
  }
}
/** A glass bay that leans out toward its top. */
function bay(out, detail, side, at, [a, b]) {
  const [y0, y1, low, high] = [7.9, 12.3, 0.7, 1.7];
  const p = (u, y, off) => (side === 'E' ? [u, y, at + off] : [at - off, y, u]);
  const quad = (slot, paint, ...q) => {
    tri(out, slot, q[0], q[1], q[2], paint);
    tri(out, slot, q[0], q[2], q[3], paint);
  };
  const front = (u0, u1, v0, v1, lifted) => {
    const off = (v) => low + ((high - low) * (v - y0)) / (y1 - y0) + lifted;
    return [p(u0, v0, off(v0)), p(u1, v0, off(v0)), p(u1, v1, off(v1)), p(u0, v1, off(v1))];
  };
  quad('glass', pane, ...front(a, b, y0, y1, 0));
  quad('glass', paneDeep, p(a, y0, 0), p(a, y0, low), p(a, y1, high), p(a, y1, 0));
  quad('glass', paneDeep, p(b, y0, low), p(b, y0, 0), p(b, y1, 0), p(b, y1, high));
  quad('wall', concrete, p(a, y0, 0), p(b, y0, 0), p(b, y0, low), p(a, y0, low));
  if (detail < 2) return;
  for (let i = 0; i <= 4; i++) {
    const u = a + ((b - a) * i) / 4;
    quad('trim', frame, ...front(Math.max(a, u - 0.06), Math.min(b, u + 0.06), y0, y1, 0.05));
  }
  for (const y of [y0, 10, 12.1]) quad('trim', frame, ...front(a, b, y, y + 0.12, 0.09));
}
// Letter strokes on a unit square, as [u0, v0, u1, v1].
const strokes = {
  A: [[0, 0, 0.4, 1], [0.4, 1, 0.8, 0], [0.16, 0.35, 0.64, 0.35]],
  B: [[0, 0, 0, 1], [0, 1, 0.55, 0.92], [0.55, 0.92, 0.55, 0.58], [0, 0.52, 0.62, 0.52], [0.66, 0.5, 0.66, 0.08], [0, 0, 0.66, 0.06]],
  C: [[0.7, 0.86, 0.35, 1], [0.35, 1, 0, 0.7], [0, 0.7, 0, 0.3], [0, 0.3, 0.35, 0], [0.35, 0, 0.7, 0.14]],
  D: [[0, 0, 0, 1], [0, 1, 0.4, 1], [0.4, 1, 0.7, 0.7], [0.7, 0.7, 0.7, 0.3], [0.7, 0.3, 0.4, 0], [0.4, 0, 0, 0]],
  E: [[0, 0, 0, 1], [0, 1, 0.6, 1], [0, 0.52, 0.5, 0.52], [0, 0, 0.6, 0]],
  G: [[0.7, 0.86, 0.35, 1], [0.35, 1, 0, 0.7], [0, 0.7, 0, 0.3], [0, 0.3, 0.35, 0], [0.35, 0, 0.7, 0.14], [0.7, 0.14, 0.7, 0.45], [0.7, 0.45, 0.42, 0.45]],
  I: [[0.1, 0, 0.1, 1]],
  L: [[0, 0, 0, 1], [0, 0, 0.55, 0]],
  N: [[0, 0, 0, 1], [0, 1, 0.7, 0], [0.7, 0, 0.7, 1]],
  O: [[0.35, 1, 0, 0.7], [0, 0.7, 0, 0.3], [0, 0.3, 0.35, 0], [0.35, 0, 0.7, 0.3], [0.7, 0.3, 0.7, 0.7], [0.7, 0.7, 0.35, 1]],
  R: [[0, 0, 0, 1], [0, 1, 0.6, 0.92], [0.6, 0.92, 0.6, 0.55], [0.6, 0.55, 0, 0.48], [0.25, 0.5, 0.66, 0]],
  S: [[0.62, 0.86, 0.32, 1], [0.32, 1, 0.02, 0.78], [0.02, 0.78, 0.62, 0.3], [0.62, 0.3, 0.32, 0], [0.32, 0, 0, 0.14]],
  T: [[0, 1, 0.7, 1], [0.35, 0, 0.35, 1]],
  Y: [[0, 1, 0.35, 0.5], [0.7, 1, 0.35, 0.5], [0.35, 0.5, 0.35, 0]],
};
const advance = { I: 0.36, L: 0.74, E: 0.8, A: 0.98 };
function lettering(out, side, at, start, text, size, spread) {
  let pen = start;
  for (const letter of text) {
    if (letter === ' ') {
      pen += size * 0.5 * spread;
      continue;
    }
    for (const [i, [u0, v0, u1, v1]] of strokes[letter].entries()) {
      const length = Math.hypot(u1 - u0, v1 - v0);
      const [du, dv] = [((u1 - u0) / length) * 0.09, ((v1 - v0) / length) * 0.09];
      const p = (u, v) => {
        const [along, y] = [pen + u * size, 13.6 + (v + 0.09) * size];
        const off = lift(side, at, -0.035 * i);
        return side === 'E' ? [along, y, off] : [off, y, along];
      };
      const q = [p(u0 - du + dv, v0 - dv - du), p(u1 + du + dv, v1 + dv - du), p(u1 + du - dv, v1 + dv + du), p(u0 - du - dv, v0 - dv + du)];
      tri(out, 'trim', q[0], q[1], q[2], letterRed);
      tri(out, 'trim', q[0], q[2], q[3], letterRed);
    }
    pen += size * (advance[letter] ?? 0.9) * spread;
  }
}

/** The glass core under the dome, with its concrete piers and dark steel frames. */
function core(out, detail) {
  const [x0, x1, z0, z1, top] = [-23.6, -9.5, -11.6, 15.2, 57];
  mass(out, [x0, x1], [z0, z1], [floor, top], paneDeep, 'glass');
  box(out, 'wall', [-17.6, -15.2], [z1 - 0.6, z1 + 0.7], [23.5, 59.5], concrete, false);
  box(out, 'wall', [x0 - 0.7, x0 + 0.6], [-3.4, -1.2], [13.5, 59.5], concrete, false);
  if (detail === 0) return;
  const spansE = [[x0, -17.6], [-15.2, x1]];
  const spansS = [[z0, -3.4], [-1.2, z1]];
  for (let y = 18; y < 32; y += 4.45) {
    for (const [a, b] of spansE) box(out, 'wall', [a, b], [z1 - 0.1, z1 + 0.75], [y, y + 0.45], concrete);
    for (const [a, b] of spansS) box(out, 'wall', [x0 - 0.75, x0 + 0.1], [a, b], [y, y + 0.45], concrete);
  }
  const rows = detail > 1 ? [36.4, 40.8, 45.2, 49.6, 54] : [40.8, 49.6];
  for (const y of rows) {
    const h = y === 40.8 || y === 49.6 ? 0.75 : 0.16;
    for (const [side, at, a, b] of [['E', z1, x0, x1], ['S', x0, z0, z1], ['N', x1, z0, z1], ['W', z0, x0, x1]]) {
      pane4(out, 'trim', side, lift(side, at, 0.12), a, b, y, y + h, frame);
    }
  }
  if (detail < 2) return;
  for (const [side, at, a, b] of [['E', z1, x0, x1], ['S', x0, z0, z1], ['N', x1, z0, z1]]) {
    const count = Math.round((b - a) / 1.75);
    for (let i = 0; i <= count; i++) {
      const u = a + ((b - a) * i) / count;
      const w = i % 4 === 0 ? 0.2 : 0.06;
      pane4(out, 'trim', side, lift(side, at, 0.08), u - w, u + w, side === 'N' ? 38.3 : 13.5, top, i % 4 === 0 ? frame : silverDim);
    }
  }
}

/** Concrete slab, slatted flank and low wing on the south-west; the court between them and the tower. */
function southWest(out, detail) {
  box(out, 'wall', [-37.6, -23.6], [-13.1, -11.5], [floor, 56], concrete, false);
  const rows = [19.2, 24.9, 30.6, 36.3, 41.9].map((y) => [y, y + 4]);
  windows(out, detail, 'E', -11.5, [[-32.8, -29.6]], rows);
  if (detail > 0) {
    windows(out, detail, 'E', -11.5, [[-32.1, -30.4]], [[48, 51.4]], paneDeep);
    box(out, 'wall', [-32.8, -29.4], [-11.6, -9.9], [47, 48.2], concrete);
    windows(out, detail, 'W', -13.1, [[-28.6, -26]], [[48, 51.4]], paneDeep);
  }
  mass(out, [-37.6, -23.6], [-18.6, -13.1], [floor, 46.5]);
  slats(out, detail, 'S', -37.6, -18.5, -13.2, 25.4, 46.3);
  mass(out, [-27.5, -23.6], [-28.35, -18.6], [floor, 41]);
  mass(out, [-47.8, -37.6], [-28.35, -11.5], [12, 25.3]);
  box(out, 'wall', [-48.7, -37.6], [-28.35, -10.6], [12, 13.1], concrete);
  box(out, 'glass', [-46.4, -37.6], [-27.6, -13], [floor, 12], paneDeep, false);
  for (const [x, z] of detail === 0 ? [] : [[-47.7, -13.5], [-47.7, -21], [-47.7, -28.3], [-39.6, -13.5]]) {
    box(out, 'wall', [x, x + 1.8], [z, z + 1.9], [floor, 12], concrete, false);
  }
  const wingRows = [[14.6, 18], [20.3, 23.8]];
  windows(out, detail, 'E', -11.5, [[-46.3, -43.3], [-41.1, -38]], wingRows);
  windows(out, detail, 'S', -47.8, [[-27.4, -24.8], [-23.4, -20.8], [-19.4, -16.8], [-15.4, -12.8]], wingRows);
  // The court front: tall folding doors, a red fascia and the turquoise canopy.
  box(out, 'glass', [-34.4, -23.6], [-11.5, 7.6], [floor, 12.4], paneDeep);
  windows(out, detail, 'S', -34.4, [[-11.3, 7.4]], [[floor + 0.1, 8.4], [10, 12]], paneDeep);
  box(out, 'trim', [-35, -26], [-9.6, 4.3], [13, 13.6], letterRed);
  box(out, 'trim', [-39.6, -33.4], [-11.3, 6.6], [9, 9.65], teal);
}

/** The sides away from Park Boulevard: concrete with window rows, and the leaning reading room. */
function northWest(out, detail) {
  mass(out, [-9.5, 36.4], [-20.2, 20.7], [floor, 38.3]);
  mass(out, [36.4, 45], [-19.5, 19.2], [floor, 43.8]);
  mass(out, [15.4, 36.4], [-28.5, -20.2], [floor, 43.8]);
  mass(out, [-23.6, -9.5], [-20.2, -11.6], [floor, 43.8]);
  mass(out, [-24.4, -3.7], [westWall, -20.2], [foot, 38.3]);
  box(out, 'wall', [-24.4, -3.7], [-35.6, westWall], [6.2, 38.3], concrete);
  for (const x of [-24.4, -17.9, -11.6, -5]) {
    box(out, 'wall', [x, x + 1.3], [-35.6, -34.4], [foot, 6.2], concrete, false);
  }
  const floors = [6.6, 11, 15.4, 19.8, 24.2, 28.6, 33, 37.8].map((y) => [y, y + 3.2]);
  windows(out, detail, 'E', 19.2, [[38, 41.4]], floors);
  windows(out, detail, 'N', 45, [[4.6, 9.4], [-1.4, 3], [-7.4, -3], [-13.4, -9], [-18.8, -15]], floors);
  windows(out, detail, 'W', -28.5, [[17, 21], [23, 27], [29, 33.6]], floors);
  windows(out, detail, 'W', -20.2, [[-1.6, 3], [5, 9.6], [11, 14.6]], floors.slice(0, 7));
  windows(out, detail, 'W', -35.6, [[-22.6, -17], [-15.4, -11], [-9.4, -5]], floors.slice(1, 7));
  if (detail > 0) {
    box(out, 'trim', [45, 46.3], [-3, 3.2], [8.4, 9], letterRed);
    box(out, 'wall', [45, 46.5], [-3.2, 3.4], [5, 5.6], concrete);
  }
  // Glass walls that lean out and a roof slab that rises toward the west.
  const low = [[-24, -35.2], [-4.2, -35.2], [-4.2, -20.4], [-24, -20.4]];
  const high = [[-26, -38], [-3.4, -38], [-3.4, -20.4], [-26, -20.4]];
  const topAt = (z) => 53.6 - (z + 20.4) * 0.12;
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const a = [low[i][0], 38.3, low[i][1]];
    const b = [low[j][0], 38.3, low[j][1]];
    const c = [high[j][0], topAt(high[j][1]), high[j][1]];
    const e = [high[i][0], topAt(high[i][1]), high[i][1]];
    tri(out, 'glass', b, a, e, pane);
    tri(out, 'glass', b, e, c, pane);
    if (detail < 2 || i === 2) continue;
    for (let k = 0; k <= 8; k++) {
      const mix = (p, q, t) => p.map((v, n) => v + (q[n] - v) * t);
      beam(out, 'trim', mix(a, b, k / 8), mix(e, c, k / 8), 0.14, 0.14, silverDim);
    }
    for (const t of [0.02, 0.34, 0.67]) {
      beam(out, 'trim', a.map((v, n) => v + (e[n] - v) * t), b.map((v, n) => v + (c[n] - v) * t), 0.14, 0.14, silverDim);
    }
  }
  const p = (x, z, up) => [x, topAt(z) + up, z];
  const ring = [[-27.2, -19.8], [-2.2, -19.8], [-2.2, -39.2], [-27.2, -39.2]];
  const top = ring.map(([x, z]) => p(x, z, 0.7));
  const under = ring.map(([x, z]) => p(x, z, 0));
  const quad = (a, b, c, e, paint) => {
    tri(out, 'trim', a, b, c, paint);
    tri(out, 'trim', a, c, e, paint);
  };
  quad(...top, silverDim);
  quad(...under.toReversed(), shadow);
  for (let i = 0; i < 4; i++) quad(under[i], under[(i + 1) % 4], top[(i + 1) % 4], top[i], silverDim);
}

/** Eight trussed ribs and, between them, sails of level slats with stepped lower edges. */
const dome = { x: -14.1, z: 0.5, radius: 21.7932, rise: 24.3, top: 77.724 };
/** Lower edge of each sail at its left and right end, seen from outside, from rib 22.5° on. */
const sailEdges = [
  [57, 45], // between the ribs at 22.5° and 67.5° (north-east)
  [55, 45], // east
  [50, 44], // south-east
  [57, 46], // south
  [58, 56], // south-west, over the concrete slab
  [57, 45],
  [57, 45],
  [57, 45],
];
function onDome(angle, y, inset = 0) {
  const s = Math.min(1, (y - (dome.top - dome.rise)) / dome.rise);
  const r = dome.radius * Math.sqrt(Math.max(0, 1 - s * s)) - inset;
  return [dome.x + r * Math.cos(angle), y, dome.z + r * Math.sin(angle)];
}
function latitudes(low, high, rows) {
  // Equal steps along the curve rather than in height.
  const mid = dome.top - dome.rise;
  const [a, b] = [low, high].map((y) => Math.asin((y - mid) / dome.rise));
  return Array.from({ length: rows + 1 }, (_, i) => mid + dome.rise * Math.sin(a + ((b - a) * i) / rows));
}
function sails(out, detail) {
  const turn = Math.PI / 4;
  const parts = [2, 3, 5][detail];
  const heights = latitudes(43.6, 77.2, [6, 14, 44][detail]);
  for (const [i, [left, right]] of sailEdges.entries()) {
    // Seen from outside the angle grows toward the left.
    const start = Math.PI / 8 + i * turn;
    const margin = 0.035;
    for (let k = 0; k < parts; k++) {
      const a0 = start + margin + ((turn - 2 * margin) * k) / parts;
      const a1 = start + margin + ((turn - 2 * margin) * (k + 1)) / parts;
      const edge = right + ((left - right) * k) / (parts - 1);
      for (let j = 0; j < heights.length - 1; j++) {
        const [y0, y1] = [heights[j], heights[j] + (heights[j + 1] - heights[j]) * 0.72];
        if (y0 < edge - 0.3) continue;
        const paint = (i + j) % 3 ? silver : silverDim;
        const q = [onDome(a1, y0), onDome(a0, y0), onDome(a0, y1, 0.05), onDome(a1, y1, 0.05)];
        tri(out, 'trim', q[0], q[1], q[2], paint);
        tri(out, 'trim', q[0], q[2], q[3], paint);
        if (detail === 0) continue;
        tri(out, 'trim', q[2], q[1], q[0], silverDim);
        tri(out, 'trim', q[3], q[2], q[0], silverDim);
      }
    }
  }
}
function ribs(out, detail) {
  // Two ribs end on the concrete slab, the others on posts and on the roof terrace.
  const feet = (i) => (i === 4 || i === 5 ? 54.5 : 43);
  const steps = [3, 5, 9][detail];
  for (let i = 0; i < 8; i++) {
    const heights = latitudes(feet(i), 77.4, steps);
    const angle = Math.PI / 8 + (i * Math.PI) / 4;
    const side = (y) => Math.min(0.9, 0.35 + (77.4 - y) * 0.12);
    const outer = (y, s) => {
      const [x, , z] = onDome(angle, y, 0.16);
      return [x - Math.sin(angle) * side(y) * s, y, z + Math.cos(angle) * side(y) * s];
    };
    const inner = (y) => onDome(angle, y - (y > 70 ? 1.8 : 0), y > 70 ? 0.4 : 2.1);
    const thick = 0.3;
    for (let j = 0; j < steps; j++) {
      const [y0, y1] = [heights[j], heights[j + 1]];
      if (detail < 2) {
        // From afar a rib is one flat band, or two with the air of the truss between them.
        for (const [s0, s1] of detail ? [[-1.25, -0.55], [0.55, 1.25]] : [[-0.8, 0.8]]) {
          const q = [outer(y0, s1), outer(y0, s0), outer(y1, s0), outer(y1, s1)];
          tri(out, 'trim', q[0], q[1], q[2], steel);
          tri(out, 'trim', q[0], q[2], q[3], steel);
        }
        continue;
      }
      for (const s of [-1, 1]) beam(out, 'trim', outer(y0, s), outer(y1, s), thick, thick, steel);
      const last = j === steps - 1;
      if (!last) beam(out, 'trim', inner(y0), inner(y1), thick, thick, steel);
      for (const s of [-1, 1]) if (!last) beam(out, 'trim', outer(y0, s), inner(y1), 0.16, 0.16, steel);
      beam(out, 'trim', outer(y0, j % 2 ? 1 : -1), outer(y1, j % 2 ? -1 : 1), 0.16, 0.16, steel);
    }
  }
  // Struts from the two free posts of the corner tower to the feet of their ribs, and to the core.
  if (detail === 0) return;
  for (const [post, k, back] of [
    [[-33.2, 39.3, 10.3], 3, [-24, 36, 5]],
    [[-25, 39.3, 20.1], 2, [-20, 36, 15.4]],
  ]) {
    beam(out, 'trim', post, onDome(Math.PI / 8 + (k * Math.PI) / 4, feet(k), 0.5), 0.5, 0.5, steel);
    beam(out, 'trim', post, back, 0.45, 0.45, steel);
  }
}
/** The crown where the ribs meet carries the published height. */
function crown(out, detail) {
  const count = detail ? 16 : 8;
  const p = (i, r, y) => {
    const t = (-i / count) * Math.PI * 2;
    return [dome.x + r * Math.cos(t), y, dome.z + r * Math.sin(t)];
  };
  const [r, low] = [1.7, 77.25];
  for (let i = 0; i < count; i++) {
    tri(out, 'trim', p(i, r, dome.top), p(i + 1, r, dome.top), [dome.x, dome.top, dome.z], steel);
    tri(out, 'trim', p(i, r, low), p(i + 1, r, low), p(i + 1, r, dome.top), steel);
    tri(out, 'trim', p(i, r, low), p(i + 1, r, dome.top), p(i, r, dome.top), steel);
  }
}

function make(out, detail) {
  foundation(out);
  northWest(out, detail);
  southWest(out, detail);
  core(out, detail);
  northEast(out, detail);
  drum(out, detail);
  cornerTower(out, detail);
  sails(out, detail);
  ribs(out, detail);
  crown(out, detail);
}
const level = (detail, maxTriangles) =>
  layered(outward((out) => make(out, detail), { grade: 0, maxTriangles }));
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildMaster = level(2, 24000);
