/**
 * Heroes' Square, Budapest: the Millennium Monument by Albert Schickedanz and György Zala (1896-1929),
 * a Corinthian column with the Archangel Gabriel over the seven chieftains on horseback, and behind it
 * two quarter-circle colonnades with fourteen rulers and leaders between their columns.
 *
 * Frame (footprint.json): the origin is the column, +Z looks south-west down Andrássy Avenue, +X runs
 * south-east. Nothing of the monument is mapped as a building, so nothing is replaced; its plan follows the
 * mapped statues, whose directions give each colonnade's circle (radius 22.6 m about x = ±18.4, z = -16.8).
 * The left colonnade is drawn once in polar frames and mirrored for the right one; only the bronze groups
 * on the end piers differ. Heights come from a camera solved on fourteen mapped statues.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  pale: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.9 },
  shaft: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  bronze: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.2 },
  relief: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.65, metallic: 0.2 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.4, metallic: 0.3 },
};

const STONE = rgb('cbbfa3'),
  STONE_DARK = rgb('b6aa90'),
  WARM = rgb('d3c8af'),
  PALE = rgb('cfc8b8'),
  PALE_DARK = rgb('b9b1a1'),
  SHAFT = rgb('d8d2c4'),
  SHAFT_DARK = rgb('bcb5a5');
const BRONZE = rgb('6d9686'),
  BRONZE_DARK = rgb('557a6d'),
  BRONZE_PALE = rgb('82a898'),
  CAPITAL = rgb('67857a'),
  IRON = rgb('6d7680'),
  GOLD = rgb('c59f45');

const pick = (detail, ...values) => values[detail];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const less = (a, b) => a.map((v, i) => v - b[i]);
const unit = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((x) => x / l);
};
const mean = (r) => [0, 1, 2].map((i) => r.reduce((t, p) => t + p[i], 0) / r.length);

/** A polygon turned to look along dir. */
function facing(out, slot, points, dir, color) {
  const n = cross(less(points[1], points[0]), less(points[2], points[0]));
  const list = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (list.length === 3) tri(out, slot, ...list, color);
  else if (list.length === 4) quad4(out, slot, ...list, color);
  else fan(out, slot, list, color);
}
/** The same drawing set down by another frame; a mirrored frame turns every face round. */
function placed(out, to, flip = false) {
  const send = (name) => (slot, ref, points, _normal, ...more) => {
    const p = points.map(to);
    if (flip) p.reverse();
    out[name](slot, ref, p, unit(cross(less(p[1], p[0]), less(p[2], p[0]))), ...more);
  };
  return { addTriangle: send('addTriangle'), addQuad: send('addQuad'), addConvexPolygon: send('addConvexPolygon') };
}
/** A frame at a point: `turn` swings its +x towards -z, `k` scales it. */
const seat = (out, [x, y, z], turn = 0, k = 1) => {
  const c = Math.cos(turn) * k,
    s = Math.sin(turn) * k;
  return placed(out, ([a, b, d]) => [x + a * c + d * s, y + b * k, z - a * s + d * c]);
};
const slab = (out, slot, x0, x1, y0, y1, z0, z1, color, bottom = false) => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });
/** A lathe given one radius a layer. */
const turned = (out, slot, [x, z], layers, n, color, opt) => lathe(out, slot, [x, z], layers.map(([y, r]) => [y, r, r]), n, color, opt);

/** A limb swept along points [x, y, half breadth across z, half depth] in the plane z = side. */
function limb(out, slot, path, n, color, side = 0) {
  const rings = path.map(([x, y, w, d], i) => {
    const a = path[Math.max(0, i - 1)],
      b = path[Math.min(path.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return Array.from({ length: n }, (_, j) => {
      const q = ((j + 0.5) / n) * Math.PI * 2,
        c = Math.cos(q) * d;
      return [x - t[1] * c, y + t[0] * c, side + Math.sin(q) * w];
    });
  });
  for (let i = 0; i + 1 < rings.length; i++) {
    const [A, B] = [rings[i], rings[i + 1]],
      m = mean([...A, ...B]);
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n,
        q = [A[j], A[k], B[k], B[j]],
        dir = less(mean(q), m);
      facing(out, slot, [q[0], q[1], q[2]], dir, color);
      facing(out, slot, [q[0], q[2], q[3]], dir, color);
    }
  }
  for (const [r, o] of [[rings[0], rings[1]], [rings.at(-1), rings.at(-2)]]) facing(out, slot, r, less(mean(r), mean(o)), color);
}

// ---- Bronzes -------------------------------------------------------------------------------------------
/** A horse of life size along +x; `rear` lifts both forelegs, `rider` seats a helmeted chieftain on it. */
function horse(out, n, color, { rear = false, rider = false, detail = 3 } = {}) {
  const slot = 'bronze';
  limb(out, slot, [[-0.8, 1.12, 0.2, 0.26], [-0.55, 1.2, 0.32, 0.36], [-0.1, 1.14, 0.31, 0.34], [0.35, 1.16, 0.3, 0.37], [0.68, 1.26, 0.2, 0.3]], n, color);
  limb(out, slot, [[0.45, 1.25, 0.18, 0.32], [0.82, 1.65, 0.13, 0.23], [0.98, 1.98, 0.1, 0.16]], n, color);
  limb(out, slot, [[0.88, 2.05, 0.1, 0.12], [1.12, 1.96, 0.105, 0.14], [1.48, 1.66, 0.06, 0.08]], n, color);
  const m = Math.max(3, n - 2);
  for (const s of [-1, 1]) {
    limb(out, slot, [[-0.6, 1.15, 0.13, 0.22], [-0.55 - s * 0.05, 0.74, 0.09, 0.12], [-0.76 - s * 0.08, 0.5, 0.07, 0.08], [-0.66 - s * 0.1, 0, 0.08, 0.09]], m, color, s * 0.18);
    if (rear || s > 0) limb(out, slot, [[0.5, 1.05, 0.12, 0.17], [0.9, 0.92 + (s > 0 ? 0 : 0.12), 0.08, 0.1], [0.86, 0.46, 0.07, 0.075]], m, color, s * 0.17);
    else limb(out, slot, [[0.48, 1.05, 0.12, 0.17], [0.52, 0.56, 0.08, 0.09], [0.54, 0, 0.07, 0.08]], m, color, s * 0.17);
  }
  limb(out, slot, [[-0.82, 1.32, 0.05, 0.06], [-1.06, 1.02, 0.09, 0.1], [-1.08, 0.42, 0.06, 0.06]], m, color);
  if (detail === 3) limb(out, slot, [[0.28, 1.56, 0.05, 0.09], [0.62, 1.88, 0.06, 0.12], [0.8, 2.2, 0.05, 0.08]], 4, color);
  if (!rider) return;
  // Cloak falling over the croup, trunk, head under a pointed helmet, legs and arms.
  limb(out, slot, [[-0.7, 1.32, 0.3, 0.12], [-0.42, 1.62, 0.3, 0.16], [-0.14, 2.06, 0.22, 0.14]], n, color);
  limb(out, slot, [[-0.06, 1.42, 0.24, 0.22], [0, 1.7, 0.21, 0.17], [0.02, 2.02, 0.28, 0.18], [0.04, 2.14, 0.1, 0.1]], n, color);
  turned(out, slot, [0.06, 0], [[2.1, 0.1], [2.22, 0.14], [2.34, 0.16], [2.44, 0.1], [2.62, 0.02]], n, color, { capBottom: true });
  for (const s of [-1, 1]) {
    limb(out, slot, [[0.02, 1.48, 0.1, 0.13], [0.32, 1.2, 0.08, 0.1], [0.2, 0.7, 0.07, 0.08]], m, color, s * 0.36);
    limb(out, slot, s > 0 ? [[0, 1.98, 0.08, 0.09], [0.1, 1.7, 0.07, 0.07], [0.42, 1.78, 0.06, 0.06]] : [[0, 1.98, 0.08, 0.09], [0.08, 1.68, 0.07, 0.07], [0.4, 1.6, 0.06, 0.06]], m, color, s * 0.31);
  }
}
/** The same horse from afar: a few beams. */
function farHorse(out, color, rider) {
  const b = (p, q, w, d) => beam(out, 'bronze', p, q, w, d, color);
  b([-0.8, 1.15, 0], [0.68, 1.2, 0], 0.58, 0.66);
  b([0.45, 1.25, 0], [1, 2.05, 0], 0.26, 0.42);
  b([0.88, 2.05, 0], [1.46, 1.68, 0], 0.18, 0.24);
  b([-0.66, 1.1, 0], [-0.66, 0, 0], 0.44, 0.2);
  b([0.52, 1.1, 0], [0.56, 0, 0], 0.44, 0.18);
  if (rider) turned(out, 'bronze', [0, 0], [[1.3, 0.4], [2.05, 0.26], [2.62, 0.02]], 5, color);
}

/** A robed bronze figure of height h, looking along +z; what it holds comes from `held`. */
function figure(out, h, detail, color, { held = '', wide = 1, n } = {}) {
  const slot = 'bronze',
    r = h * 0.15 * wide;
  const k = n ?? pick(detail, 4, 5, 6, 9);
  if (detail === 0) {
    turned(out, slot, [0, 0], [[-0.1, r * 1.6], [h, r * 0.7]], 3, color, { rotation: -Math.PI / 6, capBottom: true });
    return;
  }
  if (detail < 2) {
    lathe(out, slot, [0, 0], [[0, r * 1.3, r * 1.1], [h * 0.74, r * 1.05, r * 0.8], [h, r * 0.35, r * 0.35]], k, color, { rotation: Math.PI / 4 });
    return;
  }
  lathe(out, slot, [0, 0], [[0, r * 1.35, r * 1.15], [h * 0.3, r * 1.08, r * 0.92], [h * 0.52, r * 0.88, r * 0.74], [h * 0.7, r * 1.18, r * 0.78], [h * 0.81, r * 0.8, r * 0.55], [h * 0.86, r * 0.32, r * 0.32]], k, color);
  sphere(out, slot, [0, h * 0.91, 0.02], [h * 0.06, h * 0.075, h * 0.065], color, detail === 3 ? 7 : 5, detail === 3 ? 5 : 3);
  if (held !== 'none') turned(out, slot, [0, 0], [[h * 0.945, h * 0.066], [h, h * 0.075]], detail === 3 ? 7 : 5, color);
  // Arms: one bent across the body, the other out to what it holds.
  const w = Math.max(0.14, r * 0.42);
  beam(out, slot, [-r * 1.05, h * 0.76, 0], [-r * 1.3, h * 0.56, r * 0.55], w, w, color);
  beam(out, slot, [-r * 1.3, h * 0.56, r * 0.5], [-r * 0.3, h * 0.55, r * 1.05], w, w, color);
  const hand = held === 'cross' ? [r * 1.7, h * 0.62, r * 0.8] : held === 'raised' ? [r * 1.8, h * 1.04, r * 0.4] : [r * 1.35, h * 0.5, r * 0.9];
  beam(out, slot, [r * 1.05, h * 0.76, 0], hand, w, w, color);
  if (detail < 3) return;
  if (held === 'sword') beam(out, slot, [hand[0], hand[1] + 0.25, hand[2]], [hand[0], 0.1, hand[2] + 0.1], 0.14, 0.14, color);
  if (held === 'cross') {
    beam(out, slot, [hand[0], 0, hand[2]], [hand[0], h * 1.02, hand[2]], 0.14, 0.14, color);
    beam(out, slot, [hand[0] - 0.3, h * 0.9, hand[2]], [hand[0] + 0.3, h * 0.9, hand[2]], 0.14, 0.14, color);
  }
}

/** Gabriel on his globe with raised wings, the holy crown in one hand and the double cross in the other. */
function angel(out, detail) {
  const y = 34.35;
  if (detail > 0) sphere(out, 'bronze', [0, 33.95, 0], [0.68, 0.62, 0.68], BRONZE_DARK, pick(detail, 5, 6, 9, 14), pick(detail, 3, 4, 5, 8));
  const F = seat(out, [0, y, 0]);
  if (detail < 2) lathe(F, 'bronze', [0, 0], [[detail ? 0 : -1.4, 0.6, 0.55], [2.2, 0.42, 0.36], [3, 0.16, 0.16]], pick(detail, 4, 6), BRONZE);
  else {
    const n = pick(detail, 4, 6, 7, 11);
    lathe(F, 'bronze', [0, 0], [[-0.1, 0.62, 0.5], [0.3, 0.6, 0.5], [1, 0.42, 0.38], [1.45, 0.3, 0.27], [1.95, 0.42, 0.3], [2.2, 0.32, 0.22], [2.32, 0.13, 0.13]], n, BRONZE);
    sphere(F, 'bronze', [0, 2.62, 0.03], [0.2, 0.26, 0.22], BRONZE, detail === 3 ? 8 : 5, detail === 3 ? 6 : 4);
    for (const s of [-1, 1]) beam(F, 'bronze', [s * 0.38, 2.05, 0.02], [s * 0.72, 3.2 - (s > 0 ? 0.25 : 0), 0.25], 0.18, 0.18, BRONZE);
    turned(F, 'gold', [-0.74, 0.27], [[3.25, 0.2], [3.42, 0.22], [3.56, 0.1]], 6, GOLD, { capBottom: true });
    beam(F, 'gold', [0.76, 2.35, 0.27], [0.76, 4.65, 0.27], 0.14, 0.14, GOLD);
    for (const [h, w] of [[4.4, 0.24], [4.05, 0.38]]) beam(F, 'gold', [0.76 - w, h, 0.27], [0.76 + w, h, 0.27], 0.14, 0.14, GOLD);
    // Skirts blowing back from the knee.
    if (detail === 3) for (const s of [-1, 1]) limb(seat(F, [0, 0, 0], Math.PI / 2 + s * 0.35), 'bronze', [[0.1, 1.1, 0.2, 0.24], [0.42, 0.5, 0.22, 0.2], [0.8, 0.15, 0.12, 0.08]], 5, BRONZE_DARK);
  }
  // Wings: tall narrow plates, folded once along the leading edge.
  for (const s of [-1, 1]) {
    const root = [s * 0.16, 1.35, -0.26],
      shoulder = [s * 0.2, 2.35, -0.24],
      bend = [s * 1.05, 3.5, -0.5],
      top = [s * 1.42, 4.95, -0.6],
      edge = [s * 1.55, 3.1, -0.55],
      low = [s * 0.95, 1.75, -0.45];
    const back = (p) => [p[0], p[1], p[2] - 0.16];
    const rim = detail === 0 ? [root, shoulder, top, low] : [root, shoulder, bend, top, edge, low];
    facing(F, 'bronze', rim, [0, 0, 1], BRONZE_PALE);
    facing(F, 'bronze', rim.map(back), [0, 0, -1], BRONZE_DARK);
    if (detail > 0)
      rim.forEach((p, i) => {
        const q = rim[(i + 1) % rim.length];
        facing(F, 'bronze', [p, q, back(q), back(p)], less(mean([p, q]), mean(rim)), BRONZE);
      });
    if (detail === 3)
      for (const [a, b] of [[[s * 0.42, 1.65, -0.27], [s * 0.72, 3, -0.3]], [[s * 0.75, 1.75, -0.32], [s * 1.08, 3.55, -0.4]], [[s * 1.1, 2.1, -0.4], [s * 1.33, 4.2, -0.48]]]) beam(F, 'bronze', a, b, 0.12, 0.1, BRONZE_DARK);
  }
}

// ---- Columns -------------------------------------------------------------------------------------------
/** A tapering fluted shaft. */
function fluted(out, [cx, cz], y0, y1, r0, r1, flutes, colors) {
  const n = flutes * 2;
  const at = (i, y, r) => {
    const a = (i / n) * Math.PI * 2,
      q = i % 2 ? r * 0.92 : r;
    return [cx + q * Math.cos(a), y, cz + q * Math.sin(a)];
  };
  for (let i = 0; i < n; i++) facing(out, 'shaft', [at(i, y0, r0), at(i + 1, y0, r0), at(i + 1, y1, r1), at(i, y1, r1)], [Math.cos(((i + 0.5) / n) * Math.PI * 2), 0, Math.sin(((i + 0.5) / n) * Math.PI * 2)], colors[i % 2]);
}

/** A Corinthian capital: bell, two rows of leaves, corner scrolls and a square abacus. */
function capital(out, slot, [x, z], y0, y1, r, detail, color, dark) {
  const h = y1 - y0,
    w = r * 1.5;
  const n = pick(detail, 4, 6, 8, 10);
  turned(out, slot, [x, z], [[y0, r * 0.98], [y0 + h * 0.5, r * 1.05], [y1 - h * 0.14, r * 1.42]], n, dark, detail === 0 ? { capBottom: true, rotation: Math.PI / 4 } : { capTop: false });
  slab(out, slot, x - w, x + w, y1 - h * 0.14, y1, z - w, z + w, color, true);
  if (detail < 3) return;
  for (const [row, k, a0] of [[0, 8, 0], [1, 8, Math.PI / 8]])
    for (let i = 0; i < k; i++) {
      const a = a0 + (i / k) * Math.PI * 2;
      const c = Math.cos(a),
        s = Math.sin(a);
      const p = (d, y, u) => [x + c * r * d - s * r * u, y0 + h * y, z + s * r * d + c * r * u];
      const b = row * 0.26;
      quad4(out, slot, p(1.06, b, 0.3), p(1.06, b, -0.3), p(1.2, b + 0.26, -0.34), p(1.2, b + 0.26, 0.34), color);
      quad4(out, slot, p(1.2, b + 0.26, 0.34), p(1.2, b + 0.26, -0.34), p(1.5, b + 0.36, -0.14), p(1.5, b + 0.36, 0.14), color);
      tri(out, slot, p(1.5, b + 0.36, 0.14), p(1.5, b + 0.36, -0.14), p(1.42, b + 0.26, 0), dark);
    }
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    sphere(out, slot, [x + Math.cos(a) * w * 1.18, y1 - h * 0.25, z + Math.sin(a) * w * 1.18], [r * 0.2, r * 0.24, r * 0.2], color, 6, 4);
  }
}

function greatColumn(out, detail) {
  // Stepped platform: the riders' long block across, and Árpád's pedestal running forward.
  const p = (x, z0, z1, y0, y1, color) => slab(out, 'pale', -x, x, y0, y1, z0, z1, color);
  if (detail < 2) {
    p(6.5, -3.9, 3.7, -1.2, 3.55, PALE);
    p(1.9, 3.7, 7, -1.2, 3.85, PALE);
  } else {
    p(7.2, -4.6, 4.4, -1.2, 0.5, PALE_DARK);
    p(6.9, -4.3, 4.1, 0.5, 1, PALE);
    p(6.35, -3.75, 3.55, 1, 3.15, PALE);
    slab(out, 'pale', -6.6, 6.6, 3.15, 3.55, -4, 3.8, PALE, true);
    p(2.6, 4.4, 7.6, -1.2, 0.5, PALE_DARK);
    p(2.3, 4.1, 7.3, 0.5, 1, PALE);
    p(1.75, 3.55, 6.8, 1, 3.4, PALE);
    slab(out, 'pale', -1.95, 1.95, 3.4, 3.85, 3.4, 7, PALE, true);
  }
  // Pedestal.
  const q = (w, y0, y1, color, bottom) => slab(out, 'pale', -w, w, y0, y1, -w, w, color, bottom);
  if (detail < 2) {
    q(1.95, 3.5, 10.2, PALE);
    q(2.45, 10.2, 10.95, PALE, detail > 0);
    if (detail > 0) q(1.6, 10.95, 11.5, PALE);
  } else {
    q(2.5, 3.5, 4.1, PALE);
    q(2.25, 4.1, 4.5, PALE);
    q(1.95, 4.5, 10.05, PALE);
    q(2.12, 9.1, 9.35, PALE, true);
    q(2.2, 10.05, 10.35, PALE, true);
    q(2.5, 10.35, 10.8, PALE, true);
    q(2.2, 10.8, 11, PALE);
    q(1.62, 11, 11.45, PALE);
    if (detail === 3)
      for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
        // Lion masks at the corners of the cornice, and the garland under it.
        sphere(out, 'pale', [x * 2.3, 11.05, z * 2.3], [0.26, 0.24, 0.26], PALE_DARK, 6, 4);
      }
    if (detail === 3)
      for (let t = 0; t < 4; t++) {
        const F = seat(out, [0, 0, 0], (t * Math.PI) / 2);
        for (let i = -4; i <= 4; i++) sphere(F, 'pale', [i * 0.4, 9.72 - 0.12 * Math.cos((i * Math.PI) / 2), 1.98], [0.17, 0.15, 0.1], WARM, 5, 3);
      }
  }
  const n = pick(detail, 7, 10, 16, 24);
  if (detail < 2) turned(out, 'shaft', [0, 0], [[10.8, 1.5], [12.4, 1.26], [30.3, 1.02]], n, SHAFT, { capBottom: true });
  else {
    const base = detail === 3 ? [[11.4, 1.5], [11.6, 1.6], [11.85, 1.52], [12, 1.36], [12.2, 1.42], [12.4, 1.3], [12.6, 1.27]] : [[11.4, 1.52], [11.85, 1.52], [12.1, 1.38], [12.6, 1.27]];
    turned(out, 'pale', [0, 0], base, n, PALE);
    fluted(out, [0, 0], 12.55, 30.15, 1.27, 1.04, detail === 3 ? 20 : 12, [SHAFT, SHAFT_DARK]);
    turned(out, 'bronze', [0, 0], [[29.95, 1.14], [30.25, 1.14]], detail === 3 ? 20 : 12, CAPITAL, { capBottom: true });
  }
  capital(out, 'bronze', [0, 0], 30.15, 33, 1.06, detail, CAPITAL, rgb('4b6659'));
  if (detail > 0) turned(out, 'bronze', [0, 0], [[33, 0.75], [33.45, 0.6]], pick(detail, 4, 6, 8, 12), BRONZE_DARK);
  angel(out, detail);
  // The seven chieftains: Árpád in front, three on either side.
  const riders = [[0, 3.85, 5, 0], [-2.95, 3.55, 1.5, -0.12], [-5.2, 3.55, 1.2, 0.2], [-4.1, 3.55, -1.9, 0.12], [2.95, 3.55, 1.5, 0.12], [5.2, 3.55, 1.2, -0.2], [4.1, 3.55, -1.9, -0.12]];
  riders.forEach(([x, y, z, a], i) => {
    const k = i ? 1.65 : 1.75;
    const F = seat(out, [x, y, z], -Math.PI / 2 + a, k);
    if (detail === 0) {
      slab(F, 'bronze', -0.85, 0.8, -0.05, 1.5, -0.26, 0.26, BRONZE);
      turned(F, 'bronze', [0.1, 0], [[1.4, 0.48], [2.5, 0.15]], 3, BRONZE, { capBottom: true });
    } else if (detail === 1) farHorse(F, BRONZE, true);
    else {
      horse(F, detail === 3 ? 7 : 4, i % 2 ? BRONZE : BRONZE_PALE, { rider: true, detail });
      if (i % 3 !== 0) beam(F, 'bronze', [0.42, 0.9, 0.42], [0.3, 3.15, 0.5], 0.1, 0.1, BRONZE_DARK);
      if (i === 3) {
        beam(F, 'bronze', [-0.1, 1.6, 0.4], [-0.2, 3.35, 0.45], 0.1, 0.1, BRONZE_DARK);
        for (const s of [-1, 1]) facing(F, 'bronze', [[-0.2, 3.25, 0.45 + s * 0.03], [-0.95, 2.9, 0.45 + s * 0.03], [-1, 2.45, 0.45 + s * 0.03], [-0.18, 2.6, 0.45 + s * 0.03]], [0, 0, s], BRONZE);
      }
      if (detail === 3 && i === 4) for (const s of [-1, 1]) for (const [a0, b0] of [[[1, 2.08, s * 0.1], [0.9, 2.6, s * 0.42]], [[0.94, 2.34, s * 0.26], [1.16, 2.6, s * 0.4]]]) beam(F, 'bronze', a0, b0, 0.08, 0.08, BRONZE_DARK);
    }
  });
}

// ---- Colonnade -----------------------------------------------------------------------------------------
const R = 22.6,
  CX = -18.4,
  CZ = -16.8;
const RAD = Math.PI / 180;
const polar = (t, r, y) => [CX - r * Math.cos(t * RAD), y, CZ - r * Math.sin(t * RAD)];
/** A frame on the arc: +x along it towards the column, +z to the circle's middle. */
const station = (out, t) => {
  const c = Math.cos(t * RAD),
    s = Math.sin(t * RAD);
  return placed(out, ([x, y, z]) => [CX - R * c + x * s + z * c, y, CZ - R * s - x * c + z * s]);
};
const FROM = 13.5,
  TO = 92,
  KINGS = [19.5, 30.5, 41.5, 52, 63, 73.5, 84.5],
  COLUMNS = [25, 36, 46.8, 57.5, 68.2, 79];

/** A curved course between two angles: faces to both sides, its top, and its underside where it shows. */
function course(out, slot, r0, r1, y0, y1, n, color, { bottom = false, top = true, from = FROM, to = TO } = {}) {
  for (let i = 0; i < n; i++) {
    const [a, b] = [from + ((to - from) * i) / n, from + ((to - from) * (i + 1)) / n];
    const m = less(polar((a + b) / 2, 1, 0), polar((a + b) / 2, 0, 0));
    facing(out, slot, [polar(a, r0, y0), polar(b, r0, y0), polar(b, r0, y1), polar(a, r0, y1)], m.map((v) => -v), color);
    facing(out, slot, [polar(a, r1, y0), polar(b, r1, y0), polar(b, r1, y1), polar(a, r1, y1)], m, color);
    if (top) facing(out, slot, [polar(a, r0, y1), polar(b, r0, y1), polar(b, r1, y1), polar(a, r1, y1)], [0, 1, 0], color);
    if (bottom) facing(out, slot, [polar(a, r0, y0), polar(b, r0, y0), polar(b, r1, y0), polar(a, r1, y0)], [0, -1, 0], color);
  }
}

/** One column of the colonnade standing at [x, z] of a frame. */
function column(out, x, z, detail, y0 = 3.05, y1 = 10.35) {
  if (detail === 0) {
    turned(out, 'shaft', [x, z], [[y0 - 0.2, 0.62], [y1 + 0.2, 0.58]], 4, WARM, { capBottom: true, rotation: Math.PI / 4 });
    return;
  }
  if (detail > 1) slab(out, 'pale', x - 0.68, x + 0.68, y0, y0 + 0.25, z - 0.68, z + 0.68, WARM);
  const b = y0 + (detail > 1 ? 0.25 : 0);
  if (detail === 3) turned(out, 'pale', [x, z], [[b, 0.66], [b + 0.14, 0.68], [b + 0.26, 0.56], [b + 0.36, 0.6], [b + 0.46, 0.53]], 12, WARM, { capTop: false });
  turned(out, 'shaft', [x, z], [[detail === 3 ? b + 0.4 : b, 0.53], [y1 - 0.85, 0.45]], pick(detail, 4, 6, 9, 14), SHAFT, { capTop: false });
  capital(out, 'pale', [x, z], y1 - 0.9, y1, 0.46, detail === 3 ? 3 : 1, WARM, STONE);
}

function colonnade(out, detail, inner) {
  const n = pick(detail, 5, 9, 14, 22);
  // Parapet base with its bronze reliefs.
  if (detail < 2) course(out, 'pale', 20.9, 24.3, -1.2, 3.05, n, PALE);
  else {
    course(out, 'pale', 20.55, 24.65, -1.2, 0.6, n, PALE_DARK);
    course(out, 'pale', 20.95, 24.25, 0.6, 2.7, n, PALE, { top: false });
    course(out, 'pale', 20.75, 24.45, 2.7, 3.05, n, PALE, { bottom: true });
  }
  // Entablature: architrave, frieze, cornice and the low roof behind it.
  if (detail === 0) course(out, 'stone', 20.8, 24.4, 10.35, 13, n, WARM, { bottom: true });
  else if (detail < 2) {
    course(out, 'stone', 21, 24.2, 10.35, 12.2, n, STONE, { bottom: true, top: false });
    course(out, 'stone', 20.6, 24.6, 12.2, 13, n, WARM, { bottom: true });
  } else {
    course(out, 'stone', 21.05, 24.15, 10.35, 11.05, n, STONE, { bottom: true, top: false });
    course(out, 'stone', 20.92, 24.28, 11.05, 11.25, n, WARM, { bottom: true, top: false });
    course(out, 'stone', 21.05, 24.15, 11.25, 12, n, STONE, { top: false });
    course(out, 'stone', 20.8, 24.4, 12, 12.35, n, WARM, { bottom: true, top: false });
    course(out, 'stone', 20.45, 24.75, 12.35, 12.75, n, WARM, { bottom: true });
    course(out, 'stone', 20.75, 24.45, 12.75, 13.05, n, STONE_DARK);
    if (detail === 3)
      for (let t = FROM + 2.4; t < TO - 5; t += 1.32) {
        const F = station(out, t);
        slab(F, 'stone', -0.13, 0.13, 12.02, 12.3, 1.75, 2, STONE, true);
      }
  }
  KINGS.forEach((t, i) => {
    const F = station(out, t);
    if (detail > 0) {
      const w = 1.25;
      quad4(F, 'relief', [-w, 1.2, 1.76], [w, 1.2, 1.76], [w, 2.45, 1.76], [-w, 2.45, 1.76], BRONZE_DARK);
      if (detail === 3) {
        // A crowd in low relief.
        for (let k = 0; k < 7; k++) {
          const u = -1 + k * 0.33,
            h = 0.72 + 0.16 * ((k * 5 + i) % 3);
          fan(F, 'relief', [[u - 0.13, 1.3, 1.82], [u + 0.13, 1.3, 1.82], [u + 0.15, 1.3 + h * 0.7, 1.82], [u + 0.05, 1.3 + h, 1.82], [u - 0.05, 1.3 + h, 1.82], [u - 0.15, 1.3 + h * 0.7, 1.82]], BRONZE_PALE);
        }
        for (const [a, b, c, d] of [[-w, w, 1.1, 1.22], [-w, w, 2.43, 2.55]]) slab(F, 'pale', a - 0.12, b + 0.12, c, d, 1.6, 1.86, PALE, true);
      }
    }
    if (detail > 1) slab(F, 'pale', -0.62, 0.62, 3.05, 3.5, -0.45, 0.65, PALE);
    const G = seat(F, [0, detail > 1 ? 3.5 : 3.05, 0.1]);
    figure(G, detail > 1 ? 2.65 : 3, detail, i % 2 ? BRONZE : BRONZE_PALE, { held: ['cross', 'sword', '', 'sword', 'cross', 'sword', 'sword'][i], wide: 1.05 + 0.08 * (i % 3) });
  });
  for (const t of COLUMNS) {
    const F = station(out, t);
    column(F, 0, 0.9, detail);
    if (detail === 0) continue;
    // The square pier behind each column.
    slab(F, 'stone', -0.5, 0.5, 3.05, 10.4, -1.35, -0.5, STONE);
    if (detail === 3) {
      slab(F, 'stone', -0.6, 0.6, 3.05, 3.5, -1.45, -0.4, WARM);
      slab(F, 'stone', -0.62, 0.62, 9.7, 10.35, -1.47, -0.38, WARM, true);
    }
  }
  pierInner(station(out, 97.4), detail);
  pierOuter(station(out, 9.6), detail);
  if (inner) inner(out);
}

/** The pier beside the great column, with two columns at its free end and an attic for the chariot. */
function pierInner(F, detail) {
  const b = (slot, x0, x1, y0, y1, z, color, bottom) => slab(F, slot, x0, x1, y0, y1, -z, z, color, bottom);
  if (detail < 2) {
    b('pale', -2.5, 4.3, -1.2, 3.05, 2.2, PALE);
    b('stone', -2.25, 2.2, 3.05, 10.4, 1.9, STONE);
    b('stone', -2.4, 4.2, 10.35, 13.1, 2.2, WARM, true);
    b('stone', -2, 3.8, 13.1, 15.35, 1.8, STONE);
    for (const z of detail ? [-1.25, 1.25] : [0]) column(F, 3.35, z, detail);
    return;
  }
  b('pale', -2.8, 4.75, -1.2, 0.6, 2.55, PALE_DARK);
  b('pale', -2.45, 4.4, 0.6, 2.7, 2.2, PALE);
  b('pale', -2.6, 4.55, 2.7, 3.05, 2.35, PALE, true);
  b('stone', -2.35, 2.3, 3.05, 3.6, 2.02, WARM);
  b('stone', -2.25, 2.2, 3.6, 10.4, 1.92, STONE);
  b('stone', -2.35, 2.3, 9.05, 9.2, 2.02, WARM, true);
  for (const z of [-1.2, 1.2]) column(F, 3.5, z, detail);
  b('stone', -2.35, 4.25, 10.35, 11.05, 2.02, STONE, true);
  b('stone', -2.45, 4.35, 11.05, 11.25, 2.12, WARM, true);
  b('stone', -2.35, 4.25, 11.25, 12, 2.02, STONE);
  b('stone', -2.55, 4.45, 12, 12.35, 2.25, WARM, true);
  b('stone', -2.9, 4.8, 12.35, 12.75, 2.6, WARM, true);
  b('stone', -2.6, 4.5, 12.75, 13.1, 2.3, STONE_DARK);
  b('stone', -2.05, 3.95, 13.1, 13.5, 1.85, WARM);
  b('stone', -1.95, 3.85, 13.5, 14.95, 1.75, STONE);
  b('stone', -2.15, 4.05, 14.95, 15.35, 1.95, STONE_DARK, true);
  if (detail === 3) {
    // Relief bands: garlands under the capital line and wreaths on the attic, front and back.
    for (const s of [0, 1]) {
      const G = s ? placed(F, ([x, y, z]) => [-x, y, -z]) : F;
      const o = s ? -1 : 1;
      for (let i = -3; i <= 3; i++) sphere(G, 'stone', [i * 0.58, 9.75 + 0.14 * Math.abs(i % 2), 1.94], [0.27, 0.17, 0.12], WARM, 6, 3);
      for (const u of [-1.2, 0.95, 3.1]) sphere(G, 'stone', [o * u, 14.2, 1.77], [0.5, 0.42, 0.12], WARM, 8, 3);
    }
  }
}

/** The pier at the outer end: a plain tower with a stepped pedestal for its bronze pair. */
function pierOuter(F, detail) {
  const b = (slot, w, y0, y1, z, color, bottom) => slab(F, slot, -w, w, y0, y1, -z, z, color, bottom);
  if (detail < 2) {
    b('pale', 2.1, -1.2, 3.05, 2.4, PALE);
    b('stone', 1.8, 3.05, 11.4, 2.1, STONE);
    b('stone', 2.2, 11.4, 13.6, 2.5, WARM, true);
    b('stone', 1.4, 13.6, 15.35, 1.5, STONE);
    return;
  }
  b('pale', 2.45, -1.2, 0.6, 2.75, PALE_DARK);
  b('pale', 2.1, 0.6, 2.7, 2.4, PALE);
  b('pale', 2.25, 2.7, 3.05, 2.55, PALE, true);
  b('stone', 1.9, 3.05, 3.6, 2.2, WARM);
  b('stone', 1.8, 3.6, 11.5, 2.1, STONE);
  b('stone', 1.9, 9.6, 9.8, 2.2, WARM, true);
  b('stone', 1.9, 10.9, 11.1, 2.2, WARM, true);
  b('stone', 2, 11.5, 12.1, 2.3, STONE, true);
  b('stone', 2.2, 12.1, 12.6, 2.5, WARM, true);
  b('stone', 2.5, 12.6, 13, 2.8, WARM, true);
  b('stone', 2.2, 13, 13.4, 2.5, STONE_DARK);
  b('stone', 1.85, 13.4, 13.9, 2, WARM);
  b('stone', 1.6, 13.9, 14.7, 1.7, STONE);
  b('stone', 1.35, 14.7, 15.35, 1.45, STONE);
  if (detail === 3)
    for (const s of [1, -1]) {
      const G = s > 0 ? F : placed(F, ([x, y, z]) => [-x, y, -z]);
      for (let i = -2; i <= 2; i++) sphere(G, 'stone', [i * 0.62, 10.3 + 0.16 * Math.abs(i % 2), 2.12], [0.29, 0.2, 0.12], WARM, 6, 3);
      for (const u of [-1.2, 1.2]) sphere(G, 'stone', [u, 13.95, 1.9], [0.42, 0.42, 0.3], STONE_DARK, 6, 4);
    }
}

/** A two-horse chariot running along +x, its driver with a whip (War) or a palm and robe (Peace). */
function chariot(out, detail, war) {
  const slot = 'bronze';
  if (detail === 0) {
    slab(out, slot, 0.2, 2.4, 0.8, 2.4, -0.7, 0.7, BRONZE, true);
    beam(out, slot, [2, 1.9, 0], [2.7, 3.4, 0], 0.9, 0.6, BRONZE);
    turned(out, slot, [-1.2, 0], [[-0.1, 1.05], [4, 0.4]], 3, BRONZE, { capBottom: true });
    return;
  }
  for (const s of [-1, 1]) {
    const H = seat(out, [1.35 + s * 0.1, 0, s * 0.72], 0, 1.65);
    if (detail === 1) farHorse(H, BRONZE, false);
    else horse(H, detail === 3 ? 7 : 4, s > 0 ? BRONZE : BRONZE_DARK, { rear: war, detail });
    if (detail > 1) {
      // Wheel.
      const n = detail === 3 ? 12 : 8;
      for (let i = 0; i < n; i++) {
        const [a, b] = [i, i + 1].map((k) => (k / n) * Math.PI * 2);
        beam(out, slot, [-1.35 + 0.78 * Math.cos(a), 0.85 + 0.78 * Math.sin(a), s * 1], [-1.35 + 0.78 * Math.cos(b), 0.85 + 0.78 * Math.sin(b), s * 1], 0.15, 0.16, BRONZE_DARK);
      }
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        beam(out, slot, [-1.35 - 0.75 * Math.cos(a), 0.85 - 0.75 * Math.sin(a), s * 1], [-1.35 + 0.75 * Math.cos(a), 0.85 + 0.75 * Math.sin(a), s * 1], 0.12, 0.12, BRONZE_DARK);
      }
    }
  }
  // Car: floor and a curved breast.
  slab(out, slot, -2, -0.6, 0.85, 1.05, -0.75, 0.75, BRONZE, true);
  slab(out, slot, -0.75, -0.55, 1.05, 2, -0.7, 0.7, BRONZE);
  if (detail > 1) for (const s of [-1, 1]) slab(out, slot, -1.7, -0.65, 1.05, 1.7, s * 0.7 - 0.08, s * 0.7 + 0.08, BRONZE);
  const D = seat(out, [-1.2, 1.05, 0], -Math.PI / 2);
  figure(D, war ? 2.7 : 3, detail, BRONZE_PALE, { held: war ? 'raised' : 'raised', wide: war ? 0.95 : 1.15 });
  if (detail < 2) return;
  if (war) beam(out, slot, [-1.35, 3.7, 0.7], [-2.7, 4.25, 0.5], 0.13, 0.13, BRONZE_DARK);
  else {
    // The palm bending over Peace, and the reins.
    const palm = [[-1.3, 3.5, 0.75], [-1.75, 4.1, 0.7], [-1.5, 4.7, 0.6], [-0.85, 4.85, 0.5]];
    for (let i = 0; i < 3; i++) beam(out, slot, palm[i], palm[i + 1], i === 1 ? 0.42 : 0.24, 0.14, BRONZE_DARK);
  }
  beam(out, slot, [-0.6, 2, 0], [2.1, 2.9, 0], 0.1, 0.1, BRONZE_DARK);
}

/** The standing pairs on the outer piers: Work and Welfare with a scythe, Knowledge and Glory with a palm. */
function pair(out, detail, work) {
  if (detail === 0) {
    turned(out, 'bronze', [0, 0], [[-0.1, 1.25], [3.4, 0.5]], 3, BRONZE, { capBottom: true });
    return;
  }
  figure(seat(out, [-0.42, 0, 0.1], 0.25), 3.25, detail, BRONZE, { held: work ? 'raised' : '', wide: 1.05 });
  figure(seat(out, [0.55, 0, -0.1], -0.2), 2.95, detail, BRONZE_PALE, { held: work ? '' : 'raised', wide: 1.2 });
  if (detail < 2) return;
  slab(out, 'bronze', -1.15, 1.15, -0.02, 0.22, -0.75, 0.75, BRONZE_DARK);
  const a = work ? [[0.3, 2.6, 0.5], [-0.15, 3.7, 0.35], [-0.95, 4.15, 0.3]] : [[1.35, 2.6, 0.2], [1.4, 3.4, 0.2], [0.95, 4, 0.2]];
  for (let i = 0; i < 2; i++) beam(out, 'bronze', a[i], a[i + 1], 0.16, 0.14, BRONZE_DARK);
}

// ---- The Memorial Stone of Heroes ----------------------------------------------------------------------
function memorialStone(out, detail) {
  const b = (x, z0, z1, y0, y1, color, bottom) => slab(out, 'pale', -x, x, y0, y1, z0, z1, color, bottom);
  b(3.55, 19.8, 29.7, -1.2, 0.35, PALE_DARK);
  if (detail === 0) {
    b(1.5, 21.6, 27.2, 0.35, 1.6, PALE);
    return;
  }
  b(2.7, 20.6, 28.4, 0.35, 0.62, PALE_DARK);
  b(1.75, 21.4, 27.2, 0.62, 1.05, PALE);
  b(1.5, 21.6, 27, 1.05, 1.75, PALE);
  if (detail < 2) return;
  b(1.62, 21.5, 27.1, 1.75, 1.95, PALE, true);
  // Cast-iron fence on a low kerb.
  const ring = [[-5.2, 11.3], [5.2, 11.3], [5.2, 31.2], [0, 31.9], [-5.2, 31.2]];
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      n = Math.max(1, Math.round(l / 2.6));
    const at = (t, y, d = 0) => [p[0] + (q[0] - p[0]) * t, y + d, p[1] + (q[1] - p[1]) * t];
    beam(out, 'pale', at(0, 0), at(1, 0), 0.6, 0.62, PALE_DARK);
    beam(out, 'iron', at(0, 1.42), at(1, 1.42), 0.15, 0.15, IRON);
    beam(out, 'iron', at(0, 0.5), at(1, 0.5), 0.13, 0.13, IRON);
    for (let k = 0; k < n; k++) {
      const [x, , z] = at(k / n, 0);
      turned(out, 'iron', [x, z], detail === 3 ? [[0.3, 0.2], [0.55, 0.13], [1.4, 0.11], [1.55, 0.17], [1.75, 0.05]] : [[0.3, 0.17], [1.65, 0.12]], detail === 3 ? 6 : 4, IRON);
      if (detail < 3) continue;
      // Crossed bars with a ring where they meet.
      const [a, c] = [k / n, (k + 1) / n],
        m = (a + c) / 2;
      for (const [s, e] of [[a, m], [m, c]]) {
        beam(out, 'iron', at(s, 0.55), at(e, 1.38), 0.13, 0.13, IRON);
        beam(out, 'iron', at(s, 1.38), at(e, 0.55), 0.13, 0.13, IRON);
      }
    }
  });
}

function draw(out, detail) {
  greatColumn(out, detail);
  memorialStone(out, detail);
  const mirror = placed(out, ([x, y, z]) => [-x, y, z], true);
  for (const [side, left] of [[out, true], [mirror, false]]) {
    colonnade(side, detail);
    chariot(seat(station(side, 97.4), [0.55, 15.35, 0], 0, 1.2), detail, left);
    pair(seat(station(side, 9.6), [0, 15.35, 0], 0, 1.12), detail, left);
  }
}

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['relief', 'bronze', 'gold', 'iron', 'pale'] });
export const raw = {
  skyline: (out) => draw(out, 0),
  district: (out) => draw(out, 1),
  street: (out) => draw(out, 2),
  closeup: (out) => draw(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
