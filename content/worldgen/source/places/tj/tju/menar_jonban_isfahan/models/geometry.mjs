/** Brick porch over a tomb with one wide pointed arch and two slim minarets on square bases. */
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { graph: 'brick', slot: 'wall', roughness: 0.83 },
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.87 },
  decorative: { graph: 'stone_limestone', slot: 'trim', roughness: 0.81 },
  crown: { graph: 'brick', slot: 'roof', roughness: 0.84 },
  tile: { slot: 'trim', localRef: 'palette:#ffffff', name: 'Glazed tile', roughness: 0.35 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', name: 'Openings in shade', roughness: 0.8 },
  timber: { slot: 'door', localRef: 'palette:#ffffff', name: 'Old timber', roughness: 0.85 },
};
const brick = rgb('cdab7c');
const light = rgb('dcc093');
const inner = rgb('bb9565');
const base = rgb('c4ad8a');
const pale = rgb('e6d5b4');
const teal = rgb('3d8a90');
const deep = rgb('34557c');
const shade = rgb('4a3a2c');
const timber = rgb('57402f');

const foot = -2;
const half = 7.45;
const front = 8.2;
const back = -8.3;
const slab = 5.9; // back of the tall front wall
const roof = 10;
const body = 8.9;
const arch = { half: 4.15, spring: 4.5, rise: 4.6 };
const deepWall = 1.4;
const F = facade([0, front], [1, 0]);

/** Points of a Persian arch, steep at the springing and nearly straight toward the point, from left to right. */
function curve(h, spring, rise, n) {
  const side = Array.from({ length: n + 1 }, (_, i) => {
    const s = Math.sin(((1 - i / n) * Math.PI) / 2);
    return [h * s, spring + rise * (1 - 0.62 * s - 0.38 * s ** 6)];
  });
  return [...side.map(([u, y]) => [-u, y]), ...side.slice(0, -1).reverse()];
}

/** Wall with one arched opening: front face, brick jambs and the underside of the arch. */
function archedWall(out, G, { u0, u1, y0, y1, d, depth, h, spring, rise, n, wall, soffit, slot = 'brick' }) {
  const p = curve(h, spring, rise, n);
  const q = (a, b, c, e) => quad4(out, 'brick', G.P(a, b, d), G.P(c, b, d), G.P(c, e, d), G.P(a, e, d), wall);
  q(u0, y0, -h, y1);
  q(h, y0, u1, y1);
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b] = [p[i], p[i + 1]];
    quad4(out, 'brick', G.P(a[0], a[1], d), G.P(b[0], b[1], d), G.P(b[0], y1, d), G.P(a[0], y1, d), wall);
    quad4(out, slot, G.P(a[0], a[1], d - depth), G.P(b[0], b[1], d - depth), G.P(b[0], b[1], d), G.P(a[0], a[1], d), soffit);
  }
  for (const s of [-1, 1]) {
    const c = [G.P(s * h, y0, d), G.P(s * h, y0, d - depth), G.P(s * h, spring, d - depth), G.P(s * h, spring, d)];
    quad4(out, 'brick', ...(s < 0 ? c : c.reverse()), wall);
  }
}

/** Flat band that follows an arch, w wide, on a wall. */
function archBand(out, slot, G, { h, spring, rise, y0, n, w, d, color }) {
  const a = [[-h, y0], ...curve(h, spring, rise, n), [h, y0]];
  const b = [[-h + w, y0], ...curve(h - w, spring, rise - w * 1.15, n), [h - w, y0]];
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, G.P(b[i][0], b[i][1], d), G.P(b[i + 1][0], b[i + 1][1], d), G.P(a[i + 1][0], a[i + 1][1], d), G.P(a[i][0], a[i][1], d), color);
}

/** Pointed panel: a dark or brick field with a raised brick edge. */
function niche(out, G, u, y0, w, h, { color = inner, slot = 'brick', d = 0.03, edge = 0.12, n = 3, rise = 0.55 * w } = {}) {
  const top = curve(w / 2, y0 + h - rise, rise, n);
  const ring = [[-w / 2, y0], [w / 2, y0], ...top.slice().reverse()];
  fan(out, slot, ring.map(([a, y]) => G.P(u + a, y, d)), color);
  if (!edge) return;
  const path = [[-w / 2, y0], ...top, [w / 2, y0]];
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1e-3) continue;
    const [x, y] = [(-(b[1] - a[1]) / l) * edge, ((b[0] - a[0]) / l) * edge];
    const p = (v, e) => G.P(u + v[0], v[1], e);
    const [c, f] = [[a[0] + x, a[1] + y], [b[0] + x, b[1] + y]];
    quad4(out, 'brick', p(a, d + 0.1), p(b, d + 0.1), p(f, d + 0.1), p(c, d + 0.1), light);
    quad4(out, 'brick', p(a, d), p(b, d), p(b, d + 0.1), p(a, d + 0.1), inner);
    quad4(out, 'brick', p(c, d + 0.1), p(f, d + 0.1), p(f, 0), p(c, 0), inner);
  }
}

function minaret(out, x, z, level) {
  const n = [8, 10, 16, 24][level];
  // Square base with a doorway to the roof.
  const w = 1.02;
  const rings = [
    [roof - 0.6, w + 0.05],
    [roof + 1.85, w - 0.1],
  ].map(([y, h]) => [[-h, h], [h, h], [h, -h], [-h, -h]].map(([a, b]) => [x + a, y, z + b]));
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'brick', rings[0][i], rings[0][j], rings[1][j], rings[1][i], brick);
  }
  quad4(out, 'crown', ...rings[1], light);
  if (level) {
    const s = x < 0 ? 1 : -1;
    const G = facade([x + s * (w + 0.02), z], [0, -s]);
    niche(out, G, 0, roof + 0.05, 0.75, 1.55, { slot: 'dark', color: shade, d: 0.03, edge: 0 });
  }
  const y0 = roof + 1.85;
  const r = (y) => 0.68 - ((y - y0) / 4.6) * 0.12;
  const layer = (y, more = 0) => [y, r(y) + more, r(y) + more];
  lathe(out, 'decorative', [x, z], [layer(y0), layer(14.55)], n, pale, { capTop: false });
  // Lantern with four openings, eaves and a flat dome with a finial.
  const lantern = [layer(14.55), layer(14.62, 0.05), layer(16.05, 0.05)];
  lathe(out, 'decorative', [x, z], lantern, n, pale, { capTop: false });
  lathe(out, 'crown', [x, z], [[16.05, 0.7, 0.7], [16.2, 0.72, 0.72], [16.45, 0.5, 0.5], [16.6, 0.08, 0.08]], n, light, { capTop: false, capBottom: true });
  lathe(
    out,
    'tile',
    [x, z],
    level > 1
      ? [[16.58, 0.07, 0.07], [16.68, 0.14, 0.14], [16.78, 0.05, 0.05], [16.9, 0.11, 0.11], [17, 0.04, 0.04], [17.12, 0.08, 0.08], [17.5, 0.012, 0.012]]
      : [[16.58, 0.1, 0.1], [17.5, 0.03, 0.03]],
    level > 1 ? 8 : 4,
    deep,
  );
  if (level)
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2 + Math.PI / 4;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const G = facade([x + c * 0.61, z + s * 0.61], [s, -c]);
      niche(out, G, 0, 14.8, 0.42, 1.05, { slot: 'dark', color: shade, d: 0.02, edge: 0, n: 2, rise: 0.3 });
    }
  if (!level) return;
  // Tile bands and the diagonal pattern of glazed bricks.
  const band = (a, b, color) => lathe(out, 'tile', [x, z], [layer(a, 0.02), layer(b, 0.02)], n, color, { capTop: false });
  band(y0 + 0.16, y0 + 0.28, deep);
  band(y0 + 0.36, y0 + 0.6, teal);
  band(y0 + 0.66, y0 + 0.74, deep);
  band(14.32, 14.42, deep);
  if (level > 1) {
    const turns = 10;
    for (let row = 0; row < 7; row++)
      for (let i = 0; i < turns; i++) {
        const y = y0 + 0.98 + row * 0.25;
        const a = ((i + (row % 2) / 2) / turns) * 2 * Math.PI;
        const R = r(y) + 0.02;
        const at = (da, dy) => [x + R * Math.cos(a + da), y + dy, z + R * Math.sin(a + da)];
        const e = 0.075;
        quad4(out, 'tile', at(0, -0.08), at(-e / R, 0), at(0, 0.08), at(e / R, 0), (row + i) % 3 ? teal : deep);
      }
  }
  // Ends of the beams that tie the masonry.
  const beams = [
    [14.5, 1.05],
    [y0 - 0.06, 1.45],
  ];
  for (const [y, reach] of beams)
    for (const o of level > 1 ? [-0.3, 0.3] : [0]) {
      abox(out, 'timber', [x - reach, y - 0.05, z + o - 0.05], [x + reach, y + 0.05, z + o + 0.05], timber);
      abox(out, 'timber', [x + o - 0.05, y + 0.05, z - reach], [x + o + 0.05, y + 0.15, z + reach], timber);
    }
}

/** Room behind the arch: two storeys of niches, a cross arch and tiled edges. */
function porch(out, level) {
  const n = [3, 5, 8, 12][level];
  const { half: h, spring, rise } = arch;
  const cross = { half: h - 0.5, spring, rise: rise - 0.7 };
  // The vault stays under the lower roof, so it springs a little flatter than the front arch.
  const low = rise - 0.3;
  const [zc, zb] = [4.9, deepWall];
  const C = facade([0, zc], [1, 0]);
  archedWall(out, C, { u0: -h, u1: h, y0: 0, y1: body - 0.1, d: 0, depth: 0.7, h: cross.half, spring, rise: cross.rise, n, wall: inner, soffit: teal, slot: 'tile' });
  // Side walls and vault between front wall, cross arch and back wall.
  for (const [z0, z1] of [
    [zc, front - 0.9],
    [zb, zc - 0.7],
  ]) {
    const p = [[-h, 0], ...curve(h, spring, low, n), [h, 0]];
    for (let i = 0; i + 1 < p.length; i++) {
      const [a, b] = [p[i], p[i + 1]];
      quad4(out, 'brick', [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1], inner);
    }
    if (level)
      for (const s of [-1, 1]) {
        const G = facade([s * h, (z0 + z1) / 2], [0, s]);
        niche(out, G, 0, 0.7, 1.5, 2.6, { color: rgb('a5804f'), n: level > 1 ? 3 : 1, edge: level > 1 ? 0.1 : 0 });
        fbox(out, 'tile', G, -(z1 - z0) / 2, (z1 - z0) / 2, 3.72, 4.02, 0, 0.05, deep);
      }
  }
  const [high, flat] = [curve(h, spring, rise, n), curve(h, spring, low, n)];
  for (let i = 0; i + 1 < high.length; i++) {
    const z = front - 0.9;
    const at = ([x, y]) => [x, y, z];
    const list = [at(flat[i]), at(flat[i + 1]), at(high[i + 1]), at(high[i])];
    if (i === 0) tri(out, 'brick', list[1], list[2], list[0], inner);
    else if (i + 2 === high.length) tri(out, 'brick', list[0], list[1], list[3], inner);
    else quad4(out, 'brick', ...list, inner);
  }
  const K = facade([0, zb], [1, 0]);
  const ring = [[-h, 0], [h, 0], ...curve(h, spring, low, n).slice().reverse()];
  fan(out, 'brick', ring.map(([u, y]) => K.P(u, y, 0)), inner);
  abox(out, 'stone', [-h, foot, zb], [h, 0.12, front - 0.02], base, { bottom: false });
  if (!level) return;
  for (const u of [-2.45, 2.45]) {
    niche(out, K, u, 0.7, 1.6, 2.7, { color: rgb('a5804f'), n: level > 1 ? 3 : 1, edge: level > 1 ? 0.1 : 0 });
    niche(out, K, u, 4.2, 1.35, 2.5, { slot: 'dark', color: shade, n: level > 1 ? 3 : 1, edge: level > 1 ? 0.1 : 0 });
  }
  niche(out, K, 0, 0.12, 1.7, 3.1, { slot: 'dark', color: shade, n: level > 1 ? 3 : 1, edge: level > 1 ? 0.12 : 0 });
  fbox(out, 'tile', K, -3.6, 3.6, 3.7, 4, 0, 0.06, deep);
  fbox(out, 'tile', K, -1.15, 1.15, 3.55, 4.4, 0, 0.1, teal);
  // Glazed strips on the edges of both arches.
  archBand(out, 'tile', C, { h: cross.half + 0.3, spring, rise: cross.rise + 0.34, y0: 3.7, n, w: 0.26, d: 0.04, color: deep });
}

function build(out, level) {
  const n = [3, 5, 8, 12][level];
  const { half: h, spring, rise } = arch;
  // Tall front wall with the arch.
  archedWall(out, F, { u0: -half, u1: half, y0: 0.9, y1: roof, d: 0, depth: 0.9, h, spring, rise, n, wall: brick, soffit: teal, slot: 'tile' });
  quad4(out, 'crown', [-half, roof, front], [half, roof, front], [half, roof, slab], [-half, roof, slab], light);
  quad4(out, 'brick', [half, body, slab], [-half, body, slab], [-half, roof, slab], [half, roof, slab], brick);
  // Sides, back and lower roof.
  for (const s of [-1, 1]) {
    const a = [[s * half, 0.9, front], [s * half, 0.9, slab], [s * half, roof, slab], [s * half, roof, front]];
    quad4(out, 'brick', ...(s > 0 ? a : a.reverse()), brick);
    const b = [[s * half, 0.9, slab], [s * half, 0.9, back], [s * half, body, back], [s * half, body, slab]];
    quad4(out, 'brick', ...(s > 0 ? b : b.reverse()), brick);
    // Slightly wider lower courses on both sides of the opening.
    const [x0, x1] = s > 0 ? [h - 0.02, half + 0.2] : [-half - 0.2, -h + 0.02];
    abox(out, 'stone', [x0, foot, slab], [x1, 0.9, front + 0.15], base, { bottom: false });
  }
  quad4(out, 'brick', [half, 0.9, back], [-half, 0.9, back], [-half, body, back], [half, body, back], brick);
  quad4(out, 'crown', [-half, body, slab], [half, body, slab], [half, body, back], [-half, body, back], light);
  abox(out, 'stone', [-half - 0.15, foot, back - 0.1], [half + 0.15, 0.9, deepWall - 0.05], base, { bottom: false });
  for (const s of [-1, 1]) abox(out, 'stone', s > 0 ? [h + 0.05, foot, deepWall - 0.1] : [-half - 0.15, foot, deepWall - 0.1], s > 0 ? [half + 0.15, 0.9, slab + 0.1] : [-h - 0.05, 0.9, slab + 0.1], base, { bottom: false });
  porch(out, level);
  if (level) {
    // Rim of the arch, frame above it and the pointed panels of the piers.
    archBand(out, 'brick', F, { h: h + 0.34, spring, rise: rise + 0.36, y0: 0.9, n, w: 0.3, d: 0.05, color: light });
    fbox(out, 'brick', F, -h - 0.55, h + 0.55, 9.52, 9.68, 0, 0.09, light, { bottom: true });
    for (const s of [-1, 1]) {
      fbox(out, 'brick', F, s * (h + 0.55) - 0.08, s * (h + 0.55) + 0.08, 0.9, 9.52, 0, 0.09, light);
      const u = s * 6.05;
      const e = level > 1 ? 0.12 : 0;
      niche(out, F, u, 7, 1.5, 2.45, { edge: e, n: level > 1 ? 3 : 1 });
      niche(out, F, u, 4.75, 1.5, 1.85, { edge: e, n: level > 1 ? 3 : 1 });
      niche(out, F, u, 1.25, 1.5, 3.15, { edge: e, n: level > 1 ? 3 : 1 });
    }
    // Parapet courses.
    fbox(out, 'brick', F, -half, half, roof - 0.16, roof + 0.12, -0.35, 0.06, light, { bottom: true });
    for (const s of [-1, 1]) abox(out, 'brick', [s * half - 0.18, body, back], [s * half + 0.05, body + 0.22, slab], light);
    abox(out, 'brick', [-half, body, back - 0.05], [half, body + 0.22, back + 0.2], light);
    // Lattice windows high in the side walls.
    for (const s of [-1, 1]) {
      const G = facade([s * half, -1.5], [0, -s]);
      for (const u of [-3.4, 1.6]) niche(out, G, u, 5, 0.8, 1.5, { slot: 'dark', color: shade, n: 2, edge: level > 1 ? 0.08 : 0 });
    }
  }
  minaret(out, -6, 6.7, level);
  minaret(out, 6.18, 6.7, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
