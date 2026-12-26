/**
 * AT&T Stadium, Arlington (HKS, 2009): a white dome carried by two steel arches a quarter mile long, whose feet stand free at both
 * ends of the building, with a sliding roof in its middle (drawn closed), glass walls with doors 36 m high at the ends and long
 * bowed walls of glass that lean outward along the sides.
 *
 * Frame (footprint.json): +X runs along the arches and the field to the east-north-east, +Z to the south-south-east. Y = 0 is the
 * plaza at the ends. The building is drawn round its own middle as one quarter mirrored twice. The dome is the product of two circles
 * read from the 2018 airborne laser survey, arches, ledges and feet from the same; glass, doors and trusses follow photographs. The
 * inside is not drawn: the roof is closed and the glass is dark. One recipe draws four levels.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** Draws through a rotation about Y (`turn` degrees, +Z toward +X) and a shift; `flip` mirrors x first. */
function placed(out, { x = 0, y = 0, z = 0, turn = 0, flip = false } = {}) {
  const a = (turn * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a),
    k = flip ? -1 : 1;
  const n = (v) => [k * v[0] * c + v[2] * s, v[1], -k * v[0] * s + v[2] * c],
    m = (p) => {
      const q = n(p);
      return [q[0] + x, q[1] + y, q[2] + z];
    };
  const q = (p) => (flip ? [m(p[0]), ...p.slice(1).reverse().map(m)] : p.map(m));
  const t = (uv) => (flip && Array.isArray(uv) ? [uv[0], ...uv.slice(1).reverse()] : uv);
  return {
    addQuad: (slot, ref, p, v, uv, color) => out.addQuad(slot, ref, q(p), n(v), t(uv), color),
    addTriangle: (slot, ref, p, v, uv, color) => out.addTriangle(slot, ref, q(p), n(v), t(uv), color),
    addConvexPolygon: (slot, ref, p, v, uv, color) => out.addConvexPolygon(slot, ref, q(p), n(v), uv, color),
    addCap: (slot, ref, outer, holes, height, v, uv, color) => {
      const plan = (r) => {
        const w = r.map((p) => m([p[0], 0, p[1]])).map((p) => [p[0], p[2]]);
        return flip ? w.reverse() : w;
      };
      return out.addCap(slot, ref, plan(outer), holes.map(plan), (p) => height(p) + y, v, uv, color);
    },
  };
}
/** A light three-sided bar between two points, open at its hidden ends. */
function strut(out, slot, a, b, w, color) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const e = Math.abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0];
  let u = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const at = (p, i) => {
    const c = Math.cos((i * 2 * Math.PI) / 3) * w * 0.6,
      s = Math.sin((i * 2 * Math.PI) / 3) * w * 0.6;
    return p.map((q, k) => q + u[k] * c + v[k] * s);
  };
  for (const i of range(3)) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
}
export const surfaces = {
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.72 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22 },
};

const WHITE = rgb('eceeee'),
  EDGE = rgb('dfe3e4'),
  SOFFIT = rgb('8b9398'),
  STEEL = rgb('b3babe'),
  STEEL2 = rgb('9aa2a7'),
  TRACK = rgb('4b5054');
const GLASS = rgb('84959b'),
  GLASS2 = rgb('788a91'),
  FIN = rgb('a9b5b9'),
  DARK = rgb('35444c'),
  DOOR = rgb('4b6170'),
  BAR = rgb('c9d0d3'),
  THIN = rgb('8c9ba3'),
  LEDGE = rgb('a7adae'),
  STONE = rgb('c9c1b1'),
  FOOT = rgb('b9b4aa');

const CX = 7,
  CZ = -9.5,
  END = 141,
  LEDGE_Y = 30.4;
const table = (list) => (x) => {
  const u = Math.abs(x),
    k = Math.max(1, list.findIndex(([q]) => q >= u) < 0 ? list.length - 1 : list.findIndex(([q]) => q >= u));
  const [a, b] = [list[k - 1], list[k]];
  return a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]);
};
/** Half depth of the roof and of the glass walls at a distance from the middle. */
const EDGE_AT = table([[0, 116.6], [22, 115.7], [49, 110.9], [73.8, 103.2], [87.6, 97.5], [108, 86.9], [121.4, 78.2], [136.2, 66.9], [152.5, 55]]);
const WALL_AT = table([[0, 121.4], [24.9, 120.3], [40, 118.7], [57.8, 115.9], [73, 112.4], [87.3, 108.4], [105.7, 100.5], [125.7, 87.8], [141.9, 73.8], [153.8, 60.4], [159.5, 53.5]]);
/** Height of the dome over the plaza. */
const dome = (x, z) => 78.9 - (312 - Math.sqrt(312 ** 2 - x * x)) - (215 - Math.sqrt(215 ** 2 - z * z));
const PANEL = [67.4, 45.7],
  LIFT = 4.6,
  RAIL = 41.4;
const TIP = [152.5, 55];

/** One quarter of the dome, x and z positive. */
function shell(out, detail) {
  const p = (x, z, up = 0) => [x, dome(x, z) + up, z];
  const lengths = pick(detail, [0, PANEL[0], 105, END], [0, 34, PANEL[0], 92, 117, END], [0, 22, 45, PANEL[0], 82, 97, 112, 127, END], [0, 11.2, 22.5, 33.7, 45, 56.2, PANEL[0], 76, 85, 94, 103, 112, 121, 130, END]);
  const k = pick(detail, 1, 2, 3, 5),
    inner = pick(detail, 1, 2, 3, 4);
  const row = (x, j) => (j <= inner ? (PANEL[1] * j) / inner : PANEL[1] + ((EDGE_AT(x) - PANEL[1]) * (j - inner)) / k);
  for (let i = 0; i + 1 < lengths.length; i++) {
    const [x, X] = [lengths[i], lengths[i + 1]];
    for (let j = x < PANEL[0] - 1 ? inner : 0; j < inner + k; j++) {
      const four = [p(x, row(x, j)), p(X, row(X, j)), p(X, row(X, j + 1)), p(x, row(x, j + 1))];
      face(out, 'roof', four.slice(0, 3), UP, WHITE);
      face(out, 'roof', [four[0], four[2], four[3]], UP, WHITE);
    }
    // The sliding panels, closed.
    if (X <= PANEL[0] + 0.1) for (let j = 0; j < inner; j++) face(out, 'roof', [p(x, row(x, j), LIFT), p(X, row(X, j), LIFT), p(X, row(X, j + 1), LIFT), p(x, row(x, j + 1), LIFT)], UP, WHITE);
    if (X <= PANEL[0] + 0.1) face(out, 'metal', [p(x, PANEL[1], -0.4), p(X, PANEL[1], -0.4), p(X, PANEL[1], LIFT), p(x, PANEL[1], LIFT)], [0, 0, 1], EDGE);
    // Edge of the roof with its underside.
    const [a, b] = [[x, EDGE_AT(x)], [X, EDGE_AT(X)]];
    edge(out, detail, a, b, [0.4 * (b[1] < a[1] ? 1 : 0), 0, 1]);
  }
  for (let j = 0; j < inner; j++) {
    const [z, Z] = [row(0, j), row(0, j + 1)];
    face(out, 'metal', [p(PANEL[0], z, -0.4), p(PANEL[0], Z, -0.4), p(PANEL[0], Z, LIFT), p(PANEL[0], z, LIFT)], [1, 0, 0], EDGE);
  }
  // The horn beside the end wall.
  const A = [END, 49],
    C = [END, EDGE_AT(END)];
  face(out, 'roof', [p(...A), p(...TIP), p(...C)], UP, WHITE);
  edge(out, detail, C, TIP, [0.6, 0, 0.8]);
  edge(out, detail, TIP, A, [0.5, 0, -0.9]);
  const m = pick(detail, 1, 2, 3, 4);
  for (const j of range(m)) edge(out, detail, [END, (49 * (j + 1)) / m], [END, (49 * j) / m], [1, 0, 0]);
  if (detail > 1) {
    // Rail of the sliding roof, and the seam behind the edge.
    const n = pick(detail, 0, 0, 5, 10);
    for (const i of range(n)) {
      const [x, X] = [PANEL[0] + ((END - 5 - PANEL[0]) * i) / n, PANEL[0] + ((END - 5 - PANEL[0]) * (i + 1)) / n];
      const at = (u, z, up) => [u, dome(u, RAIL) + up, z];
      for (const [z0, z1, up, c] of [[RAIL - 1.1, RAIL + 1.1, 0.35, TRACK]]) face(out, 'metal', [at(x, z0, up), at(X, z0, up), at(X, z1, up), at(x, z1, up)], UP, c);
      for (const [z, d] of [[RAIL - 1.1, -1], [RAIL + 1.1, 1]]) face(out, 'metal', [at(x, z, -0.4), at(X, z, -0.4), at(X, z, 0.35), at(x, z, 0.35)], [0, 0, d], TRACK);
    }
  }
}
/** Fascia between two points of the roof's edge, and the soffit back to the walls. */
function edge(out, detail, a, b, dir) {
  const h = 1.9,
    y = (p) => dome(p[0], p[1]);
  const q = (p, up, back = 0) => {
    const l = Math.hypot(dir[0], dir[2]);
    return [p[0] - (dir[0] / l) * back, y(p) + up, p[1] - (dir[2] / l) * back];
  };
  face(out, 'metal', [q(a, -h), q(b, -h), q(b, 0), q(a, 0)], dir, EDGE);
  if (detail) face(out, 'metal', [q(a, -h), q(b, -h), q(b, -h - 0.4, 8.5), q(a, -h - 0.4, 8.5)], [0, -1, 0], SOFFIT);
  if (detail > 2) face(out, 'metal', [q(a, -0.95, -0.06), q(b, -0.95, -0.06), q(b, -0.7, -0.06), q(a, -0.7, -0.06)], dir, SOFFIT);
}

/** One quarter of the walls: the leaning glass of the side, the drum over it and half of the end. */
function walls(out, detail) {
  const lengths = pick(detail, [0, 57.8, 105.7, 141.9, 159.5], [0, 30, 57.8, 87.3, 105.7, 125.7, 141.9, 159.5], [0, 24.9, 40, 57.8, 73, 87.3, 105.7, 125.7, 141.9, 153.8, 159.5], [0, 12.4, 24.9, 40, 49, 57.8, 73, 87.3, 96.5, 105.7, 115.7, 125.7, 133.8, 141.9, 147.8, 153.8, 159.5]);
  const LOW = detail ? 4.6 : 0;
  // Foot of the wall: pulled in along the normal, 14 degrees out of plumb.
  const foot = (x, y) => {
    const e = 2,
      s = (WALL_AT(Math.min(159.5, x + e)) - WALL_AT(Math.max(0, x - e))) / (Math.min(159.5, x + e) - Math.max(0, x - e)),
      l = Math.hypot(s, 1),
      d = (LEDGE_Y - y) * 0.25;
    return [x + (s / l) * d, y, WALL_AT(x) - d / l];
  };
  const bands = pick(detail, 1, 1, 3, 8);
  for (let i = 0; i + 1 < lengths.length; i++) {
    const [x, X] = [lengths[i], lengths[i + 1]];
    const n = [foot(X, 10)[2] - foot(x, 10)[2], 0, foot(X, 10)[0] - foot(x, 10)[0]].map((v, k) => (k === 0 ? -v : v));
    for (const j of range(bands)) {
      const [y, Y] = [LOW + ((LEDGE_Y - LOW) * j) / bands, LOW + ((LEDGE_Y - LOW) * (j + 1)) / bands];
      face(out, 'glass', [foot(x, y), foot(X, y), foot(X, Y), foot(x, Y)], n, (i + j) % 2 && detail > 1 ? GLASS2 : GLASS);
      if (detail > 2) {
        const l = Math.hypot(n[0], n[2]),
          o = (p) => [p[0] + (n[0] / l) * 0.14, p[1], p[2] + (n[2] / l) * 0.14];
        face(out, 'metal', [foot(x, Y - 0.32), foot(X, Y - 0.32), foot(X, Y), foot(x, Y)].map(o), n, FIN);
      }
    }
    // Ground floor in the shade under it, coping and ledge.
    const back = (p, d) => {
      const l = Math.hypot(n[0], n[2]);
      return [p[0] - (n[0] / l) * d, p[1], p[2] - (n[2] / l) * d];
    };
    if (detail) {
      const [a, b] = [back(foot(x, LOW), 2.2), back(foot(X, LOW), 2.2)];
      face(out, 'glass', [[a[0], -7, a[2]], [b[0], -7, b[2]], [b[0], LOW, b[2]], [a[0], LOW, a[2]]], n, DARK);
      face(out, 'stone', [foot(x, LOW), foot(X, LOW), b, a], [0, -1, 0], LEDGE);
    }
    const inner = (u) => [Math.min(u, 137), LEDGE_Y, Math.min(EDGE_AT(Math.min(u, 137)) - 7, WALL_AT(u) - 0.01)];
    const four = [foot(x, LEDGE_Y), foot(X, LEDGE_Y), inner(X), inner(x)];
    face(out, 'stone', X > 137 && x >= 137 ? four.slice(0, 3) : four, UP, LEDGE);
  }
  const corner = foot(159.5, LEDGE_Y),
    q = [137, LEDGE_Y, EDGE_AT(137) - 7];
  face(out, 'stone', [corner, [144.5, LEDGE_Y, 49], q], UP, LEDGE);
  face(out, 'stone', [[144.5, LEDGE_Y, 49], [134, LEDGE_Y, 48.4], [134, LEDGE_Y, 60.4], q], UP, LEDGE);
  // Drum of glass between the ledge and the dome.
  const D = (x) => [x, EDGE_AT(x) - 6];
  const line = [...lengths.filter((x) => x < 130).map(D), [134, 60], [134, 49]];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]],
      n = [a[1] - b[1], 0, b[0] - a[0]];
    const y = (p, q) => dome(p[0], p[1]) - 1.8 + (q ? 0 : 0);
    face(out, 'glass', [[a[0], LEDGE_Y - 0.2, a[1]], [b[0], LEDGE_Y - 0.2, b[1]], [b[0], y(b), b[1]], [a[0], y(a), a[1]]], n, detail ? DARK : GLASS);
    if (detail > 1 && i < line.length - 1) {
      const l = Math.hypot(n[0], n[2]),
        o = (p, h) => [p[0] + (n[0] / l) * 0.15, h, p[1] + (n[2] / l) * 0.15];
      face(out, 'metal', [o(a, LEDGE_Y), o(b, LEDGE_Y), o(b, LEDGE_Y + 3.2), o(a, LEDGE_Y + 3.2)], n, LEDGE);
      if (detail > 2) {
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
          m = Math.max(1, Math.round(len / 5));
        for (const j of range(m)) {
          const t = j / m,
            c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
            w = 0.14 / len,
            s = (u, h) => o([c[0] + (b[0] - a[0]) * u, c[1] + (b[1] - a[1]) * u], h);
          face(out, 'metal', [s(-w, LEDGE_Y + 3.2), s(w, LEDGE_Y + 3.2), s(w, y(c)), s(-w, y(c))], n, THIN);
        }
      }
    }
  }
  // Return of the glass wall at the end, with its panel of stone.
  const T = foot(159.5, LEDGE_Y),
    B = foot(159.5, LOW),
    up = [[T[0], T[2]], [144.5, 49], [134, 48.4]],
    down = [[B[0], B[2]], [142, 48.8], [134, 48.4]];
  for (const i of [0, 1]) face(out, 'glass', [[down[i][0], LOW, down[i][1]], [down[i + 1][0], LOW, down[i + 1][1]], [up[i + 1][0], LEDGE_Y, up[i + 1][1]], [up[i][0], LEDGE_Y, up[i][1]]], [0, 0, -1], GLASS2);
  if (detail) {
    face(out, 'glass', [[B[0] - 2, -7, B[2]], [134, -7, 48.6], [134, LOW, 48.6], [B[0] - 2, LOW, B[2]]], [0, 0, -1], DARK);
    face(out, 'stone', [[141.8, -1, 48.4], [147.6, -1, 49.2], [150.6, LEDGE_Y + 0.4, 50.2], [141.8, LEDGE_Y + 0.4, 48.2]].map(([x, y, z]) => [x, y, z - 0.35]), [0, 0, -1], STONE);
  }
  endWall(out, detail);
}

/** Half of an end: five doors of glass 36 m high (two and a half here), the beam over them and the glass beside the arch. */
function endWall(out, detail) {
  const x = 134,
    F = facade([x, 0], [0, -1]);
  const top = (z) => dome(x, z) - 1.7;
  const n = pick(detail, 1, 2, 3, 6);
  for (const i of range(n)) {
    const [z, Z] = [(49.5 * i) / n, (49.5 * (i + 1)) / n];
    face(out, 'glass', [[x, -7, z], [x, -7, Z], [x, top(Z), Z], [x, top(z), z]], [1, 0, 0], detail ? DOOR : GLASS2);
  }
  if (!detail) return;
  // u runs along -Z here; this quarter has z > 0.
  const bar = (z0, z1, y0, y1, d, color) => flat(out, 'metal', F, -z1, -z0, y0, y1, d, color);
  bar(0, 49.4, 36.4, 38, 0.5, STEEL);
  for (const z of [5.8, 17.4, 29]) bar(z - 0.55, z + 0.55, -1, 36.4, 0.5, BAR);
  if (detail < 2) return;
  bar(0, 49.4, 5.4, 6.2, 0.45, STEEL2);
  const t = detail > 2 ? 0.1 : 0.16;
  const rows = pick(detail, 0, 0, 4, 9);
  for (const j of range(rows)) if (j) bar(0, 49.4, 6 + (30.4 * j) / rows - t, 6 + (30.4 * j) / rows + t, 0.12, THIN);
  if (detail > 2) {
    for (const [a, b, m] of [[-5.8, 5.8, 4], [5.8, 17.4, 4], [17.4, 29, 4], [29, 49.4, 5]]) for (const j of range(m)) {
      const z = a + ((b - a) * j) / m;
      if (j && z >= 0) bar(z - 0.1, z + 0.1, -1, 36.4, 0.16, THIN);
    }
    for (const j of range(9)) {
      const z = 2.7 + j * 5.4;
      bar(z - 0.14, z + 0.14, 38, top(z), 0.14, THIN);
    }
  }
}

/** One free end of an arch: a square truss from its foot up under the roof. */
function arch(out, detail) {
  const [z0, z1] = [RAIL - 3.1, RAIL + 3.1];
  const [HI, LO] = [[[188, 7.6], [181.5, 14.6], [176.5, 19.8], [167, 26], [157, 32], [147, 37.4], [131, 44.4]], [[188, 6.4], [178, 6.2], [169.5, 11], [159.8, 17.6], [150, 23.4], [140, 28.8], [131, 33.2]]];
  // Lower levels have a thinner roof edge than the chords: end them just under it.
  if (detail < 2) HI[6] = [133, 41.2];
  // The foot: a wedge of concrete.
  const foot = [[202.4, -7], [202.4, 0.4], [196, 6.4], [184.6, 7], [182, 4.6], [182, -7]];
  for (const s of [-1, 1]) face(out, 'stone', foot.map(([x, y]) => [x, y, RAIL + s * 4.6]), [0, 0, s], FOOT);
  for (let i = 0; i + 1 < foot.length; i++) {
    const [a, b] = [foot[i], foot[i + 1]];
    face(out, 'stone', [[a[0], a[1], RAIL - 4.6], [b[0], b[1], RAIL - 4.6], [b[0], b[1], RAIL + 4.6], [a[0], a[1], RAIL + 4.6]], [b[1] - a[1], a[0] - b[0], 0], FOOT);
  }
  if (detail < 1) {
    for (let i = 1; i + 1 < HI.length; i += 2) {
      const j = Math.min(HI.length - 1, i + 2);
      const [a, b, c, d] = [HI[i], HI[j], LO[j], LO[i]];
      for (const [z, s] of [[z0 + 1, -1], [z1 - 1, 1]]) face(out, 'metal', [a, b, c, d].map(([x, y]) => [x, y, z]), [0, 0, s], STEEL2);
      face(out, 'metal', [[a[0], a[1], z0 + 1], [b[0], b[1], z0 + 1], [b[0], b[1], z1 - 1], [a[0], a[1], z1 - 1]], UP, STEEL2);
    }
    return;
  }
  const chord = pick(detail, 0, 1.3, 1, 0.9),
    web = pick(detail, 0, 0.9, 0.6, 0.5);
  for (const z of [z0, z1]) {
    for (const L of [HI, LO]) for (let i = 0; i + 1 < L.length; i++) strut(out, 'metal', [...L[i], z], [...L[i + 1], z], chord, STEEL);
    for (let i = 1; i < HI.length; i++) {
      strut(out, 'metal', [...LO[i], z], [...HI[i], z], web, STEEL);
      if (detail > 1 && i + 1 < HI.length) strut(out, 'metal', [...HI[i], z], [...LO[i + 1], z], web, STEEL);
      if (detail > 1 && i + 1 < HI.length) {
        const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        if (detail > 2) strut(out, 'metal', [...m(HI[i], LO[i + 1]), z], [...m(HI[i], HI[i + 1]), z], web * 0.8, STEEL);
      }
    }
  }
  for (const L of [HI, LO]) for (let i = 0; i < L.length; i++) {
    if (detail > 1 || i % 2) strut(out, 'metal', [...L[i], z0], [...L[i], z1], web, STEEL);
    if (detail > 1 && i + 1 < L.length) strut(out, 'metal', [...L[i], i % 2 ? z0 : z1], [...L[i + 1], i % 2 ? z1 : z0], web * 0.8, STEEL);
  }
}

/** The leaning slab of stone on each long side. */
function slab(out, detail) {
  const at = (x, y, d) => [x, y, WALL_AT(x) - (LEDGE_Y - y) * 0.25 + d];
  const [a, b, Y] = [-65.4, -31.4, 35.3];
  face(out, 'stone', [at(a, -7, 0.7), at(b, -7, 0.7), at(b, Y, 0.7), at(a, Y, 0.7)], [-0.25, 0, 1], STONE);
  face(out, 'stone', [at(a, LEDGE_Y - 1, -1.1), at(b, LEDGE_Y - 1, -1.1), at(b, Y, -1.1), at(a, Y, -1.1)], [0.25, 0, -1], STONE);
  face(out, 'stone', [at(a, Y, 0.7), at(b, Y, 0.7), at(b, Y, -1.1), at(a, Y, -1.1)], UP, STONE);
  for (const [x, d] of [[a, -1], [b, 1]]) face(out, 'stone', [at(x, -7, 0.7), at(x, Y, 0.7), at(x, Y, -1.1), at(x, -7, -1.1)], [d, 0, 0], STONE);
}

function build(out, detail) {
  for (const turn of [0, 180]) {
    for (const flip of [false, true]) {
      const Q = placed(out, { x: CX, z: CZ, turn, flip });
      shell(Q, detail);
      walls(Q, detail);
      arch(Q, detail);
    }
    if (detail) slab(placed(out, { x: CX, z: CZ, turn }), detail);
  }
  if (detail > 1) {
    // The joint between the two sliding panels.
    const n = 6;
    for (const i of range(n)) {
      const [z, Z] = [-PANEL[1] + (2 * PANEL[1] * i) / n, -PANEL[1] + (2 * PANEL[1] * (i + 1)) / n];
      const p = (x, v, up) => [CX + x, dome(0, v) + LIFT + up, CZ + v];
      face(out, 'metal', [p(-1.3, z, 0.9), p(1.3, z, 0.9), p(1.3, Z, 0.9), p(-1.3, Z, 0.9)], UP, EDGE);
      for (const s of [-1, 1]) face(out, 'metal', [p(1.3 * s, z, -0.3), p(1.3 * s, Z, -0.3), p(1.3 * s, Z, 0.9), p(1.3 * s, z, 0.9)], [s, 0, 0], EDGE);
    }
    for (const s of [-1, 1]) face(out, 'metal', [[CX - 1.3, dome(0, 45.7) + LIFT - 1, CZ + s * 45.8], [CX + 1.3, dome(0, 45.7) + LIFT - 1, CZ + s * 45.8], [CX + 1.3, dome(0, 45.7) + LIFT + 0.9, CZ + s * 45.8], [CX - 1.3, dome(0, 45.7) + LIFT + 0.9, CZ + s * 45.8]], [0, 0, s], EDGE);
  }
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['glass'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
