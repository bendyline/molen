/** 360 Mall, the round building of 2009: a stone drum with leaning cream strips, a dark west block and a tall blade. */
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.9, metallic: 0 },
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.92, metallic: 0 },
  strip: { slot: 'trim', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.92, metallic: 0 },
  panel: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.1 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Skylight glass and panel joints',
    roughness: 0.3,
    metallic: 0.12,
  },
};

const sand = rgb('dcbd8e');
// Mean of the five stones in the base.
const mixed = rgb('a68d70');
const stones = ['8d7a66', 'b39a76', '9b8a78', 'c2a47e', 'a0815f'].map(rgb);
const cream = rgb('d3c6a8');
const joint = rgb('9d9078');
const slate = ['3b464b', '4c5f66', '343d42'].map(rgb);
const slateMean = rgb('414e53');
const plateTint = rgb('2c3134');
const coping = rgb('c6b691');
const roofTint = rgb('c3bcae');
const plum = rgb('5e2c58');
const edge = rgb('d8d3cb');
const pane = rgb('6f8790');
const bar = rgb('b9bcba');

const RAD = Math.PI / 180;
const R = 96.9;
const TOP = 25;
const BASE = 10.5;
const FOOT = -9.5;
const BOX = 22.5;
const BLADE = 33;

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
/** Upright wall over a plan line; `side` is any point on its open side. */
function wall(out, slot, a, b, y0, y1, side, tint) {
  const toward = [side[0] - (a[0] + b[0]) / 2, 0, side[1] - (a[1] + b[1]) / 2];
  four(
    out,
    slot,
    [a[0], y0, a[1]],
    [b[0], y0, b[1]],
    [b[0], y1, b[1]],
    [a[0], y1, a[1]],
    toward,
    tint,
  );
}

/** Whole number that varies irregularly from block to block. */
function scatter(seed, i, j) {
  const h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(seed, 69069);
  return Math.imul(h ^ (h >>> 13), 1274126177) >>> 16;
}

/** Base of mixed stones: single blocks in the near model, their mean color in the far levels. */
function baseWall(out, detail, a, b, side) {
  if (detail < 3) return wall(out, 'base', a, b, FOOT, BASE, side, mixed);
  wall(out, 'base', a, b, FOOT, -0.5, side, mixed);
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.3));
  const rows = 12;
  const at = (t) => [num(a[0], b[0], t), num(a[1], b[1], t)];
  const seed = Math.round(Math.abs(a[0] * 7.3 + a[1] * 3.1));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < rows; j++) {
      const pick = scatter(seed, i, j) % stones.length;
      const y = (k) => num(-0.5, BASE, k / rows);
      wall(out, 'base', at(i / n), at((i + 1) / n), y(j), y(j + 1), side, stones[pick]);
    }
  return undefined;
}

/** Point of the mapped circle; 0 degrees is south, positive to the east. */
const polar = (deg, r = R) => [r * Math.sin(deg * RAD), r * Math.cos(deg * RAD)];
/** Mapped corner, given in meters east and north of the public reference point. */
const mapped = (east, north) => [east + 45.5, -(north + 83)];

// The map starts the circle at -32.9 degrees; the photograph shows the stone wall running on behind the dark block.
const ARC0 = -50.5;
const ARC1 = 119.1;
// Straight sides of way 164141057 after the arc, counter-clockwise from the east round the north to the west.
const NORTH = [
  [45.6, -11.1],
  [47.5, -11.4],
  [50.3, 9.4],
  [24.3, 13.3],
  [15.9, 14.5],
  [15.1, 10.6],
  [-57.6, 21.3],
  [-58.5, 11.7],
  [-74.1, 13.5],
  [-73, 23.1],
  [-77.5, 23.5],
  [-79.4, 12.7],
  [-81.8, 13.3],
  [-84.3, -0.1],
  [-92, -41.8],
  [-99.6, -82.8],
].map((p) => mapped(...p));
// Dark block at the west end: mapped corners, then its street front inside the mapped lane, then the wall it leans on.
const WEST = [
  mapped(-99.6, -82.8),
  mapped(-121, -79.3),
  mapped(-126.8, -126.4),
  polar(-53.6, 97.6),
  polar(-47, 97.6),
  polar(-47),
  polar(ARC0),
];

// Cream strips: angles at the top (left, right) and at the foot (left, right). Up to 24 degrees they are read
// in the photograph; the rest repeats the same rhythm round the side that no photograph shows.
const STRIPS = [
  [-45.2, -42.4, -44.2, -42.7],
  [-37.4, -35.9, -39.4, -36.4],
  [-31.4, -30.3, -35, -32],
  [-26.2, -24.9, -28, -25.2],
  [-20.3, -16.9, -19.1, -16.6],
  [-9.6, -7, -11.6, -7.9],
  [10.2, 12.6, 10.8, 12.5],
  [16.4, 19.6, 18.2, 19.4],
  [25.4, 27.2, 22.8, 26.6],
  [33.2, 35.4, 31, 35],
  [40.4, 43.6, 41.6, 43.4],
  [50.2, 52, 47.8, 51.6],
  [57.6, 60, 55.8, 59.6],
  [64.8, 68, 66, 67.8],
  [75, 76.8, 72.6, 76.4],
  [82.2, 84.6, 80.2, 84.2],
  [89.4, 92.6, 90.6, 92.4],
  [99.4, 101.2, 97, 100.8],
  [106.6, 109, 104.8, 108.6],
];
const NOTCH = -5.2;
const DEEP = 87;

/** Middle line of the blade, t from 0 (street end) to 1 (over the roof), bowed to the west. */
const blade = (t) => {
  const a = polar(1, 100.6);
  const b = polar(4.6, 79.4);
  const bow = 1.1 * 4 * t * (1 - t);
  return [num(a[0], b[0], t) - bow, num(a[1], b[1], t)];
};
const bladeAt = (r) => {
  let [lo, hi] = [0, 1];
  for (let i = 0; i < 30; i++) {
    const m = (lo + hi) / 2;
    if (Math.hypot(...blade(m)) > r) lo = m;
    else hi = m;
  }
  return lo;
};
const angleOf = (p) => Math.atan2(p[0], p[1]) / RAD;

/** Bays of one stretch of the arc: [top left, top right, foot left, foot right, is strip]. */
function bays(from, to, step) {
  const list = [];
  let [t, f] = [from, from];
  const stone = (t1, f1) => {
    const n = Math.max(1, Math.round((t1 - t) / step));
    for (let i = 0; i < n; i++)
      list.push([
        num(t, t1, i / n),
        num(t, t1, (i + 1) / n),
        num(f, f1, i / n),
        num(f, f1, (i + 1) / n),
        false,
      ]);
    [t, f] = [t1, f1];
  };
  for (const [a, b, c, d] of STRIPS) {
    if (Math.min(a, c) < from || Math.max(b, d) > to) continue;
    stone(a, c);
    list.push([a, b, c, d, true]);
    [t, f] = [b, d];
  }
  stone(to, to);
  return list;
}

const STEP = [12, 7, 4, 2.4];
function arc(out, detail, from, to) {
  const set = detail >= 2 ? 0.3 : 0;
  const back = detail >= 2 ? 0.35 : 0;
  const p3 = (deg, y, r = R) => {
    const p = polar(deg, r);
    return [p[0], y, p[1]];
  };
  for (const [a, b, c, d, strip] of bays(from, to, STEP[detail])) {
    const m = polar((c + d) / 2, 1);
    const face = [m[0], 0, m[1]];
    const r = strip ? R - set : R;
    four(
      out,
      strip ? 'strip' : 'stone',
      p3(c, BASE, r),
      p3(d, BASE, r),
      p3(b, TOP, r),
      p3(a, TOP, r),
      face,
      strip ? cream : sand,
    );
    baseWall(out, detail, polar(c, R - back), polar(d, R - back), polar((c + d) / 2, R + 20));
    if (detail < 2) continue;
    four(
      out,
      'stone',
      p3(c, BASE, R - back),
      p3(d, BASE, R - back),
      p3(d, BASE, r),
      p3(c, BASE, r),
      [0, -1, 0],
      sand,
    );
    if (!strip) continue;
    // Stone jambs beside the recessed strip, and the joints of its panels.
    four(
      out,
      'stone',
      p3(c, BASE, r),
      p3(c, BASE),
      p3(a, TOP),
      p3(a, TOP, r),
      [Math.cos(c * RAD), 0, -Math.sin(c * RAD)],
      sand,
    );
    four(
      out,
      'stone',
      p3(d, BASE, r),
      p3(d, BASE),
      p3(b, TOP),
      p3(b, TOP, r),
      [-Math.cos(d * RAD), 0, Math.sin(d * RAD)],
      sand,
    );
    if (detail < 3) continue;
    for (const y of [13.4, 16.3, 19.2, 22.1]) {
      const s = (y - BASE) / (TOP - BASE);
      const [l, k] = [num(c, a, s), num(d, b, s)];
      four(
        out,
        'glass',
        p3(l, y - 0.04, r + 0.04),
        p3(k, y - 0.04, r + 0.04),
        p3(k, y + 0.04, r + 0.04),
        p3(l, y + 0.04, r + 0.04),
        face,
        joint,
      );
    }
  }
}

/** Plan of the high building; corners on the arc follow the bays so that wall, coping and roof meet. */
function plan(detail) {
  const end = angleOf(blade(bladeAt(R)));
  const ring = [];
  const along = (from, to) => {
    for (const b of bays(from, to, STEP[detail])) ring.push(polar(b[0]));
    ring.push(polar(to));
  };
  along(ARC0, NOTCH);
  ring.push(polar(NOTCH, DEEP));
  for (const r of [DEEP, 92]) ring.push(blade(bladeAt(r)));
  along(end, ARC1);
  ring.push(...NORTH);
  return { ring, end };
}

/** The ring moved inwards by `d`. */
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
function lid(out, slot, ring, y, tint) {
  const ix = earcut(ring.flat());
  for (let i = 0; i < ix.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => [ring[ix[i + k]][0], y, ring[ix[i + k]][1]]);
    tri(out, slot, a, b, c, [0, 1, 0], tint);
  }
}
/** Flat roof one meter below a coping, or level with the wall in the far levels. */
function roof(out, detail, ring, top) {
  if (detail < 1) return lid(out, 'roof', ring, top, roofTint);
  const inner = inset(ring, 0.6);
  ring.forEach((a, i) => {
    const k = (i + 1) % ring.length;
    const [b, c, d] = [ring[k], inner[k], inner[i]];
    const up = (p, y) => [p[0], y, p[1]];
    four(out, 'strip', up(a, top), up(b, top), up(c, top), up(d, top), [0, 1, 0], coping);
    const n = [d[0] - a[0] + c[0] - b[0], 0, d[1] - a[1] + c[1] - b[1]];
    four(out, 'strip', up(d, top - 1), up(c, top - 1), up(c, top), up(d, top), n, coping);
  });
  return lid(out, 'roof', inner, top - 1, roofTint);
}

/** Straight stone sides: pale sandstone over the dark base. */
function straight(out, detail, a, b, side) {
  wall(out, 'stone', a, b, BASE, TOP, side, sand);
  baseWall(out, detail, a, b, side);
}
const outside = (a, b, sign) => [
  (a[0] + b[0]) / 2 + sign * (b[1] - a[1]),
  (a[1] + b[1]) / 2 - sign * (b[0] - a[0]),
];

function sides(out, detail) {
  const ring = [polar(ARC1), ...NORTH, polar(ARC0)];
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = [ring[i - 1], ring[i]];
    // Behind the dark block only the part above its roof is open.
    if (i === ring.length - 1) wall(out, 'stone', a, b, BOX - 1.2, TOP, outside(a, b, -1), sand);
    else straight(out, detail, a, b, outside(a, b, -1));
  }
  const inner = polar(NOTCH, DEEP);
  const far = blade(bladeAt(DEEP));
  straight(out, detail, polar(NOTCH), inner, polar(0, 92));
  straight(out, detail, inner, far, polar(0, 92));
}

/** Dark block of upright metal slats on the stone base, with a plain sign plate on the street front. */
function west(out, detail) {
  for (let i = 1; i < WEST.length - 1; i++) {
    const [a, b] = [WEST[i - 1], WEST[i]];
    const side = outside(a, b, -1);
    const d = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(...d);
    const o = [side[0] - (a[0] + b[0]) / 2, side[1] - (a[1] + b[1]) / 2].map((v) => v / l);
    const at = (t, k) => [a[0] + d[0] * t + o[0] * k, a[1] + d[1] * t + o[1] * k];
    baseWall(out, detail, a, b, side);
    if (detail < 2) {
      wall(out, 'panel', a, b, BASE, BOX, side, slateMean);
      continue;
    }
    const n = Math.max(1, Math.round(l / 1.3));
    for (let k = 0; k < n; k++) {
      const deep = k % 2 && l > 4 ? -0.18 : 0;
      const tint = slate[(k * 5 + i) % 3];
      wall(out, 'panel', at(k / n, deep), at((k + 1) / n, deep), BASE, BOX, side, tint);
      if (!deep) continue;
      for (const [t, s] of [
        [k / n, 1],
        [(k + 1) / n, -1],
      ]) {
        const [p, q] = [at(t, 0), at(t, deep)];
        wall(out, 'panel', p, q, BASE, BOX, [p[0] + s * d[0], p[1] + s * d[1]], tint);
      }
      const y3 = (p) => [p[0], BASE, p[1]];
      four(
        out,
        'base',
        y3(at(k / n, 0)),
        y3(at((k + 1) / n, 0)),
        y3(at((k + 1) / n, deep)),
        y3(at(k / n, deep)),
        [0, 1, 0],
        mixed,
      );
    }
    if (i !== 4) continue;
    const [f0, f1] = [1 - 9.8 / l, 1 - 0.9 / l];
    const plate = (u, v, y0, y1, k, tint) =>
      wall(out, 'panel', at(u, k), at(v, k), y0, y1, side, tint);
    plate(f0, f1, 15, 20.4, 0.25, edge);
    plate(f0 + 0.15 / l, f1 - 0.15 / l, 15.15, 20.25, 0.31, plateTint);
    for (const [t, s] of [
      [f0, -1],
      [f1, 1],
    ]) {
      const [p, q] = [at(t, 0), at(t, 0.25)];
      wall(out, 'panel', p, q, 15, 20.4, [p[0] + s * d[0], p[1] + s * d[1]], edge);
    }
    for (const [y, s] of [
      [15, -1],
      [20.4, 1],
    ]) {
      const up = (p) => [p[0], y, p[1]];
      four(
        out,
        'panel',
        up(at(f0, 0)),
        up(at(f1, 0)),
        up(at(f1, 0.25)),
        up(at(f0, 0.25)),
        [0, s, 0],
        edge,
      );
    }
  }
  lid(out, 'roof', WEST, BOX, roofTint);
}

/** Tall curved advertising blade that cuts through the wall beside a recess. */
function bladePanel(out, detail) {
  const n = [2, 3, 6, 10][detail];
  const half = 0.45;
  const line = (t, s) => {
    const [a, b] = [blade(Math.max(0, t - 0.01)), blade(Math.min(1, t + 0.01))];
    const d = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(...d);
    const p = blade(t);
    return [p[0] + (d[1] / l) * half * s, p[1] - (d[0] / l) * half * s];
  };
  const up = (p, y) => [p[0], y, p[1]];
  const rim = detail >= 2 ? 0.35 : 0;
  for (let i = 0; i < n; i++) {
    const [t0, t1] = [i / n, (i + 1) / n];
    for (const s of [-1, 1]) {
      const [a, b] = [line(t0, s), line(t1, s)];
      const m = blade(t0);
      const side = [a[0] + (a[0] - m[0]) * 40, a[1] + (a[1] - m[1]) * 40];
      wall(out, 'panel', a, b, FOOT, BLADE - rim, side, plum);
      if (rim) wall(out, 'panel', a, b, BLADE - rim, BLADE, side, edge);
    }
    four(
      out,
      'panel',
      up(line(t0, -1), BLADE),
      up(line(t1, -1), BLADE),
      up(line(t1, 1), BLADE),
      up(line(t0, 1), BLADE),
      [0, 1, 0],
      edge,
    );
  }
  for (const [t, k] of [
    [0, -0.05],
    [1, 1.05],
  ]) {
    const p = blade(t);
    const q = blade(0.5);
    const side = [
      p[0] + (p[0] - q[0]) * Math.abs(k),
      p[1] + (p[1] - q[1]) * Math.abs(k) + (t ? -1 : 1),
    ];
    wall(out, 'panel', line(t, -1), line(t, 1), FOOT, BLADE, side, edge);
  }
}

/** Glazed roof over the fountain court, a low ridge with bars. */
function skylight(out, detail) {
  if (detail < 1) return;
  const [w, d, y0, y1, y2] = [18, 9, TOP - 1, TOP - 0.2, TOP + 2.2];
  for (const s of [-1, 1]) {
    wall(out, 'strip', [-w, s * d], [w, s * d], y0, y1, [0, s * 40], coping);
    wall(out, 'strip', [s * w, -d], [s * w, d], y0, y1, [s * 60, 0], coping);
    four(out, 'glass', [-w, y1, s * d], [w, y1, s * d], [w, y2, 0], [-w, y2, 0], [0, 1, s], pane);
    tri(out, 'glass', [s * w, y1, -d], [s * w, y1, d], [s * w, y2, 0], [s, 0, 0], pane);
    if (detail < 2) continue;
    const n = detail >= 3 ? 18 : 9;
    for (let i = 0; i <= n; i++) {
      const x = num(-w + 0.08, w - 0.08, i / n);
      four(
        out,
        'panel',
        [x - 0.08, y1 + 0.05, s * d],
        [x + 0.08, y1 + 0.05, s * d],
        [x + 0.08, y2 + 0.05, 0],
        [x - 0.08, y2 + 0.05, 0],
        [0, 1, s],
        bar,
      );
    }
  }
}

function build(out, detail) {
  const { ring, end } = plan(detail);
  arc(out, detail, ARC0, NOTCH);
  arc(out, detail, end, ARC1);
  sides(out, detail);
  roof(out, detail, ring, TOP);
  west(out, detail);
  bladePanel(out, detail);
  skylight(out, detail);
}
export const buildMaster = (out) => build(out, 3);
export const buildStreet = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
