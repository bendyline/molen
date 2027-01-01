/**
 * The Palace of Mafra: the 220 m west front with its two corner pavilions under bell-shaped stone
 * domes, the basilica between two open bell towers with the ribbed dome behind, the palace wings
 * plastered yellow between limestone strips, the two small cloisters beside the church, the library
 * wing, the convent round its great parterre court, and the Terreiro in front: the fan of pale paving
 * lines, the platform with its flights of steps and the rounded ramp of bands.
 *
 * Frame (footprint.json): +X east, +Z south, the front faces -X at x = -46. Y = 0 is the ground at the
 * front. Plan from the OpenStreetMap ways; levels solved from an open aerial photograph with a camera
 * fitted to that plan; ground levels from the Portuguese lidar survey (see reference-observations.json).
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.8, metallic: 0.05 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
};

const LIOZ = rgb('ece8e0'),
  PALE = rgb('f6f3ec'),
  WORN = rgb('cfc9be'),
  GREY = rgb('a8a49c'),
  BASE = rgb('c6c0b5');
const YELLOW = rgb('e0c06a'),
  OCHRE = rgb('d1a647');
const ROOF = rgb('8d8a8c'),
  BROWN = rgb('877a7b'),
  TERRACE = rgb('938d82'),
  RIDGE = rgb('7a7779'),
  COTTO = rgb('d08a62');
const GLASS = rgb('4b4a4a'),
  SASH = rgb('6e2f2b'),
  DARK = rgb('2f2b29'),
  DOOR = rgb('57302a'),
  BRONZE = rgb('6d6047'),
  GREEN_BRONZE = rgb('6f8f80');
const SETTS = rgb('8e9297'),
  RAY = rgb('e4d7bd'),
  STEP = rgb('dcd7cc');
const HEDGE = rgb('40592c'),
  LAWN = rgb('526c38'),
  YARD = rgb('877f62'),
  GRAVEL = rgb('cdbf9f');

const pick = (L, ...values) => values[L];
const AXIS = 3.6; // z of the church axis
const EAVE = 22.3,
  COPING = 24.2;
const DEEP = -4.6; // foundations: under the floor of the dry moats

const W = (x = -46, z = AXIS) => facade([x, z], [0, 1]); // looking east at a west front: +u south
const E = (x, z) => facade([x, z], [0, -1]);
const S = (x, z) => facade([x, z], [1, 0]);
const N = (x, z) => facade([x, z], [-1, 0]);

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A strip with its two sides, no back: pilasters. */
function strip(out, slot, F, a, b, y, Y, d, color, L, D = 0) {
  flat(out, slot, F, a, b, y, Y, d, color);
  if (L < 3) return;
  quad4(out, slot, F.P(a, y, D), F.P(a, y, d), F.P(a, Y, d), F.P(a, Y, D), color);
  quad4(out, slot, F.P(b, y, d), F.P(b, y, D), F.P(b, Y, D), F.P(b, Y, d), color);
}
/** A projecting course: front, top and underside. */
function course(out, F, a, b, y, Y, d, color = PALE, slot = 'stone') {
  flat(out, slot, F, a, b, y, Y, d, color);
  quad4(out, slot, F.P(a, Y, d), F.P(b, Y, d), F.P(b, Y, -0.2), F.P(a, Y, -0.2), color);
  quad4(out, slot, F.P(a, y, -0.1), F.P(b, y, -0.1), F.P(b, y, d), F.P(a, y, d), color);
}

const archPath = (u, half, low, spring, steps) => [
  [u - half, low],
  ...roundArch(half, steps).map(([a, y]) => [u + a, spring + y]),
  [u + half, low],
];
const pane = (out, slot, F, path, d, color) =>
  fan(
    out,
    slot,
    path
      .slice()
      .reverse()
      .map(([u, y]) => F.P(u, y, d)),
    color,
  );
/** Wall panel [a,b]x[y,Y] with one arched hole. */
function pierced(out, slot, F, [a, b], [y, Y], path, d, color) {
  const inner = path.slice(1, -1);
  const [l, low] = path[0],
    r = path.at(-1)[0];
  if (l > a) flat(out, slot, F, a, l, y, Y, d, color);
  if (b > r) flat(out, slot, F, r, b, y, Y, d, color);
  if (low > y + 0.01) flat(out, slot, F, l, r, y, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [u, h] = inner[i],
      [v, k] = inner[i + 1];
    if (v - u > 1e-4) quad4(out, slot, F.P(u, h, d), F.P(v, k, d), F.P(v, Y, d), F.P(u, Y, d), color);
  }
}
/** Reveal of an opening from depth d back to D (sill included). */
function reveal(out, slot, F, path, d, D, color) {
  for (let i = 0; i + 1 < path.length; i++)
    if (Math.hypot(path[i][0] - path[i + 1][0], path[i][1] - path[i + 1][1]) > 1e-4)
      quad4(out, slot, F.P(...path[i], d), F.P(...path[i], D), F.P(...path[i + 1], D), F.P(...path[i + 1], d), color);
  const a = path[0],
    b = path.at(-1);
  quad4(out, slot, F.P(...a, d), F.P(...b, d), F.P(...b, D), F.P(...a, D), color);
}

/** An ellipse standing on a facade, as a fan. */
function oval(out, slot, F, u, y, a, b, d, n, color) {
  fan(
    out,
    slot,
    Array.from({ length: n }, (_, i) => {
      const t = (i / n) * 2 * Math.PI;
      return F.P(u + a * Math.cos(t), y + b * Math.sin(t), d);
    }),
    color,
  );
}
/** A raised elliptical moulding; at the street level a pale oval just behind the glass, which stands at depth g. */
function ovalRing(out, F, u, y, a, b, w, d, D, n, color, g = d) {
  if (n < 8) return oval(out, 'stone', F, u, y, a + w, b + w, g - 0.06, n, color);
  const at = (i, k, dd) => {
    const t = (i / n) * 2 * Math.PI;
    return F.P(u + (a + k) * Math.cos(t), y + (b + k) * Math.sin(t), dd);
  };
  for (let i = 0; i < n; i++) {
    quad4(out, 'stone', at(i, 0, d), at(i, w, d), at(i + 1, w, d), at(i + 1, 0, d), color);
    quad4(out, 'stone', at(i, w, d), at(i, w, D), at(i + 1, w, D), at(i + 1, w, d), color);
  }
}

/**
 * A palace window: dark glass with red sashes in a limestone frame. tier 0 has a moulded frame, a hood and
 * a cross; tier 1 a flat frame and a cross; tier 2 a flat frame only.
 */
function win(out, F, u, y, Y, w, L, { tier = 1, head = 'flat', frame = 0.3, d = 0 } = {}) {
  const h = w / 2;
  if (L < 2) return flat(out, 'glass', F, u - h, u + h, y, Y, d + 0.12, GLASS);
  if (L === 2 && tier === 2) return flat(out, 'glass', F, u - h, u + h, y, Y, d + 0.08, GLASS);
  if (L === 2 || tier === 2) {
    flat(out, 'stone', F, u - h - frame, u + h + frame, y - frame, Y + frame * 1.3, d + 0.07, PALE);
    flat(out, 'glass', F, u - h, u + h, y, Y, d + 0.13, GLASS);
    if (tier === 0) hood(out, F, u, Y + frame, h + frame, head, d, L);
    return;
  }
  const t = tier === 0 ? 0.2 : 0.09;
  if (tier === 0) {
    flat(out, 'glass', F, u - h, u + h, y, Y, d + 0.03, GLASS);
    for (const [a, b, p, q] of [
      [u - h - frame, u - h, y - frame, Y + frame],
      [u + h, u + h + frame, y - frame, Y + frame],
      [u - h, u + h, y - frame, y],
      [u - h, u + h, Y, Y + frame],
    ])
      flat(out, 'stone', F, a, b, p, q, d + t, PALE);
    // inner reveal and outer cheeks
    for (const [a, p, b, q] of [
      [u - h, y, u - h, Y],
      [u - h, Y, u + h, Y],
      [u + h, Y, u + h, y],
      [u + h, y, u - h, y],
    ])
      quad4(out, 'stone', F.P(a, p, d + t), F.P(a, p, d), F.P(b, q, d), F.P(b, q, d + t), WORN);
    for (const [a, p, b, q] of [
      [u - h - frame, y - frame, u - h - frame, Y + frame],
      [u + h + frame, Y + frame, u + h + frame, y - frame],
    ])
      quad4(out, 'stone', F.P(a, p, d), F.P(a, p, d + t), F.P(b, q, d + t), F.P(b, q, d), PALE);
    hood(out, F, u, Y + frame, h + frame, head, d, L);
    fbox(out, 'stone', F, u - h - frame - 0.1, u + h + frame + 0.1, y - frame - 0.18, y - frame + 0.04, d, d + 0.36, PALE, { bottom: true });
  } else {
    flat(out, 'stone', F, u - h - frame, u + h + frame, y - frame, Y + frame * 1.3, d + 0.05, PALE);
    flat(out, 'glass', F, u - h, u + h, y, Y, d + 0.1, GLASS);
  }
  const k = d + (tier === 0 ? 0.1 : 0.15),
    m = y + (Y - y) * 0.66;
  if (tier === 0) flat(out, 'glass', F, u - 0.07, u + 0.07, y, Y, k, SASH);
  flat(out, 'glass', F, u - h, u + h, m - 0.08, m + 0.08, k, SASH);
}
/** The window's crown: a cornice, a low pediment or a segment. */
function hood(out, F, u, y, h, head, d, L) {
  const w = h + 0.22,
    t = d + 0.45;
  if (head === 'none') return;
  if (L > 2) fbox(out, 'stone', F, u - w, u + w, y + 0.12, y + 0.36, d, t, PALE, { bottom: true });
  else {
    flat(out, 'stone', F, u - w, u + w, y + 0.12, y + 0.36, t, PALE);
    quad4(out, 'stone', F.P(u - w, y + 0.36, t), F.P(u + w, y + 0.36, t), F.P(u + w, y + 0.36, d), F.P(u - w, y + 0.36, d), PALE);
  }
  if (head === 'flat') return;
  const rise = 0.72,
    n = L > 2 ? 6 : 3;
  if (L < 3) {
    const m = head === 'pediment' ? 0 : w * 0.5;
    fan(out, 'stone', [F.P(u - w, y + 0.36, t), F.P(u + w, y + 0.36, t), ...(m ? [F.P(u + m, y + 0.36 + rise, t), F.P(u - m, y + 0.36 + rise, t)] : [F.P(u, y + 0.36 + rise, t)])], PALE);
    return;
  }
  const top =
    head === 'pediment'
      ? [
          [-w, 0],
          [0, rise],
          [w, 0],
        ]
      : Array.from({ length: n + 1 }, (_, i) => [-w * Math.cos((Math.PI * i) / n), rise * Math.sin((Math.PI * i) / n)]);
  const y0 = y + 0.36;
  fan(
    out,
    'stone',
    top
      .slice()
      .reverse()
      .map(([a, r]) => F.P(u + a, y0 + r, t - 0.06)),
    PALE,
  );
  for (let i = 0; i + 1 < top.length; i++)
    quad4(out, 'stone', F.P(u + top[i][0], y0 + top[i][1], t - 0.06), F.P(u + top[i + 1][0], y0 + top[i + 1][1], t - 0.06), F.P(u + top[i + 1][0], y0 + top[i + 1][1], d), F.P(u + top[i][0], y0 + top[i][1], d), PALE);
}

/** The same wall plane looked at from behind: u and d change sign. */
const turned = (F) => ({ P: (u, y, d = 0) => F.P(-u, y, -d) });

/** A balustrade between solid posts; solid from afar. */
function balustrade(out, F, a, b, y, Y, d, L, { bay = 4.2, step = 0.95, color = PALE, depth = 0.36 } = {}) {
  if (L < 3) {
    flat(out, 'stone', F, a, b, y, Y, d, color);
    if (L < 2) return;
    quad4(out, 'stone', F.P(b, y, d - depth), F.P(a, y, d - depth), F.P(a, Y, d - depth), F.P(b, Y, d - depth), color);
    quad4(out, 'stone', F.P(a, Y, d), F.P(b, Y, d), F.P(b, Y, d - depth), F.P(a, Y, d - depth), color);
    return;
  }
  const n = Math.max(1, Math.round((b - a) / bay)),
    rear = turned(F);
  fbox(out, 'stone', F, a, b, y, y + 0.26, d - depth, d, color);
  fbox(out, 'stone', F, a, b, Y - 0.22, Y, d - depth, d + 0.05, color, { bottom: true });
  for (let i = 0; i <= n; i++) {
    const u = a + ((b - a) * i) / n,
      l = Math.max(a, u - 0.45),
      r = Math.min(b, u + 0.45);
    flat(out, 'stone', F, l, r, y + 0.24, Y - 0.2, d - 0.03, color);
    quad4(out, 'stone', F.P(r, y + 0.24, d - depth + 0.03), F.P(l, y + 0.24, d - depth + 0.03), F.P(l, Y - 0.2, d - depth + 0.03), F.P(r, Y - 0.2, d - depth + 0.03), color);
    if (i === n) break;
    const from = u + 0.45,
      to = a + ((b - a) * (i + 1)) / n - 0.45,
      m = Math.max(1, Math.floor((to - from) / step));
    for (let k = 0; k < m; k++) {
      const c = from + ((to - from) * (k + 0.5)) / m;
      flat(out, 'stone', F, c - 0.15, c + 0.15, y + 0.26, Y - 0.22, d - depth / 2, color);
      flat(out, 'stone', rear, -c - 0.15, -c + 0.15, y + 0.26, Y - 0.22, depth / 2 - d, color);
    }
  }
}

/** Baluster-shaped finial on a pedestal; `h` its height. */
function urn(out, [x, y, z], h, L, flame = false) {
  if (L < 2) return;
  const r = h * 0.17,
    n = L > 2 ? 6 : 4;
  if (L > 2) abox(out, 'stone', [x - r * 1.15, y, z - r * 1.15], [x + r * 1.15, y + h * 0.3, z + r * 1.15], PALE, { bottom: false });
  lathe(
    out,
    'stone',
    [x, z],
    (L > 2
      ? [
          [0.3, 0.48],
          [0.52, 1],
          [0.62, 0.95],
          [0.7, 0.4],
          [0.76, 0.75],
          [0.85, flame ? 0.6 : 0.3],
          [1, 0],
        ]
      : [
          [0, 0.9],
          [0.36, 0.5],
          [0.56, 1],
          [1, 0],
        ]
    ).map(([k, q]) => [y + h * k, r * q, r * q]),
    n,
    PALE,
  );
}
function statue(out, [x, y, z], h, L) {
  const r = h * 0.15,
    n = L > 2 ? 7 : 4;
  lathe(out, 'stone', [x, z], [[y, r * 1.2, r * 1.2], [y + h * 0.4, r, r], [y + h * 0.75, r * 1.15, r * 1.15], [y + h * 0.84, r * 0.4, r * 0.4], [y + h * 0.92, r * 0.52, r * 0.52], [y + h, r * 0.15, r * 0.15]], n, PALE);
}
/** Free or engaged column with base and capital. */
function column(out, [x, z], y, Y, r, L, color = PALE) {
  const n = pick(L, 4, 4, 5, 8);
  if (L < 3) return lathe(out, 'stone', [x, z], [[y, r, r], [Y, r, r]], n, color, { capTop: false });
  abox(out, 'stone', [x - r * 1.35, y, z - r * 1.35], [x + r * 1.35, y + r * 0.9, z + r * 1.35], color, { bottom: false });
  lathe(out, 'stone', [x, z], [[y + r * 0.9, r * 1.2, r * 1.2], [y + r * 1.4, r, r], [Y - r * 2.1, r * 0.86, r * 0.86], [Y - r * 0.5, r * 1.3, r * 1.3], [Y, r * 1.4, r * 1.4]], n, color, { capTop: false });
}
/** Pilaster with a plain base and capital. */
function pilaster(out, F, u, w, y, Y, d, L, color = PALE) {
  strip(out, 'stone', F, u - w / 2, u + w / 2, y, Y, d, color, L);
  if (L < 3) return;
  flat(out, 'stone', F, u - w / 2 - 0.12, u + w / 2 + 0.12, y, y + 1, d + 0.1, color);
  fbox(out, 'stone', F, u - w / 2 - 0.14, u + w / 2 + 0.14, Y - 1.05, Y, 0, d + 0.14, color, { bottom: true });
}

/** Hipped roof over a rectangle with its ridge along `axis`; `hips` are insets of the ridge's ends in half-widths. */
function hip(out, [x0, z0, x1, z1], y, Y, color, { axis = x1 - x0 > z1 - z0 ? 'x' : 'z', hips = [1, 1] } = {}) {
  const alongX = axis === 'x',
    half = (alongX ? z1 - z0 : x1 - x0) / 2,
    p = (a, b, h) => (alongX ? [a, h, b] : [b, h, a]);
  const [a0, a1, b0, b1] = alongX ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
  const m = (b0 + b1) / 2,
    r0 = a0 + half * hips[0],
    r1 = a1 - half * hips[1];
  const face = (...q) => {
    // turn every slope to the sky
    const [a, b, c] = q;
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    const o = up > 0 ? q : q.reverse();
    if (o.length === 4) quad4(out, 'roof', ...o, color);
    else tri(out, 'roof', ...o, color);
  };
  face(p(a0, b0, y), p(r0, m, Y), p(r1, m, Y), p(a1, b0, y));
  face(p(a1, b1, y), p(r1, m, Y), p(r0, m, Y), p(a0, b1, y));
  if (hips[0] > 0) face(p(a0, b1, y), p(r0, m, Y), p(a0, b0, y));
  if (hips[1] > 0) face(p(a1, b0, y), p(r1, m, Y), p(a1, b1, y));
}

// ---------------------------------------------------------------------------------- wings

const ROWS3 = [
  [1.1, 3.9, 1.5],
  [7.7, 10.7, 1.5],
  [14.6, 17.6, 1.5],
];
const ROWS4 = [
  [1.2, 3.8, 1.5],
  [6.3, 8.3, 1.5],
  [11.4, 14.2, 1.5],
  [17, 19.4, 1.5],
];
const FARROW = rgb('a08a55');
/** Yellow wall dressings between u0 and u1: strips, bands, parapet with ovals, and the window rows. */
function wing(out, F, u0, u1, strips, bays, rows, L, { tier = 1, heads = ['none', 'flat', 'flat'], band = 12.6 } = {}) {
  if (L === 0) return flat(out, 'stone', F, u0, u1, EAVE - 0.7, COPING, 0.3, PALE);
  if (L === 1) {
    for (const [y, Y] of rows) for (const [a, b] of runs(bays)) flat(out, 'glass', F, a - 0.9, b + 0.9, y, Y, 0.12, FARROW);
  } else for (const u of bays) rows.forEach(([y, Y, w], i) => win(out, F, u, y, Y, w, L, { tier, head: heads[i] ?? 'none' }));
  for (const u of strips) strip(out, 'stone', F, u - 0.65, u + 0.65, -0.4, EAVE - 0.7, 0.16, LIOZ, L);
  if (L > 1) {
    flat(out, 'stone', F, u0, u1, band - 0.22, band + 0.22, 0.14, PALE);
    flat(out, 'stone', F, u0, u1, -0.4, 0.6, 0.12, LIOZ);
  }
  if (L < 2) {
    flat(out, 'stone', F, u0, u1, EAVE - 0.75, EAVE, 0.5, PALE);
    flat(out, 'plaster', F, u0, u1, EAVE, COPING - 0.7, 0.02, YELLOW);
    flat(out, 'stone', F, u0, u1, COPING - 0.75, COPING, 0.18, PALE);
    return;
  }
  // cornice, the attic strip with its oval openings, coping
  course(out, F, u0, u1, EAVE - 0.75, EAVE, 0.55, PALE);
  flat(out, 'plaster', F, u0, u1, EAVE, COPING - 0.7, 0.02, YELLOW);
  fbox(out, 'stone', F, u0, u1, COPING - 0.75, COPING, -0.7, 0.18, PALE, { bottom: L > 2 });
  if (L < 3) return;
  for (const u of bays) oval(out, 'glass', F, u, EAVE + 0.62, 0.62, 0.36, 0.06, 6, DARK);
  if (tier === 0) for (const u of strips) fbox(out, 'stone', F, u - 0.35, u + 0.35, EAVE, COPING - 0.75, 0, 0.5, PALE);
}
/** Groups of evenly spaced bays as [first, last]. */
function runs(bays) {
  const out = [];
  for (const u of [...bays].sort((a, b) => a - b)) {
    const last = out.at(-1);
    if (last && u - last[1] < 6.5) last[1] = u;
    else out.push([u, u]);
  }
  return out;
}
const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);
const xz = ([x, , z]) => [x, z];

/** One half of the palace front, u measured from the church axis outward; s = -1 north, 1 south. */
function frontWing(out, L, s) {
  const F = W();
  const bays = [...spread(29.6, 47, 4), ...spread(48.6, 68.2, 5), ...spread(69.8, 86, 4)].map((u) => u * s);
  const u0 = s < 0 ? -86.4 : 26,
    u1 = s < 0 ? -26 : 86.4;
  const mid = 58.4 * s;
  const outer = bays.filter((u) => Math.abs(u) < 48 || Math.abs(u) > 69);
  wing(out, F, u0, u1, [28.7, 47.8, 69, 86.1].map((u) => u * s), outer, ROWS3, L, { tier: 0 });
  const inner = bays.filter((u) => Math.abs(u) > 48 && Math.abs(u) < 69);
  if (L === 1) for (const [y, Y] of ROWS3) flat(out, 'glass', F, mid - 9, mid + 9, y, Y, 0.12, FARROW);
  if (L > 1)
    inner.forEach((u, i) => {
      ROWS3.forEach(([y, Y, w], k) => {
        if (k === 0 && Math.abs(u - mid) < 5) return;
        win(out, F, u, y, k === 2 && i === 2 ? Y + 0.5 : Y, w, L, { tier: 0, head: k === 2 ? (i % 2 ? 'pediment' : 'segment') : k ? 'flat' : 'none' });
      });
    });
  // the raised middle: corbel table, balustrade between two urns, and the low block behind
  abox(out, 'stone', [-46.45, EAVE, AXIS + mid - 10.9], [-35.6, EAVE + 2.6, AXIS + mid + 10.9], LIOZ, { bottom: false });
  if (L < 1) return;
  hip(out, [-45.3, AXIS + mid - 10.3, -35.9, AXIS + mid + 10.3], EAVE + 2.65, EAVE + 3.9, BROWN);
  course(out, F, mid - 11.2, mid + 11.2, EAVE + 1.9, EAVE + 2.66, 1, PALE);
  if (L > 2)
    for (const u of spread(mid - 10.6, mid + 10.6, 14)) fbox(out, 'stone', F, u - 0.42, u + 0.42, EAVE + 0.35, EAVE + 1.9, 0.4, 0.92, PALE, { bottom: true });
  balustrade(out, F, mid - 10.6, mid + 10.6, EAVE + 2.6, EAVE + 4.1, 0.5, L);
  if (L < 2) return;
  for (const k of [-10.6, 10.6]) urn(out, F.P(mid + k, EAVE + 4.1, 0.3), 3.3, L);
  // the ground floor's portal: four columns, an entablature with a low pediment
  for (const k of [-3.6, -1.75, 1.75, 3.6]) column(out, xz(F.P(mid + k, 0, 1.3)), 0, 5.1, 0.36, L);
  fbox(out, 'stone', F, mid - 4.3, mid + 4.3, 5.1, 6.1, 0, 1.9, PALE, { bottom: true });
  flat(out, 'glass', F, mid - 1.15, mid + 1.15, 0.1, 4.4, 0.1, DOOR);
  for (const k of [-2.7, 2.7]) flat(out, 'glass', F, mid + k - 0.6, mid + k + 0.6, 1, 4, 0.1, GLASS);
  if (L < 3) return;
  tri(out, 'stone', F.P(mid - 2.4, 6.1, 1.9), F.P(mid + 2.4, 6.1, 1.9), F.P(mid, 7.2, 1.9), PALE);
  quad4(out, 'stone', F.P(mid - 2.4, 6.1, 1.9), F.P(mid, 7.2, 1.9), F.P(mid, 7.2, 0), F.P(mid - 2.4, 6.1, 0), PALE);
  quad4(out, 'stone', F.P(mid, 7.2, 1.9), F.P(mid + 2.4, 6.1, 1.9), F.P(mid + 2.4, 6.1, 0), F.P(mid, 7.2, 0), PALE);
}

/** Windows of a wall that looks into a court. */
function courtWall(out, F, len, n, rows, L, { tier = 2, strips = 0, y0 = 0 } = {}) {
  if (L < 1) return;
  if (L === 1) {
    flat(out, 'stone', F, 0, len, EAVE - 0.7, COPING, 0.15, PALE);
    for (const [y, Y] of rows) flat(out, 'glass', F, 1.5, len - 1.5, y, Y, 0.12, FARROW);
    return;
  }
  course(out, F, 0, len, EAVE - 0.7, EAVE, 0.45, PALE);
  fbox(out, 'stone', F, 0, len, COPING - 0.75, COPING, -0.6, 0.15, PALE);
  flat(out, 'plaster', F, 0, len, EAVE, COPING - 0.7, 0.02, YELLOW);
  const bays = spread(1.2, len - 1.2, n);
  for (const u of bays) for (const [y, Y, w] of rows) win(out, F, u, y, Y, w, L, { tier });
  for (let i = 0; i <= strips; i++) {
    const u = (len * i) / Math.max(1, strips);
    flat(out, 'stone', F, Math.max(0, u - 0.6), Math.min(len, u + 0.6), y0, EAVE - 0.7, 0.13, LIOZ);
  }
  flat(out, 'stone', F, 0, len, 12.3, 12.7, 0.12, PALE);
}

// ---------------------------------------------------------------------------------- massing

const COURT = [68.6, -27.3, 128, 32.5];
const LOW = [
  [71, 44.5, 130, 77],
  [71, -75.5, 130, -39.3],
];
const WELLS = [
  [74, 51, 88.7, 72.6],
  [110.3, 51.2, 125.6, 72],
  [72.5, -62, 87, -46.2],
  [109, -62.2, 123, -47],
];
const ring4 = ([x0, z0, x1, z1]) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

function palace(out, L) {
  // one ring: in at the church front, round the yards and small cloisters (open to the sky), out again
  const outline = [
    [-46, AXIS - 25.9],
    [-36.3, AXIS - 25.9],
    [-36.3, -34.6],
    [-27, -34.6],
    [-27, -74.8],
    [12.5, -74.8],
    [12.5, -34.6],
    [27, -34.6],
    [27, -74.8],
    [39, -74.8],
    [39, 78.2],
    [27, 78.2],
    [27, 41.2],
    [12.5, 41.2],
    [12.5, 78.2],
    [-27, 78.2],
    [-27, 41.2],
    [-36.3, 41.2],
    [-36.3, AXIS + 25.9],
    [-46, AXIS + 25.9],
    [-46, 95.6],
    [59.3, 95.6],
    [59.3, 87],
    [148.1, 87],
    [148.1, -85.6],
    [58, -85.6],
    [58, -92.4],
    [-46, -92.4],
  ];
  extrude(out, 'plaster', outline, DEEP, EAVE, YELLOW, {
    holes: L === 0 ? [ring4(COURT)] : [ring4(COURT), ...LOW.map(ring4)],
    topSlot: 'roof',
    topColor: ROOF,
  });
  frontWing(out, L, -1);
  frontWing(out, L, 1);
  sides(out, L);
  if (L < 1) return;
  for (const [i, r] of LOW.entries())
    extrude(out, 'plaster', ring4(r), 3, 20.9, YELLOW, { holes: WELLS.filter((w) => (w[1] > 0 ? 0 : 1) === i).map(ring4), topSlot: 'roof', topColor: BROWN });
  // roofs behind the parapets
  const y = COPING - 0.4,
    Y = EAVE + 3.1;
  for (const [r, axis, hips] of [
    [[-45.4, -35.5, -36.8, AXIS - 26], 'z', [0, 0]],
    [[-45.4, AXIS + 26, -36.8, 42.1], 'z', [0, 0]],
    [[-45.4, 41.8, -27.6, 95], 'z', [0, 0.5]],
    [[-45.4, -91.8, -27.6, -35.2], 'z', [0.5, 0]],
    [[-45.4, 78.8, 58.7, 95], 'x', [0.5, 0.6]],
    [[-45.4, -91.8, 57.4, -75.4], 'x', [0.5, 0.6]],
    [[13.1, 41.8, 26.4, 86], 'z', [0.8, 0]],
    [[13.1, -84, 26.4, -35.2], 'z', [0, 0.8]],
    [[39.6, -84.9, 68, 86.3], 'z', [0.4, 0.4]],
    [[50, 77.6, 147.5, 86.4], 'x', [0, 0.5]],
    [[50, -85, 147.5, -76.1], 'x', [0, 0.5]],
    [[130.6, -85, 147.5, 86.4], 'z', [0.6, 0.6]],
    [[60, 33.1, 138, 43.9], 'x', [0, 0]],
    [[60, -38.7, 138, -27.9], 'x', [0, 0]],
  ])
  {
    const top = r[2] - r[0] < 10 && axis === 'z' ? Y - 0.9 : Y;
    // the edges run a hand's breadth into the parapets, so that no gap is left under the slopes
    hip(out, [r[0] - 0.3, r[1] - 0.3, r[2] + 0.3, r[3] + 0.3], y, top, ROOF, { axis, hips });
    if (L < 2) continue;
    const m = axis === 'x' ? (r[1] + r[3]) / 2 : (r[0] + r[2]) / 2,
      h = (axis === 'x' ? r[3] - r[1] : r[2] - r[0]) / 2,
      [a, b] = axis === 'x' ? [r[0] + h * hips[0], r[2] - h * hips[1]] : [r[1] + h * hips[0], r[3] - h * hips[1]];
    const at = (t, e) => (axis === 'x' ? [t, top + 0.1, m + e] : [m - e, top + 0.1, t]);
    quad4(out, 'roof', at(a, 0.2), at(b, 0.2), at(b, -0.2), at(a, -0.2), RIDGE);
  }
  // plain copings where the roofs look down on the lower terraces and light wells
  const lower = [
    ...LOW.flatMap(([a, b, c, d]) => [
      [E(a, d), d - b],
      [W(c, b), d - b],
      [S(a, b), c - a],
      [N(c, d), c - a],
    ]),
    ...[
      [41.2, 78.2],
      [-74.8, -34.6],
    ].flatMap(([b, d]) => [
      [E(27, d), d - b],
      [W(39, b), d - b],
      [b > 0 ? N(39, d) : S(27, b), 12],
    ]),
    [E(58, -85.6), 6.8],
    [E(59.3, 95.6), 8.6],
  ];
  for (const [F, len] of lower) fbox(out, 'stone', F, 0, len, EAVE - 0.1, COPING - 0.2, -0.7, 0.12, PALE, { bottom: L > 2 });
  // the low block between the transverse wings and the library, with its light well
  for (const [z0, z1] of [
    [41.2, 78.2],
    [-74.8, -34.6],
  ])
    extrude(out, 'stone', ring4([27, z0, 39, z1]), DEEP, 12.4, LIOZ, {
      holes: L > 1 ? [ring4([29.4, (z0 + z1) / 2 - 7, 36.6, (z0 + z1) / 2 + 7])] : [],
      topSlot: 'roof',
      topColor: BROWN,
    });
  courts(out, L);
  rooftops(out, L);
}

/** The south, north and east walls of palace and convent. */
function sides(out, L) {
  const bays = (list) => list.flatMap(([a, b, n]) => spread(a, b, n));
  wing(out, S(12.2, 95.6), -47.2, 47, [-32.8, -10.3, 11.7, 33.7, 46.4], bays([[-46.6, -33.6, 3], [-32, -11, 5], [-9.6, 11, 5], [12.4, 33, 5], [34.4, 46.4, 3]]), ROWS3, L);
  wing(out, N(6, -92.4), -52, 43, [-51.4, -40, -20, 0, 20], bays([[-51, -40.6, 3], [-39.4, -20.6, 5], [-19.4, -0.6, 5], [0.6, 19.4, 5], [20.6, 41, 5]]), ROWS3, L);
  const conv = bays([
    [-44, -30, 3],
    [-28.6, -8.6, 5],
    [-6.6, 6.6, 3],
    [8.6, 28.6, 5],
    [30, 43.6, 3],
  ]);
  const strips = [-29.3, -7.6, 7.6, 29.3, 43.4];
  wing(out, S(103.7, 87), -44.4, 44.4, strips, conv, ROWS4, L, { band: 15.8, tier: L > 2 ? 1 : 2 });
  wing(out, N(103, -85.6), -45, 45, strips.map((u) => -u), conv, ROWS4, L, { band: 15.8, tier: L > 2 ? 1 : 2 });
  wing(out, E(148.1, 0.7), -86.3, 86.3, [-85.6, -69.6, -40, -34, -8.4, 8.4, 34, 40, 69.6, 85.6], bays([[-85, -70.4, 3], [-68.8, -40.8, 6], [-38.6, -35.4, 1], [-33.2, -9.2, 5], [9.2, 33.2, 5], [35.4, 38.6, 1], [40.8, 68.8, 6], [70.4, 85, 3]]), ROWS4, L, { band: 15.8, tier: L > 2 ? 1 : 2 });
  if (L < 1) return;
  // the east front's projecting centre: an arcade below, a crown above
  abox(out, 'stone', [140, DEEP, -4.9], [151.6, 26.2, 6.3], LIOZ, { bottom: false });
  const C = E(151.6, 0.7);
  course(out, C, -5.9, 5.9, 25.4, 26.25, 0.5);
  if (L < 2) return;
  for (const u of [-3.6, 0, 3.6]) {
    pane(out, 'glass', C, archPath(u, 1.25, 0.2, 3.9, L > 2 ? 6 : 3), 0.1, DARK);
    for (const [y, Y] of [
      [7, 9.4],
      [12, 15],
      [17.8, 20.8],
    ])
      win(out, C, u, y, Y, 1.5, L, { tier: 0, head: y > 15 ? 'segment' : 'flat' });
  }
  for (const u of [-5.2, -1.8, 1.8, 5.2]) pilaster(out, C, u, 0.7, 5.8, 25.2, 0.2, L);
  balustrade(out, C, -5.6, 5.6, 26.25, 27.7, 0.1, L);
  for (const z of [-4.4, 5.8]) urn(out, [151.2, 27.7, z], 3, L);
}

function courts(out, L) {
  // small cloisters: an arcade with a terrace round the garden, windows above on three sides
  for (const s of [1, -1]) {
    const zi = s > 0 ? 41.2 : -34.6,
      zo = s > 0 ? 78.2 : -74.8,
      lo = Math.min(zi, zo),
      hi = Math.max(zi, zo),
      T = 9.4;
    const g = s > 0 ? [-21.9, 46, 6.2, 73.4] : [-22.9, -66.2, 4.4, -39.3];
    extrude(out, 'stone', ring4([-27, lo, 12.5, hi]), DEEP, T, LIOZ, { holes: [ring4(g)], topSlot: 'plaster', topColor: COTTO });
    const rows = [
      [11.3, 12.9, 1.5],
      [14.6, 17.8, 1.6],
    ];
    for (const [F, len] of [
      [E(-27, hi), hi - lo],
      [W(12.5, lo), hi - lo],
      [s > 0 ? N(12.5, zo) : S(-27, zo), 39.5],
    ]) {
      courtWall(out, F, len, 9, rows, L, { tier: L > 2 ? 1 : 2, y0: T });
      if (L > 2) for (const u of spread(1.2, len - 1.2, 9)) flat(out, 'plaster', F, u - 0.75, u + 0.75, 18.9, 20.7, 0.05, OCHRE);
    }
    // the transverse wing's end towards the church
    courtWall(out, s > 0 ? N(27, zi) : S(12.5, zi), 14.5, 4, [[1.2, 4, 1.5], [7.6, 10.6, 1.5], [14.6, 17.6, 1.6]], L, { tier: L > 2 ? 1 : 2 });
    if (L > 1) cloister(out, g, T, L);
    garden(out, g, L);
  }
  // great court
  const [x0, z0, x1, z1] = COURT;
  const rows = [
    [1.4, 3.9, 1.4],
    [7.3, 9.8, 1.4],
    [15.2, 17.8, 1.4],
  ];
  courtWall(out, E(x0, z1), z1 - z0, 13, rows, L, { strips: 3 });
  courtWall(out, W(x1, z0), z1 - z0, 13, rows, L, { strips: 3 });
  courtWall(out, S(x0, z0), x1 - x0, 13, rows, L, { strips: 3 });
  courtWall(out, N(x1, z1), x1 - x0, 13, rows, L, { strips: 3 });
  parterre(out, L);
  // yards beside and behind the church
  abox(out, 'paving', [-36.3, -1.2, -34.6], [39, 0.1, 41.2], YARD, { bottom: false });
  // the few bushes behind the choir
  if (L > 1) for (const [x, z, q] of [[24.6, -29.5, 2.6], [34.4, -20, 1.8], [27.6, 36.6, 2.3]]) lathe(out, 'plaster', [x, z], [[0, q * 0.6, q * 0.6], [q * 0.9, q, q], [q * 1.7, q * 0.62, q * 0.62], [q * 2.1, 0, 0]], L > 2 ? 9 : 5, HEDGE);
  courtWall(out, W(39, -34.6), 75.8, 15, [[1.5, 4.6, 1.5], [8, 10.4, 1.5], [15, 17.6, 1.5]], L, { strips: 3 });
  for (const [z, len] of [[41.2, 11.5], [-23.1, 11.5]]) courtWall(out, E(-36.3, z), len, 3, [[2, 4.8, 1.5], [8, 11, 1.5], [15, 18, 1.5]], L, { strips: 1 });
  for (const w of WELLS) {
    abox(out, 'paving', [w[0], 2.6, w[1]], [w[2], 3.2, w[3]], TERRACE, { bottom: false });
    if (L < 2) continue;
    const [a, b, c, d] = w;
    for (const [F, len] of [
      [E(a, d), d - b],
      [W(c, b), d - b],
      [S(a, b), c - a],
      [N(c, d), c - a],
    ]) {
      for (const u of spread(1, len - 1, L > 2 ? 4 : 3)) for (const [y, Y] of L > 2 ? [[6, 8.6], [11.6, 14.2], [16.4, 18.8]] : [[15.8, 19]]) win(out, F, u, y, Y, 1.4, L, { tier: 2 });
      fbox(out, 'stone', F, 0, len, 20.8, 21.6, -0.5, 0.1, PALE);
    }
  }
}

/** Seven round arches a side with columns in front, the walk behind in shadow, a balustrade on top. */
function cloister(out, [x0, z0, x1, z1], T, L) {
  for (const [F, len] of [
    [E(x0, z1), z1 - z0],
    [W(x1, z0), z1 - z0],
    [S(x0, z0), x1 - x0],
    [N(x1, z1), x1 - x0],
  ]) {
    const n = 7,
      w = len / n;
    for (let i = 0; i < n; i++) {
      const u = w * (i + 0.5);
      pane(out, 'glass', F, archPath(u, w / 2 - 0.62, 0.3, 5.3, L > 2 ? 6 : 3), 0.06, rgb('5b5348'));
      if (L < 3) continue;
      halfRing(out, F, u, 5.3, w / 2 - 0.62, 0.3, 0.16, 6);
      if (i) column(out, xz(F.P(w * i, 0, 0.62)), 0.3, 8.1, 0.38, 2);
    }
    fbox(out, 'stone', F, 0, len, 8.1, T, 0, 1.15, PALE, { bottom: true });
    balustrade(out, F, 0.6, len - 0.6, T, T + 1.25, 1.05, 2);
  }
}
function halfRing(out, F, u, y, r, w, d, n) {
  const a = roundArch(r, n),
    b = roundArch(r + w, n);
  for (let i = 0; i < n; i++)
    quad4(out, 'stone', F.P(u + a[i][0], y + a[i][1], d), F.P(u + a[i + 1][0], y + a[i + 1][1], d), F.P(u + b[i + 1][0], y + b[i + 1][1], d), F.P(u + b[i][0], y + b[i][1], d), PALE);
}

/** A lawn bed inside a low clipped hedge. */
function bed(out, ring, L) {
  const c = ring.reduce(([a, b], [x, z]) => [a + x / ring.length, b + z / ring.length], [0, 0]);
  if (L < 3) return extrude(out, 'plaster', ring, -0.2, 0.5, HEDGE, { topColor: LAWN });
  extrude(out, 'plaster', ring, -0.2, 0.75, HEDGE);
  fan(out, 'plaster', ring.map(([x, z]) => [c[0] + (x - c[0]) * 0.86, 0.78, c[1] + (z - c[1]) * 0.86]).reverse(), LAWN);
}
/** A small cloister's garden: eight three-sided beds, paths like the spokes of a wheel (plan: OpenStreetMap, orthophoto 2018). */
function garden(out, [x0, z0, x1, z1], L) {
  abox(out, 'paving', [x0, -1.2, z0], [x1, 0.12, z1], GRAVEL, { bottom: false });
  const cx = (x0 + x1) / 2 - 0.6,
    cz = (z0 + z1) / 2 + 0.2,
    turn = [[1, 0, 0, 1], [0, -1, 1, 0], [-1, 0, 0, -1], [0, 1, -1, 0]];
  for (const [a, b, c, d] of turn)
    for (const m of [1, -1]) {
      const p = [[1, 2.6], [1, 10.4], [8.7, 10.4]].map(([u, v]) => [u * m, v]).map(([u, v]) => [cx + a * u + b * v, cz + c * u + d * v]);
      bed(out, m > 0 ? p : p.reverse(), L);
    }
  if (L > 1) lathe(out, 'plaster', [cx, cz], [[0.1, 1, 1], [0.8, 0.9, 0.9], [1.3, 0, 0]], L > 2 ? 12 : 6, HEDGE);
}
/** The great court: eight lawns cut by the cross and the diagonal paths, round a broad round basin. */
function parterre(out, L) {
  const [x0, z0, x1, z1] = COURT;
  abox(out, 'paving', [x0, -1.2, z0], [x1, 0.1, z1], GRAVEL, { bottom: false });
  const cx = 97.5,
    cz = 2.2,
    n = L > 2 ? 32 : 14;
  if (L > 1) {
    lathe(out, 'stone', [cx, cz], [[0.1, 6.3, 6.3], [0.95, 6.3, 6.3], [0.96, 5.7, 5.7], [0.7, 5.7, 5.7]], n, PALE, { capTop: false });
    fan(out, 'glass', Array.from({ length: n }, (_, i) => [cx + 5.72 * Math.cos((-i / n) * 2 * Math.PI), 0.78, cz + 5.72 * Math.sin((-i / n) * 2 * Math.PI)]), rgb('56604f'));
  } else fan(out, 'paving', Array.from({ length: 8 }, (_, i) => [cx + 5.7 * Math.cos((-i / 8) * 2 * Math.PI), 0.4, cz + 5.7 * Math.sin((-i / 8) * 2 * Math.PI)]), rgb('56604f'));
  for (const s of [1, -1])
    for (const m of [1, -1]) {
      const turn = (list, flip) => {
        const q = list.map(([u, v]) => [cx + s * u, cz + s * m * v]);
        return flip ? q.reverse() : q;
      };
      bed(out, turn([[1.5, 10.6], [1.5, 24.6], [22.4, 24.6], [6, 8.2]], m < 0), L);
      bed(out, turn([[8.4, 6], [24.4, 21.8], [24.4, 1.6], [11, 1.6]], m < 0), L);
      // a small round bed where the diagonal path widens
      if (L > 1) lathe(out, 'plaster', [cx + s * 13.6, cz + s * m * 13.8], [[0.1, 1.7, 1.7], [0.8, 1.6, 1.6], [1, 0, 0]], L > 2 ? 10 : 6, HEDGE);
    }
}

/** Chimney towers, lanterns, dormers and raised blocks on the roofs. */
function rooftops(out, L) {
  // the two great kitchen chimneys on the north side
  for (const z of [-45, -66.8]) {
    abox(out, 'plaster', [64.8, 20.5, z - 2.5], [68.8, 32.4, z + 2.5], YELLOW, { bottom: false });
    abox(out, 'stone', [64.3, 32.4, z - 3], [69.3, 33, z + 3], PALE);
    lathe(out, 'stone', [66.8, z], [[33, 3.2, 3.8], [33.9, 2.4, 3], [34, 2.6, 3.2], [35, 2.6, 3.2], [35.1, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
    if (L > 2) for (const F of [W(64.8, z), E(68.8, z)]) for (const u of [-1.6, -0.55, 0.55, 1.6]) flat(out, 'glass', F, u - 0.2, u + 0.2, 31.1, 31.9, 0.06, DARK);
  }
  for (const s of [-1, 1]) {
    // raised pavilion in the middle of the convent's long sides
    const z = s > 0 ? 81.6 : -80.2,
      x = 103.6,
      e = 5.6;
    abox(out, 'plaster', [x - 7.6, 20, z - e], [x + 7.6, 26.6, z + e], YELLOW, { bottom: false });
    abox(out, 'stone', [x - 8, 26.6, z - e - 0.4], [x + 8, 27.4, z + e + 0.4], PALE);
    hip(out, [x - 7.4, z - e + 0.2, x + 7.4, z + e - 0.2], 27.45, 28.8, ROOF);
    if (L < 2) continue;
    const F = s > 0 ? S(x, z + e) : N(x, z - e);
    balustrade(out, F, -7.8, 7.8, 27.4, 28.7, 0.2, L);
    for (const u of [-7.4, 7.4]) urn(out, F.P(u, 28.7, 0), 2.8, L);
    for (const G of [F, s > 0 ? N(x, z - e) : S(x, z + e)]) for (const u of [-4.6, 0, 4.6]) win(out, G, u, 23.4, 25.4, 1.4, L, { tier: 1 });
    // little domed lanterns over the stairs of the south range, tall narrow chimneys to the north
    for (const k of [0, 1]) {
      const c = [s > 0 ? 95.6 + k * 8.6 : 92 + 8.4 * k, s > 0 ? 56 : -65];
      if (s > 0) {
        abox(out, 'stone', [c[0] - 1.9, 20.5, c[1] - 1.9], [c[0] + 1.9, 25, c[1] + 1.9], LIOZ, { bottom: false });
        lathe(out, 'stone', c, [[25, 3, 3], [25.4, 3, 3], [25.6, 2.5, 2.5], [26.8, 2.1, 2.1], [27.7, 1, 1], [28, 0.4, 0.4], [29, 0, 0]], L > 2 ? 8 : 4, PALE, { rotation: L > 2 ? Math.PI / 8 : Math.PI / 4, capBottom: true });
        for (const G of [W(c[0] - 1.9, c[1]), E(c[0] + 1.9, c[1]), S(c[0], c[1] + 1.9), N(c[0], c[1] - 1.9)]) pane(out, 'glass', G, archPath(0, 0.8, 22, 23.4, L > 2 ? 5 : 2), 0.06, GLASS);
      } else {
        abox(out, 'plaster', [c[0] - 0.9, 20.5, c[1] - 1.6], [c[0] + 0.9, 28.6, c[1] + 1.6], YELLOW, { bottom: false });
        abox(out, 'stone', [c[0] - 1.2, 28.6, c[1] - 1.9], [c[0] + 1.2, 29.4, c[1] + 1.9], PALE);
      }
    }
    // dormer lantern on the side wing next to the corner pavilion
    const d = [-25.5, s > 0 ? 88 : -84.4];
    abox(out, 'stone', [d[0] - 1.5, 24.4, d[1] - 1.3], [d[0] + 1.5, 28.6, d[1] + 1.3], LIOZ, { bottom: false });
    lathe(out, 'stone', d, [[28.6, 2.35, 2.1], [28.9, 2.35, 2.1], [29, 2, 1.8], [29.7, 1.6, 1.4], [30.1, 0.7, 0.6], [31, 0, 0]], L > 2 ? 8 : 4, PALE, { rotation: L > 2 ? Math.PI / 8 : Math.PI / 4, capBottom: true });
    for (const G of [W(d[0] - 1.5, d[1]), S(d[0], d[1] + 1.3), E(d[0] + 1.5, d[1]), N(d[0], d[1] - 1.3)]) pane(out, 'glass', G, archPath(0, 0.7, 26.4, 27.4, L > 2 ? 5 : 2), 0.06, GLASS);
    // raised heads of the stairs where the east range meets the cross ranges and the corners
    for (const [x, z, X, Z] of s > 0 ? [[125.4, 40.4, 138, 46], [135, 78.6, 147.6, 86.4]] : [[123.8, -47.4, 137, -42], [135, -85, 147.4, -78]]) {
      abox(out, 'plaster', [x, 21, z], [X, 27, Z], YELLOW, { bottom: false });
      abox(out, 'stone', [x - 0.35, 27, z - 0.35], [X + 0.35, 27.8, Z + 0.35], PALE);
      abox(out, 'roof', [x + 0.4, 27.7, z + 0.4], [X - 0.4, 27.95, Z - 0.4], ROOF, { bottom: false });
    }
    // a glazed dome over each end of the long corridor
    if (L > 2) {
      const c = [64.4, s > 0 ? 38 : -31.6];
      lathe(out, 'stone', c, [[24, 3.1, 3.1], [26.5, 3.1, 3.1], [26.55, 2.75, 2.75]], 14, PALE);
      lathe(out, 'glass', c, [[26.5, 2.7, 2.7], [27.5, 2.2, 2.2], [28.2, 1.2, 1.2], [28.5, 0, 0]], 14, rgb('8f979b'));
    }
  }
  if (L > 2) abox(out, 'stone', [-3.4, 24, -86.6], [-0.2, 27.2, -81.8], PALE, { bottom: false });
}

// ---------------------------------------------------------------------------------- corner pavilions

/** Square section with a slightly projecting middle on each side; half-width h, projection p. */
function plan(c, y, h, p, w = 0.36) {
  // walked along each side with the outside on the right hand's far side, as wallFace() wants it
  const q = [];
  for (const [ax, az] of [
    [1, 0],
    [0, -1],
    [-1, 0],
    [0, 1],
  ]) {
    const nx = -az,
      nz = ax;
    for (const [t, d] of [
      [-1, 0],
      [-w, 0],
      [-w, p],
      [w, p],
      [w, 0],
    ])
      q.push([c[0] + ax * t * h + nx * (h + d), y, c[1] + az * t * h + nz * (h + d)]);
  }
  return q;
}
/** Skin over a stack of matching rings. */
function skin(out, slot, rings, colors) {
  for (let j = 0; j + 1 < rings.length; j++) {
    const a = rings[j],
      b = rings[j + 1],
      n = a.length;
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      if (Math.hypot(a[i][0] - a[k][0], a[i][2] - a[k][2]) < 1e-3 && Math.hypot(b[i][0] - b[k][0], b[i][2] - b[k][2]) < 1e-3) continue;
      quad4(out, slot, a[i], a[k], b[k], b[i], colors[j % colors.length]);
    }
  }
}

const BELL = [
  [28.3, 11.15],
  [28.75, 10.2],
  [29.25, 9.5],
  [29.75, 9],
  [30, 8.75],
  [31.9, 8.7],
  [32.05, 9],
  [33.2, 8.85],
  [34.3, 8.35],
  [35.2, 7.6],
  [36, 6.55],
  [36.7, 5.3],
  [37.4, 4],
  [38.1, 2.95],
  [38.9, 2.2],
  [39.9, 1.62],
  [41.6, 1.15],
];

function pavilion(out, L, s) {
  const c = [s > 0 ? -47.3 : -49.3, s > 0 ? 102.1 : -95.7],
    H = 12.1;
  const box = (y, Y, h, color, bottom = false) => abox(out, 'stone', [c[0] - h, y, c[1] - h], [c[0] + h, Y, c[1] + h], color, { bottom });
  const foot = (y, h) => [
    [c[0] - h, y, c[1] + h],
    [c[0] + h, y, c[1] + h],
    [c[0] + h, y, c[1] - h],
    [c[0] - h, y, c[1] - h],
  ];
  // battered base out of the dry moat, two storeys, cornices, attic
  skin(out, 'stone', [foot(DEEP, 13.3), foot(6.1, 12.35)], [BASE]);
  if (L > 0) box(6.1, 6.9, 12.75, WORN, L > 1);
  box(L > 0 ? 6.9 : 6.1, L > 0 ? 24.5 : 25.1, H, LIOZ);
  if (L > 0) box(13.2, 13.95, 12.7, WORN, L > 1);
  if (L > 0) box(24.3, 25.1, 13, WORN, L > 1);
  box(25, 28, 11.2, LIOZ);
  if (L > 0) box(28, 28.35, 11.55, WORN, L > 1);
  const faces = [W(c[0] - H, c[1]), S(c[0], c[1] + H), E(c[0] + H, c[1]), N(c[0], c[1] - H)];
  // concave skirt, a band with three oval windows a side, the bell and its neck
  const profile = L > 2 ? BELL : BELL.filter((_, i) => (L > 1 ? [0, 2, 4, 5, 7, 8, 10, 12, 14, 16] : L ? [0, 4, 7, 9, 12, 14, 16] : [0, 4, 9, 13, 16]).includes(i));
  const tone = profile.map(([y]) => (y < 29.5 ? GREY : y < 31.95 ? LIOZ : y < 33 ? WORN : y < 36.3 ? GREY : LIOZ));
  skin(out, 'stone', profile.map(([y, h]) => (L > 1 ? plan(c, y, h, Math.min(0.32, h * 0.12), 0.34) : foot(y, h))), tone);
  if (L < 1) {
    lathe(out, 'stone', c, [[41.6, 1.7, 1.7], [47.6, 0, 0]], 4, PALE);
    return;
  }
  faces.forEach((F, i) => {
    // the wing hides part of the inner and the rear side
    const inner = (s > 0 && i === 3) || (s < 0 && i === 1),
      rear = i === 2;
    const shown = (u) => (inner ? (i === 3 ? u > -1.4 : u < 1.4) : rear ? (s > 0 ? u < 6.8 : u > -4.4) : true);
    if (L === 1) {
      for (const u of [-7.6, 0, 7.6].filter(shown))
        for (const [y, Y] of [
          [7.9, 12],
          [15.6, 20.4],
          [1.6, 4.6],
        ])
          flat(out, 'glass', F, u - 0.95, u + 0.95, y, Y, y < 5 ? 0.95 : 0.12, GLASS);
      return;
    }
    const [a, b] = inner ? (i === 3 ? [-1.6, 12.6] : [-12.6, 1.6]) : [-12.6, 12.6];
    balustrade(out, F, a, b, 25.1, 26.6, 0.55, L);
    for (const u of [-7.6, 0, 7.6].filter(shown)) {
      const mid = u === 0;
      win(out, F, u, 15.6, mid ? 19.9 : 19.3, 1.8, L, { tier: 0, head: mid ? 'segment' : 'pediment', frame: 0.42 });
      win(out, F, u, 8.4, 11.3, 1.8, L, { tier: 0, head: 'flat', frame: 0.38 });
      flat(out, 'glass', F, u - 0.7, u + 0.7, 23.4, 24, 0.07, SASH);
      if (L > 2) balustrade(out, F, u - 1.7, u + 1.7, 13.95, 15.05, 0.75, 3, { bay: 9, step: 0.6, depth: 0.25 });
      // barred windows of the battered storey, and of the floor in the moat
      fbox(out, 'stone', F, u - 1.25, u + 1.25, 1.1, 5, -0.2, 0.86, WORN);
      flat(out, 'glass', F, u - 0.85, u + 0.85, 1.5, 4.6, 0.92, GLASS);
      if (L < 3) continue;
      flat(out, 'glass', F, u - 0.8, u + 0.8, -2.6, -1, 1.12, DARK);
      // attic: a barred window in the middle, blank tablets beside it
      fbox(out, 'stone', F, u - 1.3, u + 1.3, 26.75, 27.75, -0.9, -0.78, PALE);
      flat(out, mid ? 'glass' : 'stone', F, u - 0.85, u + 0.85, 26.95, 27.55, -0.72, mid ? SASH : GREY);
    }
    for (const u of [-11.4, -5, -3.4, 3.4, 5, 11.4].filter(shown)) {
      pilaster(out, F, u, 1.15, 6.9, 13.2, 0.22, L, LIOZ);
      pilaster(out, F, u, 1.15, 13.95, 23, 0.3, L, PALE);
    }
    flat(out, 'stone', F, -12.1, 12.1, 23, 23.25, 0.36, PALE);
    const back = (h) => facade([c[0] + F.normal[0] * h, c[1] + F.normal[1] * h], F.along);
    const G = back(8.75);
    for (const u of [-5.6, 0, 5.6]) {
      const d = u ? 0.02 : 0.34,
        n = L > 2 ? 12 : 6;
      ovalRing(out, G, u, 30.95, 0.95, 0.75, 0.42, d + 0.42, d - 0.4, n, PALE, d + 0.1);
      oval(out, 'glass', G, u, 30.95, 1, 0.8, d + 0.1, n, GLASS);
      if (L < 3) continue;
      flat(out, 'stone', G, u - 0.05, u + 0.05, 30.2, 31.7, d + 0.12, PALE);
      flat(out, 'stone', G, u - 0.9, u + 0.9, 30.9, 31, d + 0.12, PALE);
    }
    if (L < 3) return;
    // small round lights in the bell and the neck
    ovalRing(out, back(4.75), 0, 37.3, 0.45, 0.6, 0.2, 0.3, -0.6, 8, PALE);
    oval(out, 'glass', back(4.75), 0, 37.3, 0.47, 0.62, 0.2, 8, DARK);
    ovalRing(out, back(1.5), 0, 40.4, 0.3, 0.34, 0.2, 0.32, -0.2, 8, PALE);
    oval(out, 'glass', back(1.5), 0, 40.4, 0.32, 0.36, 0.2, 8, DARK);
  });
  const cap = [
    [41.6, 1.3],
    [41.9, 1.35],
    [42.4, 1.9],
    [42.75, 1.95],
    [42.9, 1.5],
    [43.5, 1.05],
    [43.6, 0.8],
  ].map(([y, h]) => foot(y, h));
  skin(out, 'stone', L > 1 ? cap : [cap[0], cap[3], cap[6]], [PALE]);
  lathe(out, 'stone', c, L > 1 ? [[43.6, 0.75, 0.75], [43.9, 0.5, 0.5], [44.6, 0.72, 0.72], [45.1, 0.55, 0.55], [45.5, 0.28, 0.28], [47.6, 0, 0]] : [[43.6, 0.75, 0.75], [47.6, 0, 0]], L > 2 ? 10 : 4, PALE);
}

/** The dry moat round a corner pavilion: floor, retaining walls and their parapet. */
function moat(out, L, s) {
  const x0 = -68,
    x1 = -31.2,
    zi = s > 0 ? 83.7 : -76.7,
    zo = s > 0 ? 120 : -113.6;
  const lo = Math.min(zi, zo),
    hi = Math.max(zi, zo),
    back = s > 0 ? 95.6 : -92.4;
  quad4(out, 'paving', [x0, -3.9, hi], [x1, -3.9, hi], [x1, -3.9, lo], [x0, -3.9, lo], SETTS);
  if (L < 1) return;
  const T = 0.45;
  // facade planes face into the moat; the wall stands behind them
  const wall = (F, a, b) => {
    fbox(out, 'stone', F, a, b, DEEP, 0.95, -T, 0, WORN);
    if (L > 2) fbox(out, 'stone', F, a, b, 0.95, 1.1, -T - 0.08, 0.08, LIOZ);
  };
  wall(E(x0, hi), -T, hi - lo + T);
  const [a, b] = s > 0 ? [back, hi] : [lo, back];
  wall(W(x1, a), 0, b - a);
  if (s > 0) {
    wall(N(x1, hi), 0, x1 - x0);
    wall(S(x0, lo), 0, -46 - x0);
  } else {
    wall(S(x0, lo), 0, x1 - x0);
    wall(N(-46, hi), 0, -46 - x0);
  }
}

// ---------------------------------------------------------------------------------- basilica

const FLOOR = 3.6;
function churchFront(out, L) {
  const F = W(-46);
  // the block behind the front
  abox(out, 'stone', [L ? -43.7 : -46, DEEP, AXIS - 26.1], [-34.8, 25, AXIS + 26.1], LIOZ, { bottom: false });
  // pediment
  tri(out, 'stone', F.P(-12.9, 25, 0.35), F.P(12.9, 25, 0.35), F.P(0, 31, 0.35), LIOZ);
  tri(out, 'stone', F.P(13.7, 25, -9), F.P(-13.7, 25, -9), F.P(0, 31.7, -9), LIOZ);
  for (const s of [-1, 1]) {
    const a = [s * 13.7, 25],
      b = [0, 31.7],
      i = [a[0] - s * 1.7, 25],
      j = [0, 30.85];
    const face = (color, ...q) => quad4(out, 'stone', ...(s > 0 ? q : q.reverse()), color);
    face(WORN, F.P(...a, 1.2), F.P(...a, -9), F.P(...b, -9), F.P(...b, 1.2)); // roof of the gable
    if (L < 2) continue;
    face(PALE, F.P(...i, 1.2), F.P(...a, 1.2), F.P(...b, 1.2), F.P(...j, 1.2));
    face(WORN, F.P(...i, 0.35), F.P(...i, 1.2), F.P(...j, 1.2), F.P(...j, 0.35));
  }
  if (L < 1) {
    for (const u of [-21, -9.55, 0, 9.55, 21]) {
      flat(out, 'glass', F, u - 1.4, u + 1.4, 4, 12.4, 0.12, DARK);
      flat(out, 'glass', F, u - 1.1, u + 1.1, 16, 20.6, 0.12, GLASS);
    }
    return;
  }
  const steps = pick(L, 2, 2, 4, 8);
  // lower storey: three arches of the porch, two through the towers, two square doors between
  const cuts = [
    [-26.1, -16.6, -21, 1.5, 13],
    [-13.2, -6.2, -9.55, 1.6, 13],
    [-3.2, 3.2, 0, 1.65, 13.1],
    [6.2, 13.2, 9.55, 1.6, 13],
    [16.6, 26.1, 21, 1.5, 13],
  ];
  const lower = [-0.8, 14.4];
  for (const [a, b, u, half, top] of cuts) {
    const tower = Math.abs(u) > 20,
      sill = tower ? 5.2 : FLOOR;
    const path = archPath(u, half, sill, top - half, steps);
    pierced(out, 'stone', F, [a, b], lower, path, 0, LIOZ);
    reveal(out, 'stone', F, path, 0, -2.2, WORN);
    pane(out, 'glass', F, path, -2.2, tower ? rgb('4a443c') : DARK);
    if (L < 3) continue;
    halfRing(out, F, u, top - half, half, 0.5, 0.14, steps);
    for (const k of [-1, 1]) flat(out, 'stone', F, u + k * (half + 0.25) - 0.25, u + k * (half + 0.25) + 0.25, sill, top - half, 0.14, PALE);
    if (!tower) for (const k of [-0.9, -0.3, 0.3, 0.9]) flat(out, 'glass', F, u + k - 0.05, u + k + 0.05, FLOOR, 10.4, -1.2, rgb('191817')); // iron gates
  }
  for (const [a, b] of [
    [-16.6, -13.2],
    [-6.2, -3.2],
    [3.2, 6.2],
    [13.2, 16.6],
  ])
    flat(out, 'stone', F, a, b, ...lower, 0, LIOZ);
  flat(out, 'stone', F, -26.1, 26.1, 14.4, 25, 0, LIOZ);
  flat(out, 'stone', N(-46, AXIS - 26.1), -2.3, 0, DEEP, 25, 0, LIOZ);
  flat(out, 'stone', S(-46, AXIS + 26.1), 0, 2.3, DEEP, 25, 0, LIOZ);
  quad4(out, 'stone', F.P(-26.1, 25, 0), F.P(26.1, 25, 0), F.P(26.1, 25, -2.4), F.P(-26.1, 25, -2.4), WORN);
  for (const u of [-4.75, 4.75]) {
    flat(out, 'glass', F, u - 1.05, u + 1.05, FLOOR, 9.9, 0.08, DARK);
    if (L < 2) continue;
    fbox(out, 'stone', F, u - 1.5, u + 1.5, 9.9, 10.5, 0, 0.3, PALE, { bottom: L > 2 });
    if (L > 2) flat(out, 'stone', F, u - 1.2, u + 1.2, 11.1, 12.7, 0.08, PALE);
  }
  // entablatures
  const band = (y, Y, d) => (L > 1 ? course(out, F, -26.1 - d * 0.6, 26.1 + d * 0.6, y, Y, d) : flat(out, 'stone', F, -26.1, 26.1, y, Y, d, PALE));
  if (L > 1) {
    band(13.5, 14.45, 0.45);
    band(22.7, 24.15, 0.4);
  }
  band(14.4, 14.95, 0.95);
  band(24.1, 25.02, 1.05);
  // six columns before the porch, each with its block of entablature; pilasters answer them above
  for (const u of [-12.2, -6.9, -2.6, 2.6, 6.9, 12.2]) {
    if (L > 1) {
      column(out, xz(F.P(u, 0, 2.1)), FLOOR, 13.4, 0.72, L);
      fbox(out, 'stone', F, u - 1.05, u + 1.05, 13.4, 15, 0, 3.1, PALE, { bottom: true });
    } else flat(out, 'stone', F, u - 0.7, u + 0.7, FLOOR, 13.4, 0.7, PALE);
    pilaster(out, F, u, 1.25, 14.9, 22.7, 0.42, L);
    if (L > 2) for (const k of [-0.95, 0.95]) flat(out, 'stone', F, u + k - 0.3, u + k + 0.3, 14.9, 22.7, 0.2, LIOZ);
  }
  for (const s of [-1, 1])
    for (const [u, w] of L > 1
      ? [
          [17.2, 1.2],
          [18.7, 1.1],
          [23.3, 1.1],
          [25.1, 1.5],
        ]
      : [
          [17.8, 2],
          [24.8, 2],
        ]) {
      pilaster(out, F, s * u, w, 5, 13.5, 0.34, L);
      pilaster(out, F, s * u, w, 14.9, 22.7, 0.34, L);
    }
  if (L < 2) {
    for (const u of [-21, -9.55, 0, 9.55, 21]) flat(out, 'glass', F, u - 1.1, u + 1.1, 16, 20.6, 0.12, GLASS);
    return;
  }
  ovalRing(out, F, 0, 27.4, 1.5, 1.05, 0.3, 0.62, 0.35, L > 2 ? 14 : 8, PALE);
  oval(out, 'stone', F, 0, 27.4, 1.5, 1.05, 0.47, L > 2 ? 14 : 8, WORN);
  // the cross on its scrolled pedestal
  abox(out, 'stone', [-47.4, 30.6, AXIS - 1], [-45.4, 32.9, AXIS + 1], PALE);
  abox(out, 'stone', [-47.8, 32.9, AXIS - 1.5], [-45, 33.5, AXIS + 1.5], PALE);
  lathe(out, 'stone', [-46.4, AXIS], [[33.5, 0.7, 0.7], [34.6, 0.35, 0.35]], 6, PALE);
  abox(out, 'roof', [-46.5, 34.5, AXIS - 0.13], [-46.3, 38, AXIS + 0.13], rgb('3a3a38'));
  abox(out, 'roof', [-46.48, 36.5, AXIS - 0.95], [-46.32, 36.76, AXIS + 0.95], rgb('3a3a38'));
  // balcony over the middle door
  fbox(out, 'stone', F, -1.6, 1.6, 14.2, 15, 0, 2.6, PALE, { bottom: true });
  balustrade(out, F, -3.4, 3.4, 15, 16.05, 2.4, L, { bay: 3.4, step: 0.6 });
  // upper windows and niches
  pane(out, 'glass', F, archPath(0, 1.2, 16, 20.5, steps), 0.1, GLASS);
  halfRing(out, F, 0, 20.5, 1.2, 0.45, 0.3, steps);
  for (const k of [-1.45, 1.45]) fbox(out, 'stone', F, k - 0.25, k + 0.25, 15.6, 20.5, 0, 0.3, PALE);
  if (L > 2)
    for (const [y, Y, a, b] of [
      [16, 21.6, -0.07, 0.07],
      [18.9, 19.1, -1.2, 1.2],
      [17.4, 17.5, -1.2, 1.2],
    ])
      flat(out, 'glass', F, a, b, y, Y, 0.16, SASH);
  for (const s of [-1, 1]) {
    win(out, F, s * 9.55, 16, 20, 2, L, { tier: 0, head: 'pediment', frame: 0.42 });
    win(out, F, s * 21, 16, 20, 1.9, L, { tier: 0, head: 'segment', frame: 0.42 });
    for (const u of [9.55, 21]) balustrade(out, F, s * u - 1.9, s * u + 1.9, 14.95, 15.95, 0.75, L, { bay: 9, step: 0.6, depth: 0.25 });
    balustrade(out, F, s * 21 - 1.5, s * 21 + 1.5, 5.2, 6.2, -0.3, L, { bay: 9, step: 0.6, depth: 0.25 });
    flat(out, 'glass', F, s * 21 - 1.1, s * 21 + 1.1, 0, 3.4, 0.1, rgb('3c3a38')); // iron gate below
    // the parapet between gable and tower, with a flaming urn
    balustrade(out, F, s > 0 ? 13.8 : -15.6, s > 0 ? 15.6 : -13.8, 25, 26.5, 0.1, L, { bay: 9 });
    abox(out, 'stone', [-46.4, 25, AXIS + s * 13.9 - 0.7], [-45, 27.6, AXIS + s * 13.9 + 0.7], PALE, { bottom: false });
    urn(out, [-45.7, 27.6, AXIS + s * 13.9], 3.6, L, true);
    if (L < 3) continue;
    flat(out, 'stone', F, s * 21 - 4.9, s * 21 + 4.9, 4.4, 5, 0.3, PALE);
    flat(out, 'stone', F, s > 0 ? 14.2 : -15.9, s > 0 ? 15.9 : -14.2, 16, 22, 0.08, PALE);
    for (const [u, y, h] of [
      [4.75, 16.4, 3.1],
      [14.9, 6.6, 3],
    ]) {
      // niches with their saints
      pane(out, 'glass', F, archPath(s * u, 0.85, y, y + h, 5), 0.12, rgb('8b8578'));
      halfRing(out, F, s * u, y + h, 0.85, 0.3, 0.25, 5);
      for (const k of [-1, 1]) fbox(out, 'stone', F, s * u + k - 0.15, s * u + k + 0.15, y - 0.3, y + h, 0, 0.25, PALE);
      fbox(out, 'stone', F, s * u - 1.3, s * u + 1.3, y - 0.5, y - 0.1, 0, 0.75, PALE, { bottom: true });
      hood(out, F, s * u, y + h + 1, 1.1, 'pediment', 0, L);
      statue(out, F.P(s * u, y - 0.1, 0.42), h + 0.3, L);
    }
  }
}

function belfry(out, L, s) {
  const c = [-40.9, AXIS + s * 21];
  const box = (y, Y, h, color = LIOZ, bottom = false) => abox(out, 'stone', [c[0] - h, y, c[1] - h], [c[0] + h, Y, c[1] + h], color, { bottom });
  const sides4 = (h) => [W(c[0] - h, c[1]), S(c[0], c[1] + h), E(c[0] + h, c[1]), N(c[0], c[1] - h)];
  if (L < 1) {
    box(24.4, 40.4, 4.75);
    box(40.4, 41, 5.4, PALE);
    box(41, 48.6, 4.45);
    for (const F of [sides4(4.75)[0], sides4(4.75)[1], sides4(4.75)[3]]) {
      flat(out, 'glass', F, -1.5, 1.5, 33.6, 38.8, 0.12, DARK);
      flat(out, 'glass', F, -1.45, 1.45, 41.9, 47, -0.18, DARK);
    }
    box(48.6, 49.3, 5.1, PALE);
    lathe(out, 'stone', c, [[49.3, 4.6, 4.6], [51.6, 3, 3], [55, 2.9, 2.9], [58, 1.6, 1.6], [62, 0.5, 0.5], [66, 0, 0]], 4, LIOZ, { rotation: Math.PI / 4 });
    return;
  }
  box(24.4, 32.3, 4.75);
  if (L > 1) box(24.9, 25.6, 5.35, PALE);
  box(32.3, 33, 5.2, PALE, L > 1);
  const steps = pick(L, 2, 2, 4, 8);
  // open stages: corner piers, an arched or lintelled opening in every face, bells inside
  const stage = (y, Y, h, half, low, spring, arched) => {
    const t = 1.05;
    if (L < 2) {
      box(y, Y, h);
      for (const F of sides4(h)) flat(out, 'glass', F, -half, half, low, arched ? spring + half * 0.8 : spring, 0.12, DARK);
      return;
    }
    const path = arched
      ? archPath(0, half, low, spring, steps)
      : [
          [-half, low],
          [-half, spring],
          [half, spring],
          [half, low],
        ];
    for (const F of sides4(h)) {
      pierced(out, 'stone', F, [-h, h], [y, Y], path, 0, LIOZ);
      reveal(out, 'stone', F, path, 0, -t, WORN);
      if (L < 3) {
        pane(out, 'glass', F, path, -t, DARK);
        continue;
      }
      // inner face, so that one looks through against the light
      const [ax, az] = F.along;
      const G = facade([F.origin[0] - F.normal[0] * t, F.origin[1] - F.normal[1] * t], [-ax, -az]);
      pierced(out, 'stone', G, [-h + t, h - t], [y, Y], path.map(([u, v]) => [-u, v]).reverse(), 0, GREY);
    }
    if (L > 2) quad4(out, 'stone', [c[0] - h, low - 0.02, c[1] + h], [c[0] + h, low - 0.02, c[1] + h], [c[0] + h, low - 0.02, c[1] - h], [c[0] - h, low - 0.02, c[1] - h], GREY);
  };
  stage(33, 39.9, 4.75, 1.5, 33.6, 37.7, true);
  stage(41, 48.2, 4.45, 1.45, 41.9, 47, false);
  const cornice = (y, Y, h) => {
    // broken forward at the corners, drawn back in the middle
    if (L < 2) return box(y, Y, h + 0.3, PALE, true);
    box(y, Y - 0.45, h, PALE, true);
    box(Y - 0.45, Y, h + 0.35, WORN, true);
    if (L > 2)
      for (const [i, j] of CORNERS) {
        const x = c[0] + i * (h - 1.5),
          z = c[1] + j * (h - 1.5);
        abox(out, 'stone', [x - 1.75, y - 0.05, z - 1.75], [x + 1.75, Y - 0.5, z + 1.75], PALE);
      }
  };
  cornice(39.9, 41, 5.15);
  cornice(48.2, 49.3, 5.3);
  if (L > 1) {
    for (const F of sides4(4.75)) {
      for (const u of [-4.05, -2.35, 2.35, 4.05]) {
        pilaster(out, F, u, 1, 25.6, 32.3, 0.2, Math.min(L, 2), LIOZ);
        pilaster(out, F, u, 0.95, 33, 39.9, 0.26, L);
      }
      if (L > 2) halfRing(out, F, 0, 37.7, 1.5, 0.35, 0.16, steps);
    }
    for (const F of sides4(4.45)) {
      for (const u of [-3.95, -2.05, 2.05, 3.95]) column(out, xz(F.P(u, 0, 0.28)), 41, 48.2, 0.42, L);
      if (L > 2) balustrade(out, F, -1.45, 1.45, 41.2, 42.15, 0.1, 3, { bay: 9, step: 0.55, depth: 0.22 });
    }
    // clock on the west face, doors on the sides
    const F = sides4(4.75)[0],
      n = L > 2 ? 24 : 10;
    ovalRing(out, F, 0, 28.9, 1.65, 1.95, 0.3, 0.42, 0, n, PALE);
    oval(out, 'stone', F, 0, 28.9, 1.65, 1.95, 0.24, n, rgb('f2eee6'));
    if (L > 2) {
      beam(out, 'glass', F.P(0, 28.9, 0.34), F.P(0.55, 29.9, 0.34), 0.16, 0.08, DARK);
      beam(out, 'glass', F.P(0, 28.9, 0.34), F.P(-0.5, 27.6, 0.34), 0.12, 0.08, DARK);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 2 * Math.PI,
          u = 1.4 * Math.cos(a),
          y = 28.9 + 1.66 * Math.sin(a);
        flat(out, 'glass', F, u - 0.06, u + 0.06, y - 0.14, y + 0.14, 0.3, DARK);
      }
    }
    for (const i of [1, 3]) win(out, sides4(4.75)[i], 0, 26, 30.4, 1.7, L, { tier: 1 });
    // bells
    const bell = (x, y, z, r, k = L > 2 ? 10 : 5) => lathe(out, 'roof', [x, z], [[y, r, r], [y + r * 0.3, r * 0.82, r * 0.82], [y + r * 1.35, r * 0.6, r * 0.6], [y + r * 1.75, r * 0.34, r * 0.34], [y + r * 1.8, 0, 0]], k, BRONZE, { capBottom: true });
    for (const G of sides4(L > 2 ? 3.1 : 4.1)) {
      const p = G.P(0, 0, 0);
      bell(p[0], 34.2, p[2], 1);
      if (L < 3) continue;
      beam(out, 'glass', G.P(-1.6, 36.6, 0), G.P(1.6, 36.6, 0), 0.7, 0.9, SASH);
      for (const y of [42.6, 44.6]) bell(p[0], y, p[2], 0.72, 8);
      beam(out, 'glass', G.P(-1.6, 44.2, 0), G.P(1.6, 44.2, 0), 0.3, 0.3, SASH);
      beam(out, 'glass', G.P(-1.6, 46.1, 0), G.P(1.6, 46.1, 0), 0.5, 0.4, SASH);
    }
  }
  // the crown: a concave lantern with ovals and scrolls, a second smaller one, ball and weathercock
  const eight = (y, h, k = 0.42) => {
    const a = h,
      b = h * (1 - k);
    return [
      [-b, a],
      [b, a],
      [a, b],
      [a, -b],
      [b, -a],
      [-b, -a],
      [-a, -b],
      [-a, b],
    ].map(([x, z]) => [c[0] + x, y, c[1] + z]);
  };
  const crown =
    L > 2
      ? [[49.3, 3.75], [49.9, 3.6], [50.7, 3.05], [51.6, 2.65], [52.8, 2.45], [54.4, 2.35], [54.45, 2.75], [55, 2.75], [55.05, 2.05], [55.9, 1.65], [57, 1.45], [58, 1.4], [58.05, 1.65], [58.4, 1.65], [58.5, 1.15], [59.4, 0.8], [60.2, 0.75], [60.25, 1], [60.7, 0.95], [60.8, 0.4]]
      : L > 1
        ? [[49.3, 3.75], [50.7, 3.05], [52.8, 2.45], [54.4, 2.5], [55, 2.75], [55.05, 2.05], [58, 1.45], [58.4, 1.6], [60.2, 0.8], [60.8, 0.6]]
        : [[49.3, 3.75], [52.8, 2.45], [55, 2.75], [58.4, 1.5], [60.8, 0.6]];
  skin(out, 'stone', crown.map(([y, h]) => eight(y, h)), [LIOZ]);
  if (L > 1) {
    for (const F of sides4(2.55)) {
      const n = L > 2 ? 12 : 6;
      ovalRing(out, F, 0, 52.4, 0.85, 1.1, 0.35, 0.5, -0.5, n, PALE, 0.22);
      oval(out, 'glass', F, 0, 52.4, 0.88, 1.12, 0.22, n, DARK);
      if (L < 3) continue;
      tri(out, 'stone', F.P(-1.7, 54.9, 0.45), F.P(1.7, 54.9, 0.45), F.P(0, 55.8, 0.45), PALE);
      const G = facade([F.origin[0] - F.normal[0] * 1.05, F.origin[1] - F.normal[1] * 1.05], F.along);
      ovalRing(out, G, 0, 56.8, 0.42, 0.5, 0.2, 0.32, -0.2, 8, PALE);
      oval(out, 'glass', G, 0, 56.8, 0.44, 0.52, 0.15, 8, DARK);
    }
    for (const [i, j] of CORNERS) {
      const q = (k, y) => [c[0] + i * k, y, c[1] + j * k];
      urn(out, q(4.35, 49.3), 4.6, L, true);
      if (L < 3) continue;
      // scrolls from the corners up to the lantern, and urns on its cornice
      beam(out, 'stone', q(3.6, 49.4), q(2.5, 51.6), 0.75, 0.8, PALE);
      beam(out, 'stone', q(2.5, 51.4), q(2.15, 53.8), 0.8, 0.7, PALE);
      urn(out, q(2.1, 55), 2.6, L, true);
    }
  }
  lathe(out, 'roof', c, [[60.7, 0.14, 0.14], [62.1, 0.14, 0.14], [62.3, 0.5, 0.5], [62.8, 0.72, 0.72], [63.3, 0.5, 0.5], [63.5, 0.12, 0.12], [67.2, 0.1, 0.1]], pick(L, 4, 4, 6, 12), rgb('4f463d'));
  if (L > 1)
    // the cock, a flat bronze silhouette
    for (const poly of [
      [[-0.75, 65.2], [0.35, 64.9], [0.75, 65.5], [0.35, 65.75]],
      [[0.3, 65.6], [1, 65.9], [1.15, 66.7], [0.75, 66.4]],
      [[-0.75, 65.2], [-0.35, 65.55], [-0.6, 66.4], [-0.95, 66.2]],
    ])
      quad4(out, 'roof', ...poly.map(([z, y]) => [c[0], y, c[1] + z]), GREEN_BRONZE);
}
const CORNERS = [
  [-1, -1],
  [-1, 1],
  [1, 1],
  [1, -1],
];

function basilica(out, L) {
  const wall = (x0, z0, x1, z1, y, Y, color = LIOZ) => abox(out, 'stone', [x0, y, z0], [x1, Y, z1], color, { bottom: false });
  const K = 7.9,
    A = 16.9;
  // aisles with a pierced parapet, nave with clerestory, buttresses and barrel roof
  wall(-35, AXIS - A, -3, AXIS + A, DEEP, 20.6, L ? LIOZ : TERRACE);
  wall(-36, AXIS - K, 0, AXIS + K, 20.6, 27.2);
  const barrel = pick(L, 2, 3, 6, 10);
  const vault = (k) => {
    const t = (k / barrel) * 2 - 1;
    return [AXIS + t * (K - 0.7), 27.3 + 2.6 * (1 - t * t)];
  };
  for (let i = 0; i < barrel; i++) {
    const [a, y] = vault(i),
      [b, Y] = vault(i + 1);
    quad4(out, 'roof', [-37.4, Y, b], [-5, Y, b], [-5, y, a], [-37.4, y, a], TERRACE);
  }
  fan(out, 'stone', Array.from({ length: barrel + 1 }, (_, k) => [-37.4, vault(k)[1], vault(k)[0]]), LIOZ);
  if (L > 0) quad4(out, 'roof', [-35, 20.65, AXIS + A], [-3, 20.65, AXIS + A], [-3, 20.65, AXIS - A], [-35, 20.65, AXIS - A], TERRACE);
  for (const s of L > 0 ? [-1, 1] : []) {
    const F = s > 0 ? S(0, AXIS + K) : N(0, AXIS - K),
      G = s > 0 ? S(0, AXIS + A) : N(0, AXIS - A);
    const span = (a, b) => (s > 0 ? [a, b] : [-b, -a]); // world x to u
    course(out, F, ...span(-36, -5), 26.4, 27.25, 0.5);
    balustrade(out, F, ...span(-36, -6), 27.2, 28.9, 0.1, L, { bay: 8 });
    course(out, G, ...span(-35, -6), 19.9, 20.65, 0.4);
    balustrade(out, G, ...span(-35, -7), 20.6, 22.1, 0.1, L, { bay: 4 });
    for (const x of [-23.2, -15.2, -7.6]) {
      const u = x * s;
      if (L < 2) {
        flat(out, 'glass', F, u - 1, u + 1, 21.4, 25.4, 0.12, GLASS);
        continue;
      }
      win(out, F, u, 22.2, 25.6, 1.9, L, { tier: 0, head: 'none', frame: 0.35 });
      win(out, G, u, 16.6, 18.2, 1.7, L, { tier: 1 });
      if (L < 3) continue;
      win(out, G, u, 2, 5.4, 1.6, L, { tier: 1 });
      win(out, G, u, 9.5, 12, 1.6, L, { tier: 1 });
      oval(out, 'glass', F, u, 28.05, 0.75, 0.45, 0.2, 8, SASH);
    }
    for (const x of [-29, -19.2, -11.3]) {
      // buttresses with a scroll up to the parapet
      const u = x * s;
      fbox(out, 'stone', F, u - 1.05, u + 1.05, 20.6, 26.2, 0, 3, LIOZ);
      if (L < 2) continue;
      fbox(out, 'stone', F, u - 1.4, u + 1.4, 26.2, 26.9, 0, 3.4, WORN, { bottom: true });
      pilaster(out, G, u, 1.3, 0.3, 19.9, 0.25, 2, LIOZ);
      const curve = L > 2 ? [[3.2, 26.9], [2, 27.05], [1.2, 27.6], [0.8, 28.4], [0.75, 29]] : [[3.2, 26.9], [1.2, 27.6], [0.75, 29]];
      const side = (e) => curve.map(([d, y]) => F.P(u + e, y, d));
      for (let i = 0; i + 1 < curve.length; i++) {
        const [l, r] = [side(-0.9), side(0.9)];
        quad4(out, 'stone', l[i], r[i], r[i + 1], l[i + 1], LIOZ);
        const [d, y] = curve[i],
          [D, Y] = curve[i + 1];
        quad4(out, 'stone', F.P(u + 0.9, y, d), F.P(u + 0.9, y, 0), F.P(u + 0.9, Y, 0), F.P(u + 0.9, Y, D), LIOZ);
        quad4(out, 'stone', F.P(u - 0.9, y, 0), F.P(u - 0.9, y, d), F.P(u - 0.9, Y, D), F.P(u - 0.9, Y, 0), LIOZ);
      }
      quad4(out, 'stone', F.P(u - 0.9, 29, 0.75), F.P(u + 0.9, 29, 0.75), F.P(u + 0.9, 29, 0), F.P(u - 0.9, 29, 0), LIOZ);
    }
  }
  // crossing, the two round transepts and the round sanctuary with the sacristies beside it
  wall(-6, AXIS - 10, 13.5, AXIS + 10, DEEP, 27.4);
  apse(out, L, 3.4, AXIS + 16.8, 0, Math.PI);
  apse(out, L, 3.4, AXIS - 16.8, Math.PI, 2 * Math.PI);
  apse(out, L, 20.6, AXIS - 0.3, -Math.PI / 2, Math.PI / 2);
  for (const s of [-1, 1]) {
    // sacristies and the covered passages to the transverse wings
    const z0 = s > 0 ? AXIS + 5 : AXIS - 16.9,
      z1 = s > 0 ? AXIS + 16.9 : AXIS - 5;
    wall(10, z0, 24.8, z1, DEEP, 20.6);
    if (L < 1) continue;
    const F = s > 0 ? S(17.4, z1) : N(17.4, z0),
      B = E(24.8, z1);
    course(out, F, -4.4 * (s > 0 ? 1 : 1.7), 4.4 * (s > 0 ? 1.7 : 1), 19.9, 20.65, 0.4);
    balustrade(out, F, -4.4 * (s > 0 ? 1 : 1.7), 4.4 * (s > 0 ? 1.7 : 1), 20.6, 22, 0.1, L);
    course(out, B, 0, 11.9, 19.9, 20.65, 0.4);
    balustrade(out, B, 0, 11.9, 20.6, 22, 0.1, L);
    if (L > 1) {
      course(out, F, -4.4, 7.4, 11.6, 12.3, 0.4);
      win(out, F, s * 2.6, 16.4, 18, 1.8, L, { tier: 1 });
      win(out, B, 6, 14.5, 17.5, 1.8, L, { tier: 1 });
      for (const u of [-1.2, 6.4]) pilaster(out, F, s * u, 1.1, 12.3, 19.9, 0.2, L, PALE);
    }
    const p0 = s > 0 ? z1 : -34.8,
      p1 = s > 0 ? 41.4 : z0;
    abox(out, 'stone', [13.2, DEEP, p0], [20.9, 10.6, p1], LIOZ, { bottom: false });
    hip(out, [13.5, p0, 20.6, p1], 11, 12.2, BROWN, { axis: 'z', hips: [0, 0] });
    for (const [G, len] of [
      [E(20.9, p1), p1 - p0],
      [W(13.2, p0), p1 - p0],
    ]) {
      balustrade(out, G, 0, len, 10.6, 11.9, 0.1, Math.min(L, 2));
      if (L > 1)
        for (const u of spread(1, len - 1, 4)) {
          win(out, G, u, 6.4, 9, 1.4, L, { tier: 1 });
          pane(out, 'glass', G, archPath(u, 1.3, 0.3, 3, L > 2 ? 5 : 2), 0.06, DARK);
        }
    }
  }
  if (L > 0) abox(out, 'stone', [-18, DEEP, AXIS + A - 1], [-9.4, 5, 35], WORN, { bottom: false });
}

/** A round-ended arm of the church between angles a0 and a1: tall drum, terrace, windowed upper drum, low dome. */
function apse(out, L, cx, cz, a0, a1) {
  // the short straight arm between the crossing and the round end, under the same shallow vault
  const back = facade([cx, cz], [Math.sin((a0 + a1) / 2), -Math.cos((a0 + a1) / 2)]),
    section = L > 1 ? [[7.7, 28.2], [5, 29.2], [0, 29.8], [-5, 29.2], [-7.7, 28.2]] : L ? [[7.7, 28.9], [-7.7, 28.9]] : [[7.7, 28.6], [-7.7, 28.6]];
  const top = L > 1 ? 28.9 : section[0][1],
    len = 8.4;
  for (let i = 0; i + 1 < section.length; i++) {
    const [u, y] = section[i],
      [v, Y] = section[i + 1];
    quad4(out, 'roof', back.P(v, Y, 0), back.P(u, y, 0), back.P(u, y, -len), back.P(v, Y, -len), TERRACE);
  }
  if (L) fan(out, 'stone', [[-7.7, 26], [7.7, 26], ...section].map(([u, y]) => back.P(-u, y, -len)).reverse().map((v) => v), LIOZ);
  for (const k of [-1, 1]) {
    const q = [back.P(7.7 * k, 20, 0), back.P(7.7 * k, 20, -len), back.P(7.7 * k, top, -len), back.P(7.7 * k, top, 0)];
    quad4(out, 'stone', ...(k > 0 ? q : q.reverse()), LIOZ);
  }
  const n = pick(L, 5, 8, 11, 26),
    R = 9.35,
    r = 7.7;
  const at = (i, q, y) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + q * Math.cos(a), y, cz + q * Math.sin(a)];
  };
  const drum = (q, y, Y, color, inward = false) => {
    for (let i = 0; i < n; i++) {
      const f = [at(i + 1, q, y), at(i, q, y), at(i, q, Y), at(i + 1, q, Y)];
      quad4(out, 'stone', ...(inward ? f.reverse() : f), color);
    }
  };
  const ledge = (q, Q, y, color, slot = 'stone', down = false) => {
    for (let i = 0; i < n; i++) {
      const f = [at(i + 1, q, y), at(i + 1, Q, y), at(i, Q, y), at(i, q, y)];
      quad4(out, slot, ...(down ? f.reverse() : f), color);
    }
  };
  const roll = (q, y, Y, p, color = PALE) => {
    drum(q + p, y, Y, color);
    ledge(q - 0.2, q + p, Y, color);
    if (L > 2) ledge(q - 0.1, q + p, y, color, 'stone', true);
  };
  drum(R, DEEP, L > 1 ? 20 : 21.4, LIOZ);
  if (L < 2) {
    drum(r, 21.4, 28.9, LIOZ);
    ledge(r, R, 21.4, WORN);
    ledge(0.01, r, 28.9, TERRACE, 'roof');
    if (L) for (const k of [-0.69, 0, 0.69]) flat(out, 'glass', facade([cx + r * Math.cos((a0 + a1) / 2 + k), cz + r * Math.sin((a0 + a1) / 2 + k)], [Math.sin((a0 + a1) / 2 + k), -Math.cos((a0 + a1) / 2 + k)]), -1, 1, 22, 25.6, 0.1, GLASS);
    return;
  }
  roll(R, 13, 13.7, 0.4);
  roll(R, 19.2, 20, 0.5);
  ledge(r - 0.2, R, 20.05, TERRACE, 'roof');
  drum(R - 0.05, 20, 21.5, PALE);
  drum(R - 0.45, 20, 21.5, PALE, true);
  ledge(R - 0.45, R - 0.05, 21.5, PALE);
  drum(r, 20, 28.9, LIOZ);
  roll(r, 26.4, 27.2, 0.6);
  drum(r + 0.35, 27.2, 28.9, PALE);
  drum(r - 0.05, 28, 28.9, PALE, true);
  ledge(r - 0.05, r + 0.35, 28.9, PALE);
  for (const [q, y, Q, Y] of [
    [7.7, 28.2, 5, 29.2],
    [5, 29.2, 0.01, 29.8],
  ])
    for (let i = 0; i < n; i++) quad4(out, 'roof', at(i + 1, q, y), at(i, q, y), at(i, Q, Y), at(i + 1, Q, Y), TERRACE);
  if (L < 2) return;
  const mid = (a0 + a1) / 2,
    face = (a, q) => facade([cx + q * Math.cos(a), cz + q * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
  // paired pilasters below, piers with scrolls above
  for (const k of [-1.02, -0.36, 0.36, 1.02]) {
    const F = face(mid + k, R);
    for (const u of L > 2 ? [-0.8, 0.8] : [0]) {
      pilaster(out, F, u, L > 2 ? 0.8 : 2, 0.3, 13, 0.24, L, PALE);
      pilaster(out, F, u, L > 2 ? 0.8 : 2, 13.7, 19.2, 0.24, 2, PALE);
    }
    fbox(out, 'stone', F, -1.2, 1.2, 20, 25.9, -1.9, -0.2, LIOZ);
    fbox(out, 'stone', F, -1.45, 1.45, 25.9, 26.6, -1.9, 0.15, WORN, { bottom: true });
    if (L < 3) continue;
    quad4(out, 'stone', F.P(-1, 26.6, 0), F.P(1, 26.6, 0), F.P(1, 27.6, -1), F.P(-1, 27.6, -1), LIOZ);
    quad4(out, 'stone', F.P(-1, 27.6, -1), F.P(1, 27.6, -1), F.P(1, 29.2, -1.25), F.P(-1, 29.2, -1.25), LIOZ);
    quad4(out, 'stone', F.P(-1, 29.2, -1.25), F.P(1, 29.2, -1.25), F.P(1, 29.2, -1.9), F.P(-1, 29.2, -1.9), LIOZ);
    const cheek = [
      [0, 26.6],
      [-1.9, 26.6],
      [-1.9, 29.2],
      [-1.25, 29.2],
      [-1, 27.6],
    ];
    for (let i = 1; i + 1 < cheek.length; i++) {
      const [p, q, t] = [cheek[0], cheek[i], cheek[i + 1]];
      tri(out, 'stone', F.P(1, p[1], p[0]), F.P(1, q[1], q[0]), F.P(1, t[1], t[0]), LIOZ);
      tri(out, 'stone', F.P(-1, t[1], t[0]), F.P(-1, q[1], q[0]), F.P(-1, p[1], p[0]), LIOZ);
    }
  }
  for (const k of [-0.69, 0, 0.69]) {
    const F = face(mid + k, R),
      G = face(mid + k, r);
    win(out, G, 0, 22, 25.6, 1.7, L, { tier: 0, head: 'none', frame: 0.3, d: 0.05 });
    win(out, F, 0, 16.2, 17.6, 1.5, L, { tier: 1, d: 0.04 });
    if (L < 3) continue;
    ovalRing(out, F, 0, 10, 0.75, 0.75, 0.35, 0.3, -0.1, 10, PALE);
    oval(out, 'glass', F, 0, 10, 0.77, 0.77, 0.16, 10, DARK);
    hood(out, F, 0, 11.4, 1.5, k ? 'pediment' : 'segment', 0, L);
    win(out, F, 0, 3, 6.6, 1.6, L, { tier: 1, d: 0.04 });
    oval(out, 'glass', G, 0, 28.05, 0.7, 0.42, 0.47, 8, SASH);
  }
}

const DOME = [
  [39.1, 8.75],
  [40.6, 8.7],
  [42.2, 8.42],
  [43.8, 7.9],
  [45.3, 7.12],
  [46.7, 6.1],
  [47.9, 5.05],
  [49, 3.9],
  [49.9, 2.75],
];
function dome(out, L) {
  const c = [4, AXIS - 0.2],
    oct = Math.PI / 8;
  const turn = (rings, sides4, color, options) => lathe(out, 'stone', c, rings.map(([y, r]) => [y, r, r]), sides4, color, options);
  if (L < 1) {
    turn([[24, 11.4], [27.9, 11.6]], 6, LIOZ);
    turn([[27.9, 8.2], [37, 8.2], [37.1, 9.7], [39.1, 8.9], [43.8, 7.9], [47.9, 5.05], [50.4, 2.2], [57.7, 2], [59.6, 1.3], [66, 0]], 8, LIOZ);
    for (let i = 0; i < 8; i += 2) flat(out, 'glass', facade([c[0] + 7.7 * Math.cos((i / 8 + 1 / 16) * 2 * Math.PI), c[1] + 7.7 * Math.sin((i / 8 + 1 / 16) * 2 * Math.PI)], [Math.sin((i / 8 + 1 / 16) * 2 * Math.PI), -Math.cos((i / 8 + 1 / 16) * 2 * Math.PI)]), -1.2, 1.2, 29, 34.4, 0.12, GLASS);
    return;
  }
  // octagonal plinth, drum with eight windows between paired columns, entablature
  turn([[24, 11.6], [27.4, 11.4], [27.45, 11.7], [27.9, 11.7]], 8, LIOZ, { rotation: oct });
  const n = pick(L, 8, 12, 32, 64);
  turn([[27.9, 7.9], [36.6, 7.9]], pick(L, 8, 12, 24, 48), LIOZ, { capTop: false });
  turn(L > 2 ? [[36.4, 7.9], [36.45, 9.3], [37.5, 9.4], [37.55, 9.9], [38.2, 10], [38.25, 9], [39.1, 8.75]] : [[36.4, 7.9], [36.5, 9.6], [38.2, 9.8], [39.1, 8.75]], pick(L, 8, 12, 24, 48), PALE, { capTop: false });
  const D = L > 2 ? DOME : L === 2 ? DOME.filter((_, i) => i % 2 === 0) : DOME.filter((_, i) => i % 4 === 0);
  for (let j = 0; j + 1 < D.length; j++) turn([D[j], D[j + 1]], n, D[j][0] < 41 && L > 1 ? WORN : LIOZ, { capTop: false });
  const at = (ang, r) => facade([c[0] + r * Math.cos(ang), c[1] + r * Math.sin(ang)], [Math.sin(ang), -Math.cos(ang)]);
  for (let i = 0; i < (L > 0 ? 8 : 0); i++) {
    const a = (i / 8) * 2 * Math.PI,
      b = a + oct,
      steps = pick(L, 2, 2, 4, 8);
    const F = at(a, 7.9);
    pane(out, 'glass', F, archPath(0, 1.25, 29, 33, steps), 0.12, GLASS);
    // ribs in pairs over the columns
    for (const k of L > 1 ? [-0.075, 0.075] : [0]) {
      const w = L > 1 ? 0.24 : 0.5,
        t = 0.26;
      const pt = (j, u, h) => {
        const ang = b + k * (1 + j * (L > 2 ? 0.05 : 0.1)),
          f = Math.max(0.45, D[j][1] / 8.75),
          r = D[j][1] + h;
        return [c[0] + r * Math.cos(ang) - Math.sin(ang) * u * f, D[j][0], c[1] + r * Math.sin(ang) + Math.cos(ang) * u * f];
      };
      for (let j = 0; j + 1 < D.length; j++) {
        quad4(out, 'stone', pt(j, w, t), pt(j, -w, t), pt(j + 1, -w, t), pt(j + 1, w, t), PALE);
        if (L < 3) continue;
        quad4(out, 'stone', pt(j, -w, t), pt(j, -w, -0.1), pt(j + 1, -w, -0.1), pt(j + 1, -w, t), PALE);
        quad4(out, 'stone', pt(j, w, -0.1), pt(j, w, t), pt(j + 1, w, t), pt(j + 1, w, -0.1), PALE);
      }
    }
    if (L < 2) continue;
    halfRing(out, F, 0, 33, 1.25, 0.5, 0.34, steps);
    for (const k of [-1.5, 1.5]) fbox(out, 'stone', F, k - 0.25, k + 0.25, 28.4, 33, -0.1, 0.34, PALE);
    if (L > 2)
      for (const [p, q, y, Y] of [
        [-0.06, 0.06, 29, 34.2],
        [-1.25, 1.25, 30.6, 30.72],
        [-1.25, 1.25, 32.2, 32.32],
      ])
        flat(out, 'glass', F, p, q, y, Y, 0.18, SASH);
    // the small pediment over each window
    const g = at(a, 9.55),
      w = 2.5;
    fbox(out, 'stone', g, -w, w, 37.5, 38.2, -0.6, 0.8, PALE, { bottom: true });
    tri(out, 'stone', g.P(-w, 38.2, 0.7), g.P(w, 38.2, 0.7), g.P(0, 39.65, 0.7), LIOZ);
    for (const s of [-1, 1]) {
      const q = [g.P(s * w, 38.2, 0.75), g.P(s * w, 38.2, -1), g.P(0, 39.7, -1), g.P(0, 39.7, 0.75)];
      quad4(out, 'stone', ...(s > 0 ? q : q.reverse()), PALE);
    }
    const G = at(b, 8.75);
    for (const u of [-1, 1]) column(out, xz(G.P(u, 0, 0)), 27.9, 36.5, 0.46, L);
    if (L > 2) {
      fbox(out, 'stone', G, -1.7, 1.7, 36.4, 38.4, -0.8, 0.95, PALE, { bottom: true });
      strip(out, 'stone', at(b, 7.9), -0.45, 0.45, 27.9, 36.5, 0.3, PALE, 3);
    }
    // two rings of round windows in carved frames
    for (const [y, r, q] of [
      [42.9, 8.25, 0.62],
      [46.6, 6.2, 0.46],
    ]) {
      const O = at(a, r),
        m = L > 2 ? 12 : 6;
      ovalRing(out, O, 0, y, q, q, 0.34, 0.5, -0.9, m, PALE, 0.32);
      oval(out, 'glass', O, 0, y, q + 0.02, q + 0.02, 0.32, m, DARK);
      if (L > 2 && r > 7 && i % 2) lathe(out, 'stone', xz(O.P(0, 0, 0.1)), [[y + 0.9, 0.34, 0.34], [y + 1.4, 0.42, 0.42], [y + 2, 0.12, 0.12]], 6, PALE);
    }
    if (i % 2) {
      // a flight of steps up to the drum on each diagonal
      const T = at(a, 10.8),
        k = L > 2 ? 6 : 1;
      for (let j = 0; j < k; j++) fbox(out, 'stone', T, 1 + (j * 3.4) / k, 1 + ((j + 1) * 3.4) / k, 25.6, (L > 2 ? 27.9 : 26.9) - (j * 2) / k, -0.4, 1.4, PALE);
      fbox(out, 'stone', T, -1.2, 1, 25.6, 28.4, -0.4, 1.4, LIOZ);
      if (L > 2) flat(out, 'glass', T, -0.7, 0.5, 26, 28, 1.46, DOOR);
    }
  }
  // lantern
  const m = pick(L, 4, 8, 12, 24),
    k = pick(L, 4, 8, 8, 16);
  turn([[49.7, 2.95], [50.5, 2.95], [50.55, 2.7]], m, PALE);
  turn([[50.5, 1.75], [51.9, 1.75], [51.95, 1.5], [57, 1.5]], k, LIOZ, { capTop: false });
  turn(L < 3 ? [[56.8, 1.5], [57.7, 2.3], [57.75, 1.6], [59.2, 1.7], [60.3, 0.95], [61.7, 0.65], [62.05, 0.2]] : [[56.8, 1.5], [56.9, 2.15], [57.7, 2.35], [57.75, 1.6], [59.2, 1.6], [59.3, 1.75], [59.6, 1.4], [60.3, 0.95], [61, 0.66], [61.7, 0.6], [61.75, 0.8], [62, 0.7], [62.05, 0.2]], k, PALE);
  for (let i = 0; i < (L > 1 ? 8 : 0); i++) {
    const a = (i / 8) * 2 * Math.PI,
      F = at(a, 1.47),
      p = (r) => [c[0] + r * Math.cos(a + oct), c[1] + r * Math.sin(a + oct)];
    pane(out, 'glass', F, archPath(0, 0.33, 52.3, 55.6, L > 2 ? 4 : 2), 0.08, GLASS);
    if (L < 3) continue;
    column(out, p(1.85), 51.9, 56.9, 0.2, 2);
    urn(out, [p(1.95)[0], 57.7, p(1.95)[1]], 2, 2);
    oval(out, 'glass', F, 0, 58.5, 0.26, 0.26, 0.2, 8, DARK);
    oval(out, 'glass', F, 0, 51.2, 0.26, 0.26, 0.34, 8, DARK);
  }
  lathe(out, 'roof', c, [[62, 0.14, 0.14], [62.8, 0.14, 0.14], [63, 0.5, 0.5], [63.5, 0.7, 0.7], [64, 0.5, 0.5], [64.2, 0.13, 0.13], [65, 0.1, 0.1]], pick(L, 4, 4, 8, 14), GREEN_BRONZE);
  if (L < 1) return;
  abox(out, 'roof', [c[0] - 0.09, 64.9, c[1] - 0.09], [c[0] + 0.09, 67.4, c[1] + 0.09], GREEN_BRONZE);
  abox(out, 'roof', [c[0] - 0.08, 66.3, c[1] - 0.62], [c[0] + 0.08, 66.48, c[1] + 0.62], GREEN_BRONZE);
}

// ---------------------------------------------------------------------------------- Terreiro

/** The square falls gently to the street in the west (lidar): height of its paving at x. */
const FALL = [
  [-64, 0],
  [-80, -0.3],
  [-100, -1],
  [-117, -1.95],
];
export function plazaY(x) {
  if (x >= FALL[0][0]) return 0.06;
  for (let i = 0; i + 1 < FALL.length; i++)
    if (x >= FALL[i + 1][0]) {
      const [a, y] = FALL[i],
        [b, Y] = FALL[i + 1];
      return 0.06 + y + ((Y - y) * (x - a)) / (b - a);
    }
  return 0.06 + FALL.at(-1)[1];
}
/** Western edge of the square, north to south (OpenStreetMap way 565089970, drawn in 3 m from the street). */
export const EDGE = [
  [-69, -121],
  [-78, -117.6],
  [-86, -113],
  [-93, -106],
  [-103, -94],
  [-107.6, -84],
  [-110.5, -74],
  [-113.4, -59],
  [-115.6, -44],
  [-117, -25],
  [-117, 28],
  [-115.2, 47],
  [-113, 62],
  [-110.4, 76],
  [-107.2, 89],
  [-103.4, 100],
  [-99, 107],
  [-90, 117],
  [-83.4, 121.8],
  [-78, 124.4],
  [-69, 127.4],
];
/** z where the north (0) or south (1) half of the edge crosses x. */
function edgeZ(x, half) {
  const m = 9,
    part = half ? EDGE.slice(m + 1).reverse() : EDGE.slice(0, m + 1);
  if (x >= part[0][0]) return part[0][1];
  for (let i = 0; i + 1 < part.length; i++)
    if (x >= part[i + 1][0]) {
      const [a, b] = part[i],
        [c, d] = part[i + 1];
      return b + ((d - b) * (x - a)) / (c - a);
    }
  return part.at(-1)[1];
}
const inside = ([x, z]) => {
  if (x > -46 || x < -117) return false;
  if (x > -68) return z > -76.7 && z < 83.7;
  return z > edgeZ(x, 0) && z < edgeZ(x, 1);
};
const onPlatform = ([x, z]) => {
  const u = Math.abs(z - AXIS);
  return (x > -77.4 && u < 18.9) || Math.hypot(x + 77.4, u) < 14.6;
};

function terreiro(out, L) {
  // paving in strips between the lines where its slope or its edge turns
  const row = (a, b, za, zb) => quad4(out, 'paving', [b, plazaY(b), zb[1]], [a, plazaY(a), za[1]], [a, plazaY(a), za[0]], [b, plazaY(b), zb[0]], SETTS);
  row(-46, -64, [-76.7, 83.7], [-76.7, 83.7]);
  row(-64, -68, [-76.7, 83.7], [-76.7, 83.7]);
  const keep = L > 1 ? EDGE : EDGE.filter((_, i) => i % 3 === 0 || i === 9 || i === 10);
  const xs = [...new Set([-68, ...FALL.map((p) => p[0]), ...keep.map((p) => p[0])])].filter((x) => x <= -68).sort((p, q) => q - p);
  const zs = (x) => [edgeZ(x, 0), edgeZ(x, 1)];
  for (let i = 0; i + 1 < xs.length; i++) row(xs[i], xs[i + 1], zs(xs[i]), zs(xs[i + 1]));
  if (L > 0) {
    // a kerb down into the ground all along the edge
    const rim = [[-68, -121], ...keep, [-68, 127.4]];
    for (let i = 0; i + 1 < rim.length; i++) {
      const [a, b] = rim[i],
        [c, d] = rim[i + 1];
      quad4(out, 'paving', [a, -3.4, b], [c, -3.4, d], [c, plazaY(c), d], [a, plazaY(a), b], STEP);
    }
    quad4(out, 'paving', [-68, -3.4, -113.6], [-68, -3.4, -121], [-68, plazaY(-68), -121], [-68, plazaY(-68), -113.6], STEP);
    quad4(out, 'paving', [-68, -3.4, 127.4], [-68, -3.4, 120], [-68, plazaY(-68), 120], [-68, plazaY(-68), 127.4], STEP);
  }
  // rays of pale stone from the rosette on the platform
  const C = [-57, AXIS],
    w = L > 1 ? 0.5 : 0.8;
  for (const deg of L > 0 ? [10.4, 19, 27, 34, 55.3, 62.4, 71, 78, 100.6, 109.4] : [])
    for (const s of [-1, 1]) {
      const t = Math.PI + (s * deg * Math.PI) / 180,
        d = [Math.cos(t), Math.sin(t)];
      const p = (r) => [C[0] + d[0] * r, C[1] + d[1] * r];
      let r0 = 8;
      while (onPlatform(p(r0)) && r0 < 60) r0 += 0.25;
      let r1 = r0;
      while (inside(p(r1 + 0.7)) && r1 < 160) r1 += 0.25;
      if (r1 - r0 < 4) continue;
      const stops = [r0, ...FALL.map(([x]) => (x - C[0]) / d[0]).filter((r) => r > r0 + 0.5 && r < r1 - 0.5), r1].sort((a, b) => a - b);
      for (let i = 0; i + 1 < stops.length; i++) {
        const q = (m, k) => {
          const x = m[0] - d[1] * w * k;
          return [x, plazaY(x) + 0.05, m[1] + d[0] * w * k];
        };
        const [a, b] = [p(stops[i]), p(stops[i + 1])];
        quad4(out, 'paving', q(a, 1), q(b, 1), q(b, -1), q(a, -1), RAY);
      }
    }
  platform(out, L);
}

/** Two flights of steps up to the porch, the rosette on the landing, and the ramp of curved bands. */
function platform(out, L) {
  const slab = (x, u, Y, color = STEP) => abox(out, 'paving', [x, -1, AXIS - u], [-46, Y, AXIS + u], color, { bottom: false });
  const k = pick(L, 1, 1, 2, 4);
  for (let i = 0; i < k; i++) slab(-77.4 + (i * 1.9) / k, 18.7 - (i * 1.5) / k, 1.25 * ((i + 1) / k));
  for (let i = 0; i < k; i++) slab(-73.9 + (i * 1.7) / k, 15.9 - (i * 1.5) / k, 1.25 + 1.2 * ((i + 1) / k));
  for (let i = 0; i < k; i++) slab(-55.8 + (i * 1.7) / k, 13.9 - (i * 1.4) / k, 2.45 + 1.15 * ((i + 1) / k));
  if (L < 1) return;
  const Y = 2.5,
    C = [-63.6, AXIS],
    X0 = -71.7,
    X1 = -56,
    U = 14.2;
  if (L > 1) {
    quad4(out, 'paving', [X0, Y, AXIS + U], [X1, Y, AXIS + U], [X1, Y, AXIS - U], [X0, Y, AXIS - U], SETTS);
    const y = Y + 0.05;
    const ring = (r, R, a0, a1, m) => {
      for (let i = 0; i < m; i++) {
        const p = (q, j) => [C[0] + q * Math.cos(a0 + ((a1 - a0) * j) / m), y, C[1] + q * Math.sin(a0 + ((a1 - a0) * j) / m)];
        quad4(out, 'paving', p(r, i + 1), p(R, i + 1), p(R, i), p(r, i), RAY);
      }
    };
    ring(1.3, 1.8, 0, 2 * Math.PI, L > 2 ? 24 : 12);
    ring(2.5, 3, 0, 2 * Math.PI, L > 2 ? 32 : 16);
    ring(10.2, 10.9, 0.81, 2.36, 12);
    ring(10.2, 10.9, 0.81 + Math.PI, 2.36 + Math.PI, 12);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 2 * Math.PI + Math.PI / 16,
        d = [Math.cos(a), Math.sin(a)];
      const reach = Math.min(d[0] > 0 ? (X1 - C[0]) / d[0] : (X0 - C[0]) / d[0], Math.abs(U / d[1])) - 0.6;
      const q = (r, s) => [C[0] + d[0] * r - d[1] * 0.4 * s, y, C[1] + d[1] * r + d[0] * 0.4 * s];
      quad4(out, 'paving', q(3, 1), q(reach, 1), q(reach, -1), q(3, -1), RAY);
    }
  }
  // the ramp: ten low bands of alternating stone between two flights
  const bands = pick(L, 2, 2, 6, 10),
    m = pick(L, 6, 6, 10, 22);
  const arc = (t, i) => {
    const r = 4 + 10 * t,
      a = Math.PI / 2 + (i / m) * Math.PI;
    return [-71.4 - 6 * t + r * Math.cos(a), AXIS + r * Math.sin(a)];
  };
  for (let j = 0; j < bands; j++) {
    const t = j / bands,
      T = (j + 1) / bands,
      h = 2.44 - 2.35 * t,
      up = (q, y) => [q[0], y, q[1]];
    for (let i = 0; i < m; i++) {
      quad4(out, 'paving', up(arc(t, i + 1), h), up(arc(T, i + 1), h), up(arc(T, i), h), up(arc(t, i), h), L > 1 && j % 2 ? SETTS : STEP);
      quad4(out, 'paving', up(arc(T, i + 1), -2), up(arc(T, i), -2), up(arc(T, i), h), up(arc(T, i + 1), h), STEP);
    }
    for (const i of [0, m]) {
      const a = arc(t, i),
        b = arc(T, i),
        q = [up(b, -2), up(a, -2), up(a, h), up(b, h)];
      quad4(out, 'paving', ...(i ? q.reverse() : q), STEP);
    }
  }
  if (L < 3) return;
  for (let i = 0; i <= 22; i++) {
    const a = Math.PI / 2 + (i / 22) * Math.PI,
      p = [-77.4 + 14.7 * Math.cos(a), AXIS + 14.7 * Math.sin(a)],
      y = plazaY(p[0]) - 0.1;
    lathe(out, 'paving', p, [[y, 0.34, 0.34], [y + 0.95, 0.3, 0.3], [y + 1.2, 0.12, 0.12]], 6, STEP);
  }
  // floodlight masts on the square
  for (const [x, z] of [
    [-89.6, -77],
    [-90.4, -22.5],
    [-89.4, 31.5],
    [-92, 88],
  ]) {
    const y = plazaY(x);
    lathe(out, 'roof', [x, z], [[y - 0.3, 0.14, 0.14], [y + 12, 0.1, 0.1]], 6, rgb('4a4c4d'));
    abox(out, 'roof', [x - 0.3, y + 11.7, z - 1.1], [x + 0.3, y + 12.3, z + 1.1], rgb('6a6c6c'));
  }
}

// ---------------------------------------------------------------- the houses west of the square

/** Ground west of the square, bilinear between surveyed points (rows z, columns x = -195, -165, -135). */
const LAND = [
  [-130, -12.9, -9.3, -5.6],
  [-85, -8.5, -6, -4.2],
  [-55, -5.3, -4, -2.6],
  [-25, -4.4, -3.3, -2.1],
  [40, -4.9, -3.5, -2],
  [95, -4.5, -3.1, -1.5],
  [130, -4.1, -2.3, -1.3],
];
function land(x, z) {
  const t = Math.min(2, Math.max(0, (x + 195) / 30)),
    c = Math.min(1, Math.floor(t));
  const at = (row) => row[1 + c] + (row[2 + c] - row[1 + c]) * (t - c);
  let i = 0;
  while (i < LAND.length - 2 && z > LAND[i + 1][0]) i++;
  const k = Math.min(1, Math.max(0, (z - LAND[i][0]) / (LAND[i + 1][0] - LAND[i][0])));
  return at(LAND[i]) + (at(LAND[i + 1]) - at(LAND[i])) * k;
}

const T1 = rgb('c78d70'),
  T2 = rgb('ba8266'),
  T3 = rgb('a87f70'),
  T4 = rgb('cf9a7c'),
  T5 = rgb('9c7d71');
const LIME = rgb('efece4'),
  CREAM = rgb('e9dfc6'),
  STRAW = rgb('e2cb93'),
  ROSE = rgb('dfc0ab');
/**
 * [corners nw ne se sw, ridge, hipped ends, eave above ground, wall, tile, street sides, level they start at]
 * Ridge 'n' runs north to south, 'e' west to east. Hips: 1 north or west end, 2 the other, 3 both.
 * Sides n e s w carry windows. Roof outlines read from the 2018 orthophoto.
 */
const HOUSES = [
  [[-145.6, -85.5, -133.3, -84.6, -134.9, -75.2, -147, -76.6], 'n', 1, 7, LIME, T2, 'ne', 1],
  [[-147, -76.6, -134.9, -75.2, -136.6, -63.2, -148.8, -64.6], 'n', 0, 6.6, CREAM, T1, 'e', 1],
  [[-149, -64.6, -136.6, -63.2, -139.2, -49.4, -152.8, -57.3], 'n', 2, 6.9, LIME, T2, 'es', 1],
  [[-174, -69.8, -155.6, -63.8, -157, -57.6, -178, -64.8], 'e', 1, 6.2, LIME, T1, 's', 1],
  [[-174.8, -79.6, -167, -78.4, -170, -66, -177.8, -66], 'n', 1, 6, STRAW, T3, 'w', 1],
  [[-157.4, -86.4, -148.8, -85.8, -149.4, -77.4, -158, -78], 'e', 0, 6, LIME, T3, 'n', 3],
  [[-150.6, -50.8, -140, -48.4, -141.4, -36.4, -153.8, -37], 'n', 1, 7.2, LIME, T1, 'ne', 1],
  [[-152.8, -37.4, -141.4, -36.4, -142.8, -28.4, -152, -29.4], 'n', 0, 6.4, STRAW, T4, 'e', 1],
  [[-151.2, -29, -142.8, -28.4, -144, -18.8, -152, -20.9], 'n', 2, 6.8, LIME, T5, 'es', 1],
  [[-161, -52.8, -151.4, -50.7, -154.8, -37, -164, -37.8], 'e', 0, 6.6, LIME, T1, 'n', 1],
  [[-170, -55.8, -161.6, -53.4, -165, -38.6, -169, -39.6], 'n', 0, 6.2, CREAM, T3, 'n', 3],
  [[-181.4, -58.3, -170, -55.8, -171.6, -48.8, -182.4, -49.8], 'e', 0, 6.2, LIME, T3, 'n', 3],
  [[-186.4, -58.9, -181.4, -58.3, -183, -47.6, -188, -43.8], 'n', 0, 5.8, LIME, T4, 'n', 3],
  [[-200.4, -60.8, -186.4, -58.9, -188, -49.2, -202.2, -51.8], 'e', 1, 6.4, LIME, T3, 'nw', 3],
  [[-203, -51.8, -188, -48.9, -191, -29.6, -205.6, -31.8], 'n', 3, 6.6, LIME, T1, 'wse', 1],
  [[-189.4, -37.4, -181, -36.8, -182, -27.3, -190.8, -28.8], 'e', 0, 5.8, CREAM, T4, 's', 3],
  [[-181, -40, -171, -37.8, -171.6, -25.9, -182, -27.3], 'e', 0, 6.4, LIME, T5, 's', 3],
  [[-171, -37.8, -163, -35.8, -165.8, -24.4, -171.6, -25.9], 'n', 2, 6.8, ROSE, T2, 's', 3],
  [[-165.4, -33.4, -156.7, -30.6, -157.6, -22.9, -165.8, -24.6], 'e', 0, 6, LIME, T2, 's', 3],
  [[-156.7, -30.8, -150.4, -29, -151.4, -21, -157.6, -22.8], 'e', 0, 6.4, CREAM, T1, 's', 3],
  [[-164, -37.8, -152.4, -36.9, -152.4, -31.6, -163.4, -33], 'e', 0, 4.4, LIME, T3, '', 3],
  [[-196.4, 37.6, -177, 35.6, -176.4, 45, -196, 48], 'e', 1, 6.2, LIME, T3, 'nw', 1],
  [[-177, 35.6, -169.6, 35.6, -169.6, 45, -176.4, 45], 'n', 1, 6.6, STRAW, T2, 'ne', 1],
  [[-183, 44, -162.9, 43, -162.9, 53.4, -182, 55.6], 'e', 2, 6.6, LIME, T1, 'se', 1],
  [[-161.8, 43, -146.8, 41.6, -146.6, 51.9, -161.4, 52.4], 'e', 2, 6.8, LIME, T1, 'nes', 1],
  [[-174, 58, -149.6, 55, -149.6, 62, -173.4, 66.6], 'e', 0, 6.4, LIME, T4, 'n', 1],
  [[-151.6, 55.2, -146.6, 53.8, -140.3, 71, -152.2, 74], 'n', 1, 7, CREAM, T1, 'ne', 1],
  [[-152.4, 74, -140.3, 71, -134.3, 84, -148.4, 87], 'n', 0, 6.4, LIME, T5, 'e', 1],
  [[-148.4, 87, -134.3, 84, -130.6, 91.6, -145.2, 97.6], 'n', 0, 6.8, STRAW, T2, 'e', 1],
  [[-145.2, 97.6, -130.4, 92, -124.2, 106.6, -143.4, 105.2], 'e', 2, 7.4, LIME, T1, 'e', 1],
  [[-143.4, 105.2, -124.2, 106.6, -134.4, 121.4, -146.4, 112.4], 'n', 0, 7.4, LIME, T1, 'e', 1],
  [[-148, 112.4, -134.4, 121.6, -144.4, 137, -155, 129.2], 'n', 2, 7.2, LIME, T4, 'esw', 1],
  [[-165.4, 77, -153, 74.6, -152.6, 89, -166, 88.2], 'e', 0, 5.4, LIME, T3, 'w', 3],
  [[-185.4, 59, -181.6, 58.6, -180.8, 80, -185.4, 80], 'n', 0, 5.8, LIME, T1, 'n', 3],
  [[-181.6, 59, -174.4, 58, -174, 67, -181, 69], 'e', 0, 5.8, CREAM, T2, 'n', 3],
  // the block north of the lane
  [[-154, -132.4, -142.4, -131, -147.4, -118.6, -158.4, -121.6], 'n', 0, 6.4, LIME, T1, 'w', 3],
  [[-140, -130.4, -124.2, -128, -125, -123.6, -141, -125.6], 'e', 0, 5.6, CREAM, T3, 'e', 3],
  [[-139.6, -124.4, -125.2, -122, -126.6, -115.2, -138.8, -117], 'n', 0, 7, LIME, T4, 'e', 3],
  [[-138.8, -117, -126.6, -115.2, -128.6, -108.4, -139, -110.4], 'n', 0, 6.4, STRAW, T2, 'e', 3],
  [[-143, -105.6, -129.4, -104, -130.6, -98.4, -145, -99], 'e', 0, 6.4, LIME, T1, 'ne', 3],
  [[-147, -98.4, -130.8, -98.4, -133.2, -88.8, -147.4, -90.8], 'e', 3, 7, LIME, T1, 'esw', 3],
  [[-163, -107.4, -150, -106.4, -154, -97.8, -167.4, -97.4], 'e', 0, 6.2, LIME, T1, 'w', 3],
  [[-167.4, -97.4, -154.2, -97.8, -155, -90, -170, -92.4], 'e', 0, 5, LIME, T3, 'sw', 3],
  // the block farther west
  [[-229.6, -67.4, -217.6, -64.6, -220, -55, -231.4, -58.4], 'e', 0, 6.4, LIME, T1, 'ns', 3],
  [[-216.4, -64.4, -205, -63, -207.4, -55.6, -217.4, -58.4], 'n', 0, 6, CREAM, T3, 'n', 3],
  [[-216, -58.4, -207.2, -56.6, -213.6, -32.2, -219.8, -35], 'n', 0, 6.6, LIME, T2, 'wse', 3],
  [[-225.4, -47, -219, -46.4, -220, -37, -226.4, -38], 'e', 0, 6, LIME, T3, 's', 3],
  [[-237.2, -45.8, -226, -44.4, -226.6, -34.6, -239.4, -38], 'e', 1, 6.6, STRAW, T2, 'sw', 3],
  [[-232, -56.8, -225, -55.6, -226, -45, -235, -46.4], 'e', 0, 4.2, LIME, T5, '', 3],
];
/** Short rows drawn as one house each in the two middle levels. */
const MERGED = [
  [[-200.4, -60.8, -161.6, -53.4, -163.4, -43.4, -202.2, -51.8], 'e', 1, 6.3, LIME, T3, ''],
  [[-189.4, -37.4, -163, -35.8, -165.8, -24.4, -190.8, -28.8], 'e', 0, 6.3, LIME, T2, ''],
  [[-165.4, -33.4, -150.4, -29, -151.4, -21, -165.8, -24.4], 'e', 0, 6.2, LIME, T1, ''],
  [[-185.4, 59, -174.4, 58, -174, 69, -185.4, 72], 'n', 0, 5.8, LIME, T1, ''],
  [[-155.6, -133, -142.4, -131, -147.4, -118.6, -158.4, -121.6], 'n', 0, 6.4, LIME, T1, ''],
  [[-140, -130.4, -124.2, -128, -128.6, -108.4, -139.6, -110.4], 'n', 0, 6.6, LIME, T2, ''],
  [[-144, -105.6, -129.4, -104, -133.2, -88.8, -147.4, -90.8], 'n', 2, 6.8, LIME, T1, ''],
  [[-163, -107.4, -150, -106.4, -155, -90, -170, -92.4], 'n', 0, 5.8, LIME, T1, ''],
  [[-216, -64.4, -205, -63, -213.6, -32.2, -219.8, -35], 'n', 0, 6.6, LIME, T2, ''],
  [[-229.6, -67.4, -217.6, -64.6, -220, -37, -232, -39], 'n', 0, 6.2, LIME, T3, ''],
];
/** The same rows as a few plain blocks for the farthest level. */
const ROWS = [
  [[-146, -85.5, -133.3, -84.6, -139.2, -49.4, -152.8, -57.3], 'n', 3, 6.8, LIME, T1],
  [[-200.4, -60.8, -140, -48.4, -144, -18.8, -205.6, -31.8], 'e', 3, 6.4, LIME, T1],
  [[-155, 55.4, -146.6, 53.8, -130.6, 91.6, -145.2, 97.6], 'n', 0, 6.8, LIME, T1],
  [[-145.2, 97.6, -130.4, 92, -124.2, 106.6, -146.4, 112.4], 'n', 0, 7.4, LIME, T1],
  [[-184, 40, -146.8, 41.6, -146.6, 51.9, -182, 55.6], 'e', 3, 6.6, LIME, T1],
  [[-175, -72, -155.6, -63.8, -157, -57.6, -178, -64.8], 'e', 0, 6.2, LIME, T1],
  [[-148, 110, -128, 108, -144.4, 137, -155, 129.2], 'n', 2, 7.2, LIME, T4],
  [[-157, -133, -124.2, -128, -133.2, -88.8, -168, -92.4], 'n', 3, 6.6, LIME, T1],
  [[-229.6, -67.4, -205, -63, -213.6, -32.2, -238, -37], 'n', 3, 6.6, LIME, T2],
];

/** Whether the point (x, z) stands inside one of the houses. */
const taken = (x, z, rows) =>
  rows.some(([q]) => [0, 1, 2, 3].every((i) => {
    const [a, b, c, d] = [q[2 * i], q[2 * i + 1], q[(2 * i + 2) % 8], q[(2 * i + 3) % 8]];
    return (c - a) * (z - b) - (d - b) * (x - a) > 0;
  }));

/** One house: plastered walls into the ground, a closed tiled roof with 0.4 m eaves, windows on its street sides. */
function house(out, L, [q, ridge, hips, high, wall, tile, sides], rows, pitch = 0.42) {
  const c = [0, 1, 2, 3].map((i) => [q[2 * i], q[2 * i + 1]]);
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    span = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const heart = mid(mid(c[0], c[2]), mid(c[1], c[3])),
    eave = land(...heart) + high,
    foot = Math.min(...c.map((p) => land(...p))) - 3;
  const face = (i) => {
    const a = c[(i + 1) % 4],
      b = c[i],
      l = span(a, b);
    return [facade(a, [(b[0] - a[0]) / l, (b[1] - a[1]) / l]), l, mid(a, b)];
  };
  for (let i = 0; i < 4; i++) {
    const [F, l] = face(i);
    flat(out, 'plaster', F, 0, l, foot, eave, 0, wall);
  }
  // the roof: r0 r1 is the first gable end, r2 r3 the other
  const r = ridge === 'n' ? c : [c[3], c[0], c[1], c[2]];
  const wide = Math.min(span(r[0], r[1]), span(r[2], r[3])),
    long = span(mid(r[0], r[1]), mid(r[2], r[3]));
  const top = eave + (wide / 2) * pitch;
  const to = (a, b, d) => {
    const l = span(a, b) || 1;
    return [((b[0] - a[0]) / l) * d, ((b[1] - a[1]) / l) * d];
  };
  const o = L < 3 ? 0 : 0.4;
  const push = (i, across, along, hip) => {
    const u = to(across, r[i], o),
      v = to(along, r[i], hip ? o : 0);
    return [r[i][0] + u[0] + v[0], r[i][1] + u[1] + v[1]];
  };
  const e = [push(0, r[1], r[3], hips & 1), push(1, r[0], r[2], hips & 1), push(2, r[3], r[1], hips & 2), push(3, r[2], r[0], hips & 2)];
  const P = mid(e[0], e[1]),
    Q = mid(e[3], e[2]);
  const inset = Math.min(wide / 2, long * 0.45),
    dp = hips & 1 ? to(P, Q, inset) : [0, 0],
    dq = hips & 2 ? to(Q, P, inset) : [0, 0];
  const at = (p, y) => [p[0], y, p[1]];
  const R = at([P[0] + dp[0], P[1] + dp[1]], top),
    G = at([Q[0] + dq[0], Q[1] + dq[1]], top),
    E = e.map((p) => at(p, eave));
  quad4(out, 'tile', E[2], E[1], R, G, tile);
  quad4(out, 'tile', E[0], E[3], G, R, tile);
  tri(out, hips & 1 ? 'tile' : 'plaster', E[1], E[0], R, hips & 1 ? tile : wall);
  tri(out, hips & 2 ? 'tile' : 'plaster', E[3], E[2], G, hips & 2 ? tile : wall);
  if (L > 2) quad4(out, 'plaster', E[0], E[1], E[2], E[3], wall);
  if (L < 2) return;
  // seen from the west the rows show their backs: the middle level keeps those windows, the closest has the street sides too
  const open = (s) => {
    const [F, l] = face('nesw'.indexOf(s)),
      [x, , z] = F.P(l / 2, 0, 3);
    return l > 4 && !taken(x, z, rows);
  };
  for (const s of L > 2 ? [...new Set([...sides, 'w'])].filter(open) : ['w', 's'].filter(open)) {
    const [F, l, m] = face('nesw'.indexOf(s)),
      ground = land(...m),
      step = L > 2 ? 3.2 : 8,
      n = Math.max(1, Math.round((l - 1) / step)),
      bay = l / n;
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5) * bay,
        door = j % 3 === 1 || n === 1;
      for (const [y, Y, w] of high < 5
        ? [[0.1, 2.3, 0.55]]
        : [
            [door ? 0.05 : 1, 2.4, door ? 0.6 : 0.5],
            [3.7, 5.2, 0.5],
          ]) {
        if (L > 2 && s === 'e') flat(out, 'stone', F, u - w - 0.16, u + w + 0.16, ground + y - (door && y < 1 ? 0 : 0.16), ground + Y + 0.16, 0.03, LIOZ);
        flat(out, 'glass', F, u - w, u + w, ground + y, ground + Y, L > 2 ? 0.06 : 0.04, door && y < 1 ? DOOR : GLASS);
      }
    }
  }
  if (L > 2 && long > 9) {
    // a chimney beside the ridge
    const t = 0.32,
      x = R[0] + (G[0] - R[0]) * t + (r[1][0] - r[0][0]) * 0.12,
      z = R[2] + (G[2] - R[2]) * t + (r[1][1] - r[0][1]) * 0.12;
    abox(out, 'plaster', [x - 0.45, top - 1.4, z - 0.35], [x + 0.45, top + 0.7, z + 0.35], wall);
  }
}
function town(out, L) {
  const rows = L < 2 ? ROWS.filter((_, i) => L || i < 2 || i === 7) : L > 2 ? HOUSES : [...HOUSES.filter((h) => h[7] < 3), ...MERGED];
  for (const h of rows) house(out, L, h, rows);
}

// ---------------------------------------------------------------------------------- levels

function build(out, L) {
  palace(out, L);
  pavilion(out, L, -1);
  pavilion(out, L, 1);
  moat(out, L, -1);
  moat(out, L, 1);
  churchFront(out, L);
  belfry(out, L, -1);
  belfry(out, L, 1);
  basilica(out, L);
  dome(out, L);
  terreiro(out, L);
  town(out, L);
}

const wrap = (draw, maxTriangles, dropUnseen = false) => layered(outward(draw, { maxTriangles, dropUnseen }), { over: ['paving', 'plaster', 'stone', 'roof', 'tile', 'glass'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000, true);
export const buildCloseup = wrap(raw.closeup, 64000);
