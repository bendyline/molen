/** SciTech in Al Khobar: a plain two-floor museum on its mapped outline, with a paneled dome and a small observatory. */
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.92, metallic: 0 },
  dome: { slot: 'trim', graph: 'metal_painted', roughness: 0.34, metallic: 0.18 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Window band and joints',
    roughness: 0.3,
    metallic: 0.12,
  },
};

const pale = rgb('dcd8cf');
const base = rgb('bdb7ab');
const coping = rgb('e4e0d8');
const roofTint = rgb('c9c5bc');
const metal = ['c4cace', 'b7bec3', 'd0d5d8'].map(rgb);
const metalMean = rgb('c4cacd');
const joint = rgb('7e868b');

const FOOT = -4;
const TOP = 11;
const DRUM = 6;
const RADIUS = 12.6;
const TOWER = 14;
const TOWER_RADIUS = 5;

const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const num = (a, b, t) => a + (b - a) * t;
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

function tri(out, slot, a, b, c, toward, tint) {
  if (Math.hypot(...cross(sub(b, a), sub(c, a))) < 1e-6) return;
  let p = [a, b, c];
  let n = normalFor(a, b, c);
  if (dot(n, toward) < 0) {
    p = [a, c, b];
    n = normalFor(a, c, b);
  }
  const uv = p.map((q) => [
    (Math.abs(n[0]) > Math.abs(n[2]) ? q[2] : q[0]) / 4,
    (Math.abs(n[1]) > 0.8 ? q[2] : q[1]) / 4,
  ]);
  out.addTriangle(slot, 'palette:#ffffff', p, n, uv, tint);
}
function four(out, slot, a, b, c, d, toward, tint) {
  tri(out, slot, a, b, c, toward, tint);
  tri(out, slot, a, c, d, toward, tint);
}

/** Mapped corner in meters east and north of the anchor. */
const mapped = ([east, north]) => [east, -north];
// Corners of way 1544665782, clockwise on the map from the dome block; the drum of the observatory is left out.
const DOME_BLOCK = [
  [-0.3, -68.2],
  [-5.9, -41.4],
  [21, -36.1],
  [27, -61.8],
].map(mapped);
const HALL = [
  [-5.9, -41.4],
  [-24.1, -45.6],
  [-40.2, 29.5],
  [-34.3, 36.2],
  [-46.2, 43.9],
  [-48.5, 57.8],
  [-36.4, 50.3],
  [-35, 52],
  [-26, 46.7],
  [-21.9, 50],
  [-14.3, 54.6],
  [-2.4, 58.3],
  [-2.2, 61.6],
  [7.3, 69.1],
  [34.4, 38.6],
  [35.6, 32.5],
  [46.4, 19.4],
  [39.5, 13.4],
  [49.1, -29.7],
  [21, -36.1],
].map(mapped);
const DOME = mapped([10.5, -51.9]);
const TOWER_AT = mapped([33.2, 43.9]);

/** Offset of a closed plan line, positive to the inside. */
function inset(ring, d) {
  const n = ring.length;
  const area = ring.reduce(
    (s, p, i) => s + p[0] * ring[(i + 1) % n][1] - ring[(i + 1) % n][0] * p[1],
    0,
  );
  const g = Math.sign(area);
  return ring.map((p, i) => {
    const [a, b] = [ring[(i + n - 1) % n], ring[(i + 1) % n]];
    const u = [p[0] - a[0], p[1] - a[1]];
    const v = [b[0] - p[0], b[1] - p[1]];
    const [lu, lv] = [Math.hypot(...u), Math.hypot(...v)];
    const nu = [(-u[1] / lu) * g, (u[0] / lu) * g];
    const nv = [(-v[1] / lv) * g, (v[0] / lv) * g];
    const k = d / Math.max(0.35, 1 + nu[0] * nv[0] + nu[1] * nv[1]);
    return [p[0] + (nu[0] + nv[0]) * k, p[1] + (nu[1] + nv[1]) * k];
  });
}

/** Plain block over a plan line: base, wall, coping and a roof one meter lower. */
/** The dome is opaque. For the unsurveyed hall, use shaded gallery windows
 * above a mostly solid base. Put a glazed door beside the dome on the elevation
 * facing the southern parking aisle (OSM way 1010859887). */
function openings(out, detail, i, a, b, away) {
  if (detail === 0) return;
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (length < 10) return;
  const ux = (b[0] - a[0]) / length;
  const uz = (b[1] - a[1]) / length;
  const sign = uz * away[0] - ux * away[2] > 0 ? 1 : -1;
  const point = (u, y, depth) => [
    a[0] + ux * u + uz * sign * depth,
    y,
    a[1] + uz * u - ux * sign * depth,
  ];
  const panel = (slot, lo, hi, y, top, depth, tint) =>
    four(
      out,
      slot,
      point(lo, y, depth),
      point(hi, y, depth),
      point(hi, top, depth),
      point(lo, top, depth),
      away,
      tint,
    );
  const shade = (lo, hi, y, d) => {
    const top = y + 0.28;
    for (const h of [y, top]) {
      four(
        out,
        'wall',
        point(lo, h, 0),
        point(hi, h, 0),
        point(hi, h, d),
        point(lo, h, d),
        [0, h === top ? 1 : -1, 0],
        coping,
      );
    }
    panel('wall', lo, hi, y, top, d, base);
    for (const u of [lo, hi]) {
      const k = u === lo ? -1 : 1;
      four(
        out,
        'wall',
        point(u, y, 0),
        point(u, y, d),
        point(u, top, d),
        point(u, top, 0),
        [ux * k, 0, uz * k],
        base,
      );
    }
  };
  const blueGrey = rgb('546c74');
  const bays = Math.max(1, Math.floor(length / 6));
  const pitch = length / bays;
  for (let j = 0; j < bays; j++) {
    const u = (j + 0.5) * pitch;
    panel('glass', u - 1.92, u + 1.92, 6.32, 8.1, 0.075, blueGrey);
    if (detail >= 2) {
      shade(u - 2.18, u + 2.18, 8.14, 0.53);
      for (const dx of [-0.65, 0.65])
        panel('wall', u + dx - 0.06, u + dx + 0.06, 6.31, 8.11, 0.11, coping);
    }
  }
  if (i !== 18) return;
  const mid = length / 2;
  panel('glass', mid - 5.55, mid + 5.55, 0.08, 4.04, 0.08, blueGrey);
  shade(mid - 6.8, mid + 6.8, 4.12, 2.15);
  if (detail > 1) {
    for (let k = -3; k <= 3; k++)
      panel('wall', mid + k * 1.77 - 0.08, mid + k * 1.77 + 0.08, 0.07, 4.08, 0.12, coping);
    panel('wall', mid - 5.55, mid + 5.55, 3, 3.14, 0.13, coping);
  }
}

function block(out, detail, ring, top) {
  const inner = inset(ring, 0.5);
  const up = (p, y) => [p[0], y, p[1]];
  ring.forEach((a, i) => {
    const k = (i + 1) % ring.length;
    const [b, c, d] = [ring[k], inner[k], inner[i]];
    const away = [(a[0] + b[0] - c[0] - d[0]) / 2, 0, (a[1] + b[1] - c[1] - d[1]) / 2];
    if (ring === HALL) openings(out, detail, i, a, b, away);
    if (detail >= 1) {
      four(out, 'wall', up(a, FOOT), up(b, FOOT), up(b, 0.9), up(a, 0.9), away, base);
      four(out, 'wall', up(a, 0.9), up(b, 0.9), up(b, top), up(a, top), away, pale);
      four(out, 'wall', up(a, top), up(b, top), up(c, top), up(d, top), [0, 1, 0], coping);
      const back = away.map((v) => -v);
      four(out, 'wall', up(d, top - 1), up(c, top - 1), up(c, top), up(d, top), back, coping);
    } else four(out, 'wall', up(a, FOOT), up(b, FOOT), up(b, top), up(a, top), away, pale);
  });
  const lid = detail >= 1 ? inner : ring;
  const y = detail >= 1 ? top - 1 : top;
  const ix = earcut(lid.flat());
  for (let i = 0; i < ix.length; i += 3)
    tri(
      out,
      'roof',
      up(lid[ix[i]], y),
      up(lid[ix[i + 1]], y),
      up(lid[ix[i + 2]], y),
      [0, 1, 0],
      roofTint,
    );
}

/** Half dome of flat metal panels on a low ring. */
function dome(out, detail, at, radius, foot, spring, tints) {
  const n = [12, 20, 32, 48][detail];
  const rows = [3, 5, 8, 12][detail];
  const p = (i, j, r = radius) => {
    const a = (2 * Math.PI * i) / n;
    const b = (Math.PI / 2) * (j / rows);
    return [
      at[0] + r * Math.cos(b) * Math.sin(a),
      spring + r * Math.sin(b),
      at[1] + r * Math.cos(b) * Math.cos(a),
    ];
  };
  const low = (q, y) => [q[0], y, q[2]];
  for (let i = 0; i < n; i++) {
    const c = p(i + 0.5, 0);
    const away = [c[0] - at[0], 0, c[2] - at[1]];
    four(out, 'wall', low(p(i, 0), foot), low(p(i + 1, 0), foot), p(i + 1, 0), p(i, 0), away, pale);
    for (let j = 0; j < rows; j++) {
      const m = sub(p(i + 0.5, j + 0.5), [at[0], spring, at[1]]);
      const tint = detail >= 2 ? tints[(i * 5 + j * 7 + ((i * j) % 3)) % 3] : metalMean;
      four(out, 'dome', p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), m, tint);
      if (detail < 3 || radius < 8) continue;
      // Joints as thin strips a little outside the panels.
      const f = 0.05 / (radius * (Math.PI / 2 / rows));
      const r = radius + 0.05;
      if (j)
        four(
          out,
          'glass',
          p(i, j - f, r),
          p(i + 1, j - f, r),
          p(i + 1, j + f, r),
          p(i, j + f, r),
          m,
          joint,
        );
      const g = 0.05 / ((2 * Math.PI * radius * Math.cos((Math.PI / 2) * ((j + 0.5) / rows))) / n);
      if (j < rows - 1)
        four(
          out,
          'glass',
          p(i - g, j, r),
          p(i + g, j, r),
          p(i + g, j + 1, r),
          p(i - g, j + 1, r),
          m,
          joint,
        );
    }
  }
}

function build(out, detail) {
  block(out, detail, HALL, TOP);
  block(out, detail, DOME_BLOCK, DRUM);
  dome(out, detail, DOME, RADIUS, detail >= 1 ? DRUM - 1.2 : DRUM - 0.2, DRUM + 0.8, metal);
  dome(out, Math.max(0, detail - 1), TOWER_AT, TOWER_RADIUS, FOOT, TOWER, metal);
}
export const buildMaster = (out) => build(out, 3);
export const buildStreet = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
