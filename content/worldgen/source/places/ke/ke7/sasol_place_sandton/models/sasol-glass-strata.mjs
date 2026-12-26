/**
 * Sasol Place: a floating upper block over a dark recessed storey, lower blocks with a deep dark
 * cleft between them, and round-ended wings, all in level bands of pale panel and blue glass whose
 * edges step up and down in soft curves. A high slate terrace carries them over the falling streets.
 */
import {
  facade,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  slate: { graph: 'slate', slot: 'foundation', metallic: 0, roughness: 0.88 },
  floorband: { graph: 'metal_painted', slot: 'wall', metallic: 0.22, roughness: 0.5 },
  reveals: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.57 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.87 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'blue-gray reflective glazing',
    slot: 'window',
    metallic: 0.23,
    roughness: 0.24,
  },
};

const panel = rgb('c6c8bd');
const joint = rgb('6d746f');
const edge = rgb('dcddd4');
const blues = ['6d92ad', '5b829f', '4d718e', '6489a5', '3f6079', '2f4656'].map(rgb);
const dark = rgb('1f2b31');
const black = rgb('161e22');
const soffit = rgb('9aa09a');
const deck = rgb('a9a798');
const slate = ['4b4a45', '53514b', '45443f'].map(rgb);
const louvre = rgb('83857f');
const coping = rgb('cfc8b4');
const planting = rgb('6b7448');
const rail = rgb('8fb0ae');

/* Heights over the anchor, read from the photographs: storeys of 4 m over a level terrace. */
const terrace = 13.6;
const first = 19.4;
const storey = 4;
const slotFloor = first + 3 * storey;
const slotTop = slotFloor + storey;
const parapet = first + 8 * storey + 0.8;
const crown = parapet + 4.4;

/* The mapped outline, turned so that a viewer outside sees it run from left to right. */
const corner = site.glass.map(([x, , z]) => [x, z]);
/** The point a share `t` of the way from corner `a` to corner `b`, `d` metres inside. */
function along(a, b, t, d = 0) {
  const F = wallFace(corner[a], corner[b]);
  const [x, , z] = F.P(F.length * t, 0, -d);
  return [x, z];
}
/** Where the two walls that meet in corner `b` cross when both are drawn in by `d` metres. */
function inside(a, b, c, d) {
  const F = wallFace(corner[a], corner[b]);
  const G = wallFace(corner[b], corner[c]);
  const cos = F.normal[0] * G.normal[0] + F.normal[1] * G.normal[1];
  const s = -d / (1 + cos);
  return [0, 1].map((k) => corner[b][k] + s * (F.normal[k] + G.normal[k]));
}
const soft = { 19: 3.2, 18: 5, 12: 2.4, 6: 2.4, 27: 2.4, 20: 2.4 };
const plain = (from, to) => {
  const list = [];
  for (let i = from; ; i = (i + 34) % 35) {
    list.push({ p: corner[i], r: soft[i] ?? 0 });
    if (i === to) return list;
  }
};
const at = (p, shade = false) => ({ p, r: 0, shade });

/* A point with `shade` starts a wall of dark glass that runs to the next point. */
const upper = plain(20, 21);
const slot = [
  { p: corner[20], r: soft[20] },
  at(along(20, 19, 0.3), true),
  at(along(20, 19, 0.3, 3), true),
  at(inside(20, 19, 18, 3), true),
  at(inside(19, 18, 17, 3), true),
  at(along(18, 17, 0.74, 3), true),
  ...plain(15, 2),
  at(along(2, 1, 0.434), true),
  at(along(2, 1, 0.434, 3), true),
  at(along(2, 1, 0.94, 3), true),
  at(along(2, 1, 0.94)),
  ...plain(1, 21),
];
const lower = [
  { p: corner[20], r: soft[20] },
  { p: corner[19], r: soft[19] },
  at(along(19, 18, 0.9), true),
  at(along(19, 18, 0.88, 5), true),
  at(inside(19, 18, 17, 5), true),
  at(along(18, 17, 0.3, 5), true),
  at(along(18, 17, 0.28)),
  at(along(18, 17, 0.75)),
  ...plain(16, 2),
  at(along(2, 1, 0.434), true),
  at(along(2, 1, 0.45, 5), true),
  at(along(2, 1, 0.61, 5), true),
  at(along(2, 1, 0.627)),
  ...plain(1, 21),
];
const penthouse = [
  [46, 28], [47, -4], [62, -23], [58.5, -27.5], [49, -25.5], [21, -43], [-1, -49], [-40, -8], [-22, 0],
  [-1, 32], [16, 38],
];

const pane = (out, key, F, u0, u1, y0, y1, d, color) =>
  quad4(out, key, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** The walls of an outline, with its marked corners rounded. */
function walls(outline, detail) {
  const n = outline.length;
  const points = [];
  for (const [i, { p, r, shade }] of outline.entries()) {
    if (!r || detail === 0) {
      points.push({ p, shade });
      continue;
    }
    const [a, b] = [outline.at(i - 1).p, outline[(i + 1) % n].p];
    const to = (q) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return p.map((v, k) => v + ((q[k] - v) * Math.min(r, l * 0.45)) / l);
    };
    const [s, e] = [to(a), to(b)];
    const steps = detail === 2 ? 4 : 2;
    for (let j = 0; j <= steps; j++) {
      const t = j / steps;
      const q = [0, 1].map((k) => (1 - t) ** 2 * s[k] + 2 * t * (1 - t) * p[k] + t * t * e[k]);
      points.push({ p: q, shade: false });
    }
  }
  return points.map(({ p, shade }, i) => ({
    F: wallFace(p, points[(i + 1) % points.length].p),
    shade,
    p,
  }));
}
/** The same outline drawn in by `d` metres all round. */
function drawn(list, d) {
  return list.map(({ F }, i) => {
    const E = list.at(i - 1).F;
    const cos = E.normal[0] * F.normal[0] + E.normal[1] * F.normal[1];
    const s = -d / Math.max(0.55, 1 + cos);
    return [0, 1].map((k) => F.origin[k] + s * (E.normal[k] + F.normal[k]));
  });
}
function cap(out, key, points, y, up, color) {
  const lid = [() => y, [0, up ? 1 : -1, 0], (p) => p, color];
  if (!withFootprintCaps(out).addCap(key, '', outwardRing(points), [], ...lid))
    throw new Error('The outline cannot be filled');
}

const hash = (a, b) => {
  const v = (a * 73 + b * 151 + a * b * 17 + 29) % 97;
  return v / 97;
};
const ease = (t) => t * t * (3 - 2 * t);
/**
 * Foot and head of the glass in one storey, `s` metres along the wall. Every 13 m the band may take
 * a new height; it gets there in a soft step 4 m long.
 */
function band(k, s) {
  const zone = Math.floor(s / 13);
  const pick = (z) => {
    const h = hash(k + 3, z + 5);
    if (h < 0.42) return [1.05, 2.55];
    if (h < 0.7) return [1.05, 3.1];
    if (h < 0.86) return [0.5, 2.55];
    return [0.55, 3.1];
  };
  const t = ease(Math.min(1, (s - zone * 13) / 4));
  const [a, b] = [pick(zone - 1), pick(zone)];
  return a.map((v, i) => v + (b[i] - v) * t);
}
const reflection = (k, s) => blues[Math.floor(hash(Math.floor(s / 9) + k * 5, k + 2) * 5.99)];

/** One block: pale panels, a wavy band of glass in every storey, and fine joints. */
function block(out, list, y0, y1, floors, detail) {
  let s = 0;
  for (const { F, shade } of list) {
    const length = F.length;
    if (shade) {
      pane(out, 'glazing', F, 0, length, y0, y1, 0, dark);
      if (detail === 2 && length > 4)
        for (const y of floors) pane(out, 'reveals', F, 0, length, y - 0.25, y + 0.25, 0.05, black);
      continue;
    }
    pane(out, 'floorband', F, 0, length, y0, y1, 0, panel);
    const step = detail === 2 ? 2 : detail === 1 ? 6.5 : 60;
    const n = Math.max(1, Math.ceil(length / step));
    // Far away the short walls of the round ends stay plain.
    for (const [i, y] of detail > 0 || length > 4 ? floors.entries() : []) {
      const k = Math.round((y - first) / storey) + 4;
      for (let j = 0; j < n; j++) {
        const [u, v] = [(length * j) / n, (length * (j + 1)) / n];
        const [a, b] = detail === 0 ? [[0.95, 2.7], [0.95, 2.7]] : [band(k, s + u), band(k, s + v)];
        quad4(
          out,
          'glazing',
          F.P(u, y + a[0], 0.04),
          F.P(v, y + b[0], 0.04),
          F.P(v, y + b[1], 0.04),
          F.P(u, y + a[1], 0.04),
          reflection(k, detail === 0 ? s : s + u),
        );
      }
      if (detail === 2 && i > 0) pane(out, 'reveals', F, 0, length, y - 0.03, y + 0.03, 0.045, joint);
    }
    if (detail === 2) {
      const count = Math.round(length / 1.6);
      for (let j = 0; j < count; j++) {
        const u = ((j + 0.5) * length) / count;
        pane(out, 'reveals', F, u - 0.025, u + 0.025, y0, y1, 0.07, joint);
      }
    }
    s += length;
  }
}
const levels = (from, to) => Array.from({ length: to - from }, (_, i) => first + (from + i) * storey);
const ringOf = (list) => list.map(({ p }) => p);

function wings(out, detail) {
  const [U, S, L] = [upper, slot, lower].map((outline) => walls(outline, detail));
  block(out, U, slotTop, parapet, levels(4, 8), detail);
  block(out, S, slotFloor, slotTop, levels(3, 4), detail);
  block(out, L, first, slotFloor, levels(0, 3), detail);
  cap(out, 'roof', ringOf(U), parapet, true, deck);
  cap(out, 'floorband', ringOf(U), slotTop, false, soffit);
  cap(out, 'roof', ringOf(L), slotFloor, true, deck);
  cap(out, 'floorband', ringOf(L), first, false, soffit);
  if (detail) cap(out, 'floorband', ringOf(S), slotFloor, false, soffit);
  // The ground storey is dark glass, drawn back all round.
  const base = drawn(L, 1.2);
  for (const [i, p] of base.entries()) {
    const F = wallFace(p, base[(i + 1) % base.length]);
    pane(out, 'glazing', F, 0, F.length, terrace, first, 0, L[i].shade ? black : dark);
    if (detail === 2 && F.length > 6) {
      const n = Math.round(F.length / 4);
      for (let j = 1; j < n; j++) {
        const u = (F.length * j) / n;
        pane(out, 'reveals', F, u - 0.05, u + 0.05, terrace, first, 0.05, joint);
      }
    }
  }
  // Under the prow the front block comes down to the terrace.
  const feet = [along(18, 17, 0.28), along(18, 17, 0.7), along(18, 17, 0.66, 7), along(18, 17, 0.3, 7)];
  for (const [i, p] of feet.entries()) {
    if (i === 2) continue;
    const F = wallFace(p, feet[(i + 1) % 4]);
    pane(out, i ? 'glazing' : 'floorband', F, 0, F.length, terrace, first, 0, i ? dark : panel);
    if (i) continue;
    pane(out, 'glazing', F, 0.8, F.length - 0.8, terrace + 0.3, terrace + 4.4, 0.04, blues[3]);
    if (detail < 2) continue;
    for (let u = 0.8; u < F.length; u += 1.6)
      pane(out, 'reveals', F, u - 0.025, u + 0.025, terrace, first, 0.07, joint);
  }
}

/** Set-back top storey, clear rails along the roofs and the tall glass screen at the prow. */
function top(out, detail) {
  const ring = outwardRing(penthouse);
  for (const [i, p] of ring.entries()) {
    const F = wallFace(p, ring[(i + 1) % ring.length]);
    pane(out, 'glazing', F, 0, F.length, parapet, crown, 0, dark);
    pane(out, 'floorband', F, 0, F.length, crown - 0.5, crown, 0.06, panel);
    if (detail === 2)
      for (let u = 1.5; u < F.length; u += 3)
        pane(out, 'reveals', F, u - 0.04, u + 0.04, parapet, crown - 0.5, 0.04, joint);
  }
  cap(out, 'roof', ring, crown, true, deck);
  if (detail === 0) return;
  const both = (F, u0, u1, y0, y1, d, color, key) => {
    pane(out, key, F, u0, u1, y0, y1, d, color);
    const G = facade([F.P(0, 0, d)[0], F.P(0, 0, d)[2]], [-F.along[0], -F.along[1]]);
    pane(out, key, G, -u1, -u0, y0, y1, 0.04, color);
  };
  for (const [a, b, from, to, d, y] of [
    [20, 19, 0.1, 0.96, -0.8, parapet],
    [19, 18, 0.04, 0.97, -0.8, parapet],
    [0, 34, 0.1, 0.9, -0.8, parapet],
    [34, 33, 0, 0.94, -0.8, parapet],
    [19, 18, 0.05, 0.86, -0.6, slotFloor],
    [18, 17, 0.32, 0.72, -0.6, slotFloor],
    [2, 1, 0.65, 0.92, -0.6, slotFloor],
  ]) {
    const F = wallFace(corner[a], corner[b]);
    both(F, F.length * from, F.length * to, y, y + 1.15, d, rail, 'glazing');
  }
  const F = wallFace(corner[18], corner[17]);
  const [u0, u1] = [F.length * 0.62, F.length * 0.93];
  for (const y of [parapet, crown - 0.35]) both(F, u0, u1, y, y + 0.2, -1.6, edge, 'reveals');
  const posts = detail === 2 ? 8 : 3;
  for (let i = 0; i <= posts; i++) {
    const u = u0 + ((u1 - u0) * i) / posts;
    both(F, u - 0.08, u + 0.08, parapet, crown - 0.35, -1.6, edge, 'reveals');
  }
}

/** The slate terrace: level on top, its walls longer where the streets fall. */
function podium(out, detail) {
  const ring = outwardRing(site.body);
  const foot = -3;
  for (const [i, p] of ring.entries()) {
    const F = wallFace(p, ring[(i + 1) % ring.length]);
    pane(out, 'slate', F, 0, F.length, foot, terrace, 0, slate[i % 3]);
    if (detail === 0) continue;
    pane(out, 'floorband', F, 0, F.length, terrace - 0.45, terrace + 0.02, 0.12, coping);
    const lid = [F.P(0, terrace + 0.02, 0.12), F.P(F.length, terrace + 0.02, 0.12)];
    quad4(out, 'floorband', ...lid, F.P(F.length, terrace + 0.02, -0.5), F.P(0, terrace + 0.02, -0.5), coping);
    quad4(
      out,
      'floorband',
      F.P(0, terrace - 0.45, 0),
      F.P(F.length, terrace - 0.45, 0),
      F.P(F.length, terrace - 0.45, 0.12),
      F.P(0, terrace - 0.45, 0.12),
      coping,
    );
    if (F.length < 15) continue;
    // The vehicle entrance in Katherine Street, under the terrace.
    const gate = F.normal[0] > 0.9 ? [58, 86] : [0, 0];
    if (gate[1]) {
      pane(out, 'reveals', F, gate[0] - 0.4, gate[1] + 0.4, foot, terrace - 0.55, 0.08, coping);
      for (let j = 0; j < 4; j++) {
        const u = gate[0] + 0.3 + j * 7;
        pane(out, 'glazing', F, u, u + 6.4, foot, terrace - 0.95, 0.14, black);
      }
    }
    // Slanting fields of louvres between the courses of slate, edged in pale metal.
    const n = Math.round(F.length / 15);
    const w = F.length / n;
    for (let j = 0; j < n; j++) {
      const high = terrace - 1 - (j % 2) * 0.6;
      const low = high - 3.6 - ((i + j) % 3) * 0.7;
      const u = j * w + 1;
      if (u + w > gate[0] - 2 && u < gate[1]) continue;
      const shift = (i + j) % 2 ? 2.2 : -2.2;
      const field = (d, grow, key, color) =>
        quad4(
          out,
          key,
          F.P(u + 2.4 + shift - grow, low - grow, d),
          F.P(u + w - 4.4 + shift + grow, low - grow, d),
          F.P(u + w - 4.4 + grow, high + grow, d),
          F.P(u + 2.4 - grow, high + grow, d),
          color,
        );
      field(0.04, 0.16, 'reveals', edge);
      field(0.08, 0, 'floorband', louvre);
      if (detail < 2) continue;
      const rows = Math.floor((high - low) / 0.5);
      for (let k = 1; k < rows; k++) {
        const t = k / rows;
        const y = low + (high - low) * t;
        const [a, b] = [u + 2.4 + shift * (1 - t), u + w - 4.4 + shift * (1 - t)];
        pane(out, 'reveals', F, a, b, y - 0.05, y + 0.05, 0.12, joint);
      }
    }
    for (let y = terrace - 6.6; detail === 2 && y > 0; y -= 2.2)
      pane(out, 'slate', F, 0, F.length, y - 0.12, y + 0.12, 0.05, slate[(i + 1) % 3]);
  }
  cap(out, 'slate', ring, terrace, true, deck);
  if (detail === 0) return;
  // Planted beds along the streets.
  for (const [a, b, wide] of [
    [[62, 24], [73, -29], 5],
    [[-62, 32], [-24, 57], 4],
    [[-20, -66], [-72, 1], 4],
  ]) {
    const F = wallFace(a, b);
    const y = terrace + 0.5;
    const lid = [F.P(0, y, 0), F.P(F.length, y, 0), F.P(F.length, y, -wide), F.P(0, y, -wide)];
    quad4(out, 'roof', ...lid, planting);
    for (const [p, q] of [[a, b], [b, a]]) {
      const G = wallFace(p, q);
      pane(out, 'slate', G, 0, G.length, terrace, y, p === a ? 0 : wide, coping);
    }
  }
}

function build(sink, detail) {
  podium(sink, detail);
  wings(sink, detail);
  top(sink, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
