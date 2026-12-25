/**
 * UTS Building 8 from the open photographs: flat brick corner blocks, folded brick lobes that bulge
 * over a lower wall, four taller brick shards round a glass core, leaning glass on Omnibus Lane and
 * the boxed-out windows. The plan is the mapped outline; storey levels are the published ones.
 */
import {
  ShapeUtils,
  Vector2,
} from '../../../../../../../../packages/client/node_modules/three/build/three.module.js';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import accessFit from './access-fit.json' with { type: 'json' };

const brickTop = 51.68;
const roofLevel = 50.4;
/** Middle of each storey's windows, from the published levels over the ground floor. */
const ROWS = [2.5, 7.0, 11.6, 16.2, 20.5, 24.5, 28.5, 32.5, 36.5, 40.5, 44.5];
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.9 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  glazing: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.29, metallic: 0.15 },
  glazingFrame: { slot: 'trim', graph: 'metal_painted', roughness: 0.64 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81 },
};
const tints = {
  brick: ['dcc09b', 'debfa0', 'd9bc96', 'e0c5a3'].map(rgb),
  soffit: rgb('8f7a60'),
  glass: ['6f93ad', '7d9fb6', '6489a4', '8eafc3', '7699b3'].map(rgb),
  pane: ['40586f', '577288', '35495c', '8ba0ab', '4a6680'].map(rgb),
  foundation: rgb('8b8276'),
  roof: rgb('827d73'),
  frame: rgb('c6cbcd'),
  bar: rgb('8d999f'),
};
const pick = (list, i, j) => list[(((i * 7 + j * 5) % list.length) + list.length) % list.length];

function goodsLineDeck(out, detail) {
  const {
    modelPoints: [a, landing, b],
    width,
  } = accessFit.deck;
  const dx = b[0] - a[0];
  const dz = b[2] - a[2];
  const n = Math.hypot(dx, dz);
  const corner = (p, side, height = 0) => [
    p[0] - ((dz / n) * side * width) / 2,
    p[1] + height,
    p[2] + ((dx / n) * side * width) / 2,
  ];
  for (const [left, right] of [
    [a, landing],
    [landing, b],
  ]) {
    quad4(
      out,
      'foundation',
      corner(left, -1),
      corner(left, 1),
      corner(right, 1),
      corner(right, -1),
      tints.foundation,
    );
    for (const side of [-1, 1]) {
      quad4(
        out,
        'glazingFrame',
        corner(left, side),
        corner(right, side),
        corner(right, side, -0.29),
        corner(left, side, -0.29),
        tints.frame,
      );
    }
  }
  const pointOnRamp = (position) =>
    landing.map((value, index) => value + (b[index] - value) * position);
  for (const side of [-1, 1]) {
    if (detail === 'skyline') continue;
    const start = landing;
    beam(
      out,
      'glazingFrame',
      corner(start, side, 0.91),
      corner(b, side, 0.91),
      0.055,
      0.065,
      tints.frame,
    );
    for (const t of [0, 0.18, 0.38, 0.58, 0.78, 0.98]) {
      const p = pointOnRamp(t);
      beam(
        out,
        'glazingFrame',
        corner(p, side, 0.015),
        corner(p, side, 0.93),
        0.067,
        0.06,
        tints.frame,
      );
    }
  }
  if (detail !== 'skyline') {
    for (const t of [0.39, 0.72]) {
      const [x, y, z] = pointOnRamp(t);
      box(
        out,
        'foundation',
        [x - 0.15, -0.75, z - 0.15],
        [x + 0.15, y - 0.28, z + 0.15],
        tints.foundation,
      );
    }
  }
}

function groundApproaches(out) {
  for (const { outline, approachHeights, baseHeight } of accessFit.groundApproaches) {
    const top = outline.map(([x, z], index) => [x, approachHeights[index < 2 ? 0 : 1], z]);
    quad4(out, 'foundation', top[0], top[1], top[2], top[3], tints.foundation);
    const bottom = top.map(([x, , z]) => [x, baseHeight, z]);
    for (let index = 0; index < top.length; index++) {
      const next = (index + 1) % top.length;
      quad4(
        out,
        'foundation',
        top[index],
        top[next],
        bottom[next],
        bottom[index],
        tints.foundation,
      );
    }
  }
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const unit = ([x, z]) => {
  const l = Math.sqrt(x * x + z * z);
  return [x / l, z / l];
};
/** Corner cutting: rounds a mapped lobe, keeps its two ends. */
function rounded(path, times = 2) {
  let p = path;
  for (let k = 0; k < times; k++) {
    const q = [p[0]];
    for (let i = 0; i + 1 < p.length; i++) {
      const [a, b] = [p[i], p[i + 1]];
      if (i > 0) q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      if (i + 2 < p.length) q.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    q.push(p[p.length - 1]);
    p = q;
  }
  return p;
}
/** A path along the wall with its outward side; walk it with the building on the right hand. */
function track(path) {
  const seg = path.slice(1).map((b, i) => sub(b, path[i]));
  const len = seg.map(([x, z]) => Math.sqrt(x * x + z * z));
  const at = [0];
  for (const l of len) at.push(at[at.length - 1] + l);
  const side = seg.map((d) => unit([d[1], -d[0]]));
  const corner = path.map((_, i) => {
    const a = side[Math.max(0, i - 1)],
      b = side[Math.min(side.length - 1, i)];
    return unit([a[0] + b[0], a[1] + b[1]]);
  });
  return {
    length: at[at.length - 1],
    at(s) {
      let i = 0;
      while (i + 2 < at.length && s > at[i + 1]) i++;
      const t = Math.max(0, Math.min(1, (s - at[i]) / len[i]));
      const p = [path[i][0] + seg[i][0] * t, path[i][1] + seg[i][1] * t];
      const n = unit([
        corner[i][0] * (1 - t) + corner[i + 1][0] * t,
        corner[i][1] * (1 - t) + corner[i + 1][1] * t,
      ]);
      return { p, n };
    },
  };
}
/**
 * A brick skin over a track, from `foot(s)` to `head(s)`, pushed out by `push(s, y)`.
 * Returns the points of its columns at one height, for the roof behind it.
 */
function skin(out, wall, detail) {
  const { path, foot, head, push = () => 0, wave = false } = wall;
  const line = track(path);
  const step = wave ? [6, 3.2, 1.25][detail] : [40, 40, 3.4][detail];
  const rise = wave ? [14, 5, 1.6][detail] : [60, 60, 60][detail];
  const cols = Math.max(wave ? 3 : 2, Math.ceil(line.length / step) + 1);
  const rows = Math.max(1, Math.round((head(line.length / 2) - foot(line.length / 2)) / rise));
  const point = (s, y) => {
    const { p, n } = line.at(s);
    const d = push(s, y);
    return [p[0] + n[0] * d, y, p[1] + n[1] * d];
  };
  const S = (i) => (line.length * i) / (cols - 1);
  const Yv = (i, j) => foot(S(i)) + ((head(S(i)) - foot(S(i))) * j) / rows;
  for (let i = 0; i + 1 < cols; i++)
    for (let j = 0; j < rows; j++) {
      const a = point(S(i), Yv(i, j)),
        b = point(S(i + 1), Yv(i + 1, j)),
        c = point(S(i + 1), Yv(i + 1, j + 1)),
        d = point(S(i), Yv(i, j + 1));
      const color = pick(tints.brick, i, j);
      if (!wave) quad4(out, 'brick', a, d, c, b, color);
      else if ((i + j) % 2) {
        tri(out, 'brick', a, d, c, color);
        tri(out, 'brick', a, c, b, color);
      } else {
        tri(out, 'brick', a, d, b, color);
        tri(out, 'brick', d, c, b, color);
      }
    }
  // Where the folds start or end off the line of the wall, a cheek reaches back past the next wall.
  if (wave)
    for (const i of [0, cols - 1])
      for (let j = 0; j < rows; j++) {
        const { p, n } = line.at(S(i));
        const [low, high] = [Yv(i, j), Yv(i, j + 1)];
        const cheek = (y) => [p[0] - n[0] * 2, y, p[1] - n[1] * 2];
        const q = [cheek(low), point(S(i), low), point(S(i), high), cheek(high)];
        quad4(out, 'brick', ...(i ? q : q.reverse()), pick(tints.brick, i, j));
      }
  if (wall.under)
    for (let i = 0; i + 1 < cols; i++) {
      const a = point(S(i), foot(S(i))),
        b = point(S(i + 1), foot(S(i + 1)));
      const inside = (s) => {
        const { p, n } = line.at(s);
        return [p[0] - n[0] * 2.4, foot(s) + 0.25, p[1] - n[1] * 2.4];
      };
      const [c, d] = [inside(S(i + 1)), inside(S(i))];
      tri(out, 'brick', a, b, c, tints.soffit);
      tri(out, 'brick', a, c, d, tints.soffit);
    }
  /** The point of the drawn faces at a place on the wall. */
  const surface = (s, y) => {
    const along = Math.max(0, Math.min(cols - 1.001, (s / line.length) * (cols - 1)));
    const i = Math.floor(along),
      u = along - i;
    const low = Yv(i, 0) * (1 - u) + Yv(i + 1, 0) * u,
      high = Yv(i, rows) * (1 - u) + Yv(i + 1, rows) * u;
    const up = Math.max(0, Math.min(rows - 0.001, ((y - low) / (high - low)) * rows));
    const j = Math.floor(up),
      v = up - j;
    const [a, b, c, d] = [
      [i, j],
      [i + 1, j],
      [i + 1, j + 1],
      [i, j + 1],
    ].map(([k, l]) => point(S(k), Yv(k, l)));
    const mix = (from, p, t, q, w) => from.map((x, k) => x + (p[k] - x) * t + (q[k] - x) * w);
    if (!wave || (i + j) % 2)
      return v > u
        ? a.map((x, k) => x + (d[k] - x) * v + (c[k] - d[k]) * u)
        : a.map((x, k) => x + (b[k] - x) * u + (c[k] - b[k]) * v);
    return u + v < 1 ? mix(a, b, u, d, v) : mix(c, d, 1 - u, b, 1 - v);
  };
  return {
    line,
    point,
    surface,
    edge: (y) => Array.from({ length: cols }, (_, i) => point(S(i), Math.min(y, head(S(i))))),
  };
}
/** One window boxed out of the wall, turned a little on the folded parts. */
function windowBox(out, p, n, y, w, h, depth, turn, detail, color) {
  const c = Math.cos(turn),
    s = Math.sin(turn);
  const f = [n[0] * c - n[1] * s, n[0] * s + n[1] * c];
  const r = [f[1], -f[0]];
  const at = (u, v, d) => [p[0] + f[0] * d + r[0] * u, y + v, p[1] + f[1] * d + r[1] * u];
  const a = w / 2,
    b = h / 2;
  if (detail === 0 || depth === 0.05) {
    quad4(out, 'glazing', at(-a, -b, depth), at(a, -b, depth), at(a, b, depth), at(-a, b, depth), color);
    return;
  }
  const front = [at(-a, -b, depth), at(a, -b, depth), at(a, b, depth), at(-a, b, depth)];
  const back = [at(-a, -b, -0.9), at(a, -b, -0.9), at(a, b, -0.9), at(-a, b, -0.9)];
  if (detail === 1) quad4(out, 'glazing', ...front, color);
  else quad4(out, 'glazingFrame', ...front, tints.frame);
  // The first side is the underside: the district level does without it.
  for (let i = detail === 1 ? 1 : 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'glazingFrame', back[i], back[j], front[j], front[i], tints.frame);
  }
  if (detail === 1) return;
  const m = 0.13;
  quad4(
    out,
    'glazing',
    at(-a + m, -b + m, depth + 0.035),
    at(a - m, -b + m, depth + 0.035),
    at(a - m, b - m, depth + 0.035),
    at(-a + m, b - m, depth + 0.035),
    color,
  );
}
/** Windows of a skin: `rows` are storey numbers, `count` windows spread over the wall. */
function windows(out, made, spec, detail) {
  const { rows, from = 0, to = 1, loose = 0, limit } = spec;
  // The skyline level shows two larger windows for three, so its triangles last for the parapets' backs.
  const count = detail ? spec.count : Math.ceil((spec.count * 2) / 3);
  const size = (spec.size ?? 2.15) * (detail ? 1 : 1.2);
  const { line, point } = made;
  for (const k of rows)
    for (let i = 0; i < count; i++) {
      const shake = loose ? Math.sin(i * 5.1 + k * 3.7) : 0;
      const s = line.length * (from + ((to - from) * (i + 0.5)) / count) + shake * loose;
      const y = ROWS[k] + (loose ? 0.45 * Math.sin(i * 2.3 + k * 1.9) : 0);
      if (limit && y + size / 2 + 0.5 > limit(s)) continue;
      const { n } = line.at(s);
      const q = point(s, y);
      const high = k < 4 ? size * 1.12 : size;
      if (detail === 0) {
        // From afar the panes lie on the wall as drawn; free in the air each would need a back.
        const corners = [
          [1, -1],
          [-1, -1],
          [-1, 1],
          [1, 1],
        ].map(([u, v]) => {
          const p = made.surface(s + (u * size) / 2, y + (v * high) / 2);
          return [p[0] + n[0] * 0.12, p[1], p[2] + n[1] * 0.12];
        });
        const color = pick(tints.pane, i, k);
        tri(out, 'glazing', corners[0], corners[1], corners[2], color);
        tri(out, 'glazing', corners[0], corners[2], corners[3], color);
        continue;
      }
      // On the folds the box has to clear the wall at its corners too.
      const out4 = loose
        ? Math.max(
            ...[-0.5, 0, 0.5].flatMap((u) =>
              [-0.5, 0, 0.5].map((v) => {
                const c = point(s + u * size, y + v * high);
                return (c[0] - q[0]) * n[0] + (c[2] - q[2]) * n[1];
              }),
            ),
          )
        : 0;
      windowBox(
        out,
        [q[0], q[2]],
        n,
        y,
        size,
        high,
        // Up to the district level the panes of the flat walls lie on the brick, without a box.
        loose ? out4 + 0.42 : detail < 2 ? 0.05 : 0.3,
        loose ? 0.34 * Math.sin(i * 3.3 + k * 2.1) : 0,
        detail,
        pick(tints.pane, i, k),
      );
    }
}
function cap(out, points, y, slot = 'roof', color = tints.roof) {
  const triangles = ShapeUtils.triangulateShape(
    points.map(([x, z]) => new Vector2(x, z)),
    [],
  );
  for (const face of triangles) {
    let [a, b, c] = face.map((i) => [points[i][0], y, points[i][1]]);
    const normalY = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    if (Math.abs(normalY) < 1e-3) continue;
    if (normalY < 0) [b, c] = [c, b];
    tri(out, slot, a, b, c, color);
  }
}
const flat = (p) => p.map(([x, , z]) => [x, z]);
/** A plane of glass cells with its bars; a, b, c, d run bottom left, bottom right, top right, top left. */
function glassPlane(out, a, b, c, d, detail, cellW = 2.3, cellH = 2.1) {
  const lerp = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
  const span = (p, q) => Math.sqrt(p.reduce((t, v, i) => t + (v - q[i]) ** 2, 0));
  const nu = detail === 0 ? 1 : Math.max(1, Math.round(span(a, b) / (detail === 1 ? cellW * 2 : cellW)));
  const nv = detail === 0 ? 1 : Math.max(1, Math.round(span(a, d) / (detail === 1 ? cellH * 3 : cellH)));
  const at = (u, v) => lerp(lerp(a, b, u), lerp(d, c, u), v);
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++)
      quad4(
        out,
        'glazing',
        at(i / nu, j / nv),
        at((i + 1) / nu, j / nv),
        at((i + 1) / nu, (j + 1) / nv),
        at(i / nu, (j + 1) / nv),
        pick(tints.glass, i, j),
      );
  if (detail < 2) return;
  const e1 = b.map((v, i) => v - a[i]),
    e2 = d.map((v, i) => v - a[i]);
  const n = [
    e1[1] * e2[2] - e1[2] * e2[1],
    e1[2] * e2[0] - e1[0] * e2[2],
    e1[0] * e2[1] - e1[1] * e2[0],
  ];
  const l = Math.sqrt(n[0] ** 2 + n[1] ** 2 + n[2] ** 2);
  const off = (p) => p.map((v, i) => v + (n[i] / l) * 0.06);
  const t = 0.055 / Math.max(1, span(a, b)),
    q = 0.055 / Math.max(1, span(a, d));
  for (let i = 0; i <= nu; i++) {
    const u0 = Math.max(0, i / nu - t),
      u1 = Math.min(1, i / nu + t);
    quad4(out, 'glazingFrame', off(at(u0, 0)), off(at(u1, 0)), off(at(u1, 1)), off(at(u0, 1)), tints.bar);
  }
  for (let j = 1; j <= nv; j++) {
    const v0 = j / nv - q,
      v1 = Math.min(1, j / nv + q);
    quad4(out, 'glazingFrame', off(at(0, v0)), off(at(1, v0)), off(at(1, v1)), off(at(0, v1)), tints.bar);
  }
}
/** A straight glass wall between two plan points, listed as the brick tracks are. */
const glassWall = (out, p, q, y0, y1, detail) =>
  glassPlane(out, [q[0], y0, q[1]], [p[0], y0, p[1]], [p[0], y1, p[1]], [q[0], y1, q[1]], detail);

/** Falls off smoothly between two heights. */
const ease = (a, b, y) => {
  const t = Math.max(0, Math.min(1, (y - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Folds: flutes that sway as they climb. */
const folds = (size, pitch, phase) => (s, y) =>
  size *
    ease(0, 6, y) *
    (Math.sin((2 * Math.PI * s) / pitch + phase + 1.25 * Math.sin(y * 0.17 + s * 0.12)) * 0.75 +
      Math.sin(y * 0.36 + s * 0.31 + phase) * 0.4);
const arch = (low, high, length, peak) => (s) =>
  low + (high - low) * Math.cos(((s / length - peak) * Math.PI) / 2.1);

const N = {
  west: [
    [-7.9, -16.0],
    [-12.57, -27.66],
  ],
  north: [
    [-12.57, -27.66],
    [-5.6, -32.4],
    [1.81, -35.84],
  ],
  east: [
    [1.81, -35.84],
    [5.03, -31.13],
    [7.26, -25.18],
    [9.3, -18.6],
  ],
};
const SE = {
  east: [
    [22.6, 15.2],
    [26.6, 26.87],
  ],
  south: [
    [26.6, 26.87],
    [20.4, 29.85],
    [13.21, 29.35],
  ],
  west: [
    [13.21, 29.35],
    [10.0, 24.6],
  ],
};
const swLobe = rounded([
  [10.7, 25.4],
  [8.5, 28.85],
  [7.76, 31.33],
  [2.3, 35.8],
  [-2.4, 35.55],
  [-5.13, 34.06],
  [-6.87, 31.33],
  [-8.11, 25.88],
  [-9.6, 21.6],
]);
const nwLobe = rounded([
  [-24.6, -5.4],
  [-26.2, -8.58],
  [-26.45, -11.05],
  [-25.21, -15.02],
  [-21.99, -19.0],
  [-18.77, -19.48],
  [-15.54, -20.72],
  [-13.07, -20.23],
  [-10.83, -13.78],
]);
const middle = rounded([
  [8.6, -19.6],
  [10.5, -20.2],
  [14.2, -12.54],
  [18.17, -2.63],
  [16.6, 0.6],
  [18.17, 4.81],
  [20.4, 3.82],
]);

/** Flat corner block: straight walls, a parapet that falls away from the corner. */
function cornerBlock(out, sides, close, corner, low, detail, slit) {
  const made = [];
  const far = (p) => Math.sqrt((p[0] - corner[0]) ** 2 + (p[1] - corner[1]) ** 2);
  for (const [path, spec] of sides) {
    const line = track(path);
    const head = (s) => {
      const t = Math.min(1, far(line.at(s).p) / 17);
      return corner[2] - (corner[2] - low) * t * t * 0.6 - (corner[2] - low) * 0.4 * t;
    };
    const skinned = skin(out, { path, foot: () => 0, head }, detail === 1 ? 2 : detail);
    made.push(skinned);
    if (spec) windows(out, skinned, { ...spec, limit: head }, detail);
  }
  const roof = made.flatMap((m, i) => flat(m.edge(low - 0.9)).slice(i ? 1 : 0));
  cap(out, [...roof, ...close], low - 0.9);
  if (slit) slit();
}
/** A lobe: a waisted lower wall under a heavier one that hangs over it. */
function lobe(out, path, { waist, top, size, pitch, phase, lower, upper, close }, detail) {
  const L = track(path).length;
  const fold = folds(size, pitch, phase);
  const head = (s) => top + 0.75 * Math.sin(s * 0.42 + phase) + 0.4 * Math.sin(s * 0.9);
  const lip = (s) => waist + 0.45 * Math.sin(s * 0.55 + phase);
  const base = skin(
    out,
    {
      path,
      foot: () => 0,
      head: () => waist + 0.7,
      push: (s, y) => 0.55 * fold(s, y) - 0.55 * ease(4, waist, y),
      wave: true,
    },
    detail,
  );
  const crown = skin(
    out,
    {
      path,
      foot: lip,
      head,
      push: (s, y) => 0.55 + 0.75 * fold(s, y + 9) + 0.25 * Math.sin((y - waist) * 0.5),
      wave: true,
      under: true,
    },
    detail,
  );
  windows(out, base, { ...lower, loose: 0.5 }, detail);
  windows(out, crown, { ...upper, loose: 0.6, size: 2.3 }, detail);
  cap(out, [...flat(crown.edge(top - 1.4)), ...close], top - 1.4);
  return L;
}
/** One of the four tall shards: brick on its outer sides, a parapet that rises to a corner. */
function shard(out, sides, close, floor, roof, detail) {
  const ring = [];
  sides.forEach(([path, head, spec, push], i) => {
    const m = skin(out, { path, foot: () => floor, head, push, wave: Boolean(push) }, detail);
    for (const w of [spec ?? []].flat()) windows(out, m, { ...w, limit: head }, detail);
    ring.push(...flat(m.edge(roof)).slice(i ? 1 : 0));
    // A strip of brick at the foot of the folded parapet, on the roof side: faces that lie mostly
    // under the roof get no back of their own.
    if (push && detail === 2) {
      const n = Math.ceil(m.line.length / 1.25);
      const on = (k, y) => m.surface((m.line.length * k) / n, y);
      for (let k = 0; k < n; k++) {
        if (head((m.line.length * k) / n) < roof + 1 || head((m.line.length * (k + 1)) / n) < roof + 1) continue;
        const [a, b] = [on(k, roof - 0.1), on(k + 1, roof - 0.1)].map((q, j) => {
          const { n: out2 } = m.line.at((m.line.length * (k + j)) / n);
          return [q[0] - out2[0] * 0.15, q[1], q[2] - out2[1] * 0.15];
        });
        quad4(out, 'brick', b, on(k + 1, roof + 0.7), on(k, roof + 0.7), a, pick(tints.brick, k, 1));
      }
    }
  });
  cap(out, [...ring, ...close], roof);
}
function goodsLineEntrance(out, detail) {
  // The glass prism in front of the Level 3 doors, high at its north end.
  const a = [24.3, 11.6],
    b = [22.2, 2.6];
  const inA = [21.2, 12.4],
    inB = [17.6, 4.2];
  const y0 = 4.35,
    ya = 9.0,
    yb = 13.2;
  glassPlane(out, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], yb, b[1]], [a[0], ya, a[1]], detail, 1.9, 2.1);
  glassPlane(out, [b[0], y0, b[1]], [inB[0], y0, inB[1]], [inB[0], yb, inB[1]], [b[0], yb, b[1]], detail, 1.9, 2.1);
  glassPlane(out, [inA[0], y0, inA[1]], [a[0], y0, a[1]], [a[0], ya, a[1]], [inA[0], ya, inA[1]], detail, 1.9, 2.1);
  quad4(
    out,
    'glazingFrame',
    [a[0], ya, a[1]],
    [b[0], yb, b[1]],
    [inB[0], yb, inB[1]],
    [inA[0], ya, inA[1]],
    tints.bar,
  );
  quad4(
    out,
    'foundation',
    [a[0], y0, a[1]],
    [b[0], y0, b[1]],
    [b[0], -1, b[1]],
    [a[0], -1, a[1]],
    tints.foundation,
  );
}
/** Leaning planes of glass on Omnibus Lane, each pushed out of line with the next. */
function laneGlass(out, detail) {
  const lane = [
    [-8.6, 24.6],
    [-11.08, 18.44],
    [-14.06, 14.23],
    [-15.54, 9.77],
    [-21.49, 1.59],
    [-22.73, -2.63],
    [-25.2, -6.2],
  ];
  const line = track(lane);
  // The roof between these planes and the glass core.
  cap(out, [...lane.map(([x, z]) => [x + 1.5, z - 0.8]), [-15, -7], [-8, 8], [-4, 20]], 28.4);
  const cuts = [0, 0.24, 0.5, 0.74, 1];
  const lean = [
    [0.3, 1.5, 33],
    [1.0, -0.9, 38],
    [-0.1, 1.7, 30.5],
    [0.9, -0.4, 35.5],
  ];
  const put = (t, d, y) => {
    const { p, n } = line.at(line.length * t);
    return [p[0] + n[0] * d, y, p[1] + n[1] * d];
  };
  lean.forEach(([low, high, top], k) => {
    const [s, e] = [cuts[k], cuts[k + 1]];
    const a = put(e, low, 0),
      b = put(s, low, 0),
      c = put(s, high, top + (k % 2 ? 1.6 : -1.2)),
      d = put(e, high, top + (k % 2 ? -1.2 : 1.6));
    glassPlane(out, a, b, c, d, detail, 2.3, 2.3);
    // The narrow returns where one plane passes the next.
    const back = (p, t) => {
      const { n } = line.at(line.length * t);
      return [p[0] - n[0] * 3.2, p[1], p[2] - n[1] * 3.2];
    };
    glassPlane(out, b, back(b, s), back(c, s), c, Math.min(detail, 1));
    glassPlane(out, back(a, e), a, d, back(d, e), Math.min(detail, 1));
    quad4(out, 'glazingFrame', d, c, back(c, s), back(d, e), tints.bar);
    // Its rear side over the roof.
    glassPlane(out, back(b, s), back(a, e), back(d, e), back(c, s), 0);
  });
}
function building(out, detail) {
  // Glass core behind the brick, seen in the slits and between the shards.
  const core = [
    [-9.6, -14.6],
    [-6.6, -16.6],
    [3, -17],
    [9.2, -10],
    [11.6, 1],
    [16.6, 8],
    [16, 18],
    [11.2, 25.6],
    [8.6, 27.6],
    [-3, 25],
    [-10.4, 13],
    [-18.6, 1],
    [-19.6, -9],
  ];
  core.forEach((p, i) => {
    glassWall(out, p, core[(i + 1) % core.length], detail ? 20 : 0, 47.6, detail);
  });
  // In the slit beside the north-west lobe the same glass goes down to the ground.
  if (detail) glassWall(out, [-11.2, -13.7], [-7.6, -15.93], 0, 20, detail);
  cap(out, core, 47.6);
  box(out, 'roof', [-5.4, 47.5, -7.3], [5.2, 54.3, 5.0], tints.roof);

  cornerBlock(
    out,
    [
      [N.west, { rows: [2, 3, 4, 5], count: 2 }],
      [N.north, { rows: [2, 3, 4, 5], count: 4, from: 0.04, to: 0.97 }],
      [N.east, { rows: [1, 2, 3, 4, 5], count: 4, from: 0.03, to: 0.9 }],
    ],
    [[4, -14]],
    [1.81, -35.84, 30.2],
    27.4,
    detail,
  );
  cornerBlock(
    out,
    [
      [SE.east, { rows: [1, 2, 3, 4, 5], count: 3 }],
      [SE.south, { rows: [1, 2, 3, 4, 5], count: 3, from: 0.05, to: 0.95 }],
      [SE.west, undefined],
    ],
    [[14, 16]],
    [26.6, 26.87, 30.2],
    27.6,
    detail,
  );
  lobe(
    out,
    nwLobe,
    {
      waist: 18.6,
      top: 29.4,
      size: 1.25,
      pitch: 9.5,
      phase: 0.6,
      lower: { rows: [1, 2, 3], count: 6, from: 0.05, to: 0.95 },
      upper: { rows: [4, 5], count: 6, from: 0.06, to: 0.94 },
      close: [[-8, -8]],
    },
    detail,
  );
  lobe(
    out,
    swLobe,
    {
      waist: 18.6,
      top: 28.6,
      size: 1.25,
      pitch: 9,
      phase: 2.1,
      lower: { rows: [1, 2, 3], count: 6, from: 0.08, to: 0.95 },
      upper: { rows: [4, 5], count: 6, from: 0.08, to: 0.94 },
      close: [
        [-3, 18],
        [6, 19],
      ],
    },
    detail,
  );
  // The folded middle over the Goods Line, lower than its neighbours.
  const fold = folds(1.45, 8.2, 1.1);
  const mid = skin(
    out,
    {
      path: middle,
      foot: () => 0,
      head: (s) => 24.4 + 1.7 * Math.sin(s * 0.33 + 0.4) + 0.7 * Math.sin(s * 0.85),
      push: (s, y) => fold(s, y) - 0.2,
      wave: true,
    },
    detail,
  );
  windows(out, mid, { rows: [1, 2, 3, 4], count: 6, from: 0.04, to: 0.86, loose: 0.7, size: 2.25 }, detail);
  // As low as the lowest dip of the wall, so that no slit opens between the two.
  cap(
    out,
    [
      ...flat(mid.edge(22)),
      [11, 8],
      [6, -8],
    ],
    22,
  );
  goodsLineEntrance(out, detail);

  // Shards. North: flat towards Mary Ann Street, folded towards the Goods Line.
  const north = track([
    [-5.6, -22.8],
    [4.4, -28.6],
  ]).length;
  shard(
    out,
    [
      [
        [
          [-3.6, -14],
          [-5.6, -22.8],
        ],
        () => 46.4,
      ],
      [
        [
          [-5.6, -22.8],
          [4.4, -28.6],
        ],
        (s) => 46.4 + (brickTop - 46.4) * Math.sin((Math.PI / 2) * (s / north)),
        { rows: [7, 8, 9, 10], count: 4, from: 0.02, to: 0.98 },
      ],
      [
        rounded([
          [4.4, -28.6],
          [8.4, -20.6],
          [12.4, -12.4],
          [12.8, -5.4],
        ]),
        (s) => brickTop - 0.35 * s - 1.1 * Math.sin(s * 0.45) * ease(5, 12, s),
        { rows: [6, 7, 8, 9, 10], count: 4, from: 0.03, to: 0.8, loose: 0.5 },
        (s, y) => ease(4, 11, s) * ease(22, 29, y) * folds(1.3, 8.4, 0.2)(s, y),
      ],
      [
        [
          [12.8, -5.4],
          [4, -4],
        ],
        () => 42.6,
      ],
    ],
    [],
    22,
    41.8,
    detail,
  );
  // North-west: its parapet climbs to the glass on the lane.
  shard(
    out,
    [
      [
        [
          [-17.4, -6],
          [-18.6, -13.6],
        ],
        () => 46.6,
      ],
      [
        [
          [-18.6, -13.6],
          [-8.2, -19],
        ],
        (s) => 46.6 - 0.33 * s - 0.6 * Math.sin((s / 11.7) * Math.PI),
        { rows: [7, 8, 9], count: 3, from: 0.03, to: 0.97 },
      ],
      [
        [
          [-8.2, -19],
          [-7, -13],
        ],
        () => 42.7,
      ],
    ],
    [[-9, -6]],
    26,
    41.6,
    detail,
  );
  // South: folded over the Goods Line entrance down to the promenade, flat towards Ultimo Road.
  shard(
    out,
    [
      [
        [
          [12.4, 4.6],
          [18.6, 4.4],
        ],
        () => 44.6,
      ],
      [
        rounded([
          [18.6, 4.4],
          [21.9, 8.2],
          [22.5, 14.6],
          [23.6, 20.6],
        ]),
        (s) => 44.6 + (brickTop - 44.6) * ease(0, 13, s) + 0.7 * Math.sin(s * 0.55),
        [
          { rows: [2, 3, 4, 5], count: 3, from: 0.04, to: 0.66, loose: 0.5 },
          { rows: [6, 7, 8, 9, 10], count: 4, from: 0.04, to: 0.95, loose: 0.5 },
        ],
        (s, y) => (1 - ease(11, 16.5, s)) * (folds(1.15, 9, 2.6)(s, y) + 0.9 * ease(18, 19.6, y)),
      ],
      [
        [
          [23.6, 20.6],
          [18.6, 23.9],
          [11.6, 23.2],
        ],
        (s) => brickTop - 5.2 * Math.sin((Math.PI / 2) * (s / 13.1)) ** 2,
        { rows: [7, 8, 9, 10], count: 4, from: 0.02, to: 0.98 },
      ],
      [
        [
          [11.6, 23.2],
          [10.4, 14],
        ],
        () => 46.4,
      ],
    ],
    [],
    4,
    43.4,
    detail,
  );
  // South-west.
  shard(
    out,
    [
      [
        [
          [7.6, 20],
          [7.2, 27.6],
        ],
        () => 43,
      ],
      [
        [
          [7.2, 27.6],
          [-3.6, 28.6],
        ],
        (s) => 43 + 0.36 * s + 0.5 * Math.sin((s / 10.8) * Math.PI),
        { rows: [7, 8, 9], count: 3, from: 0.03, to: 0.97 },
      ],
      [
        [
          [-3.6, 28.6],
          [-7.2, 20.4],
        ],
        () => 46.9,
      ],
      [
        [
          [-7.2, 20.4],
          [-4.4, 18.8],
        ],
        () => 46.9,
      ],
    ],
    [[-1, 16]],
    26,
    42,
    detail,
  );
  laneGlass(out, detail);
  entranceDoors(out, detail);
  goodsLineDeck(out, detail === 0 ? 'skyline' : 'master');
  if (detail) groundApproaches(out);
}
/** Street doors where the campus map puts them. */
function entranceDoors(out, detail) {
  if (detail === 0) return;
  const west = track(N.west);
  const { n } = west.at(1);
  const c = west.at(west.length * 0.8).p;
  windowBox(out, c, n, 1.65, 2.6, 3.3, 0.35, 0, detail, tints.glass[1]);
  glassWall(out, [13.0, 28.9], [9.0, 28.6], 0, 24, detail);
}

export const buildMaster = outward((out) => building(out, 2), { grade: -1 });
export const buildDistrict = outward((out) => building(out, 1), { grade: -1, maxTriangles: 4000 });
export const buildSkyline = outward((out) => building(out, 0), { grade: -1, maxTriangles: 1000 });
