/**
 * Sydney Opera House (Jørn Utzon, Ove Arup & Partners, 1959-1973), as it stands: the white tiled shells of the
 * Concert Hall (hall A, west), the Joan Sutherland Theatre (hall B, east) and the Bennelong restaurant (R, south-west)
 * on the ribbed granite podium of Bennelong Point, with the monumental steps, the broadwalk and its sea wall.
 *
 * Geometry. Every shell is cut from one sphere of 75.2 m radius. A main shell is two mirrored halves that meet at a
 * ridge in the hall's axis plane; a half is bounded by two ribs (great circles through its pole, just under the foot)
 * and the ridge. Tips, ridge ends and poles were solved on that sphere from five photographs whose cameras were
 * fitted to the roof outlines mapped in OpenStreetMap; the ribs, rims and ridges then agree with the photographs
 * within 0.1-0.5 m. Behind each main shell stands a smaller reversed "louvre shell", and side shells fill between their feet.
 *
 * Frame (footprint.json): +X east, +Z south, Y = 0 the broadwalk, 3.15 m above the sea. A hall is drawn in its own
 * frame [t, s, y]: t metres east of its axis, s metres north along it, y metres above the tide of the photographs
 * (`LOW` below Y = 0). Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  tile: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.42 },
  concrete: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.82 },
  granite: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.25 },
};

const TILE = ['f3efe6', 'f0ece2', 'f5f1e8', 'eeeae0'].map(rgb),
  JOINT = rgb('d9d0bd'),
  CREAM = ['ebe1cd', 'e7dcc7'].map(rgb),
  SIDE = ['f1ede3', 'eeeadf'].map(rgb),
  RIDGE = rgb('e4dccb'),
  RIM = ['c3b9a8', 'bcb2a1'].map(rgb),
  SOFFIT = ['a09687', '857c6e'].map(rgb),
  LEG = rgb('c1b7a6'),
  LOUVRE = ['24403a', '2f4f48', '1c332e'].map(rgb),
  WALL = ['98786a', '947466', '9c7d6f'].map(rgb),
  SEAM = rgb('735a4e'),
  BROW = rgb('a28779'),
  PAVE = ['b3978a', 'ae9285'].map(rgb),
  RISER = rgb('947a6d'),
  SEAWALL = rgb('9a8579'),
  TIDE = rgb('54463c'),
  DARK = rgb('15171a'),
  PANE = ['2f3338', '363b41', '2a2e33'].map(rgb),
  BRONZE = ['5a4238', '4c3830', '644b3f'].map(rgb),
  STEEL = ['565b61', '4b5056', '61676d'].map(rgb),
  MULLION = rgb('7d6f62'),
  LAMP = rgb('efece4'),
  POST = rgb('4a463f'),
  LAMP_BOX = rgb('8d877b');

const R = 75.2;
/** Heights are read in the tide of the photographs; the broadwalk (Y = 0) stands this far above it. */
const LOW = 2.8;
/** Half the width of the walkway along a ridge. */
const GAP = 0.45;
const BED = -7;

const pick = (detail, ...values) => values[detail];
const mix = (a, b, f) => a + (b - a) * f;
const blend = (a, b, f) => a.map((v, i) => mix(v, b[i], f));
const minus = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a) => {
  const d = Math.sqrt(dot(a, a));
  return a.map((v) => v / d);
};
const hash = (...n) => {
  let v = 17;
  for (const x of n) v = (v * 31 + Math.round(x * 7) + 97) % 9973;
  return v;
};

/** The three halls: where the axis crosses Z = 0 and how much it turns to the east of north. */
const HALLS = {
  A: { x: -25.61, slope: -0.0407 },
  B: { x: 20.28, slope: -0.4499 },
  R: { x: -39.22, slope: -0.2304 },
};
for (const hall of Object.values(HALLS)) {
  const n = Math.sqrt(hall.slope * hall.slope + 1);
  hall.north = [-hall.slope / n, -1 / n];
  hall.east = [1 / n, -hall.slope / n];
}
/** Hall metres [t, s, y] to the model. */
const at = (hall, [t, s, y]) => [
  hall.x + hall.north[0] * s + hall.east[0] * t,
  y - LOW,
  hall.north[1] * s + hall.east[1] * t,
];
/** Model x, z to a hall's t, s. */
const inHall = (hall, x, z) => [
  (x - hall.x) * hall.east[0] + z * hall.east[1],
  (x - hall.x) * hall.north[0] + z * hall.north[1],
];

/**
 * The shells, west halves (t < 0). tip and end: the ridge's two ends [s, y]; pole: where the ribs meet; `foot`: height
 * the tiles start at; `ribs`: tile lids side by side along the ridge; `corner`: where the rear edge leaves the side shell;
 * `valley`: where the ridge meets the shell standing back to back with it; `mouth`: ribs of bare concrete seen inside.
 */
const SHELLS = [
  { id: 'A1', hall: 'A', tip: [-46.65, 40.78], end: [-11.39, 35.38], pole: [-16, -31.87, 11.45], foot: 14.1, ribs: 17, thick: 1.7, corner: [-15.2, -26.7, 18.05], valley: [-9.9, 34.5], floor: 12.3, mouth: 4 },
  { id: 'A2', hall: 'A', tip: [34.95, 67], end: [-8.42, 36.13], pole: [-24.72, 15.83, 10.77], foot: 13.35, ribs: 16, thick: 2, corner: [-20.45, 3.4, 18.97], valley: [-9.9, 34.5], floor: 12.3, mouth: 2 },
  { id: 'A3', hall: 'A', tip: [52, 52.92], end: [28.94, 46.46], pole: [-28.67, 36.29, 11.65], foot: 15.1, ribs: 8, thick: 1.8, corner: [-27.3, 33.7, 19.18], valley: [27.7, 45.8], floor: 14.35, mouth: 2 },
  { id: 'A4', hall: 'A', tip: [75.43, 42.74], end: [48.04, 40.27], pole: [-23.13, 56.51, 18.09], foot: 20, ribs: 13, thick: 1.6, corner: [-24.5, 53.9, 22.7], valley: [47.2, 39.9], floor: 18.7, mouth: 5 },
  { id: 'a3', hall: 'A', tip: [22.2, 48.95], end: [25.9, 46.3], pole: [-25.53, 17.2, 8.6], foot: 13.5, ribs: 2, thick: 0.9, corner: [-24, 20.2, 17.44], valley: [27.7, 45.8], floor: 12.6, mouth: 1 },
  { id: 'a4', hall: 'A', tip: [42.9, 42.3], end: [45.6, 40.6], pole: [-27.65, 39, 13], foot: 16.9, ribs: 2, thick: 0.9, corner: [-25.85, 42.9, 20.3], valley: [47.2, 39.9], floor: 15.4, mouth: 1 },
  { id: 'B1', hall: 'B', tip: [-41.93, 34.36], end: [-12.94, 30.78], pole: [-11.76, -30.19, 11.24], foot: 14.1, ribs: 17, thick: 1.5, corner: [-11.5, -23.9, 17.07], valley: [-11.75, 30.1], floor: 12.3, mouth: 4 },
  { id: 'B2', hall: 'B', tip: [24.56, 61.09], end: [-10.75, 31.32], pole: [-18.45, 11.79, 10.45], foot: 13.9, ribs: 16, thick: 1.8, corner: [-15.7, -0.8, 18.36], valley: [-11.75, 30.1], floor: 12.3, mouth: 2 },
  { id: 'B3', hall: 'B', tip: [38.36, 48.03], end: [20.76, 42.53], pole: [-22.14, 28.6, 14.35], foot: 16.3, ribs: 8, thick: 1.6, corner: [-21.7, 24.3, 19.71], valley: [19.2, 41.7], floor: 15.35, mouth: 2 },
  { id: 'B4', hall: 'B', tip: [57.06, 38.94], end: [39.5, 37.37], pole: [-17.91, 44.48, 18.6], foot: 20.2, ribs: 10, thick: 1.4, corner: [-19.3, 39.8, 22.5], valley: [37.2, 36.7], floor: 19.05, mouth: 5 },
  { id: 'b3', hall: 'B', tip: [13.1, 45.7], end: [17.6, 42.5], pole: [-19.35, 11.1, 9.6], foot: 13.9, ribs: 2, thick: 0.8, corner: [-18.7, 13.95, 17.65], valley: [19.2, 41.7], floor: 13, mouth: 1 },
  { id: 'b4', hall: 'B', tip: [29.4, 40.55], end: [34.2, 37.4], pole: [-20.8, 27.8, 13.9], foot: 16.8, ribs: 2, thick: 0.8, corner: [-20.15, 31.8, 20.61], valley: [37.2, 36.7], floor: 15.9, mouth: 1 },
  { id: 'R1', hall: 'R', tip: [-79.41, 27.49], end: [-52.2, 23.39], pole: [-12.22, -59.68, 8.44], foot: 11, ribs: 17, thick: 1.1, corner: [-11.85, -56.85, 14.8], valley: [-52, 23.2], floor: 8.6, mouth: 3 },
  { id: 'R2', hall: 'R', tip: [-35.79, 27.36], end: [-51.88, 23.47], pole: [-8.09, -45.81, 11.04], foot: 13.7, ribs: 14, thick: 1, corner: [-10.9, -48.7, 15.04], valley: [-52, 23.2], floor: 12.3, mouth: 3 },
];
const SHELL = Object.fromEntries(SHELLS.map((shell) => [shell.id, shell]));

/** Solve a half's sphere from its three points, the center on the inner side, and the fan of ribs over it. */
function solve(shell) {
  const [T, V, P] = [[-GAP, ...shell.tip], [-GAP, ...shell.end], shell.pole];
  const b = minus(V, T),
    c = minus(P, T),
    n = cross(b, c);
  const [bb, cc, nn] = [dot(b, b), dot(c, c), dot(n, n)];
  const mid = [0, 1, 2].map((i) => T[i] + (cross(n, b)[i] * cc + cross(c, n)[i] * bb) / (2 * nn));
  const up = unit(n);
  const high = Math.sqrt(R * R - dot(minus(mid, T), minus(mid, T)));
  const centers = [1, -1].map((side) => mid.map((v, i) => v + side * high * up[i]));
  // The half bulges up and away from the axis, so its sphere's center lies low and across the axis.
  const C = centers[0][0] - centers[0][2] > centers[1][0] - centers[1][2] ? centers[0] : centers[1];
  const root = unit(minus(P, C));
  const along = (Q) => {
    const q = unit(minus(Q, C));
    return unit(minus(q, root.map((v) => v * dot(q, root))));
  };
  const front = along(T),
    rear = along(V),
    side = unit(minus(rear, front.map((v) => v * dot(rear, front))));
  const fanAngle = Math.acos(dot(front, rear));
  /** The rib at fraction f of the fan (0 front rim, 1 rear), d metres from the pole, `deep` metres inside. */
  const point = (f, d, deep = 0) => {
    const a = f * fanAngle,
      w = d / R;
    const [ca, sa, cw, sw] = [Math.cos(a), Math.sin(a), Math.cos(w), Math.sin(w)];
    return C.map((v, i) => v + (R - deep) * (cw * root[i] + sw * (ca * front[i] + sa * side[i])));
  };
  /** How far the rib runs from the pole to the ridge plane, measured on the tiles; `deep` metres inside it ends sooner. */
  const reach = (f, deep = 0) => {
    const a = f * fanAngle;
    const p = R * root[0],
      q = R * (Math.cos(a) * front[0] + Math.sin(a) * side[0]);
    const w = Math.atan2(q, p) - Math.acos((-GAP - C[0]) / (Math.sqrt(p * p + q * q) * (1 - deep / R)));
    return R * (w < 0 ? w + 2 * Math.PI : w);
  };
  let base = 0;
  for (let i = 0; i < 40; i++) base += (shell.foot - point(0.5, base)[2]) * 0.8;
  const onSphere = (Q, deep = 0) => {
    const u = unit(minus(Q, C));
    return C.map((v, i) => v + (R - deep) * u[i]);
  };
  Object.assign(shell, { C, point, reach, base, onSphere, fanAngle, frame: HALLS[shell.hall] });
}
SHELLS.forEach(solve);

/** A quad as drawn, or as its two triangles where its corners lie well out of one plane. */
function sheet(out, slot, a, b, c, d, color) {
  const [n, m] = [cross(minus(b, a), minus(c, a)), cross(minus(c, a), minus(d, a))];
  if (dot(n, n) > 1e-7 && dot(m, m) > 1e-7 && dot(unit(n), unit(m)) > 0.97) return quad4(out, slot, a, b, c, d, color);
  if (dot(n, n) > 1e-7) tri(out, slot, a, b, c, color);
  if (dot(m, m) > 1e-7) tri(out, slot, a, c, d, color);
}

/** Both halves of a hall at once: draws a face of the west half and its mirror image. */
const mirrored = (out, hall) => {
  const put = (Q, side) => at(hall, [side * Q[0], Q[1], Q[2]]);
  return {
    quad(slot, a, b, c, d, color) {
      sheet(out, slot, put(a, 1), put(b, 1), put(c, 1), put(d, 1), color);
      sheet(out, slot, put(d, -1), put(c, -1), put(b, -1), put(a, -1), color);
    },
    tri(slot, a, b, c, color) {
      tri(out, slot, put(a, 1), put(b, 1), put(c, 1), color);
      tri(out, slot, put(c, -1), put(b, -1), put(a, -1), color);
    },
  };
};
const close = (a, b) => dot(minus(a, b), minus(a, b)) < 1e-5;
/** A quad that may have shrunk to a triangle or to nothing where the ridge cuts it. */
function piece(to, slot, a, b, c, d, color) {
  const p = [a, b, c, d].filter((q, i, all) => !close(q, all[(i + 3) % 4]));
  if (p.length < 3) return;
  const area = (u, v, w) => cross(minus(v, u), minus(w, u));
  if (p.length === 4) {
    const [n, m] = [area(p[0], p[1], p[2]), area(p[0], p[2], p[3])];
    if (dot(n, n) > 1e-4 && dot(m, m) > 1e-4 && dot(unit(n), unit(m)) > 0.6) return to.quad(slot, ...p, color);
    for (const [f, u, v, w] of [
      [n, p[0], p[1], p[2]],
      [m, p[0], p[2], p[3]],
    ])
      if (dot(f, f) > 1e-5) to.tri(slot, u, v, w, color);
    return;
  }
  const n = area(...p);
  if (dot(n, n) > 1e-5) to.tri(slot, ...p, color);
}

/** Parts a rib is cut into at the levels below closeup. */
const ROWS = [2, 4, 6];

/** The tiled skin: chevron lids between the ribs, with their matte edges up close. */
function skin(to, shell, detail) {
  const { point, reach, base } = shell;
  const flip = shell.tip[0] > shell.end[0];
  const q = (slot, a, b, c, d, color) =>
    flip ? piece(to, slot, a, b, c, d, color) : piece(to, slot, d, c, b, a, color);
  const small = shell.ribs <= 2;
  const ribs = small ? pick(detail, 1, 1, 1, 2) : pick(detail, shell.id === 'A2' || shell.id === 'B2' ? 2 : 1, Math.ceil(shell.ribs / 3), shell.ribs, shell.ribs);
  const longest = Math.max(reach(0), reach(1), reach(0.5));
  // Farther off every rib is cut into the same number of parts, so that the skin, its rim and its rear band share corners.
  const rows = detail === 3 ? Math.max(2, Math.round((longest - base) / 2.9)) : ROWS[detail];
  const step = (longest - base) / rows;
  const share = (f, j) => mix(base, reach(f), j / rows);
  // From the front of the hall (north for most) the ribs run towards its back.
  for (let i = 0; i < ribs; i++) {
    const [f0, f1] = [i / ribs, (i + 1) / ribs];
    if (detail < 3) {
      const e = detail === 2 ? 0.16 : 0;
      for (let j = 0; j < rows; j++) {
        const tint = TILE[detail === 2 ? hash(i, j, shell.tip[0]) % TILE.length : 0];
        const lanes = e ? [[f0, mix(f0, f1, e), JOINT], [mix(f0, f1, e), f1, tint]] : [[f0, f1, tint]];
        for (const [a, b, color] of lanes) q('tile', point(a, share(a, j)), point(b, share(b, j)), point(b, share(b, j + 1)), point(a, share(a, j + 1)), color);
      }
      continue;
    }
    const fm = (f0 + f1) / 2;
    const [r0, rm, r1] = [reach(f0), reach(fm), reach(f1)];
    const wide = (d) => R * Math.sin(d / R) * (f1 - f0) * shell.fanAngle;
    // Close to the foot the lids are narrower than a door: there only their long joints are drawn.
    const plain = (d) => wide(d) < 1.25;
    const zig = (d) => (plain(d) ? 0 : Math.min(1.05, 0.34 * wide(d)));
    for (let j = 0; j < rows; j++) {
      const d0 = base + j * step,
        d1 = d0 + step;
      if (d0 - zig(d0) >= Math.max(r0, rm, r1)) continue;
      const tint = TILE[hash(i, j, shell.tip[0]) % TILE.length];
      if (plain(d0)) {
        const e = Math.min(0.3, 0.2 / wide(Math.max(d0, 6)));
        const fe = mix(f0, f1, e),
          re = reach(fe);
        const TOP = (f, r) => point(f, Math.min(d1 - zig(d1) * (1 - Math.abs((f - fm) / (f0 - fm))), r));
        q('tile', point(f0, Math.min(d0, r0)), point(fe, Math.min(d0, re)), TOP(fe, re), TOP(f0, r0), JOINT);
        q('tile', point(fe, Math.min(d0, re)), point(f1, Math.min(d0, r1)), TOP(f1, r1), TOP(fe, re), tint);
        continue;
      }
      const rib = (d) => mix(f0, f1, Math.min(0.3, 0.2 / wide(Math.max(d, 1))));
      const lane = Math.min(0.2, step * 0.2);
      const line = (f, d) => d - zig(d === d1 ? d1 : d0) * (1 - Math.abs((f - fm) / (f0 - fm)));
      const cell = (fa, fb, fc, fd, da, db, color) => {
        // fa, fb on the lower line, fd, fc on the upper one.
        const P = (f, d) => point(f, Math.min(line(f, d), reach(f)));
        q('tile', P(fa, da), P(fb, da), P(fc, db), P(fd, db), color);
      };
      const [g0, g1] = [rib(d0), rib(d1)];
      cell(f0, g0, g0, f0, d0, d0 + lane, JOINT);
      cell(f0, g0, g1, f0, d0 + lane, d1, JOINT);
      for (const [a0, b0, b1, a1] of [
        [g0, fm, fm, g1],
        [fm, f1, f1, fm],
      ]) {
        cell(a0, b0, b0, a0, d0, d0 + lane, JOINT);
        cell(a0, b0, b1, a1, d0 + lane, d1, tint);
      }
    }
  }
}

/** Points of the rear edge: down the last rib and, `outer`, down the edge that bears the side shell to its corner and foot. */
function rearEdge(shell, steps) {
  const { point, reach, base, onSphere, corner, valley } = shell;
  const inner = [],
    outer = [];
  const top = reach(1);
  const V = onSphere([-GAP, ...valley]),
    K = onSphere(corner);
  const down = steps === 2 ? 1 : Math.round(steps * 0.75);
  // The last rib's fraction at the corner's height.
  let cut = base;
  for (let i = 0; i < 40; i++) cut += (corner[2] - point(1, cut)[2]) * 0.6;
  cut = Math.min(cut, top * 0.8);
  const even = steps <= ROWS[1];
  const part = (i) => point(1, mix(top, base, i / steps));
  for (let i = 0; i <= down; i++) {
    inner.push(even ? part(i) : point(1, mix(top, cut, i / down)));
    outer.push(onSphere(blend(V, K, i / down)));
  }
  const heel = point(1.06, base);
  const legs = Math.max(1, steps - down);
  for (let i = 1; i <= legs; i++) {
    inner.push(even ? part(down + i) : point(1, mix(cut, base, i / legs)));
    outer.push(onSphere(blend(K, heel, i / legs)));
  }
  return { inner, outer, cornerAt: down };
}

/** The band of matte tiles down the rear edge, and the thickness of the leg under the side shell. */
function strip(to, shell, detail) {
  const flip = shell.tip[0] > shell.end[0];
  const q = (slot, a, b, c, d, color) =>
    flip ? piece(to, slot, a, b, c, d, color) : piece(to, slot, d, c, b, a, color);
  const { inner, outer, cornerAt } = rearEdge(shell, pick(detail, 2, 4, 6, 12));
  for (let i = 0; i + 1 < inner.length; i++)
    q('tile', inner[i + 1], outer[i + 1], outer[i], inner[i], CREAM[detail === 3 ? i % 2 : 0]);
  if (detail === 0) return;
  // The leg: the shell's own thickness, bare concrete.
  const deep = (Q) => shell.onSphere(Q, shell.thick * 0.85);
  for (let i = cornerAt; i + 1 < outer.length; i++)
    q('concrete', outer[i + 1], deep(outer[i + 1]), deep(outer[i]), outer[i], LEG);
}

/** The rim: the concrete edge of the mouth and the folded ribs behind it as far as `mouth` ribs in. */
function rim(to, shell, detail) {
  const { point, reach, base, thick } = shell;
  const flip = shell.tip[0] > shell.end[0];
  const q = (slot, a, b, c, d, color) =>
    flip ? piece(to, slot, a, b, c, d, color) : piece(to, slot, d, c, b, a, color);
  if (detail === 0 && shell.ribs <= 2) return;
  const rows = ROWS[detail] ?? 13;
  const deepAt = (d) => Math.min(thick, 0.55 + 0.085 * d);
  const face = [];
  for (let i = 0; i <= rows; i++) {
    const d = mix(base, reach(0), i / rows);
    const inner = mix(base, reach(0.006, deepAt(d)), i / rows);
    face.push([point(0, d), point(0.006, inner, deepAt(d))]);
  }
  for (let i = 0; i < rows; i++)
    q('concrete', face[i][1], face[i][0], face[i + 1][0], face[i + 1][1], RIM[detail === 3 ? i % 2 : 0]);
  if (detail === 0 && shell.mouth === 2) return;
  const folds = detail < 2 ? 1 : detail === 2 ? Math.ceil(shell.mouth / 2) : shell.mouth;
  for (let k = 0; k < folds; k++) {
    const fr = (shell.ribs <= 2 ? 0.5 / folds : 1 / shell.ribs) * (detail === 2 ? shell.mouth / folds : 1);
    const parts = detail < 2 ? [[0, shell.mouth, 0, 0]] : [
      [k, k + 0.5, 0, 0.55],
      [k + 0.5, k + 1, 0.55, 0],
    ];
    for (const [a, b, da, db] of parts)
      for (let i = 0; i < rows; i++) {
        const P = (f, j, more) => {
          const fan = Math.max(f * fr, 0.006);
          const rough = mix(base, reach(fan), j / rows);
          const deep = deepAt(rough) + Math.min(more, 0.06 * rough);
          return point(fan, mix(base, reach(fan, deep), j / rows), deep);
        };
        q('concrete', P(b, i, db), P(a, i, da), P(a, i + 1, da), P(b, i + 1, db), SOFFIT[db > da ? 0 : 1]);
      }
  }
}

/** Walkway between the two halves, and the lamp at the tip. */
function ridge(out, shell, detail) {
  const { reach, point, frame } = shell;
  const n = pick(detail, shell.id === 'A2' || shell.id === 'B2' ? 2 : 1, Math.ceil(shell.ribs / 3), Math.ceil(shell.ribs / 2), 16);
  const line = [];
  for (let i = 0; i <= n; i++) {
    const p = point(i / n, reach(i / n));
    line.push([p[1], p[2]]);
  }
  line.push(shell.valley);
  const w = GAP + 0.02,
    up = 0.14;
  const P = (t, [s, y], h) => at(frame, [t, s, y + h]);
  const north = shell.tip[0] > shell.end[0];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = north ? [line[i + 1], line[i]] : [line[i], line[i + 1]];
    quad4(out, 'tile', P(-w, a, up), P(w, a, up), P(w, b, up), P(-w, b, up), RIDGE);
    if (detail < 2) continue;
    quad4(out, 'tile', P(w, a, up), P(w, a, -0.5), P(w, b, -0.5), P(w, b, up), RIDGE);
    quad4(out, 'tile', P(-w, a, -0.5), P(-w, a, up), P(-w, b, up), P(-w, b, -0.5), RIDGE);
  }
  // The keystone between the two halves at the mouth: from the tip down to the soffit, and a step back over the ribs.
  if (detail === 0) return;
  const deep = Math.min(shell.thick, 0.55 + 0.085 * reach(0));
  const Q = point(0.006, reach(0.006, deep), deep);
  const out1 = north ? 0.12 : -0.12;
  const at2 = (t, y, s) => at(frame, [t, s, y]);
  const [tipS, tipY] = line[0];
  const k = GAP + 0.05;
  const faces = [
    [at2(-k, Q[2] - 0.5, Q[1] + out1), at2(k, Q[2] - 0.5, Q[1] + out1), at2(k, tipY + up, tipS + out1), at2(-k, tipY + up, tipS + out1)],
  ];
  if (detail > 1) {
    const backS = tipS - (north ? 1 : -1) * shell.thick * 1.6;
    faces.push([at2(-k * 1.6, Q[2] - 1.5, backS), at2(k * 1.6, Q[2] - 1.5, backS), at2(k * 1.6, Q[2] - 0.3, Q[1] + out1 * 0.5), at2(-k * 1.6, Q[2] - 0.3, Q[1] + out1 * 0.5)]);
  }
  for (const face of faces) quad4(out, 'concrete', ...(north ? face.reverse() : face), RIM[1]);
  if (detail === 3 && shell.ribs > 2) {
    const [x, y, z] = at2(0, tipY + 0.2, tipS + out1 * 2);
    abox(out, 'concrete', [x - 0.2, y - 0.1, z - 0.2], [x + 0.2, y + 0.22, z + 0.2], LAMP_BOX);
  }
}

/** Concrete block a shell's foot stands on. */
function pedestal(out, shell, detail) {
  if (detail === 0 || (detail === 1 && shell.ribs <= 2)) return;
  const { point, base, frame, floor, thick } = shell;
  const n = pick(detail, 0, 1, 1, 4);
  const f = Array.from({ length: n + 1 }, (_, i) => mix(-0.02, 1.08, i / n));
  const outer = f.map((v) => point(v, base * 1.02)),
    inner = f.map((v) => point(v, base * 0.95, thick * 0.9)).reverse();
  const ring = [...outer, ...inner];
  for (const side of [1, -1]) {
    const p = ring.map((Q) => at(frame, [side * Q[0], Q[1], Q[2]]));
    for (let i = 0; i < p.length; i++) {
      const [a, b] = [p[i], p[(i + 1) % p.length]];
      const low = floor - LOW - 0.6;
      const wall = [
        [a[0], low, a[2]],
        [b[0], low, b[2]],
        b,
        a,
      ];
      quad4(out, 'concrete', ...wall, LEG);
    }
    fan(out, 'concrete', p, LEG);
  }
}

/** A run of points down an edge, resampled to n equal steps. */
const run = (points, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = (i / n) * (points.length - 1),
      k = Math.min(points.length - 2, Math.floor(x));
    return blend(points[k], points[k + 1], x - k);
  });

/** The white side shell between two edges [top ... bottom], with its lids' joints and concrete sill. */
function sidePanel(to, left, right, detail, flip) {
  const rows = pick(detail, 1, 2, 5, 9),
    cols = pick(detail, 1, 1, 3, 4);
  const [L, S] = [run(left, rows), run(right, rows)];
  const q = (slot, a, b, c, d, color) =>
    flip ? piece(to, slot, a, b, c, d, color) : piece(to, slot, d, c, b, a, color);
  const P = (i, x) => {
    const p = blend(L[i], S[i], x);
    // Side shells are parts of the same sphere: a little belly between their edges.
    const chord = Math.sqrt(dot(minus(L[i], S[i]), minus(L[i], S[i])));
    const belly = (chord * chord * x * (1 - x)) / (2 * R);
    return [p[0] - belly * 0.8, p[1], p[2] + belly * 0.6];
  };
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const [x0, x1] = [j / cols, (j + 1) / cols];
      if (detail < 3) {
        q('tile', P(i + 1, x0), P(i + 1, x1), P(i, x1), P(i, x0), SIDE[0]);
        continue;
      }
      const lane = 0.09;
      const M = (x) => blend(P(i + 1, x), P(i, x), lane);
      q('tile', P(i + 1, x0), P(i + 1, x1), M(x1), M(x0), JOINT);
      q('tile', M(x0), M(x1), P(i, x1), P(i, x0), SIDE[(i + j) % 2]);
    }
  if (detail === 0) return;
  // Sill: a concrete lip under the panel, and its soffit.
  const drop = (p) => [p[0] + 0.25, p[1], p[2] - 0.45],
    under = (p) => [p[0] + 2.2, p[1], p[2] - 0.3];
  for (let j = 0; j < cols; j++) {
    const [a, b] = [P(rows, j / cols), P(rows, (j + 1) / cols)];
    q('concrete', drop(a), drop(b), b, a, LEG);
    q('concrete', under(a), under(b), drop(b), drop(a), SOFFIT[1]);
  }
}

/** Glass under a side shell: from the sill down to the floor, set back, with a pale transom. */
function sideGlass(to, a, b, floors, detail, flip) {
  const q = (slot, ...p) => (flip ? to.quad(slot, ...p) : to.quad(slot, p[3], p[2], p[1], p[0], p[4]));
  const n = pick(detail, 1, 1, 3, 6);
  const [fa, fb] = floors;
  const top = (x) => {
    const p = blend(a, b, x);
    return [p[0] + 1.9, p[1], p[2] - 0.25];
  };
  const foot = (x) => {
    const p = blend(a, b, x);
    return [p[0] + 1.1, p[1], mix(fa, fb, x) - 0.5];
  };
  for (let i = 0; i < n; i++) {
    const [x0, x1] = [i / n, (i + 1) / n];
    q('glass', foot(x0), foot(x1), top(x1), top(x0), PANE[i % 3]);
    if (detail < 3) continue;
    const g = (x, h) => {
      const p = blend(foot(x), top(x), h);
      return [p[0] - 0.1, p[1], p[2]];
    };
    q('concrete', g(x0, 0.62), g(x1, 0.62), g(x1, 0.68), g(x0, 0.68), RIM[0]);
    if (i) q('concrete', g(x0 - 0.012, 0.68), g(x0 + 0.012, 0.68), g(x0 + 0.012, 1), g(x0 - 0.012, 1), MULLION);
  }
}

/** Hanging bronze louvres that close a mouth between the main shell's inner ribs and the louvre shell under it. */
function louvres(to, main, small, detail) {
  const n = pick(detail, 2, 4, 10, 26);
  const f = detail === 0 ? 0.01 : (main.mouth - 0.15) / main.ribs;
  const deep = main.thick * 0.9;
  const topD = main.reach(f, deep),
    lowD = small.reach(0.02, 0.35);
  const upper = (x) => main.point(f, mix(main.base, topD, x), deep);
  const lower = (x) => small.point(0.02, mix(small.base, lowD, x), 0.35);
  for (let i = 0; i < n; i++) {
    const [x0, x1] = [i / n, (i + 1) / n];
    piece(to, 'glass', lower(x1), lower(x0), upper(x0), upper(x1), LOUVRE[detail < 2 ? 0 : i % 3]);
  }
  // Between the two halves, over the louvre shell's ridge and up behind the keystone; it stands a hand behind them.
  const [a, b] = [upper(1), lower(1)];
  const P = (t, p, up) => [t, p[1] - 0.12, p[2] + up];
  to.quad('glass', P(0.05, b, -0.6), P(-GAP - 0.4, b, -0.6), P(-GAP - 0.4, a, deep * 0.95), P(0.05, a, deep * 0.95), LOUVRE[0]);
}

/** The inside of a shell at [t, s]: its height above the point, for glass that stands in the mouth. */
function insideAt(shell, t, s, deep) {
  const [x, z, y] = shell.C;
  const r = R - deep,
    a = -Math.abs(t) - x,
    b = s - z;
  return y + Math.sqrt(Math.max(0, r * r - a * a - b * b));
}
/** Where the front rim passes a height, just inside it: [|t|, s]. */
function rimAt(shell, y) {
  let [lo, hi] = [shell.base, shell.reach(0)];
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (shell.point(0, m)[2] < y) lo = m;
    else hi = m;
  }
  const p = shell.point(0.006, lo, 0.7);
  return [Math.abs(p[0]), p[1]];
}

/**
 * The glass of a foyer: an upright wall across the mouth in the plane s, a steep glass cone under it and a flatter skirt
 * out to the lip that overhangs the terrace, then the glass of the foyer itself down to `floor`.
 */
function foyer(out, shell, spec, detail) {
  const { frame } = shell;
  const { s, end, sill, crease, lip, lipY, floor, back, side } = spec;
  const north = shell.tip[0] > shell.end[0];
  const n = pick(detail, 2, 6, 11, 22);
  const put = (Q) => at(frame, Q);
  const q = (slot, a, b, c, d, color) => {
    const p = [a, b, c, d].map(put);
    if (north) p.reverse();
    const same = (u, v) => dot(minus(u, v), minus(u, v)) < 1e-4;
    const keep = p.filter((v, i) => !same(v, p[(i + 3) % 4]));
    if (keep.length === 4) sheet(out, slot, ...keep, color);
    else if (keep.length === 3) tri(out, slot, ...keep, color);
  };
  const [w, sw] = rimAt(shell, end),
    wy = end;
  const T = (i) => mix(-w, w, i / n);
  const bend = (t) => 1 - (t / w) * (t / w);
  /** The upright wall bows out from the rims to the middle of the mouth. */
  const wallS = (t) => mix(sw, s, bend(t));
  const top = (t) => Math.max(insideAt(shell, Math.max(Math.abs(t), GAP), wallS(t), shell.thick * 0.45), mix(wy, sill, bend(t)));
  const seat = (t) => [t, wallS(t), mix(wy, sill, bend(t))];
  const foot = (t) => [t, wallS(t) + (north ? 1 : -1) * crease[0] * bend(t), mix(wy, crease[1], bend(t))];
  const bar = detail >= 2 ? 0.09 : 0;
  const lipAt = (x) => {
    // The lip by the fraction of its run, so that the skirt's bars fan out to it.
    const k = Math.min(lip.length - 2, Math.floor(x * (lip.length - 1)));
    const p = blend(lip[k], lip[k + 1], x * (lip.length - 1) - k);
    return [p[0], p[1], mix(lipY[0], lipY[1], Math.min(1, bend(p[0] * (w / Math.abs(lip[0][0])))))];
  };
  const lifted = (p, d) => [p[0], p[1] + (north ? d : -d) * 0.6, p[2] + d];
  for (let i = 0; i < n; i++) {
    const [a, b] = [T(i), T(i + 1)];
    q('glass', seat(a), seat(b), [b, wallS(b), top(b)], [a, wallS(a), top(a)], PANE[i % 3]);
    q('glass', foot(a), foot(b), seat(b), seat(a), STEEL[i % 3]);
    const [la, lb] = [lipAt(i / n), lipAt((i + 1) / n)];
    q('glass', la, lb, foot(b), foot(a), BRONZE[i % 3]);
    // Foyer glass under the lip, leaning back to the terrace edge.
    const under = (p) => [p[0] * back, s + (p[1] - s) * back, floor];
    q('glass', under(la), under(lb), [lb[0], lb[1], lb[2] - 0.35], [la[0], la[1], la[2] - 0.35], PANE[(i + 1) % 3]);
    if (detail >= 1) q('concrete', [la[0], la[1], la[2] - 0.4], [lb[0], lb[1], lb[2] - 0.4], lifted(lb, 0.06), lifted(la, 0.06), MULLION);
    if (!bar || !i) continue;
    const d = (v) => ((v * 2 * w) / n) * bar;
    const line = (g, h, lift) => {
      const [p, r] = [g(a - d(1)), g(a + d(1))],
        [u, v] = [h(a + d(1)), h(a - d(1))];
      q('concrete', ...[p, r, u, v].map((Q) => lifted(Q, lift)), MULLION);
    };
    if (detail === 3) line(foot, seat, 0.07);
    const x = i / n,
      e = bar / n;
    q('concrete', lifted(lipAt(x - e), 0.07), lifted(lipAt(x + e), 0.07), lifted(foot(a + d(1)), 0.07), lifted(foot(a - d(1)), 0.07), MULLION);
    if (detail === 3) {
      const o = wallS(a) + (north ? 0.14 : -0.14);
      q('concrete', [a - 0.09, o, seat(a)[2]], [a + 0.09, o, seat(a)[2]], [a + 0.09, o, top(a)], [a - 0.09, o, top(a)], POST);
    }
  }
  // The two ends of the skirt, from the rim to the lip's corners.
  for (const e of [-1, 1]) {
    if (!side.length) break;
    const c = side.map(([t, ss, y]) => [e * t, ss, y]);
    const start = foot(e * w),
      tipOfLip = lipAt(e < 0 ? 0 : 1);
    const ring = [start, ...c, tipOfLip];
    for (let i = 1; i + 1 < ring.length; i++) {
      const p = [ring[0], ring[i], ring[i + 1]].map(put);
      if (e < 0 === north) p.reverse();
      tri(out, 'glass', ...p, BRONZE[i % 3]);
    }
    if (detail >= 1) {
      const [a, b] = [c.at(-1), tipOfLip];
      const p = [
        [a[0] * 0.98, a[1], floor],
        [b[0] * back, s + (b[1] - s) * back, floor],
        [b[0], b[1], b[2] - 0.1],
        a,
      ].map(put);
      if (e < 0 === north) p.reverse();
      quad4(out, 'glass', ...p, PANE[0]);
    }
  }
}

/** The southern glass of a hall, over the steps: a dark wall high under the ribs and paler folded bays in front of it. */
function southGlass(out, shell, spec, detail) {
  const { frame } = shell;
  const { s, bay, low, floor } = spec;
  const put = (Q) => at(frame, Q);
  const n = pick(detail, 2, 6, 12, 20);
  const half = rimAt(shell, floor + 2.2)[0] + 1.1;
  const T = (i) => mix(-half, half, i / n);
  const top = (t) => insideAt(shell, Math.max(Math.abs(t), GAP), s, shell.thick * 0.45);
  const inBay = (t) => t > bay[0] && t < bay[1];
  /** Height of the pale glass at t: full in the middle bay, falling to both sides. */
  const pale = (t) => {
    if (inBay(t)) return bay[2];
    const edge = t < bay[0] ? bay[0] : bay[1],
      from = t < bay[0] ? bay[3] : bay[2] - 0.6;
    return mix(from, low, Math.min(1, Math.abs(t - edge) / Math.abs((t < bay[0] ? -half : half) - edge)));
  };
  const q = (slot, a, b, c, d, color) => sheet(out, slot, ...[a, b, c, d].map(put), color);
  for (let i = 0; i < n; i++) {
    const [a, b] = [T(i), T(i + 1)];
    if (top(a) < floor + 0.3 && top(b) < floor + 0.3) continue;
    q('glass', [a, s, floor - 0.5], [b, s, floor - 0.5], [b, s, Math.max(top(b), floor)], [a, s, Math.max(top(a), floor)], DARK);
    if (detail === 0) continue;
    const m = (a + b) / 2,
      out1 = s - (inBay(m) ? 1.5 : 0.6);
    const [ya, yb] = [Math.min(pale(inBay(m) ? m : a), top(a) - 0.2), Math.min(pale(inBay(m) ? m : b), top(b) - 0.2)];
    if (ya < floor + 0.4 && yb < floor + 0.4) continue;
    const [ha, hb] = [Math.max(ya, floor + 0.1), Math.max(yb, floor + 0.1)];
    q('glass', [a, out1, floor - 0.5], [b, out1, floor - 0.5], [b, out1, hb], [a, out1, ha], STEEL[i % 3]);
    q('glass', [a, out1, ha], [b, out1, hb], [b, s, hb + 0.4], [a, s, ha + 0.4], STEEL[0]);
    if (detail >= 2 && i)
      q('concrete', [a - 0.09, out1 - 0.12, floor - 0.3], [a + 0.09, out1 - 0.12, floor - 0.3], [a + 0.09, out1 - 0.12, ha], [a - 0.09, out1 - 0.12, ha], MULLION);
  }
}

// ---------------------------------------------------------------- the podium
/** Heights along the podium's west and east walls: [z, y], from south to north. */
const WEST_TOP = [[56.2, 8.4], [43.6, 12.3], [-21.4, 12.3], [-29.6, 14.35], [-37.6, 14.35], [-51.2, 18.7], [-56.8, 18.7], [-63.8, 16.8], [-90, 16.8]];
const EAST_TOP = [[89.5, 2.9], [76.2, 7.2], [71.2, 7.2], [58.4, 12.3], [-0.6, 12.3], [-6.4, 15.35], [-16.6, 15.35], [-25.6, 19.05], [-30.6, 19.05], [-34.1, 17.8], [-90, 17.8]];
const profile = (list, z) => {
  for (let i = 0; i + 1 < list.length; i++) {
    const [[z0, y0], [z1, y1]] = [list[i], list[i + 1]];
    if (z <= z0 && z >= z1) return mix(y0, y1, (z0 - z) / (z0 - z1));
  }
  return z > list[0][0] ? list[0][1] : list.at(-1)[1];
};
/** The podium's walls as mapped, [x, z]. */
const WEST_WALL = [[-70, 56.2], [-67, 44.2], [-58.6, 8.4], [-53.8, -11.7], [-51.5, -21.4], [-52.7, -27.6], [-54.6, -37.2], [-51.5, -49], [-49.9, -55.6], [-53, -56.4], [-51.4, -69]];
const EAST_WALL = [[20.8, 88.5], [22.8, 80.8], [24.7, 73.4], [28.7, 58.2], [42.9, -1.2], [52.4, -14.5], [58, -38.2]];
const QUAY = [
  [-100, 99.6], [-96.6, 76], [-93.6, 50.5], [-92.6, 45.8], [-78.5, -16.1], [-64, -77.2], [-61.2, -88.6], [-60.3, -92.6], [-58.2, -94.7], [-54.2, -94.4], [-46.6, -92], [-41.7, -90.8],
  [-31.7, -94.4], [-19.4, -98.3], [-13.5, -100], [-5.5, -101], [0.4, -101.2], [8.7, -100.6], [17.8, -98.9], [28.4, -96], [35.6, -93.2], [40.6, -90.2],
  [45.5, -86.2], [50, -81.3], [53.8, -74.9], [56.4, -68.7], [61, -49.2], [65.1, -48.4], [57.7, -17.5], [44.6, -0.3], [41.7, 13], [23.9, 92.3], [26.5, 93.1], [30.6, 122], [4.3, 121.5], [-80.6, 101.2],
];
/** The monumental steps: west and east ends of the crest and of the foot. */
const CREST = [[-76.1, 81.3], [7.7, 101.2]],
  FOOT = [[-80, 97.6], [3.5, 118]];
const TERRACE = 9.7,
  DINING = 8.6,
  MAIN = 12.3;

const V = (x, y, z) => [x, y - LOW, z];
const flatXZ = (a, b, f) => [mix(a[0], b[0], f), mix(a[1], b[1], f)];
/** A level floor over a polygon. */
function floorAt(out, ring, y, color) {
  extrude(out, 'granite', ring, y - LOW - 0.35, y - LOW, color, { topColor: color });
}

/**
 * A wall of tall precast panels between two plan points, seen from the left of a→b turned clockwise (outside), from y0 up
 * to yOf(x, z); each panel a slightly different tone, dark seams between them up close.
 */
function panels(out, a, b, y0, yOf, detail, { pitch = pick(detail, 60, 12, 4.8, 2.4), color, breaks = [] } = {}) {
  const length = Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2);
  const n = Math.max(1, Math.round(length / pitch));
  const cuts = [...Array.from({ length: n + 1 }, (_, i) => i / n)];
  for (const z of breaks) {
    const f = (z - a[1]) / (b[1] - a[1]);
    if (f > 0.01 && f < 0.99) cuts.push(f);
  }
  cuts.sort((u, v) => u - v);
  const nx = -(b[1] - a[1]) / length,
    nz = (b[0] - a[0]) / length;
  const P = (f, y, d = 0) => {
    const [x, z] = flatXZ(a, b, f);
    return V(x + nx * d, y, z + nz * d);
  };
  const top = (f) => yOf(...flatXZ(a, b, f));
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [f0, f1] = [cuts[i], cuts[i + 1]];
    if (f1 - f0 < 0.004) continue;
    quad4(out, 'granite', P(f0, y0), P(f1, y0), P(f1, top(f1)), P(f0, top(f0)), color ?? WALL[detail < 2 ? 0 : hash(i, a[0], y0) % 3]);
    if (detail < 3) continue;
    const e = 0.07 / length;
    if (i) quad4(out, 'granite', P(f0 - e, y0, 0.05), P(f0 + e, y0, 0.05), P(f0 + e, top(f0 + e) - 0.05, 0.05), P(f0 - e, top(f0 - e) - 0.05, 0.05), SEAM);
  }
  if (detail < 2) return;
  // Coping, and the handrail over it.
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [f0, f1] = [cuts[i], cuts[i + 1]];
    if (f1 - f0 < 0.004) continue;
    const [p, q] = [top(f0), top(f1)];
    quad4(out, 'granite', P(f0, p - 0.12, 0.12), P(f1, q - 0.12, 0.12), P(f1, q + 0.06, 0.12), P(f0, p + 0.06, 0.12), SEAM);
    quad4(out, 'granite', P(f0, p + 0.06, 0.12), P(f1, q + 0.06, 0.12), P(f1, q + 0.06, -0.5), P(f0, p + 0.06, -0.5), SEAM);
  }
}

/** A band lying on a wall a→b between plan fractions and heights, `d` metres proud. */
function onWall(out, slot, a, b, [f0, f1], [y0, y1], d, color) {
  const length = Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2);
  const nx = -(b[1] - a[1]) / length,
    nz = (b[0] - a[0]) / length;
  const P = (f, y) => {
    const [x, z] = flatXZ(a, b, f);
    return V(x + nx * d, y, z + nz * d);
  };
  quad4(out, slot, P(f0, y0), P(f1, y0), P(f1, y1), P(f0, y1), color);
}
/** A sloping hood of granite over an opening: out by `d` at its lower lip. */
function hood(out, a, b, [f0, f1], [low, high], d, color = BROW) {
  const length = Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2);
  const nx = -(b[1] - a[1]) / length,
    nz = (b[0] - a[0]) / length;
  const P = (f, y, e) => {
    const [x, z] = flatXZ(a, b, f);
    return V(x + nx * e, y, z + nz * e);
  };
  quad4(out, 'granite', P(f0, low, d), P(f1, low, d), P(f1, high, 0.02), P(f0, high, 0.02), color);
  quad4(out, 'granite', P(f0, low, 0), P(f1, low, 0), P(f1, low, d), P(f0, low, d), RISER);
  tri(out, 'granite', P(f0, low, 0), P(f0, low, d), P(f0, high, 0.02), color);
  tri(out, 'granite', P(f1, low, d), P(f1, low, 0), P(f1, high, 0.02), color);
}

/** Steps between two lines [left, right] at two heights: treads and risers, or a ramp from farther off. */
function stairs(out, low, high, yLow, yHigh, count, color = PAVE[0]) {
  // Rises from low to high; low[0] → low[1] runs to the right of someone facing the stairs.
  if (count < 2) {
    const [a, b, c, d] = [low[0], low[1], high[1], high[0]];
    quad4(out, 'granite', V(a[0], yLow, a[1]), V(b[0], yLow, b[1]), V(c[0], yHigh, c[1]), V(d[0], yHigh, d[1]), color);
    return;
  }
  for (let i = 0; i < count; i++) {
    const [f0, f1] = [i / count, (i + 1) / count];
    const y = mix(yLow, yHigh, f1),
      from = mix(yLow, yHigh, f0);
    const [a, b] = [flatXZ(low[0], high[0], f0), flatXZ(low[1], high[1], f0)];
    const [d, c] = [flatXZ(low[0], high[0], f1), flatXZ(low[1], high[1], f1)];
    quad4(out, 'granite', V(a[0], from, a[1]), V(b[0], from, b[1]), V(b[0], y, b[1]), V(a[0], y, a[1]), RISER);
    quad4(out, 'granite', V(a[0], y, a[1]), V(b[0], y, b[1]), V(c[0], y, c[1]), V(d[0], y, d[1]), PAVE[0]);
  }
}

/** Raised floors of a hall along its axis: level bands and the flights between them, `w` west and `e` east of the axis. */
function raised(out, hall, wall, bands, detail) {
  /** How far from the axis the mapped wall runs at s, a hand more so that the coping covers the joint. */
  const reachOf = (s) => {
    for (let i = 0; i + 1 < wall.length; i++) {
      const [p, q] = [wall[i], wall[i + 1]].map(([x, z]) => inHall(hall, x, z));
      if ((p[1] - s) * (q[1] - s) <= 0 && Math.abs(p[1] - q[1]) > 0.5) return Math.abs(mix(p[0], q[0], (s - p[1]) / (q[1] - p[1]))) + 0.07;
    }
    return undefined;
  };
  const at2 = (t, s) => {
    const p = at(hall, [t, s, 0]);
    return [p[0], p[2]];
  };
  for (const { s0, s1, y0, y1, w: west, e: east, steps } of bands) {
    const [r0, r1] = [reachOf(s0), reachOf(s1)];
    const outer = (given) => [r0 ?? given[0], r1 ?? given[1]];
    const [w, e] = hall === HALLS.A ? [outer(west), east] : [west, outer(east)];
    const [sw, se, nw, ne] = [at2(-w[0], s0), at2(e[0], s0), at2(-w[1], s1), at2(e[1], s1)];
    if (y0 === y1) quad4(out, 'granite', V(sw[0], y0, sw[1]), V(se[0], y0, se[1]), V(ne[0], y0, ne[1]), V(nw[0], y0, nw[1]), PAVE[0]);
    else if (y1 > y0) stairs(out, [sw, se], [nw, ne], y0, y1, detail === 3 ? steps : detail === 2 ? Math.round(steps / 2) : 1);
    else stairs(out, [ne, nw], [se, sw], y1, y0, detail === 3 ? steps : detail === 2 ? Math.round(steps / 2) : 1);
  }
}

/** A curved front: bands, set-back windows and splayed hoods round an arc of plan points. */
function front(out, arc, y0, y1, slot, color, detail, { flare = 0, tones } = {}) {
  for (let i = 0; i + 1 < arc.length; i++) {
    const [a, b] = [arc[i], arc[i + 1]];
    const length = Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2);
    const c = tones ? tones[i % tones.length] : color;
    if (!flare || detail < 1) {
      onWall(out, slot, a, b, [0, 1], [y0, y1], 0, c);
    } else {
      onWall(out, slot, a, b, [0, 1], [y0 + 1.1, y1], 0, c);
      const n = (p) => {
        // Splay along the arc's own normal so that neighbors meet.
        const k = p === a ? i : i + 1;
        const [u, v] = [arc[Math.max(0, k - 1)], arc[Math.min(arc.length - 1, k + 1)]];
        const m = Math.sqrt((v[0] - u[0]) ** 2 + (v[1] - u[1]) ** 2);
        return [p[0] - ((v[1] - u[1]) / m) * flare, p[1] + ((v[0] - u[0]) / m) * flare];
      };
      const [p, q] = [n(a), n(b)];
      quad4(out, slot, V(p[0], y0, p[1]), V(q[0], y0, q[1]), V(b[0], y0 + 1.1, b[1]), V(a[0], y0 + 1.1, a[1]), BROW);
      quad4(out, slot, V(a[0], y0, a[1]), V(b[0], y0, b[1]), V(q[0], y0, q[1]), V(p[0], y0, p[1]), RISER);
    }
    if (detail === 3 && slot === 'granite') {
      const n = Math.max(1, Math.round(length / 2.4));
      for (let k = 1; k < n; k++) onWall(out, slot, a, b, [k / n - 0.06 / length, k / n + 0.06 / length], [y0 + (flare ? 1.1 : 0), y1 - 0.05], 0.05, SEAM);
    }
    if (detail === 3 && slot === 'glass') {
      const n = Math.max(1, Math.round(length / 3.2));
      for (let k = 0; k < n; k++) onWall(out, 'concrete', a, b, [k / n, k / n + 0.09 / length], [y0, y1], 0.06, MULLION);
    }
  }
}

/** The stepped, curved north ends of the two halls: strip windows under splayed granite bands. */
function northFronts(out, detail) {
  const arc = (hall, list, back) =>
    list.map(([t, s]) => {
      const p = at(hall, [t, s - back, 0]);
      return [p[0], p[2]];
    });
  const A = [[26.5, 74.2], [18.2, 77], [7.9, 79], [1.6, 79.3], [-5.1, 79.3], [-11.7, 78.6], [-17.3, 77.4], [-24, 75.8], [-28.1, 74.2]];
  const listA = pick(detail, [A[0], A[4], A[8]], [A[0], A[2], A[4], A[6], A[8]], A, A);
  const levels = [
    { back: 0, floor: LOW, glass: 5.7, top: 9.1 },
    { back: 2.9, floor: 8.9, glass: 11, top: 13.3 },
    { back: 5.8, floor: 13.1, glass: 15.4, top: 16.8 },
  ];
  for (const [i, { back, floor, glass, top }] of levels.entries()) {
    front(out, arc(HALLS.A, listA, back + 1.3), floor - 0.3, glass + 0.3, 'glass', PANE[0], detail, { tones: PANE });
    front(out, arc(HALLS.A, listA, back), glass, top, 'granite', WALL[0], detail, { flare: i < 2 ? 0.9 : 0.35, tones: detail < 2 ? undefined : WALL });
    // The terrace behind the band.
    const edge = arc(HALLS.A, listA, back),
      inner = arc(HALLS.A, listA, back + 4.4);
    for (let k = 0; k + 1 < edge.length; k++)
      quad4(out, 'granite', V(edge[k][0], top, edge[k][1]), V(edge[k + 1][0], top, edge[k + 1][1]), V(inner[k + 1][0], top, inner[k + 1][1]), V(inner[k][0], top, inner[k][1]), PAVE[0]);
    // Cheeks at both ends of the tier.
    for (const k of [0, listA.length - 1]) {
      const [p, q] = [edge[k], arc(HALLS.A, [listA[k]], back + 6)[0]];
      const pair = k ? [p, q] : [q, p];
      onWall(out, 'granite', ...pair, [0, 1], [floor - 0.4, top], 0, WALL[1]);
    }
  }
  const B = [[17.7, 55.2], [13.1, 57.3], [9, 58.1], [4.1, 58.7], [-1.3, 58.8], [-6.5, 58.6], [-12.9, 57.2], [-17, 55.6], [-20.2, 54.4]];
  const listB = pick(detail, [B[0], B[4], B[8]], [B[0], B[2], B[4], B[6], B[8]], B, B);
  front(out, arc(HALLS.B, listB, 1.6), LOW - 0.3, 7, 'glass', PANE[0], detail, { tones: PANE });
  front(out, arc(HALLS.B, listB, 0), 6.5, 14.7, 'granite', WALL[1], detail, { flare: 0.7, tones: detail < 2 ? undefined : WALL });
  front(out, arc(HALLS.B, listB, 2.6), 14.4, 16.6, 'glass', PANE[0], detail, { tones: PANE });
  front(out, arc(HALLS.B, listB, 1.4), 16.4, 17.8, 'granite', WALL[0], detail, { tones: detail < 2 ? undefined : WALL });
  for (const [b0, b1, y] of [[0, 4, 14.7], [1.4, 6, 17.8]]) {
    const [edge, inner] = [arc(HALLS.B, listB, b0), arc(HALLS.B, listB, b1)];
    for (let k = 0; k + 1 < edge.length; k++)
      quad4(out, 'granite', V(edge[k][0], y, edge[k][1]), V(edge[k + 1][0], y, edge[k + 1][1]), V(inner[k + 1][0], y, inner[k + 1][1]), V(inner[k][0], y, inner[k][1]), PAVE[0]);
  }
  for (const k of [0, listB.length - 1]) {
    const [p, q] = [arc(HALLS.B, [listB[k]], 0)[0], arc(HALLS.B, [listB[k]], 8)[0]];
    onWall(out, 'granite', ...(k ? [p, q] : [q, p]), [0, 1], [LOW - 0.4, 17.8], 0, WALL[2]);
  }
}

function walls(out, detail) {
  const zs = (list) => (detail ? list.map(([z]) => z) : [43.6, -21.4, -51.2, -6.4, -25.6]);
  const westTop = (_x, z) => profile(WEST_TOP, z),
    eastTop = (_x, z) => profile(EAST_TOP, z);
  // West side, north to south so that the outside is on the left hand: a→b with the outward normal to the west.
  for (let i = WEST_WALL.length - 1; i > 0; i--) panels(out, WEST_WALL[i], WEST_WALL[i - 1], LOW - 0.4, westTop, detail, { breaks: zs(WEST_TOP) });
  for (let i = 0; i + 1 < EAST_WALL.length; i++) panels(out, EAST_WALL[i], EAST_WALL[i + 1], LOW - 0.4, eastTop, detail, { breaks: zs(EAST_TOP) });
  // Between the halls: the raised blocks' inner sides, and the ends of the court.
  const side = (hall, t, list, east) => {
    for (let i = 0; i + 1 < list.length; i++) {
      const [[s0, y0], [s1, y1]] = [list[i], list[i + 1]];
      const [p, q] = [at(hall, [t, s0, 0]), at(hall, [t, s1, 0])].map((v) => [v[0], v[2]]);
      const top = (_x, z) => mix(y0, y1, Math.min(1, Math.max(0, (z - p[1]) / (q[1] - p[1]))));
      if (east) panels(out, p, q, MAIN - 0.4, top, Math.min(detail, 2));
      else panels(out, q, p, MAIN - 0.4, top, Math.min(detail, 2));
    }
  };
  if (detail > 0) {
    side(HALLS.A, 29.3, [[20.1, 12.4], [28.3, 14.35], [36.7, 14.35], [41.2, 15.8]], true);
    side(HALLS.B, -23.6, [[10.4, 12.4], [18.3, 15.35], [28.5, 15.35], [32, 16.8]], false);
  }
  const court = [[24.3, -58.1], [9.3, -38.4], [4.9, -39.7], [3.9, -46.6], [2.9, -53.7], [6.4, -54.2], [5.2, -66]];
  const tops = [17.8, 16.6, 12.3, 15.6, 17.6, 18.2, 16.8];
  for (let i = 0; i + 1 < court.length; i++) {
    const [a, b] = [court[i], court[i + 1]];
    const span = Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2);
    const top = (x, z) => mix(i === 1 ? 12.3 : tops[i], tops[i + 1], Math.sqrt((x - a[0]) ** 2 + (z - a[1]) ** 2) / span);
    panels(out, a, b, LOW - 0.4, top, detail);
  }
  if (detail > 1) onWall(out, 'glass', court[1], court[2], [0.12, 0.88], [LOW, 7.6], 0.1, DARK);
}

/** Strip windows, hoods, doors and the canopy of the west side; the bigger windows of the east side. */
function openings(out, detail) {
  if (detail < 1) return;
  /** Along a wall run between two of its points, by the z of the ends. */
  const along = (wall, z0, z1, draw) => {
    for (let i = 0; i + 1 < wall.length; i++) {
      const [p, q] = [wall[i], wall[i + 1]];
      const [lo, hi] = [Math.max(Math.min(z0, z1), q[1]), Math.min(Math.max(z0, z1), p[1])];
      if (hi - lo < 0.2) continue;
      const west = wall === WEST_WALL;
      const [a, b] = west ? [q, p] : [p, q];
      const f = (z) => (z - a[1]) / (b[1] - a[1]);
      draw(a, b, west ? [f(lo), f(hi)] : [f(hi), f(lo)]);
    }
  };
  const slot = (wall, z0, z1, y0, y1) =>
    along(wall, z0, z1, (a, b, f) => {
      onWall(out, 'glass', a, b, f, [y0, y1], 0.08, DARK);
      if (detail > 1) hood(out, a, b, f, [y1, y1 + 0.5], 0.45);
    });
  slot(WEST_WALL, -48.6, -38, 8.8, 9.5);
  slot(WEST_WALL, -36.6, -22.4, 8.8, 9.5);
  slot(WEST_WALL, -20.4, 7.3, 9.2, 9.95);
  slot(WEST_WALL, 25.9, 43.7, 9.2, 9.95);
  slot(EAST_WALL, 18.5, -1, 9.2, 10);
  slot(EAST_WALL, -1.6, -14.2, 9.5, 10.3);
  slot(EAST_WALL, -16.8, -22.6, 9.8, 10.6);
  const window = (wall, z0, z1, y0, y1, d) =>
    along(wall, z0, z1, (a, b, f) => {
      const n = pick(detail, 1, 1, 3, 7);
      for (let i = 0; i < n; i++) onWall(out, 'glass', a, b, [mix(f[0], f[1], i / n), mix(f[0], f[1], (i + 1) / n)], [y0, y1], 0.08, PANE[i % 3]);
      hood(out, a, b, f, [y1 - 0.1, y1 + 1.5], d);
    });
  window(EAST_WALL, 56.6, 39.7, 6.4, 9.3, 1.3);
  window(EAST_WALL, 52.6, 38.6, 3.9, 4.9, 0.8);
  along(EAST_WALL, 73, 58.6, (a, b, f) => {
    onWall(out, 'glass', a, b, f, [LOW - 0.1, 4.6], 0.08, DARK);
    hood(out, a, b, f, [4.5, 5.8], 1.1);
  });
  for (const z of [-9.6, -20.2]) along(EAST_WALL, z + 1.6, z - 1.6, (a, b, f) => hood(out, a, b, f, [12.4, 14.2], 1.4));
  along(WEST_WALL, -33.2, -29.8, (a, b, f) => hood(out, a, b, f, [11.1, 13], 1.5));
  along(WEST_WALL, -26.6, -22.6, (a, b, f) => {
    onWall(out, 'glass', a, b, f, [LOW - 0.1, 5.2], 0.08, DARK);
    hood(out, a, b, f, [5.1, 8.7], 2);
  });
  along(WEST_WALL, 36.2, 39.4, (a, b, f) => onWall(out, 'concrete', a, b, f, [LOW, 6.9], 0.08, rgb('5f4b3f')));
  // Canopy of the western foyers: a granite beam on pale columns before dark glass.
  const [n, m, s] = [[-59.2, -12.8], [-64.2, 8.8], [-69.1, 30]];
  const inner = [[-54.6, -8.6], [-58.6, 8.4], [-64, 31.2]];
  const roof = [n, m, s, inner[2], inner[1], inner[0]];
  extrude(out, 'granite', roof, 6 - LOW, 7.1 - LOW, BROW, { bottom: true, topColor: PAVE[1] });
  along(WEST_WALL, -11, 30.4, (a, b, f) => onWall(out, 'glass', a, b, f, [LOW - 0.1, 6.1], 0.08, DARK));
  const posts = pick(detail, 0, 4, 9, 9);
  for (let i = 0; i <= posts; i++) {
    const [x, z] = flatXZ(n, s, i / posts);
    const [cx, cz] = [x + 0.55, z + (i === 0 ? 0.4 : i === posts ? -0.4 : 0)];
    abox(out, 'concrete', [cx - 0.28, -0.3, cz - 0.28], [cx + 0.28, 6.05 - LOW, cz + 0.28], RIM[0], { bottom: false });
  }
}

/** The outside stair that climbs the north-west corner to the first terrace, in its granite flank. */
function cornerStair(out, detail) {
  if (detail < 1) return;
  const [a, b] = [[-52.6, -69.4], [-55.4, -49]];
  const top = (_x, z) => profile([[-49, 2.9], [-55.5, 7], [-57, 7], [-65, 13.1], [-70, 13.1]], z);
  panels(out, a, b, LOW - 0.4, top, detail, { breaks: [-55.5, -57, -65] });
  // Its inner side closes against the wall.
  const n = pick(detail, 0, 3, 8, 16);
  for (let i = 0; i < n; i++) {
    const [p, q] = [flatXZ(a, b, i / n), flatXZ(a, b, (i + 1) / n)];
    quad4(out, 'granite', V(p[0], top(0, p[1]), p[1]), V(q[0], top(0, q[1]), q[1]), V(q[0] + 5.4, top(0, q[1]), q[1] - 0.6), V(p[0] + 3.4, top(0, p[1]), p[1] - 0.6), i % 2 ? PAVE[0] : RISER);
  }
}

function forecourt(out, detail) {
  const [w, e] = CREST;
  const n = pick(detail, 1, 6, 14, 38);
  stairs(out, FOOT, CREST, LOW - 0.35, TERRACE, n);
  // The wide terrace behind the crest, the dining terrace round the restaurant and the flight up to the foyers.
  const up = [[7.4, 60.6], [-28.5, 52], [-46, 47.8]],
    under = [[7.4, 66.8], [-28.5, 58.2], [-43.6, 54.6]];
  if (detail > 0) floorAt(out, [w, e, [9.9, 93.4], [13.4, 78.6], [17, 63.6], [7.4, 61], [-28.5, 52.4], [-47, 48], [-71.6, 62]], DINING - 0.02, PAVE[1]);
  floorAt(out, [w, e, [9.9, 93.4], [13.4, 78.6], [16.2, 66.6], under[0], under[1], [-39, 56], [-45.5, 82.4], [-74.8, 75.6]], TERRACE, PAVE[0]);
  stairs(out, [under[1], under[0]], [up[1], up[0]], TERRACE, MAIN, pick(detail, 1, 3, 7, 15));
  stairs(out, [under[2], under[1]], [up[2], up[1]], TERRACE, MAIN, pick(detail, 1, 3, 7, 15));
  // West: the flight past the restaurant.
  if (detail > 0) stairs(out, [[-71.4, 56], [-65.4, 57.4]], [[-68.5, 43.8], [-62.5, 45.2]], DINING - 0.2, MAIN, pick(detail, 1, 1, 10, 21));
  // East: two flights from the broadwalk with a landing.
  const lane = (z, x0, x1) => [[x0 - (z - 58) * 0.28, z - 0.6 * 0], [x1 - (z - 58) * 0.265, z + 3]];
  const flight = (z0, z1, y0, y1, count) => stairs(out, lane(z0, 17.6, 28.6), lane(z1, 17.6, 28.6), y0, y1, pick(detail, 1, 1, Math.round(count / 2), count));
  flight(88, 74.6, LOW - 0.3, 7.2, 25);
  flight(74.6, 69.8, 7.2, 7.2, 1);
  flight(69.8, 57, 7.2, MAIN, 28);
  // Faces of the terrace: the west deck over the driveway, the stringer of the steps, the east side.
  const deck = [[-76.1, 81.3], [-74.4, 74.8], [-70, 56.2]];
  for (const [p, q, lift] of [[deck[2], deck[1], 9.6], [deck[1], deck[0], TERRACE]]) onWall(out, 'granite', p, q, [0, 1], [7.9, lift], 0, WALL[0]);
  const beam = (p, q, y0, y1) => onWall(out, 'concrete', p, q, [0, 1], [y0, y1], 0.02, RIM[0]);
  beam(deck[2], deck[1], 7, 7.9);
  beam(deck[1], deck[0], 7, 7.9);
  const slab = (p, q, yp, yq, deep, d, slot, color) => {
    const L = Math.sqrt((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2);
    const [nx, nz] = [(-(q[1] - p[1]) / L) * d, ((q[0] - p[0]) / L) * d];
    quad4(out, slot, V(p[0] + nx, yp - deep, p[1] + nz), V(q[0] + nx, yq - deep, q[1] + nz), V(q[0] + nx, yq, q[1] + nz), V(p[0] + nx, yp, p[1] + nz), color);
  };
  // West end of the flight: its beam, and the shade of the driveway under it.
  slab(w, FOOT[0], TERRACE + 0.05, LOW - 0.3, 1.5, 0.05, 'concrete', RIM[0]);
  slab(FOOT[1], e, LOW - 0.3, TERRACE + 0.05, 1.5, 0.05, 'concrete', RIM[0]);
  const shade = [[-65.4, 57], [-69.6, 75.6], [-71.6, 82.6], [-75.4, 98.4]];
  const roofs = [7.4, 7.4, 7.2, 2.7];
  for (let i = 0; i + 1 < shade.length; i++) slab(shade[i], shade[i + 1], roofs[i], roofs[i + 1], roofs[i] - LOW + 0.3, 0, 'glass', DARK);
  onWall(out, 'granite', [-70, 56.2], [-64.9, 57.4], [0, 1], [LOW - 0.3, 8.4], 0, WALL[2]);
  const eastSide = [[7.7, 101.2], [9.9, 93.4], [13.4, 78.6], [17.6, 58.4]];
  for (let i = 0; i + 1 < eastSide.length; i++) {
    onWall(out, 'granite', eastSide[i], eastSide[i + 1], [0, 1], [7.4, i < 2 ? TERRACE : MAIN], 0, WALL[1]);
    if (i < 2) onWall(out, 'glass', eastSide[i], eastSide[i + 1], [0, 1], [LOW - 0.3, 7.5], -0.4, DARK);
    else onWall(out, 'granite', eastSide[i], eastSide[i + 1], [0, 1], [LOW - 0.3, 7.5], 0, WALL[1]);
  }
  slab([4.4, 113.9], [7, 101.6], 3.6, 8.2, 4.5, 0, 'glass', DARK);
  if (detail < 3) return;
  // Bollards before the driveway.
  for (let i = 0; i < 15; i++) {
    const [x, z] = flatXZ([-74, 57], [-81, 90], i / 14);
    abox(out, 'concrete', [x - 0.16, 0, z - 0.16], [x + 0.16, 1, z + 0.16], LAMP, { bottom: false });
  }
}

/** Quay, broadwalk, sea wall with its tide line, and the lower concourse at the water in the south-west. */
function quay(out, detail) {
  const far = detail < 2;
  extrude(out, 'granite', far ? QUAY.filter((_, i) => [0, 3, 5, 8, 12, 18, 23, 26, 28, 31, 33].includes(i)) : QUAY, BED, 0, SEAWALL, { topColor: PAVE[1] });
  const lowerDeck = [[-118.3, 95.4], [-115.6, 85.6], [-105.4, 42.6], [-103.9, 39.2], [-100.5, 38.2], [-97.6, 40], [-96.5, 42.2], [-92.4, 46], [-93.4, 50.7], [-96.4, 76], [-99.8, 99.6]];
  extrude(out, 'granite', far ? [lowerDeck[0], lowerDeck[2], lowerDeck[4], lowerDeck[7], lowerDeck[10]] : lowerDeck, BED, -1.9, rgb('4d463f'), { topColor: PAVE[0] });
  if (detail < 1) return;
  const rim = lowerDeck.slice(0, 5);
  for (let i = 0; i + 1 < rim.length; i++) {
    const [b, a] = [rim[i], rim[i + 1]];
    onWall(out, 'granite', a, b, [0, 1], [LOW - 2.6, LOW - 1.5], 0.06, BROW);
    onWall(out, 'granite', b, a, [0, 1], [LOW - 2, LOW - 1.5], 0.3, BROW);
  }
  // Under the upper promenade: the bars, dark behind a granite beam.
  const upper = [[-93.6, 50.5], [-96.6, 76], [-100, 99.6]];
  for (let i = 0; i + 1 < upper.length; i++) onWall(out, 'glass', upper[i], upper[i + 1], [0, 1], [LOW - 1.9, LOW - 0.9], 0.06, DARK);
  // Tide line round the sea wall, west to east.
  const edge = QUAY.slice(3, 31);
  for (let i = 0; i + 1 < edge.length; i++) {
    const [a, b] = [edge[i + 1], edge[i]];
    const L = Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2);
    if (L < 0.5) continue;
    onWall(out, 'granite', a, b, [0, 1], [LOW - 4.6, LOW - 2.5], 0.05, TIDE);
    if (detail < 2) continue;
    onWall(out, 'granite', a, b, [0, 1], [LOW - 0.3, LOW + 0.12], 0.12, PAVE[0]);
    const inward = (p, k) => {
      const [nx, nz] = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L];
      return V(p[0] + nx * k, LOW + 0.12, p[1] + nz * k);
    };
    quad4(out, 'granite', inward(a, -0.12), inward(b, -0.12), inward(b, 0.5), inward(a, 0.5), PAVE[0]);
    if (detail < 3) continue;
    const n = Math.round(L / 2.6);
    for (let k = 1; k < n; k++) onWall(out, 'granite', a, b, [k / n - 0.05 / L, k / n + 0.05 / L], [LOW - 2.5, LOW - 0.35], 0.04, SEAM);
  }
}

/** The broadwalk's lamps: white globes on dark posts, 16 m apart. */
function lamps(out) {
  const path = [[-90, 44], [-76.4, -16], [-62.4, -76], [-57.8, -91.4], [-41.6, -88.6], [-19, -96], [0.4, -99], [17.4, -96.6], [34.4, -91], [48.2, -79.8], [54.4, -67.4], [58.8, -48.8], [62.4, -46.6], [55.4, -18.4], [42.6, -1.4], [39.6, 12.6], [22.6, 84]];
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]];
    const L = Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2);
    const n = Math.max(1, Math.round(L / 16));
    for (let k = 0; k < n; k++) {
      const [x, z] = flatXZ(a, b, k / n);
      abox(out, 'concrete', [x - 0.07, 0, z - 0.07], [x + 0.07, 3.3, z + 0.07], POST, { bottom: false });
      const r = 0.3;
      const [t, u] = [[x, 3.3 + 2 * r, z], [x, 3.3, z]];
      const ring = Array.from({ length: 5 }, (_, j) => [x + r * Math.cos((j * 2 * Math.PI) / 5), 3.3 + r, z - r * Math.sin((j * 2 * Math.PI) / 5)]);
      for (let j = 0; j < 5; j++) {
        const [p, q] = [ring[j], ring[(j + 1) % 5]];
        tri(out, 'concrete', p, q, t, LAMP);
        tri(out, 'concrete', q, p, u, LAMP);
      }
    }
  }
}

function podium(out, detail) {
  quay(out, detail);
  floorAt(out, [[-67.4, 45.6], [-58.66, 8.4], [-53.86, -11.7], [-51.56, -21.4], [-54.66, -37.2], [4.9, -39.76], [9.3, -38.46], [52.46, -14.5], [42.96, -1.2], [28.76, 58.2], [18, 57], [7.4, 60.7], [-28.5, 52.1], [-46, 47.9]], MAIN, PAVE[0]);
  walls(out, detail);
  northFronts(out, detail);
  if (detail > 0) {
    raised(out, HALLS.A, WEST_WALL, [
      { s0: 20.1, s1: 28.3, y0: 12.3, y1: 14.35, w: [28.4, 28.8], e: [29.3, 29.3], steps: 12 },
      { s0: 28.3, s1: 36.7, y0: 14.35, y1: 14.35, w: [28.8, 30.4], e: [29.3, 29.3] },
      { s0: 36.7, s1: 50.1, y0: 14.35, y1: 18.7, w: [30.4, 27.6], e: [29.3, 26.8], steps: 26 },
      { s0: 50.1, s1: 55.8, y0: 18.7, y1: 18.7, w: [27.6, 28.6], e: [26.8, 29.6] },
      { s0: 55.8, s1: 62.9, y0: 18.7, y1: 16.8, w: [28.6, 28.4], e: [29.6, 28.6], steps: 12 },
      { s0: 62.9, s1: 72, y0: 16.8, y1: 16.8, w: [28.4, 28], e: [28.6, 26.4] },
    ], detail);
    raised(out, HALLS.B, EAST_WALL, [
      { s0: 10.4, s1: 18.3, y0: 12.3, y1: 15.35, w: [23.6, 23.6], e: [20.2, 24.8], steps: 17 },
      { s0: 18.3, s1: 28.5, y0: 15.35, y1: 15.35, w: [23.6, 25.4], e: [24.8, 22.8] },
      { s0: 28.5, s1: 37.5, y0: 15.35, y1: 19.05, w: [25.4, 25], e: [22.8, 21.2], steps: 21 },
      { s0: 37.5, s1: 42.5, y0: 19.05, y1: 19.05, w: [25, 23.6], e: [21.2, 20.2] },
      { s0: 42.5, s1: 46.2, y0: 19.05, y1: 17.8, w: [23.6, 22.6], e: [20.2, 19.4], steps: 7 },
      { s0: 46.2, s1: 53.5, y0: 17.8, y1: 17.8, w: [22.6, 20.2], e: [19.4, 18] },
    ], detail);
  }
  openings(out, detail);
  cornerStair(out, detail);
  forecourt(out, detail);
  if (detail === 3) lamps(out);
}

function build(out, detail) {
  for (const shell of SHELLS) {
    const to = mirrored(out, shell.frame);
    skin(to, shell, detail);
    strip(to, shell, detail);
    rim(to, shell, detail);
    ridge(out, shell, detail);
    pedestal(out, shell, detail);
  }
  // Side shells.
  const edge = (id) => {
    const { outer, cornerAt } = rearEdge(SHELL[id], pick(detail, 2, 4, 6, 12));
    return outer.slice(0, cornerAt + 1);
  };
  for (const [north, south, floors] of [
    ['A3', 'a3', [14.35, 12.6]],
    ['A4', 'a4', [18.7, 15]],
    ['B3', 'b3', [15.35, 12.8]],
    ['B4', 'b4', [19.05, 15.6]],
    ['R2', 'R1', [12.3, 9.2]],
  ]) {
    const to = mirrored(out, SHELL[north].frame);
    const [a, b] = [edge(north), edge(south)];
    sidePanel(to, a, b, detail, true);
    sideGlass(to, a.at(-1), b.at(-1), floors, detail, true);
  }
  for (const [north, south, pier] of [
    ['A2', 'A1', [[-21.7, -8.5, 15.74], [-20.3, -10.2, 15.7]]],
    ['B2', 'B1', [[-16.25, -11, 16.14], [-15.05, -12.6, 16.1]]],
  ]) {
    const shell = SHELL[north],
      to = mirrored(out, shell.frame);
    const top = [-GAP, ...shell.valley];
    const crease = pier.map((foot) =>
      Array.from({ length: 11 }, (_, i) => {
        const f = i / 10,
          p = blend(top, foot, f);
        const chord = Math.sqrt(dot(minus(top, foot), minus(top, foot)));
        const belly = (chord * chord * f * (1 - f)) / (2 * R);
        return [p[0] - belly * 0.65, p[1], p[2] + belly * 0.75];
      }),
    );
    const [a, b] = [edge(north), edge(south)];
    sidePanel(to, a, crease[0], detail, true);
    sidePanel(to, crease[1], b, detail, true);
    const steps = pick(detail, 1, 2, 5, 10);
    const [c0, c1] = crease.map((line) => run(line, steps));
    for (let i = 0; i < steps; i++) piece(to, 'tile', c0[i + 1], c1[i + 1], c1[i], c0[i], CREAM[0]);
    sideGlass(to, a.at(-1), pier[0], [12.3, 12.3], detail, true);
    sideGlass(to, pier[1], b.at(-1), [12.3, 12.3], detail, true);
    // The pier between the two openings.
    if (detail > 0) {
      const [p, r] = pier,
        base = 11.8;
      const inside = (Q) => [Q[0] + 1.6, Q[1], Q[2]];
      const low = (Q) => [Q[0], Q[1], base];
      to.quad('concrete', low(p), low(r), r, p, LEG);
      to.quad('concrete', low(r), low(inside(r)), inside(r), r, LEG);
      to.quad('concrete', low(inside(p)), low(p), p, inside(p), LEG);
    }
  }
  for (const [main, small] of [['A2', 'a3'], ['A3', 'a4'], ['B2', 'b3'], ['B3', 'b4']])
    louvres(mirrored(out, SHELL[main].frame), SHELL[main], SHELL[small], detail);
  foyer(out, SHELL.A4, {
    s: 66.3, end: 23.4, sill: 27.9, crease: [5, 20.6], lipY: [20.2, 18.9], floor: 16.6, back: 0.93,
    lip: [[-25, 72.1], [-17.7, 74], [-10.2, 75.3], [-3, 75.95], [3, 75.95], [10.2, 75.3], [17.7, 74], [25, 72.1]],
    side: [[21, 61.1, 21.3], [28.2, 64.2, 20.4]],
  }, detail);
  foyer(out, SHELL.B4, {
    s: 50.7, end: 23.2, sill: 26.1, crease: [5.6, 20.9], lipY: [20.3, 19.6], floor: 17.6, back: 0.93,
    lip: [[-19.7, 54.1], [-13.5, 56.5], [-7, 57.8], [-1, 58.3], [1, 58.3], [7, 57.7], [13, 56.2], [19.7, 53.9]],
    side: [[15.5, 45.9, 21], [22.2, 48, 20.4]],
  }, detail);
  foyer(out, SHELL.R1, {
    s: -71.2, end: 13.6, sill: 17, crease: [0.6, 16.4], lipY: [11.9, 11.9], floor: 8.4, back: 0.9,
    lip: [[-11.4, -62], [-10.8, -66.6], [-9.8, -69.7], [-8.4, -72.2], [-6.8, -74.4], [-3.9, -77], [0, -79.1], [3.9, -77], [6.8, -74.4], [8.4, -72.2], [9.8, -69.7], [10.8, -66.6], [11.4, -62]],
    side: [],
  }, detail);
  foyer(out, SHELL.R2, {
    s: -40.3, end: 15.6, sill: 18, crease: [0.5, 17.5], lipY: [14.6, 14.6], floor: 12.1, back: 0.9,
    lip: [[-7.6, -45], [-6.4, -41.5], [-5.5, -40.1], [-4.3, -38.8], [-2.5, -37.4], [0, -36.4], [2.5, -37.4], [4.3, -38.8], [5.5, -40.1], [6.4, -41.5], [7.6, -45]],
    side: [],
  }, detail);
  southGlass(out, SHELL.A1, { s: -35.6, bay: [-1.2, 4.2, 30.4, 25.2], low: 14, floor: 12.3 }, detail);
  southGlass(out, SHELL.B1, { s: -33, bay: [-1, 1.4, 27.3, 24.5], low: 14, floor: 12.3 }, detail);
  podium(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['granite', 'concrete', 'glass', 'tile'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
