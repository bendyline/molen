/**
 * The Vittoriano: the national monument to Victor Emmanuel II on the north slope of the Capitol.
 * The great stair from Piazza Venezia between its bronze groups and lions; the Altar of the
 * Fatherland, a bowed wall of reliefs round the gold niche of the goddess Roma and the tomb of the
 * Unknown Soldier; the gilded-bronze king on his pedestal; the side blocks with their fountains,
 * marble groups and columns of Victory; and the curved colonnade of sixteen columns between two
 * propylaea that carry the bronze quadrigas.
 *
 * Frame (footprint.json): the king stands at the origin, +Z runs down the stair to Piazza Venezia,
 * +X is the side of Via del Teatro Marcello. Y = 0 is the piazza. Plan from the mapped parts; levels
 * read from the photographs in reference-observations.json, scaled between the piazza, the 70 m
 * platforms and the 81 m Victories. The colonnade's front lies on one circle of 118 m radius.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.82 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.86 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.6, metallic: 0.35 },
  plain: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const MARBLE = rgb('ece9e1'),
  PALE = rgb('f3f1ea'),
  SHADE = rgb('cfccc3'),
  WARM = rgb('d9d3c5'),
  BASE = rgb('c4c0b5'),
  BACK = rgb('9a958a');
const BRONZE = rgb('66756d'),
  PATINA = rgb('56665f'), // the king and his horse
  GILT = rgb('716f58'),
  GOLD = rgb('c79a3a'),
  MOSAIC = rgb('7b5637');
const DARK = rgb('33373a'),
  ELEVATOR = rgb('7fa39c'),
  WATER = rgb('5d7f80');
const FLAG = ['2f7d4a', 'eeeeea', 'b93434'].map(rgb);

const ZC = 71.8;
const arcZ = (r, x) => ZC - Math.sqrt(r * r - x * x);
const FRONT = 118;
const pick = (d, ...v) => v[d];
const box = (out, slot, x0, x1, y0, y1, z0, z1, color, bottom = true) =>
  abox(out, slot, [Math.min(x0, x1), y0, Math.min(z0, z1)], [Math.max(x0, x1), y1, Math.max(z0, z1)], color, { bottom });
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** A block following the colonnade's curve: rf is the front radius, rb the back one. */
function arcBox(out, slot, rf, rb, y0, y1, n, color, { back = true, bottom = true, top = true, half = 35 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = -half + (2 * half * i) / n,
      b = -half + (2 * half * (i + 1)) / n;
    const f = (x, y) => [x, y, arcZ(rf, x)],
      k = (x, y) => [x, y, arcZ(rb, x)];
    quad4(out, slot, f(a, y0), f(b, y0), f(b, y1), f(a, y1), color);
    if (back) quad4(out, slot, k(b, y0), k(a, y0), k(a, y1), k(b, y1), color);
    if (top) {
      tri(out, slot, f(a, y1), f(b, y1), k(b, y1), color);
      tri(out, slot, f(a, y1), k(b, y1), k(a, y1), color);
    }
    if (bottom) {
      tri(out, slot, k(a, y0), k(b, y0), f(b, y0), color);
      tri(out, slot, k(a, y0), f(b, y0), f(a, y0), color);
    }
  }
}

function column(out, x, z, y0, y1, r, detail, color = PALE) {
  if (detail < 2) {
    lathe(out, 'marble', [x, z], [[y0, r * 1.05, r * 1.05], [y1, r, r]], detail === 0 ? 4 : 5, color, { capTop: false });
    return;
  }
  const n = detail === 3 ? 14 : 6;
  const h = y1 - y0,
    c = Math.min(h * 0.12, r * 2.4);
  box(out, 'trim', x - r * 1.35, x + r * 1.35, y0, y0 + r * 0.35, z - r * 1.35, z + r * 1.35, color, false);
  lathe(
    out,
    'marble',
    [x, z],
    detail === 3
      ? [[y0 + r * 0.35, r * 1.28, r * 1.28], [y0 + r * 0.75, r * 1.2, r * 1.2], [y0 + r * 0.8, r, r], [y0 + h * 0.4, r * 0.98, r * 0.98], [y1 - c, r * 0.86, r * 0.86]]
      : [[y0 + r * 0.35, r * 1.05, r * 1.05], [y1 - c, r * 0.9, r * 0.9]],
    n,
    color,
    { capTop: false },
  );
  lathe(
    out,
    'trim',
    [x, z],
    detail === 3
      ? [[y1 - c, r * 0.95, r * 0.95], [y1 - c * 0.55, r * 1.12, r * 1.12], [y1 - c * 0.5, r * 1.0, r * 1.0], [y1 - c * 0.12, r * 1.36, r * 1.36]]
      : [[y1 - c, r * 0.92, r * 0.92], [y1 - c * 0.12, r * 1.36, r * 1.36]],
    detail === 3 ? 8 : 6,
    WARM,
    { rotation: Math.PI / 8 },
  );
  box(out, 'trim', x - r * 1.32, x + r * 1.32, y1 - c * 0.12, y1, z - r * 1.32, z + r * 1.32, color);
}

/** A robed standing figure of a few facets. */
function figure(out, slot, [x, y, z], h, detail, color, width = 0.16) {
  const r = h * width;
  const n = detail === 3 ? 7 : 4;
  lathe(
    out,
    slot,
    [x, z],
    detail < 3
      ? [[y, r, r], [y + h * 0.8, r * 0.9, r * 0.9], [y + h, r * 0.35, r * 0.35]]
      : [
          [y, r * 1.1, r * 1.1],
          [y + h * 0.45, r * 0.82, r * 0.82],
          [y + h * 0.78, r, r],
          [y + h * 0.84, r * 0.36, r * 0.36],
          [y + h * 0.92, r * 0.46, r * 0.46],
          [y + h, r * 0.2, r * 0.2],
        ],
    n,
    color,
  );
}

/** A pair of raised wings behind a point; `a` is the turn about Y (0 looks along +Z). */
function wings(out, slot, [x, y, z], h, a, color, spread = 0.55) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const P = (u, v, w) => [x + u * c + w * s, y + v, z - u * s + w * c];
  for (const k of [-1, 1]) {
    const p = [P(k * 0.06 * h, 0, -0.1 * h), P(k * 0.2 * h, 0.04 * h, -0.2 * h), P(k * spread * h, 0.5 * h, -0.24 * h), P(k * 0.3 * h, 0.42 * h, -0.18 * h)];
    quad4(out, slot, p[0], p[1], p[2], p[3], color);
    quad4(out, slot, p[3], p[2], p[1], p[0], color);
  }
}

/** A horse, `l` long, standing at y with its nose toward the turn `a` (0 = +Z). */
function horse(out, slot, [x, y, z], l, a, detail, color, step = 1) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const P = (u, v, w) => [x + (u * c + w * s) * l, y + v * l, z + (-u * s + w * c) * l];
  const b = (p, q, w, d) => beam(out, slot, P(...p), P(...q), w * l, d * l, color);
  b([0, 0.62, -0.34], [0, 0.64, 0.24], 0.26, 0.3);
  b([0, 0.68, 0.16], [0, 1.0, 0.42], 0.15, 0.24);
  b([0, 1.04, 0.34], [0, 0.86, 0.62], 0.11, 0.14);
  for (const k of [-1, 1]) {
    const lift = step * (k > 0 ? 1 : 0);
    if (detail === 3 && lift) {
      b([k * 0.08, 0.55, 0.2], [k * 0.08, 0.42, 0.4], 0.09, 0.09);
      b([k * 0.08, 0.44, 0.4], [k * 0.08, 0.2, 0.34], 0.065, 0.065);
    } else b([k * 0.08, 0.55, 0.2], [k * 0.08, 0, 0.2 + lift * 0.1], 0.075, 0.085);
    b([k * 0.08, 0.55, -0.28], [k * 0.08, 0, -0.3 - (1 - lift) * 0.08], 0.085, 0.1);
  }
  if (detail > 1) b([0, 0.68, -0.33], [0, 0.22, -0.5], 0.06, 0.09);
}

function quadriga(out, x, y, z, detail) {
  const slot = 'bronze';
  if (detail < 2) {
    box(out, slot, x - 4, x + 4, y + 1.4, y + 3.6, z - 0.4, z + 3, BRONZE);
    for (const u of [-3.4, -1.1, 1.1, 3.4]) {
      box(out, slot, x + u - 0.45, x + u + 0.45, y, y + 1.6, z, z + 2.4, BRONZE, false);
      quad4(out, slot, [x + u - 0.4, y + 3.4, z + 2.6], [x + u + 0.4, y + 3.4, z + 2.6], [x + u + 0.4, y + 5.2, z + 3.4], [x + u - 0.4, y + 5.2, z + 3.4], BRONZE);
    }
    lathe(out, slot, [x, z - 2.4], [[y, 1.3, 1.3], [y + 4, 0.7, 0.7], [y + 8.6, 0.4, 0.4]], 4, BRONZE);
    wings(out, slot, [x, y + 6.2, z - 2.4], 8, 0, BRONZE);
    return;
  }
  [-3.5, -1.2, 1.2, 3.5].forEach((u, i) => horse(out, slot, [x + u, y, z + 1.6 + (i % 3 ? 0.5 : 0)], 4.7, u * 0.05, detail, BRONZE, i % 2));
  // The chariot, its wheels, and the Victory standing in it with her wings up.
  box(out, slot, x - 1.4, x + 1.4, y + 1.2, y + 1.6, z - 3.9, z - 1.6, BRONZE);
  box(out, slot, x - 1.4, x + 1.4, y + 1.6, y + 3, z - 1.9, z - 1.6, BRONZE);
  for (const k of [-1, 1]) {
    box(out, slot, x + k * 1.4 - 0.12, x + k * 1.4 + 0.12, y + 1.6, y + 2.6, z - 3.6, z - 1.8, BRONZE);
    const n = detail === 3 ? 12 : 0;
    if (!n) box(out, slot, x + k * 1.7 - 0.1, x + k * 1.7 + 0.1, y, y + 2, z - 3.7, z - 1.9, BRONZE);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI,
        b = ((i + 1) / n) * 2 * Math.PI;
      beam(out, slot, [x + k * 1.75, y + 1.15 + 1.1 * Math.sin(a), z - 2.8 + 1.1 * Math.cos(a)], [x + k * 1.75, y + 1.15 + 1.1 * Math.sin(b), z - 2.8 + 1.1 * Math.cos(b)], 0.18, 0.2, BRONZE);
    }
    if (detail === 3)
      for (const a of [0, Math.PI / 3, (2 * Math.PI) / 3])
        beam(out, slot, [x + k * 1.75, y + 1.15 - Math.sin(a), z - 2.8 - Math.cos(a)], [x + k * 1.75, y + 1.15 + Math.sin(a), z - 2.8 + Math.cos(a)], 0.12, 0.12, BRONZE);
  }
  figure(out, slot, [x, y + 1.6, z - 2.9], 7.2, 3, BRONZE, 0.13);
  wings(out, slot, [x, y + 6.2, z - 2.9], 7.6, 0, BRONZE);
  beam(out, slot, [x + 0.7, y + 7.4, z - 2.8], [x + 2.4, y + 9.2, z - 2], 0.36, 0.36, BRONZE);
  beam(out, slot, [x - 0.7, y + 7.4, z - 2.8], [x - 1.9, y + 6.2, z - 1.6], 0.36, 0.36, BRONZE);
}

/** Steps rising from (z0, y0) back to (z1, y1); a ramp from afar. */
function stair(out, x0, x1, z0, y0, z1, y1, n, detail, color = PALE) {
  if (detail < 2) {
    quad4(out, 'trim', [x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], color);
    return;
  }
  const dz = (z1 - z0) / n,
    dy = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const z = z0 + dz * i,
      y = y0 + dy * i;
    quad4(out, 'trim', [x0, y, z], [x1, y, z], [x1, y + dy, z], [x0, y + dy, z], SHADE);
    quad4(out, 'trim', [x0, y + dy, z], [x1, y + dy, z], [x1, y + dy, z + dz], [x0, y + dy, z + dz], color);
  }
}

/** A balustrade: a low wall from afar; base, rail and pierced panels up close. */
function balustrade(out, F, a, b, y, detail, h = 1.2) {
  if (detail < 2) return fbox(out, 'trim', F, a, b, y, y + h, -0.5, 0, PALE);
  fbox(out, 'trim', F, a, b, y, y + 0.28, -0.52, 0.04, PALE);
  fbox(out, 'trim', F, a, b, y + h - 0.26, y + h, -0.52, 0.04, PALE);
  fbox(out, 'trim', F, a + 0.02, b - 0.02, y + 0.28, y + h - 0.26, -0.36, -0.14, WARM);
  const n = Math.max(1, Math.round((b - a) / (detail === 3 ? 4 : 9)));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.35 + ((b - a - 0.7) * i) / n;
    fbox(out, 'trim', F, u - 0.35, u + 0.35, y + 0.28, y + h - 0.26, -0.5, 0.02, PALE);
  }
}

/** A marble group on its pedestal: seated and standing figures round a taller one. */
function group(out, x, z, w, y0, y1, top, detail, slot, color, seed = 1) {
  box(out, 'marble', x - w / 2, x + w / 2, y0, y1 - 0.7, z - w / 2, z + w / 2, MARBLE, false);
  box(out, 'trim', x - w / 2 - 0.35, x + w / 2 + 0.35, y1 - 0.7, y1, z - w / 2 - 0.35, z + w / 2 + 0.35, PALE);
  const h = top - y1;
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y1, w * 0.42, w * 0.42], [y1 + h * 0.55, w * 0.36, w * 0.3], [top, w * 0.08, w * 0.08]], 5, color);
    return;
  }
  lathe(out, slot, [x, z], [[y1, w * 0.46, w * 0.42], [y1 + h * 0.2, w * 0.34, w * 0.34]], 7, color);
  figure(out, slot, [x, y1 + h * 0.2, z], h * 0.8, detail, color, 0.17);
  for (const [u, v, k] of [[-0.27, 0.12, 0.62], [0.27, 0.1, 0.68], [0.05 * seed, 0.28, 0.5]])
    figure(out, slot, [x + u * w, y1 + h * 0.1, z + v * w], h * k, detail, color, 0.2);
  beam(out, slot, [x - 0.2 * w, y1 + h * 0.72, z], [x + 0.36 * w * seed, y1 + h * 0.98, z + 0.1 * w], h * 0.06, h * 0.06, color);
}

const BODY = [[57.3, -2.4], [36, -2.4], [36, -10.9], [-36, -10.9], [-36, -2.4], [-57.3, -2.4], [-57.3, -11.2], [-63.4, -11.2], [-63.4, -36.8], [-75.8, -36.8], [-76.4, -60], [-73.8, -60], [-74.2, -87.8], [-64.2, -87.8], [-64.2, -90.2], [-37.4, -89.2], [-38.9, -68.4], [46.8, -68.1], [47.2, -72.7], [53.9, -72.6], [54.5, -76.8], [61.3, -75.5], [69, -73.2], [69.3, -34.5], [63.8, -34.5], [63.8, -10.8], [57.3, -10.8]];
const FORE = [[36.8, 4], [36.8, 31.8], [33.6, 31.8], [31.8, 34], [28.7, 36.8], [24.3, 39.4], [19.2, 40.9], [-19.2, 40.9], [-24.3, 39.4], [-28.7, 36.8], [-31.8, 34], [-33.6, 31.8], [-36.8, 31.8], [-36.8, 4]];

const wallsOf = (ring) => {
  const r = outwardRing(ring);
  return r.map((a, i) => wallFace(a, r[(i + 1) % r.length]));
};

function body(out, detail) {
  // The terrace over the museum halls: walls 25.5 m high above the piazza, sunk in the hill behind.
  extrude(out, 'marble', BODY, -1.2, 25.5, MARBLE, { topSlot: 'trim', topColor: WARM });
  for (const F of wallsOf(BODY)) {
    if (F.length < 3) continue;
    const front = F.P(F.length / 2, 0)[2] > -3 && F.normal[1] > 0.9;
    if (front) continue;
    if (detail > 0) {
      fbox(out, 'trim', F, -0.5, F.length + 0.5, 24, 25.6, -0.3, 0.7, PALE, { bottom: true });
      if (detail > 1) {
        fbox(out, 'trim', F, -0.2, F.length + 0.2, 9.4, 10.1, -0.2, 0.3, PALE, { bottom: true });
        fbox(out, 'trim', F, -0.2, F.length + 0.2, 17.6, 18.1, -0.2, 0.25, PALE, { bottom: true });
      }
    }
    if (detail > 1 || F.length > 30) balustrade(out, F, 0, F.length, 25.6, Math.min(detail, F.length > 12 ? 3 : 1), 1.3);
    if (detail < 1 || F.length < 5) continue;
    const n = Math.max(1, Math.round(F.length / 5.6));
    for (let i = 0; i < n; i++) {
      const u = (F.length * (i + 0.5)) / n;
      if (detail === 1) {
        flat(out, 'glass', F, u - 0.8, u + 0.8, 19.4, 22.2, 0.12, DARK);
        continue;
      }
      flat(out, 'glass', F, u - 0.6, u + 0.6, 12.2, 14.8, 0.06, DARK);
      for (const s of [-1, 0, 1]) flat(out, 'glass', F, u + s * 1.15 - 0.4, u + s * 1.15 + 0.4, 19.6, 22, 0.06, DARK);
      if (detail === 2) flat(out, 'trim', F, u - 1.05, u + 1.05, 14.9, 15.5, 0.14, PALE);
      else fbox(out, 'trim', F, u - 1.05, u + 1.05, 15, 15.4, 0, 0.45, PALE, { bottom: true });
      if (detail === 3) {
        for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * 0.8 - 0.18, u + s * 0.8 + 0.18, 12, 15, 0, 0.25, PALE);
        fbox(out, 'trim', F, u - 1.1, u + 1.1, 11.6, 12, 0, 0.4, PALE, { bottom: true });
        for (const s of [-1.5, -0.5, 0.5, 1.5]) fbox(out, 'trim', F, u + s * 1.15 - 0.17, u + s * 1.15 + 0.17, 19.4, 22.2, 0, 0.22, PALE);
      }
    }
  }
}

/** One of the two front blocks: door under an aedicule, three square lights, cornice, roof terrace. */
function block(out, s, detail) {
  const x0 = 36.4,
    x1 = 57.2,
    top = 29.6;
  box(out, 'marble', s * x0, s * x1, 25.3, top, -28, -2.5, MARBLE, false);
  const F = facade([0, -2.4], [1, 0]);
  const a = s > 0 ? x0 : -x1,
    b = s > 0 ? x1 : -x0,
    c = (s * (x0 + x1)) / 2;
  if (detail > 0) {
    for (const [y, Y, d] of [[top - 1.6, top, 0.8], [26.2, 26.8, 0.3]].slice(0, detail === 1 ? 1 : 2)) {
      fbox(out, 'trim', F, a - d, b + d, y, Y, -0.2, d, PALE, { bottom: true });
      for (const [x, k] of [[a, -1], [b, 1]]) box(out, 'trim', x - (k < 0 ? d : 0.1), x + (k > 0 ? d : 0.1), y, Y, -28, -2.5, PALE);
    }
  }
  balustrade(out, F, a, b, top, detail, 1.4);
  for (const [x, dir] of [[a, 1], [b, -1]]) balustrade(out, facade(dir > 0 ? [x, -18] : [x, -2.4], [0, dir]), 0, 15.6, top, detail, 1.4);
  if (detail === 0) return;
  flat(out, 'glass', F, c - 1.5, c + 1.5, 13.6, 19, 0.1, DARK);
  for (const u of [-1.7, 0, 1.7]) flat(out, 'glass', F, c + u - 0.6, c + u + 0.6, 22.4, 25.2, 0.1, DARK);
  if (detail === 1) return;
  for (const u of [-1, 1]) {
    fbox(out, 'trim', F, c + u * 2 - 0.45, c + u * 2 + 0.45, 13.5, 19.6, 0, 0.5, PALE);
    fbox(out, 'trim', F, c + u * 4.2 - 0.6, c + u * 4.2 + 0.6, 13.5, 20.4, 0, 0.7, PALE);
    figure(out, 'trim', F.P(c + u * 4, 21.6, 0.5), 3.4, detail, PALE, 0.17);
    for (const e of [0.9, 9.6]) fbox(out, 'trim', F, c + u * e * 1.03 - 0.5, c + u * e * 1.03 + 0.5, e < 1 ? 22.2 : 13.5, e < 1 ? 25.4 : 26.2, 0, 0.25, PALE);
  }
  fbox(out, 'trim', F, c - 5, c + 5, 20.4, 21.5, 0, 0.9, PALE, { bottom: true });
  fbox(out, 'trim', F, c - 3.2, c + 3.2, 25.4, 26, 0, 0.35, PALE, { bottom: true });
  fbox(out, 'trim', F, a, b, 13.4, 14.4, 0, 0.35, SHADE);
}

/** Fountain terraces, their stairs up to the blocks, marble groups, basins and lying sea gods. */
function forecourt(out, detail) {
  extrude(out, 'marble', FORE, -1.2, 6.5, MARBLE, { topSlot: 'trim', topColor: WARM });
  for (const F of wallsOf(FORE)) {
    const mid = F.P(F.length / 2, 0);
    if (Math.abs(mid[0]) < 19 || F.normal[1] < 0.2 || F.length < 1) continue;
    if (detail > 1) fbox(out, 'trim', F, -0.1, F.length + 0.1, 5.9, 6.6, -0.2, 0.3, PALE, { bottom: true });
    if (detail > 1) balustrade(out, F, 0, F.length, 6.5, 2, 1.4);
  }
  for (const s of [-1, 1]) {
    const x0 = s * 36.6,
      x1 = s * 57;
    box(out, 'marble', x0, x1, -1.2, 8, 13, 32.8, MARBLE, false);
    box(out, 'marble', x0, x1, -1.2, 13.5, -2.6, 5.4, MARBLE, false);
    box(out, 'marble', x0, s * 39.6, -1.2, 13.5, 5.2, 14, MARBLE, false);
    box(out, 'marble', x1, s * 54, -1.2, 13.5, 5.2, 14, MARBLE, false);
    const lo = Math.min(s * 39.6, s * 54),
      hi = Math.max(s * 39.6, s * 54);
    stair(out, lo, hi, 13.4, 8, 5.3, 13.5, 30, detail === 3 ? 3 : Math.min(detail, 1));
    quad4(out, 'marble', [lo, 0, 5.3], [hi, 0, 5.3], [hi, 8, 13.4], [lo, 8, 13.4], MARBLE);
    const F = facade([0, 32.8], [1, 0]);
    const a = Math.min(x0, x1),
      b = Math.max(x0, x1);
    balustrade(out, F, a, b, 8, detail, 1.5);
    balustrade(out, facade([s * 57, s > 0 ? 32.8 : 13], [0, -s]), 0, 19.8, 8, Math.min(detail, 2), 1.5);
    if (detail > 1) {
      fbox(out, 'trim', F, a - 0.1, b + 0.1, 7.2, 8, 0, 0.4, PALE, { bottom: true });
      fbox(out, 'trim', F, a, b, 0, 1.4, 0, 0.5, SHADE);
    }
    for (const x of [38, 55.6]) group(out, s * x, 32, 4.4, -1.2, 13, 19.8, detail, 'trim', PALE, s);
    // The basin of the Adriatic (east) and Tyrrhenian (west) fountain.
    const n = pick(detail, 5, 6, 10, 16),
      c = s * 46.8;
    const at = (i, r, y) => {
      const t = Math.PI - (Math.PI * i) / n;
      return [c + r * Math.cos(t), y, 32.8 + r * Math.sin(t)];
    };
    for (let i = 0; i < n; i++) {
      quad4(out, 'trim', at(i, 7.6, -1.2), at(i + 1, 7.6, -1.2), at(i + 1, 7.6, 1), at(i, 7.6, 1), PALE);
      quad4(out, 'trim', at(i, 7.6, 1), at(i + 1, 7.6, 1), at(i + 1, 7, 1), at(i, 7, 1), PALE);
      quad4(out, 'trim', at(i + 1, 7, 0.6), at(i, 7, 0.6), at(i, 7, 1), at(i + 1, 7, 1), SHADE);
      tri(out, 'glass', [c, 0.6, 32.8], at(i, 7, 0.6), at(i + 1, 7, 0.6), WATER);
    }
    if (detail > 1) {
      box(out, 'trim', c - 3.6, c + 3.6, 0.5, 2, 32.6, 35, BASE);
      beam(out, 'trim', [c - s * 2.6, 2.5, 34], [c + s * 1, 3, 34], 1.2, 1.2, PALE);
      beam(out, 'trim', [c + s * 0.9, 2.6, 34], [c + s * 1.6, 5, 33.8], 1.3, 1.1, PALE);
      sphere(out, 'trim', [c + s * 1.8, 5.6, 33.8], [0.5, 0.6, 0.5], PALE, 6, 4);
    }
  }
}

function mainStair(out, detail) {
  const flights = 5,
    z0 = 71.2,
    z1 = 40.9;
  for (let i = 0; i < flights; i++) {
    const a = z0 + ((z1 - z0) * i) / flights,
      b = z0 + ((z1 - z0) * (i + 0.72)) / flights,
      c = z0 + ((z1 - z0) * (i + 1)) / flights;
    const y = 0.12 + (6.38 * i) / flights,
      Y = 0.12 + (6.38 * (i + 1)) / flights;
    stair(out, -18.9, 18.9, a, y, b, Y, 8, detail);
    quad4(out, 'trim', [-18.9, Y, b], [18.9, Y, b], [18.9, Y, c], [-18.9, Y, c], WARM);
  }
  quad4(out, 'trim', [-18.9, -1.2, 71.2], [18.9, -1.2, 71.2], [18.9, 0.13, 71.2], [-18.9, 0.13, 71.2], SHADE);
  for (const s of [-1, 1]) {
    const x0 = s * 18.8,
      x1 = s * 20.4;
    for (let i = 0; i < 4; i++) box(out, 'marble', x0, x1, -1.2, 2.6 + i * 1.6, 66 - i * 6.3, 66 - (i + 1) * 6.3, PALE, false);
    group(out, s * 21.4, 68.6, 4.6, -1.2, 9.2, 16.4, detail, 'bronze', GILT, s);
    if (detail > 1) {
      // A winged lion at the first landing.
      box(out, 'trim', s * 19.6 - 1.5, s * 19.6 + 1.5, 0, 4.8, 59.6, 65.6, PALE, false);
      box(out, 'trim', s * 19.6 - 0.8, s * 19.6 + 0.8, 5.4, 6.8, 60.4, 64.6, PALE);
      box(out, 'trim', s * 19.6 - 0.8, s * 19.6 + 0.8, 4.8, 5.5, 60.2, 65.2, PALE);
      sphere(out, 'trim', [s * 19.6, 7.4, 64.8], [0.95, 1, 0.9], PALE, 7, 5);
      wings(out, 'trim', [s * 19.6, 6.5, 62.6], 3, 0, PALE, 0.36);
    }
    // The flag mast on its bronze foot with a Victory at the bow.
    const z = 40.4,
      x = s * 20.4;
    box(out, 'marble', x - 1.7, x + 1.7, -1.2, 10.4, z - 1.7, z + 1.7, MARBLE, false);
    lathe(out, 'bronze', [x, z], [[10.4, 1.3, 1.3], [13, 0.7, 0.7], [16.5, 0.8, 0.8], [20, 0.25, 0.25]], pick(detail, 4, 4, 6, 8), BRONZE);
    lathe(out, 'bronze', [x, z], [[20, 0.22, 0.22], [38, 0.14, 0.14]], pick(detail, 3, 3, 4, 6), GILT);
    if (detail > 1) {
      figure(out, 'bronze', [x, 9.4, z + 1.6], 4.4, detail, BRONZE, 0.13);
      wings(out, 'bronze', [x, 12, z + 1.8], 3.4, 0, BRONZE);
    }
    FLAG.forEach((color, i) => {
      const u = (k) => x + 0.2 + k * 1.25,
        dip = (k) => k * 1.6;
      quad4(out, 'plain', [u(i), 27 - dip(i), z], [u(i + 1), 27 - dip(i + 1), z + 0.3], [u(i + 1), 32.6 - dip(i + 1), z + 0.3], [u(i), 32.6 - dip(i), z], color);
      quad4(out, 'plain', [u(i + 1), 27 - dip(i + 1), z + 0.24], [u(i), 27 - dip(i), z - 0.06], [u(i), 32.6 - dip(i), z - 0.06], [u(i + 1), 32.6 - dip(i + 1), z + 0.24], color);
    });
  }
}

/** The Altar of the Fatherland, the flanking stairs, and the king above. */
function altar(out, detail) {
  const n = pick(detail, 6, 8, 14, 28),
    r = 19.8,
    zc = 15.2 - r;
  const bow = (h, off = 0) => Array.from({ length: n + 1 }, (_, i) => {
      const x = -h + (2 * h * i) / n;
      return [x, zc + Math.sqrt((r + off) * (r + off) - x * x)];
    });
  const drum = (y0, y1, off, color, slot = 'marble', h = 16.4) => {
    const p = bow(h, off);
    extrude(out, slot, [...p, [h, -11], [-h, -11]], y0, y1, color);
  };
  const front = (y0, y1, off, color, slot, i0 = 0, i1 = n) => {
    const p = bow(16.4, off);
    for (let i = i0; i < i1; i++) quad4(out, slot, [p[i][0], y0, p[i][1]], [p[i + 1][0], y0, p[i + 1][1]], [p[i + 1][0], y1, p[i + 1][1]], [p[i][0], y1, p[i][1]], color);
  };
  drum(6.3, 19.2, 0, MARBLE);
  const band = (y0, y1, off, color, under = false) => {
    front(y0, y1, off, color, 'trim');
    const p = bow(16.4, off),
      q = bow(16.4, 0);
    for (let i = 0; i < n; i++) {
      quad4(out, 'trim', [p[i][0], y1, p[i][1]], [p[i + 1][0], y1, p[i + 1][1]], [q[i + 1][0], y1, q[i + 1][1]], [q[i][0], y1, q[i][1]], color);
      if (under) quad4(out, 'trim', [q[i][0], y0, q[i][1]], [q[i + 1][0], y0, q[i + 1][1]], [p[i + 1][0], y0, p[i + 1][1]], [p[i][0], y0, p[i][1]], color);
    }
  };
  band(6.3, 7.6, 1.6, PALE);
  band(7.5, 9.2, 0.7, PALE);
  if (detail > 0) {
    band(18, 19.3, 0.8, PALE, true);
    front(10.2, 16.4, 0.25, SHADE, 'marble');
    front(9.9, 10.3, 0.35, PALE, 'trim');
    front(16.3, 16.8, 0.35, PALE, 'trim');
  }
  if (detail > 1) {
    // The two processions of the relief, walking to the goddess.
    const figures = detail === 3 ? 44 : 16;
    for (let i = 0; i < figures; i++) {
      const x = -15.4 + (30.8 * (i + 0.5)) / figures;
      if (Math.abs(x) < 3) continue;
      const z = zc + Math.sqrt(r * r - x * x);
      figure(out, 'trim', [x, 10.4, z + 0.25], 5 + 0.5 * Math.sin(i * 2.3), detail, i % 3 ? PALE : WARM, 0.12);
    }
  }
  // Goddess Roma in her gold niche; the soldier's tomb under her.
  const z = 15.2;
  box(out, 'trim', -2.9, 2.9, 7.6, 18.4, z - 2, z + 1.4, PALE);
  const F = facade([0, z + 1.4], [1, 0]);
  flat(out, 'plain', F, -1.7, 1.7, 9.6, 16.6, 0.12, GOLD);
  if (detail > 0) {
    gableRoof(out, 'trim', [0, z - 1.6], [0, z + 1.6], 6.4, 18.4, 20, PALE, { overhang: 0.15, endSlot: 'trim', endColor: PALE });
    figure(out, 'trim', [0, 10, z + 2], 5.6, detail, PALE, 0.13);
  }
  if (detail > 1) {
    for (const s of [-1, 1]) fbox(out, 'trim', F, s * 2.3 - 0.45, s * 2.3 + 0.45, 9.2, 17, 0, 0.45, PALE);
    fbox(out, 'trim', F, -2.9, 2.9, 16.9, 17.6, 0, 0.6, PALE, { bottom: true });
    box(out, 'trim', -2.6, 2.6, 6.4, 8.6, z + 1.2, z + 3.4, PALE, false);
    box(out, 'bronze', -1.5, 1.5, 7, 8.2, z + 3.4, z + 3.6, BRONZE);
  }
  for (const s of [-1, 1]) {
    // Stairs climbing inward behind a stepped parapet, from the forecourt to the king's level.
    const steps = pick(detail, 1, 5, 5, 6);
    for (let i = 0; i < steps; i++) {
      const a = 36 - (19.4 * i) / steps,
        b = 36 - (19.4 * (i + 1)) / steps,
        Y = 9.4 + (10.6 * (i + 1)) / steps;
      box(out, 'marble', s * a, s * b, 6.3, detail === 0 ? 15 : Y, 4.4, 6, MARBLE, false);
      if (detail > 1) {
        box(out, 'trim', s * a, s * b, Y, Y + 0.3, 4.2, 6.25, PALE);
        const m = detail === 3 ? 3 : 0;
        for (let k = 0; k < m; k++) figure(out, 'trim', [s * (a + ((b - a) * (k + 0.5)) / m), 9.4, 6.05], Math.min(5, Y - 11), 3, WARM, 0.13);
      }
    }
    const P = (x, y, zz) => [s * x, y, zz];
    const m = detail === 3 ? 40 : 1;
    for (let i = 0; i < m; i++) {
      const a = 36 - (19.6 * i) / m,
        b = 36 - (19.6 * (i + 1)) / m,
        y = 7.6 + (11.6 * i) / m,
        Y = 7.6 + (11.6 * (i + 1)) / m;
      const face = (p, q, u, v) => (s > 0 ? quad4(out, 'trim', q, p, v, u, PALE) : quad4(out, 'trim', p, q, u, v, PALE));
      if (m === 1) face(P(a, y, 4.6), P(a, y, -11), P(b, Y, -11), P(b, Y, 4.6));
      else {
        const riser = [P(a, y, -11), P(a, y, 4.6), P(a, Y, 4.6), P(a, Y, -11)];
        quad4(out, 'trim', ...(s > 0 ? riser : riser.reverse()), SHADE);
        const tread = [P(a, Y, -11), P(a, Y, 4.6), P(b, Y, 4.6), P(b, Y, -11)];
        quad4(out, 'trim', ...(s > 0 ? tread : tread.reverse()), PALE);
      }
    }
    if (detail > 0) for (const x of [15, 8.6]) box(out, 'trim', s * x - 1.3, s * x + 1.3, 19.2, 21.2, zc + Math.sqrt(r * r - x * x) - 2.4, zc + Math.sqrt(r * r - x * x) + 0.2, PALE);
  }
  // Wall behind the king up to the terrace, with its small grilles.
  const G = facade([0, -10.9], [1, 0]);
  if (detail > 1)
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) flat(out, 'glass', G, s * (7.5 + i * 2.6) - 0.8, s * (7.5 + i * 2.6) + 0.8, 21.6, 23.4, 0.06, BACK);
  balustrade(out, G, -36, 36, 25.5, detail, 1.2);
  // Pedestal, the fourteen cities round it, and the horseman.
  box(out, 'marble', -4.5, 4.5, 19, 24.6, -7, 7.2, MARBLE, false);
  box(out, 'trim', -5, 5, 24.6, 25.6, -7.6, 7.8, PALE);
  lathe(out, 'marble', [0, 0.2], [[25.6, 4.2, 6.6], [27.4, 3.5, 5.9], [33.2, 3.4, 5.8], [33.4, 4, 6.4], [34.6, 4.1, 6.5], [34.7, 3, 5.4], [36, 2.8, 5.2]], pick(detail, 6, 8, 12, 20), PALE);
  if (detail > 1) {
    const m = detail === 3 ? 14 : 10;
    for (let i = 0; i < m; i++) {
      const t = (i / m) * 2 * Math.PI;
      figure(out, 'trim', [3.5 * Math.cos(t), 27.6, 0.2 + 5.9 * Math.sin(t)], 5, detail, WARM, 0.15);
    }
  }
  if (detail < 2) {
    box(out, 'bronze', -1.3, 1.3, 40, 43, -3.4, 3, PATINA);
    for (const k of [-2.6, 2.2]) box(out, 'bronze', -1.1, 1.1, 36, 40.2, k - 0.5, k + 0.5, PATINA, false);
    box(out, 'bronze', -0.7, 0.7, 42, 46, 2.4, 4.4, PATINA);
    box(out, 'bronze', -1, 1, 43, 47.8, -1.2, 0.4, PATINA);
    return;
  }
  horse(out, 'bronze', [0, 36, 0], 9, 0, detail, PATINA, 1);
  box(out, 'bronze', -1.25, 1.25, 42.4, 45.4, -1.6, 0.2, PATINA);
  for (const s of [-1, 1]) {
    beam(out, 'bronze', [s * 1.35, 43, -0.6], [s * 1.75, 40.8, 0.8], 0.8, 0.95, PATINA);
    beam(out, 'bronze', [s * 1.75, 41, 0.8], [s * 1.75, 38.8, 0.4], 0.55, 0.6, PATINA);
    beam(out, 'bronze', [s * 1.4, 45.1, -0.7], [s * (s > 0 ? 1.7 : 0.7), 43.6, 1.1], 0.55, 0.55, PATINA);
  }
  sphere(out, 'bronze', [0, 46.3, -0.6], [0.72, 0.95, 0.78], PATINA, 8, 6);
  lathe(out, 'bronze', [0, -0.6], [[46.7, 0.95, 1], [47.2, 0.6, 0.65], [48.3, 0.25, 0.25]], 8, PATINA);
}

function colonnade(out, detail) {
  const n = pick(detail, 4, 5, 10, 24);
  arcBox(out, 'marble', FRONT - 0.6, 131, 25.3, 36.4, n, SHADE, { bottom: false });
  arcBox(out, 'trim', FRONT - 0.9, 126.4, 36.4, 37, n, PALE, { back: false });
  // The back wall behind the walk, its mosaic frieze, entablature, attic and cresting.
  arcBox(out, 'marble', 126, 131, 36.4, 57, n, WARM, { top: false, bottom: false });
  if (detail > 0) arcBox(out, 'plain', 125.85, 126, 47.6, 52.2, n, MOSAIC, { top: false, back: false });
  arcBox(out, 'marble', FRONT + 0.5, 131, 53, 57, n, MARBLE, { back: false });
  if (detail > 0) {
    arcBox(out, 'trim', FRONT - 1, FRONT + 0.8, 56, 57.3, n, PALE, {});
    arcBox(out, 'trim', FRONT, FRONT + 0.8, 54.2, 54.7, n, PALE, {});
  }
  arcBox(out, 'marble', FRONT + 1.6, 131, 57, 62.4, n, MARBLE, { bottom: false });
  arcBox(out, 'trim', FRONT + 0.6, 131.8, 62.4, 63.6, n, PALE, {});
  const at = (i) => -32.6 + (65.2 * i) / 15;
  for (let i = 0; i < 16; i++) {
    const x = at(i),
      z = arcZ(FRONT + 1.6, x);
    if (detail > 0 || i % 2) column(out, x, z, 37, 53, detail === 0 ? 1.4 : 0.92, detail);
    if (detail === 1) quad4(out, 'trim', [x - 0.7, 57.2, z + 0.4], [x + 0.7, 57.2, z + 0.4], [x + 0.7, 62.4, z + 0.4], [x - 0.7, 62.4, z + 0.4], PALE);
    if (detail > 1) {
      box(out, 'trim', x - 0.75, x + 0.75, 57.2, 62.4, z - 0.2, z + 0.35, PALE);
      figure(out, 'trim', [x, 57.4, z + 0.75], 4.6, detail, PALE, 0.15);
      if (i < 15) {
        const m = x + 65.2 / 30,
          zz = arcZ(FRONT + 1.6, m);
        const F = facade([m, zz], [1, m / FRONT]);
        const k = detail === 3 ? 14 : 8;
        for (let j = 0; j < k; j++) {
          const p = (a, rr, d) => F.P(rr * Math.cos((a / k) * 2 * Math.PI), 59.9 + rr * Math.sin((a / k) * 2 * Math.PI), d);
          quad4(out, 'trim', p(j, 0.75, 0.2), p(j, 1.15, 0.2), p(j + 1, 1.15, 0.2), p(j + 1, 0.75, 0.2), WARM);
        }
        if (detail === 3) flat(out, 'glass', facade([m, arcZ(FRONT + 0.2, m)], [1, m / FRONT]), -1.1, 1.1, 37.1, 37.9, 0.05, DARK);
      }
    }
  }
  if (detail > 1) {
    const m = detail === 3 ? 46 : 12;
    for (let i = 0; i < m; i++) {
      const x = -34 + (68 * (i + 0.5)) / m,
        z = arcZ(FRONT + 1.2, x);
      lathe(out, 'trim', [x, z], [[63.6, 0.45, 0.25], [64.6, 0, 0]], 4, PALE);
    }
    const k = detail === 3 ? 60 : 0;
    for (let i = 0; i < k; i++) {
      const x = -34.4 + (68.8 * (i + 0.5)) / k;
      box(out, 'trim', x - 0.3, x + 0.3, 55.4, 56, arcZ(FRONT + 0.6, x), arcZ(FRONT - 0.6, x), PALE);
    }
  }
  // Small windows of the storey over the walk, seen from the Capitol.
  if (detail > 0)
    for (let i = 0; i < 14; i++) {
      const x = -30 + (60 * i) / 13,
        z = arcZ(131, x);
      const F = facade([x, z], [-1, 0]);
      flat(out, 'glass', F, -0.8, 0.8, 58.6, 61, 0.5, DARK);
      if (detail > 1) fbox(out, 'trim', F, -2.2, -1.2, 57, 62.4, -0.4, 0.6, PALE);
    }
  // The glass lift to the terrace.
  box(out, 'glass', -4.4, 4.4, 25.4, 66.6, -66, -60.4, ELEVATOR, false);
  box(out, 'bronze', -5.6, 5.6, 66.6, 67, -66.6, -57.6, BRONZE);
  if (detail > 1)
    for (let y = 29; y < 66; y += detail === 3 ? 3.4 : 9) box(out, 'bronze', -4.5, 4.5, y, y + 0.22, -66.1, -60.3, BRONZE);
}

function propylaeum(out, s, detail) {
  const c = s * 46,
    half = 11.1,
    z0 = -60,
    z1 = -37.4;
  const lo = c - half,
    hi = c + half;
  // Podium and the stair up from the block's roof.
  box(out, 'marble', lo, hi, 25.3, 35.5, z0, z1 + 9.2, MARBLE, false);
  stair(out, c - 6.8, c + 6.8, -18.6, 29.6, -28.4, 35.5, 32, detail === 3 ? 3 : Math.min(detail, 1));
  for (const k of [-1, 1]) {
    box(out, 'marble', c + k * 6.8, c + k * 10, 29.5, 33.4, -28.4, -18.6, MARBLE, false);
    // The column of Victory at the stair's foot.
    const x = c + k * 8.2,
      z = -20.8;
    box(out, 'trim', x - 1.1, x + 1.1, 33.4, 35, z - 1.1, z + 1.1, PALE, false);
    lathe(out, 'marble', [x, z], [[35, 0.75, 0.75], [35.6, 0.6, 0.6], [44.4, 0.5, 0.5], [45.2, 0.85, 0.85]], pick(detail, 4, 4, 8, 12), PALE);
    figure(out, 'bronze', [x, 45.2, z], 3.4, Math.max(detail, 1), BRONZE, 0.14);
    if (detail > 0) wings(out, 'bronze', [x, 47, z], 3, 0, BRONZE);
  }
  // Pavilion: corner piers, four columns to the side, a wall behind, the roof block over them.
  const pier = 3.6,
    y0 = 35.5,
    y1 = 53;
  for (const x of [lo, hi - pier]) for (const z of [z0, z1 - pier]) box(out, 'marble', x, x + pier, y0, y1, z, z + pier, MARBLE, false);
  box(out, 'marble', lo + 0.4, hi - 0.4, y0, y1, z0 + 0.2, z0 + 1.4, MARBLE, false);
  const F = facade([c, z0], [-1, 0]);
  if (detail > 0) flat(out, 'glass', F, -2.6, 2.6, y0 + 0.4, 46, 0.12, DARK);
  const inner = c - s * (half - 3);
  box(out, 'marble', inner - 0.6, inner + 0.6, y0, y1, z0 + pier, z0 + pier + 5, WARM, false);
  const side = c + s * (half - 1.6);
  for (let i = 0; i < 4; i++) {
    if (detail === 0 && i % 2) continue;
    column(out, side, z0 + pier + 1.6 + ((z1 - z0 - 2 * pier - 3.2) * i) / 3, y0, y1, detail === 0 ? 1.3 : 1, detail);
  }
  for (const u of [-3.4, 3.4]) if (detail > 0) column(out, c + u, z1 - 1.8, y0, y1, 1, detail);
  box(out, 'marble', lo, hi, y1, 63.2, z0, z1, MARBLE);
  const ring = [[lo, z1], [hi, z1], [hi, z0], [lo, z0]];
  for (const W of wallsOf(ring)) {
    if (detail === 0) break;
    fbox(out, 'trim', W, -0.9, W.length + 0.9, 56.2, 57.2, -0.3, 0.9, PALE, { bottom: true });
    fbox(out, 'trim', W, -1.3, W.length + 1.3, 63.6, 65, -1, 1.3, PALE, { bottom: true });
    if (detail < 2) continue;
    fbox(out, 'trim', W, -0.6, W.length + 0.6, 62.8, 63.7, -0.6, 0.6, PALE, { bottom: true });
    const m = detail === 3 ? Math.round(W.length / 1.1) : 0;
    for (let i = 0; i < m; i++) {
      const u = (W.length * (i + 0.5)) / m;
      fbox(out, 'trim', W, u - 0.25, u + 0.25, 63, 63.6, 0.5, 1.1, PALE, { bottom: true });
    }
    for (let i = 0; i < 4; i++) fbox(out, 'trim', W, (W.length * (i + 0.5)) / 4 - 1.6, (W.length * (i + 0.5)) / 4 + 1.6, 58.4, 61.8, 0, 0.18, WARM);
  }
  box(out, 'trim', lo - 1.3, hi + 1.3, 64.4, 65, z0 - 1.3, z1 + 1.3, PALE);
  const zc = (z0 + z1) / 2;
  const tiers = detail === 0 ? 2 : 4;
  for (let i = 0; i < tiers; i++) {
    const k = 1 + (i * 7.2) / tiers;
    box(out, 'trim', lo + k, hi - k, 65, 65 + (5 * (i + 1)) / tiers, z0 + k, z1 - k, PALE, false);
  }
  quadriga(out, c, 70, zc, detail);
  // The portico: four columns, architrave with its inscription, pediment.
  const p0 = c - 9.2,
    p1 = c + 9.2,
    zf = z1 + 8.6;
  for (let i = 0; i < 4; i++) column(out, p0 + 1.4 + ((p1 - p0 - 2.8) * i) / 3, zf - 1.4, y0, y1, 1.02, detail);
  box(out, 'marble', p0, p1, y1, 56.4, z1 - 0.2, zf, MARBLE);
  const P = facade([c, zf], [1, 0]);
  if (detail > 0) {
    for (const [G, l] of detail === 1 ? [[P, 18.4]] : [[P, 18.4], [facade([p1, zf], [0, -1]), 8.8], [facade([p0, z1 - 0.2], [0, 1]), 8.8]]) {
      const a = G === P ? -9.2 : 0;
      fbox(out, 'trim', G, a - (G === P ? 0.9 : 0), a + l + (G === P ? 0.9 : 0), 56, 56.9, -0.2, 0.9, PALE, { bottom: true });
    }
    if (detail > 1) {
      flat(out, 'plain', P, -7.6, 7.6, 54, 55.4, 0.05, WARM);
      const m = detail === 3 ? 13 : 7;
      for (let i = 0; i < m; i++) flat(out, 'glass', P, -6.6 + (13.2 * i) / (m - 1) - 0.28, -6.6 + (13.2 * i) / (m - 1) + 0.28, 54.3, 55.1, 0.09, BACK);
    }
  }
  gableRoof(out, 'trim', [c, z1 - 0.2], [c, zf + 0.6], 19, 56.8, 60.6, PALE, { overhang: 0.6, endSlot: 'marble', endColor: SHADE, ends: [false, true] });
  if (detail > 1) {
    for (const k of [-1, 1]) beam(out, 'trim', [c + k * 9.9, 57, zf + 0.9], [c, 60.7, zf + 0.9], 0.7, 0.6, PALE);
    for (const [u, h] of [[-5.4, 1.2], [-3.2, 1.9], [-1.1, 2.7], [1.1, 2.7], [3.2, 1.9], [5.4, 1.2]]) figure(out, 'trim', [c + u, 56.9, zf + 0.75], h, detail, PALE, 0.22);
    for (const u of [-9.8, 0, 9.8]) lathe(out, 'trim', [c + u, zf + 0.6], [[u ? 57.2 : 60.6, 0.6, 0.35], [u ? 58.8 : 62.4, 0.15, 0.1]], 6, PALE);
  }
}

function build(out, detail) {
  body(out, detail);
  forecourt(out, detail);
  mainStair(out, detail);
  altar(out, detail);
  colonnade(out, detail);
  for (const s of [-1, 1]) {
    block(out, s, detail);
    propylaeum(out, s, detail);
    if (detail > 0) for (const x of [37, 57]) lathe(out, 'bronze', [s * x, -6], [[29.6, 0.5, 0.5], [32.4, 0.4, 0.4], [32.5, 0.16, 0.16], [45, 0.1, 0.1]], 4, BRONZE);
  }
}

function skyline(out) {
  extrude(out, 'marble', BODY, -1.2, 25.5, MARBLE, { topSlot: 'trim', topColor: WARM });
  extrude(out, 'marble', FORE, -1.2, 6.5, MARBLE, { topSlot: 'trim', topColor: WARM });
  quad4(out, 'trim', [-18.9, 0.1, 71.2], [18.9, 0.1, 71.2], [18.9, 6.5, 41], [-18.9, 6.5, 41], PALE);
  extrude(out, 'marble', [[-17, 9], [-9, 13.2], [0, 15.2], [9, 13.2], [17, 9], [17, -11], [-17, -11]], 6.3, 19.2, SHADE);
  box(out, 'plain', -1.7, 1.7, 9.6, 16.6, 15, 15.6, GOLD);
  lathe(out, 'marble', [0, 0.2], [[19, 5.4, 7.6], [25.6, 4.6, 7], [36, 3.4, 5.8]], 6, PALE);
  box(out, 'bronze', -1.3, 1.3, 38.6, 43, -3.6, 3.4, PATINA);
  box(out, 'bronze', -1, 1, 43, 47.8, -1.2, 0.6, PATINA);
  box(out, 'bronze', -0.9, 0.9, 36, 38.8, -3.2, 2.8, PATINA, false);
  arcBox(out, 'marble', FRONT - 0.6, 131, 25.3, 37, 5, SHADE, { bottom: false });
  arcBox(out, 'marble', 125, 131, 37, 53, 5, BACK, { top: false, bottom: false });
  arcBox(out, 'marble', FRONT, 131, 53, 63.6, 5, MARBLE);
  for (let i = 0; i < 16; i++) {
    const x = -32.6 + (65.2 * i) / 15;
    lathe(out, 'marble', [x, arcZ(FRONT + 1.6, x)], [[37, 1, 1], [53, 1, 1]], 3, PALE, { capTop: false, rotation: Math.PI / 6 });
  }
  box(out, 'glass', -4.4, 4.4, 25.4, 66.8, -66, -60.4, ELEVATOR, false);
  for (const s of [-1, 1]) {
    const c = s * 46;
    box(out, 'marble', s * 36.6, s * 57, -1.2, 8, 13, 32.8, MARBLE, false);
    box(out, 'marble', s * 36.6, s * 57, -1.2, 13.5, -2.6, 13.2, MARBLE, false);
    box(out, 'marble', s * 36.4, s * 57.2, 25.3, 30.6, -28, -2.5, MARBLE, false);
    box(out, 'marble', c - 11.1, c + 11.1, 25.3, 35.5, -60, -28.2, MARBLE, false);
    box(out, 'marble', c - 11, c + 11, 35.5, 53, -60, -45, SHADE, false);
    for (const [x, z] of [[-9.6, -39], [9.6, -39], [-3.2, -39], [3.2, -39], [-7.9, -30.2], [-2.6, -30.2], [2.6, -30.2], [7.9, -30.2]])
      lathe(out, 'marble', [c + x, z], [[35.5, 1.25, 1.25], [53, 1.2, 1.2]], 3, PALE, { capTop: false });
    box(out, 'marble', c - 11.1, c + 11.1, 53, 63.4, -60, -37.4, MARBLE);
    box(out, 'trim', c - 12.4, c + 12.4, 63.4, 65, -61.3, -36.1, PALE);
    box(out, 'trim', c - 8, c + 8, 65, 67.6, -57, -40.4, PALE, false);
    box(out, 'trim', c - 5.4, c + 5.4, 67.6, 70, -54.4, -43, PALE, false);
    box(out, 'marble', c - 9.2, c + 9.2, 53, 56.8, -37.6, -28.8, MARBLE);
    gableRoof(out, 'trim', [c, -37.6], [c, -28.2], 19, 56.8, 60.6, PALE, { overhang: 0.4, endSlot: 'marble', endColor: SHADE, ends: [false, true] });
    box(out, 'bronze', c - 4, c + 4, 71.4, 74.4, -48.8, -45.4, BRONZE);
    box(out, 'bronze', c - 3.6, c + 3.6, 70, 71.4, -48, -46, BRONZE, false);
    lathe(out, 'bronze', [c, -51], [[70, 1.2, 1.2], [79, 0.5, 0.5]], 4, BRONZE);
    wings(out, 'bronze', [c, 76.4, -51], 8, 0, BRONZE);
    box(out, 'marble', s * 19.2, s * 23.6, -1.2, 9.2, 66.4, 71, PALE, false);
    lathe(out, 'bronze', [s * 21.4, 68.6], [[9.2, 1.9, 1.9], [16.4, 0.4, 0.4]], 4, GILT);
    lathe(out, 'bronze', [s * 20.4, 40.4], [[6.4, 1.2, 1.2], [38, 0.25, 0.25]], 3, BRONZE, { capTop: false });
    quad4(out, 'marble', [s > 0 ? 17 : -36, s > 0 ? 19.2 : 8, 5.8], [s > 0 ? 36 : -17, s > 0 ? 8 : 19.2, 5.8], [s > 0 ? 36 : -17, s > 0 ? 8 : 19.2, -11], [s > 0 ? 17 : -36, s > 0 ? 19.2 : 8, -11], PALE);
    if (s > 0) quad4(out, 'marble', [17, 6.3, 5.8], [36, 6.3, 5.8], [36, 8, 5.8], [17, 19.2, 5.8], MARBLE);
    else quad4(out, 'marble', [-36, 6.3, 5.8], [-17, 6.3, 5.8], [-17, 19.2, 5.8], [-36, 8, 5.8], MARBLE);
    for (const x of [38, 55.6]) lathe(out, 'trim', [s * x, 32], [[8, 2.6, 2.6], [19.8, 0.7, 0.7]], 3, PALE, { capTop: false });
  }
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['marble', 'trim', 'plain', 'glass', 'bronze'] });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
