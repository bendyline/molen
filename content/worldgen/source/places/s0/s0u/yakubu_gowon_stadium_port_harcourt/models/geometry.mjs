/**
 * Yakubu Gowon Stadium, Port Harcourt. Metres; y 0 is the running track; +z runs along the pitch to
 * the south-south-east, -x is the side of the sprint straight in the west. The plan is the mapped
 * bowl, track and infield. The nine separate stands and the unfinished frame of the main stand in the
 * west are measured in an open drone photograph of September 2025 whose camera was solved.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  steps: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.74, metallic: 0.05 },
  seats: { slot: 'wall', localRef: 'palette:#fffffe', name: 'Painted plastic seats', roughness: 0.6 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.05 },
  field: { slot: 'foundation', localRef: 'palette:#ffffff', name: 'Turf, track and lines', roughness: 0.92 },
};
const concrete = rgb('b4b0a4');
const pale = rgb('c6c2b6');
const dark = rgb('77776f');
const grey = rgb('9ba09d');
const white = rgb('dfddd4');
const turf = rgb('6f9150');
const apron = rgb('8b9a6a');
const track = rgb('9b5a48');

/** A flat piece, front on the side of `look`. */
function face(out, slot, points, look, color) {
  for (let i = 1; i + 1 < points.length; i++) {
    let p = [points[0], points[i], points[i + 1]];
    const u = p[1].map((v, k) => v - p[0][k]),
      w = p[2].map((v, k) => v - p[0][k]);
    if (Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) < 1e-3) continue;
    let n = normalFor(...p);
    if (n[0] * look[0] + n[1] * look[1] + n[2] * look[2] < 0) {
      p = [p[0], p[2], p[1]];
      n = normalFor(...p);
    }
    const uv = Math.abs(n[1]) > 0.6 ? (q) => [q[2] / 4, q[0] / 4] : Math.abs(n[0]) > Math.abs(n[2]) ? (q) => [q[2] / 4, q[1] / 4] : (q) => [q[0] / 4, q[1] / 4];
    out.addTriangle(slot, 'palette:#ffffff', p, n, p.map(uv), color);
  }
}
function level(out, slot, plan, height, color, up = 1) {
  const index = earcut(plan.flat(), [], 2);
  for (let i = 0; i < index.length; i += 3)
    face(out, slot, index.slice(i, i + 3).map((k) => [plan[k][0], typeof height === 'function' ? height(...plan[k]) : height, plan[k][1]]), [0, up, 0], color);
}

const green = rgb('75907c');
const red = rgb('8f5647');
const blue = rgb('4f7f88');
const peach = rgb('c9a98a');
const orange = rgb('b26c45');
const dark2 = rgb('8f8d86');
const cream = rgb('cfc39a');
const FRONT = 58; // front wall of the stands
const RIM = 72.5; // back of the upper row
const LOW = -9;
const INNER = 36.5; // inner edge of the track in the bends
/** Plan point at angle position t (0 to 1) of the oval with bend radius r: two straights and two bends. */
function oval(r, t) {
  const straight = 42.2 - ((r - INNER) * 3.85) / 38.5;
  const u = (((t % 1) + 1) % 1) * 4;
  if (u < 1) return [r, straight * (2 * u - 1)];
  if (u < 2) return [r * Math.cos(Math.PI * (u - 1)), straight + r * Math.sin(Math.PI * (u - 1))];
  if (u < 3) return [-r, straight * (1 - 2 * (u - 2))];
  return [-r * Math.cos(Math.PI * (u - 3)), -straight - r * Math.sin(Math.PI * (u - 3))];
}
/** Positions round the oval: few along the straights, more in the bends. */
function stations(detail) {
  const bend = [6, 10, 18, 26][detail],
    line = [1, 2, 4, 6][detail],
    list = [];
  for (let q = 0; q < 4; q++) {
    const n = q % 2 ? bend : line;
    for (let k = 0; k < n; k++) list.push((q + k / n) / 4);
  }
  return list;
}
/** A strip round the oval between two radii and heights. */
function strip(out, slot, list, r0, y0, r1, y1, color, look) {
  list.forEach((t, i) => {
    const s = i + 1 < list.length ? list[i + 1] : 1;
    const a = oval(r0, t),
      b = oval(r0, s),
      c = oval(r1, s),
      d = oval(r1, t);
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    face(out, slot, [[a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]]], look === 'up' ? [0, 1, 0] : look === 'in' ? [-mid[0], 0, -mid[1]] : [mid[0], 0, mid[1]], color);
  });
}

function field(out, list, detail) {
  level(out, 'field', list.map((t) => oval(INNER, t)), 0.02, turf);
  strip(out, 'field', list, INNER, 0, INNER + 9.8, 0, track, 'up');
  strip(out, 'field', list, INNER + 9.8, 0, 50.4, 0, apron, 'up');
  strip(out, 'base', list, 50.4, 0, FRONT + 0.1, 0, dark2, 'up');
  if (detail === 0) return;
  if (detail > 1) for (let k = 0; k <= 8; k++) strip(out, 'field', list, INNER + 0.02 + k * 1.22, 0.04, INNER + 0.1 + k * 1.22, 0.04, white, 'up');
  const line = (x0, z0, x1, z1) => {
    const w = 0.12,
      wide = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    const p = wide ? [[x0, z0 - w], [x1, z0 - w], [x1, z1 + w], [x0, z1 + w]] : [[x0 - w, z0], [x1 + w, z0], [x1 + w, z1], [x0 - w, z1]];
    face(out, 'field', p.map(([x, z]) => [x, 0.06, z]), [0, 1, 0], white);
  };
  for (const z of [-52.5, 0, 52.5]) line(-34, z, 34, z);
  for (const x of [-34, 34]) line(x, -52.5, x, 52.5);
  for (const s of [-1, 1]) {
    line(-20.2, s * 36, 20.2, s * 36);
    for (const x of [-20.2, 20.2]) line(x, s < 0 ? -52.5 : 36, x, s < 0 ? -36 : 52.5);
  }
}

/** The nine stands, clockwise from the north end of the main stand: from, aisle, to, colours of both halves. */
const STANDS = [
  [0.763, 0.789, 0.8135, green, green], [0.8203, 0.848, 0.8778, green, green], [0.884, 0.9133, 0.9415, green, red],
  [0.948, 0.9775, 1.0197, red, red], [1.042, 1.1245, 1.212, red, blue], [0.232, 0.272, 0.2995, blue, blue],
  [0.3066, 0.3325, 0.358, blue, orange], [0.3665, 0.3867, 0.4203, orange, orange], [0.4262, 0.451, 0.473, orange, orange],
];
const at = (r, t, y, dr = 0) => {
  const p = oval(r + dr, t);
  return [p[0], y, p[1]];
};
const outward = (t) => {
  const a = oval(60, t),
    b = oval(70, t);
  return [b[0] - a[0], 0, b[1] - a[1]];
};
const inward = (t) => outward(t).map((v) => -v);

/** One piece of a stand between two positions, all in one colour. */
function sector(out, t0, t1, color, rim, detail) {
  const n = [1, 2, 4, 6][detail],
    rows = [1, 6, 18, 18][detail];
  for (let i = 0; i < n; i++) {
    const a = t0 + ((t1 - t0) * i) / n,
      b = t0 + ((t1 - t0) * (i + 1)) / n,
      m = (a + b) / 2,
      quad = (slot, r0, y0, r1, y1, look, c) => face(out, slot, [at(r0, a, y0), at(r0, b, y0), at(r1, b, y1), at(r1, a, y1)], look, c);
    quad('base', FRONT, 0, FRONT, 1.2, inward(m), pale);
    if (rows === 1) quad('seats', FRONT, 1.2, RIM, 9.7, [0, 1, 0], color);
    else
      for (let k = 0; k < rows; k++) {
        const d = (RIM - FRONT) / rows,
          r0 = FRONT + d * k,
          h = 1.2 + (8.5 * k) / rows,
          h1 = 1.2 + (8.5 * (k + 1)) / rows;
        if (detail < 2) {
          quad('steps', r0, h, r0 + d * 0.4, h, [0, 1, 0], concrete);
          quad('seats', r0 + d * 0.4, h, r0 + d * 0.4, h1, inward(m), color);
          quad('seats', r0 + d * 0.4, h1, r0 + d, h1, [0, 1, 0], color);
        } else if (k === 11) {
          // level walkway between the lower and the upper rows
          quad('steps', r0, h, r0 + d, h, [0, 1, 0], concrete);
          quad('steps', r0 + d, h, r0 + d, h1, inward(m), concrete);
        } else {
          quad('steps', r0, h, r0 + 0.42, h, [0, 1, 0], concrete);
          quad('seats', r0 + 0.42, h, r0 + 0.42, h + 0.42, inward(m), color);
          quad('seats', r0 + 0.42, h + 0.42, r0 + d, h + 0.42, [0, 1, 0], color);
          quad('steps', r0 + d, h + 0.42, r0 + d, h1, inward(m), concrete);
        }
      }
    // rear wall over the upper row, and the sloping underside
    quad('steps', RIM, 9.7, RIM, 10.7, inward(m), pale);
    quad('trim', RIM, 10.7, RIM + 0.3, 10.7, [0, 1, 0], rim);
    quad('trim', RIM + 0.3, 9.1, RIM + 0.3, 10.7, outward(m), rim);
    quad('base', FRONT + 0.5, 0.4, RIM + 0.3, 9.1, [0, -1, 0], dark);
    quad('base', FRONT + 0.5, LOW, FRONT + 0.5, 0.4, outward(m), concrete);
  }
}

function stands(out, detail) {
  for (const [t0, aisle, t1, c0, c1] of STANDS) {
    const rim = c1 === orange ? peach : c1 === red ? red : pale;
    const w = 0.0011; // half an aisle
    if (detail > 1) {
      sector(out, t0, aisle - w, c0, rim, detail);
      sector(out, aisle + w, t1, c1, rim, detail);
      // stairway in the middle, in front of the seats and between them
      for (let k = 0; k < 18; k++) {
        const d = (RIM - FRONT) / 18,
          r0 = FRONT + d * k,
          h = 1.2 + (8.5 * k) / 18,
          h1 = h + 8.5 / 18;
        face(out, 'steps', [at(r0, aisle - w, h), at(r0, aisle + w, h), at(r0 + d, aisle + w, h), at(r0 + d, aisle - w, h)], [0, 1, 0], cream);
        face(out, 'steps', [at(r0 + d, aisle - w, h), at(r0 + d, aisle + w, h), at(r0 + d, aisle + w, h1), at(r0 + d, aisle - w, h1)], inward(aisle), concrete);
      }
      const q = (slot, r0, y0, r1, y1, look, c) => face(out, slot, [at(r0, aisle - w, y0), at(r0, aisle + w, y0), at(r1, aisle + w, y1), at(r1, aisle - w, y1)], look, c);
      q('base', FRONT, 0, FRONT, 1.2, inward(aisle), pale);
      q('steps', RIM, 9.7, RIM, 10.7, inward(aisle), pale);
      q('trim', RIM, 10.7, RIM + 0.3, 10.7, [0, 1, 0], rim);
      q('trim', RIM + 0.3, 9.1, RIM + 0.3, 10.7, outward(aisle), rim);
      q('base', FRONT + 0.5, 0.4, RIM + 0.3, 9.1, [0, -1, 0], dark);
      q('base', FRONT + 0.5, LOW, FRONT + 0.5, 0.4, outward(aisle), concrete);
    } else {
      sector(out, t0, aisle, c0, rim, detail);
      sector(out, aisle, t1, c1, rim, detail);
    }
    // raked end walls with a low coping
    for (const [t, s] of [[t0, -1], [t1, 1]]) {
      const a = at(60, t - 0.001 * s, 0),
        b = at(60, t, 0),
        look = [b[0] - a[0], 0, b[2] - a[2]],
        lift = detail > 0 ? 0.75 : 0;
      const e = 0.0006 * s;
      face(out, 'steps', [at(FRONT + 0.5, t + e, 0.4), at(RIM + 0.3, t + e, 9.1), at(RIM + 0.3, t + e, 10.7), at(RIM, t + e, 10.7), at(FRONT, t + e, 1.2 + lift)], look, pale);
      face(out, 'steps', [at(FRONT, t + e, LOW), at(FRONT + 0.5, t + e, LOW), at(FRONT + 0.5, t + e, 0.4), at(FRONT, t + e, 1.2 + lift)], look, pale);
      if (detail > 0) {
        face(out, 'steps', [at(FRONT, t, 1.2), at(RIM, t, 9.7), at(RIM, t, 10.7), at(FRONT, t, 1.2 + lift)], look.map((v) => -v), concrete);
        face(out, 'steps', [at(FRONT, t, 1.2 + lift), at(RIM, t, 10.7), at(RIM, t + e, 10.7), at(FRONT, t + e, 1.2 + lift)], [0, 1, 0], pale);
      }
    }
    // columns under the rear edge
    const count = [3, 5, 9, 9][detail];
    for (let i = 0; i < count; i++) {
      const t = t0 + ((t1 - t0) * (i + 0.12)) / (count - 0.76),
        c = at(RIM - 0.6, t, 0),
        o = outward(t),
        l = Math.hypot(o[0], o[2]),
        n = [o[0] / l, o[2] / l],
        p = (u, w2) => [c[0] + n[0] * u - n[1] * w2, c[2] + n[1] * u + n[0] * w2],
        ring = [p(-0.5, -0.3), p(0.5, -0.3), p(0.5, 0.3), p(-0.5, 0.3)];
      ring.forEach((a, k) => {
        const b = ring[(k + 1) % 4];
        face(out, 'base', [[a[0], LOW, a[1]], [b[0], LOW, b[1]], [b[0], 8.9, b[1]], [a[0], 8.9, a[1]]], [(a[0] + b[0]) / 2 - c[0], 0, (a[1] + b[1]) / 2 - c[2]], cream);
      });
    }
    if (detail > 1) {
      // lamps on a short mast behind the middle of each stand
      const c = at(RIM + 0.5, aisle, 0),
        i = inward(aisle),
        l = Math.hypot(i[0], i[2]),
        n = [i[0] / l, i[2] / l];
      block(out, 'trim', c[0] - 0.12, c[0] + 0.12, 9.2, 14.6, c[2] - 0.12, c[2] + 0.12, dark);
      for (const s of [-1, 1]) {
        const x = c[0] + n[0] * 0.3 - n[1] * s * 0.8,
          z = c[2] + n[1] * 0.3 + n[0] * s * 0.8;
        block(out, 'trim', x - 0.35, x + 0.35, 14.2, 14.9, z - 0.35, z + 0.35, white);
      }
    }
  }
}

function block(out, slot, x0, x1, y0, y1, z0, z1, color, top = color) {
  face(out, slot, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0], top);
  face(out, slot, [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], color);
  for (const [x, s] of [[x0, -1], [x1, 1]]) face(out, slot, [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], [s, 0, 0], color);
  for (const [z, s] of [[z0, -1], [z1, 1]]) face(out, slot, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], [0, 0, s], color);
}

/** The main stand in the west: old rows of benches, a middle block and the bare frame of the rebuilding. */
function mainStand(out, detail) {
  const z0 = -44,
    z1 = 56,
    x0 = -56,
    x1 = -66.4,
    rows = [1, 5, 12, 12][detail];
  const y = (k) => 1.2 + (6 * k) / rows,
    x = (k) => x0 + ((x1 - x0) * k) / rows;
  const plate = (slot, a, h0, b, h1, look, c) => face(out, slot, [[a, h0, z0], [a, h0, z1], [b, h1, z1], [b, h1, z0]], look, c);
  plate('base', x0, 0, x0, 1.2, [1, 0, 0], pale);
  for (let k = 0; k < rows; k++) {
    if (rows === 1) {
      plate('steps', x0, 1.2, x1, 7.2, [0, 1, 0], grey);
      break;
    }
    plate('steps', x(k), y(k), x(k + 1), y(k), [0, 1, 0], k % 2 ? grey : concrete);
    plate('steps', x(k + 1), y(k), x(k + 1), y(k + 1), [1, 0, 0], dark);
  }
  plate('steps', x1, 7.2, x1 - 0.4, 7.2, [0, 1, 0], concrete);
  plate('base', x1 - 0.4, LOW, x1 - 0.4, 7.2, [-1, 0, 0], concrete);
  for (const [z, s] of [[z0, -1], [z1, 1]])
    face(out, 'base', [[x0, LOW, z], [x0, 1.2, z], [x1, 7.2, z], [x1 - 0.4, 7.2, z], [x1 - 0.4, LOW, z]], [0, 0, s], concrete);
  // middle block with rooms, and the dark sheet over the seats of honour
  block(out, 'steps', -73, x1 - 0.42, LOW, 8, -14, 19.5, cream, concrete);
  if (detail > 0) for (let i = 0; i < 8; i++) face(out, 'steps', [[-73.05, 4.6, -12.5 + i * 4], [-73.05, 4.6, -10 + i * 4], [-73.05, 6.4, -10 + i * 4], [-73.05, 6.4, -12.5 + i * 4]], [-1, 0, 0], dark);
  block(out, 'roof', -65.6, -60, 9.8, 10.1, -9.5, 18, rgb('3c3f40'));
  if (detail > 0) for (const z of [-9, 0, 9, 17.5]) block(out, 'trim', -60.4, -60.1, y(0), 9.8, z - 0.15, z + 0.15, dark);
  // frame: outer and inner columns with beams at the top and half way up
  const lines = [58, 48.5, 35.2, 21.6, 7.2, -2.2, -16.2, -30, -43.7];
  for (const z of lines) {
    block(out, 'base', -76.5, -75.5, LOW, 15.6, z - 0.4, z + 0.4, pale);
    if (detail > 0) block(out, 'base', -69.3, -68.7, LOW, 14.4, z - 0.3, z + 0.3, pale);
    if (detail > 0) block(out, 'base', -75.5, -69.3, 13.8, 14.4, z - 0.2, z + 0.2, pale);
    if (detail > 1) block(out, 'base', -75.5, -69.3, 8.4, 9, z - 0.2, z + 0.2, pale);
  }
  const along = (a, b, h0, h1) =>
    lines.slice(1).forEach((z, i) => {
      const w = a < -75 ? 0.4 : 0.3;
      block(out, 'base', a, b, h0, h1, z + w, lines[i] - w, pale);
    });
  along(-76.2, -75.8, 14.9, 15.5);
  if (detail > 0) along(-76.2, -75.8, 8.4, 9);
  if (detail > 0) along(-76.2, -75.8, LOW, 1.3);
  if (detail > 0) along(-69.2, -68.8, 13.8, 14.4);
  if (detail > 1)
    for (let i = 0; i < 9; i++) {
      // short posts of the middle part
      const z = -13.7 + i * 4.15;
      if (lines.some((l) => Math.abs(l - z) < 0.6)) continue;
      block(out, 'base', -68.35, -67.95, 8, 13.8, z - 0.2, z + 0.2, pale);
    }
}

/** Low white fence between the grass and the paved way in front of the stands. */
function fence(out, list) {
  strip(out, 'trim', list, 50.4, 0, 50.4, 1, white, 'in');
  strip(out, 'trim', list, 50.5, 0, 50.5, 1, white, 'out');
  strip(out, 'trim', list, 50.4, 1, 50.5, 1, white, 'up');
}

function build(out, detail) {
  const list = stations(detail);
  field(out, list, detail);
  if (detail > 0) fence(out, list);
  stands(out, detail);
  mainStand(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
