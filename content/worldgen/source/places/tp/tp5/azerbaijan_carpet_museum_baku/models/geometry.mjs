import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  shell: { slot: 'roof', graph: 'metal_painted', roughness: 0.5, metallic: 0.12 },
  stone: { slot: 'wall', graph: 'plaster_tadelakt', roughness: 0.75 },
  motif: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.12 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Tinted museum glazing',
    roughness: 0.28,
    metallic: 0.1,
  },
};
const PANEL = rgb('bdbbb6'),
  STAR = rgb('a37b45'),
  STAR_LIGHT = rgb('d2bd94'),
  STAR_CORE = rgb('8f6733'),
  LINE = rgb('97805f'),
  JOINT = rgb('24211f'),
  GOLD = rgb('a88847'),
  RIB = rgb('d6b262'),
  GROOVE = rgb('2c2826'),
  RIBBED = rgb('866c3d'),
  SHEET = rgb('97806c'),
  SOFFIT = rgb('454039'),
  DARK = rgb('4d5055'),
  DARKER = rgb('3b3d41'),
  CONCRETE = rgb('a39d90'),
  PALE = rgb('d9d8d2'),
  FRAME = rgb('dcdedb'),
  MULLION = rgb('5a6467'),
  BLUE = [rgb('4d6b85'), rgb('557491'), rgb('46627b')],
  GREEN = [rgb('42544f'), rgb('4b5e58'), rgb('3a4b47')],
  GREY_GLASS = [rgb('5f7479'), rgb('6a8085'), rgb('566a6f')];
/** Far levels carry the mean color of a panel: field, star and border lines. */
const MEAN = PANEL.map((v, i) => v * 0.63 + STAR[i] * 0.3 + LINE[i] * 0.07);

const FOOT = -4,
  END = 60.4, // half length of the roll
  FIELD = 56.9, // half length of the patterned part
  GLASS_X = 57.6,
  THICK = 1.05,
  PITCH = (2 * FIELD) / 32;
/** The rolled carpet in section, outer face, [z, y]: read from fitted photographs of both ends. */
const RING = [
  [-8.9, 8.25],
  [-4, 8.2],
  [0, 8.17],
  [5.6, 8.05],
  [9, 8.6],
  [11, 9.6],
  [12.2, 10.9],
  [12.55, 12.4],
  [12.2, 13.8],
  [10.9, 15.5],
  [8.6, 17.05],
  [4.9, 18.2],
  [1, 18.5],
  [-2.5, 18.2],
  [-6, 17],
  [-8.3, 15],
  [-9.6, 12.2],
  [-9.8, 9.6],
  [-9.2, 7.4],
  [-8, 5.7],
  [-5.8, 4.3],
  [-2.7, 3.65],
  [3.4, 3.5],
];
/** The part that lies unrolled toward the promenade: a raised canopy west, a falling ramp east. */
const WEST_TAIL = [
  [12.3, 3.5],
  [16, 3.6],
  [19.4, 3.85],
  [22.4, 4.2],
  [25, 4.55],
  [27.5, 4.95],
  [29.8, 5.35],
  [32.4, 5.85],
];
const EAST_TAIL = [
  [11.2, 3.4],
  [16, 3.05],
  [20, 2.62],
  [23.4, 2.22],
  [26.6, 1.75],
  [29.4, 1.28],
  [32.4, 0.98],
  [37.2, 0.86],
];

const lerp = (a, b, t) => a + (b - a) * t;
/** Catmull-Rom curve with an arc-length table: at(s) gives the point and the outward normal. */
function curve(points) {
  const table = [],
    p = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  let s = 0;
  for (let i = 0; i + 1 < points.length; i++)
    for (let k = 0; k < 24; k++) {
      const t = k / 24,
        q = [0, 1].map((j) => {
          const [a, b, c, d] = [p(i - 1)[j], p(i)[j], p(i + 1)[j], p(i + 2)[j]];
          return (
            0.5 *
            (2 * b +
              (c - a) * t +
              (2 * a - 5 * b + 4 * c - d) * t * t +
              (3 * b - a - 3 * c + d) * t ** 3)
          );
        });
      const last = table[table.length - 1];
      if (last) s += Math.hypot(q[0] - last[1], q[1] - last[2]);
      table.push([s, q[0], q[1]]);
    }
  const end = points[points.length - 1],
    last = table[table.length - 1];
  s += Math.hypot(end[0] - last[1], end[1] - last[2]);
  table.push([s, end[0], end[1]]);
  const point = (v) => {
    let lo = 0,
      hi = table.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (table[mid][0] <= v) lo = mid;
      else hi = mid;
    }
    const a = table[lo],
      b = table[hi],
      t = (v - a[0]) / (b[0] - a[0]);
    return [lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  };
  const at = (v, inset = 0) => {
    const c = Math.max(0, Math.min(s, v)),
      a = point(Math.max(0, c - 0.15)),
      b = point(Math.min(s, c + 0.15)),
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l],
      q = point(c);
    return { z: q[0] - n[0] * inset, y: q[1] - n[1] * inset, nz: n[0], ny: n[1] };
  };
  // arc length where the curve passes a height or a depth, searched between two shares of its length
  const find = (test, from = 0, to = 1) => {
    for (let v = s * from; v < s * to; v += 0.02) {
      const q = point(v);
      if (test(q[0], q[1])) return v;
    }
    return s * to;
  };
  return { length: s, at, find };
}
const west = curve([...RING, ...WEST_TAIL]),
  east = curve([...RING, ...EAST_TAIL]);
const SEAM = west.find((z, y) => z > 5 && y > 13.62); // the dark joint line on the promenade side
const BELLY = west.find((z, y) => z < -5 && y < 4.35, 0.4); // where the roll turns into the flat sheet
const TOP_JOINT = west.find((z, y) => z > 5 && y > 15.05);

const UV = [
  [0, 0],
  [1, 0],
  [0, 1],
];
function tri(out, slot, p, color, want) {
  let n = normalFor(...p);
  if (!n.every(Number.isFinite)) return;
  if (n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0) {
    p = [p[0], p[2], p[1]];
    n = n.map((v) => -v);
  }
  out.addTriangle(slot, 'palette:#ffffff', p, n, UV, color);
}
function face(out, slot, a, b, c, d, color, want) {
  if (Math.hypot(...a.map((v, i) => v - b[i])) > 1e-3) tri(out, slot, [a, b, c], color, want);
  if (Math.hypot(...c.map((v, i) => v - d[i])) > 1e-3) tri(out, slot, [a, c, d], color, want);
}
/** Upright box without a floor; `skip` names sides that nobody can see. */
function block(out, slot, [x0, y0, z0], [x1, y1, z1], color, skip = '') {
  const side = (name, a, b, want) =>
    skip.includes(name) ||
    face(
      out,
      slot,
      [a[0], y0, a[1]],
      [b[0], y0, b[1]],
      [b[0], y1, b[1]],
      [a[0], y1, a[1]],
      color,
      want,
    );
  side('n', [x0, z1], [x1, z1], [0, 0, 1]);
  side('s', [x0, z0], [x1, z0], [0, 0, -1]);
  side('w', [x1, z0], [x1, z1], [1, 0, 0]);
  side('e', [x0, z0], [x0, z1], [-1, 0, 0]);
  if (!skip.includes('t'))
    face(out, slot, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], color, [0, 1, 0]);
  if (skip.includes('b'))
    face(out, slot, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], color, [0, -1, 0]);
}
/** Strip of a section curve pulled along x between two arc lengths. */
function pull(out, slot, c, s0, s1, parts, x0, x1, color, inset = 0) {
  for (let i = 0; i < parts; i++) {
    const a = c.at(lerp(s0, s1, i / parts), inset),
      b = c.at(lerp(s0, s1, (i + 1) / parts), inset),
      sign = inset > 0.5 ? -1 : 1;
    face(out, slot, [x0, a.y, a.z], [x1, a.y, a.z], [x1, b.y, b.z], [x0, b.y, b.z], color, [
      0,
      sign * (a.ny + b.ny),
      sign * (a.nz + b.nz),
    ]);
  }
}
/** Cut edge of the sheet in a plane x = const, with its gold ribs. */
function edge(out, c, s0, s1, parts, x, dir, ribs) {
  const want = [dir, 0, 0];
  for (let i = 0; i < parts; i++) {
    const u = lerp(s0, s1, i / parts),
      v = lerp(s0, s1, (i + 1) / parts);
    const band = (d0, d1, lift, color, slot) => {
      const p = [c.at(u, d0), c.at(v, d0), c.at(v, d1), c.at(u, d1)].map((q) => [
        x + dir * lift,
        q.y,
        q.z,
      ]);
      face(out, slot, ...p, color, want);
    };
    band(0, THICK, 0, ribs ? GROOVE : RIBBED, 'motif');
    for (let k = 0; k < ribs; k++) {
      const d = 0.02 + (k * (THICK - 0.13)) / (ribs - 1);
      band(d, d + 0.095, 0.06, RIB, 'motif');
    }
  }
}
/** The same edge along x at the tip of an unrolled part. */
function tip(out, c, x0, x1, ribs) {
  const a = c.at(c.length),
    b = c.at(c.length, THICK);
  const row = (t0, t1, lift, color) => {
    const p = (x, t) => [x, lerp(a.y, b.y, t), lerp(a.z, b.z, t) + lift];
    face(out, 'motif', p(x0, t0), p(x1, t0), p(x1, t1), p(x0, t1), color, [0, 0, 1]);
  };
  row(0, 1, 0, ribs ? GROOVE : RIBBED);
  for (let k = 0; k < ribs; k++) {
    const t = 0.02 + (k * 0.88) / (ribs - 1);
    row(t, t + 0.09, 0.06, RIB);
  }
}
/** Eight-pointed star laid on the roll around (x, s). */
function star(out, x, s, radius, lift, color, points) {
  const at = (r, a) => {
    const q = west.at(s + r * Math.sin(a), -lift);
    return [x + r * Math.cos(a), q.y, q.z];
  };
  const mid = at(0, 0),
    q = west.at(s),
    want = [0, q.ny, q.nz];
  const n = points === 8 ? 16 : 4;
  for (let i = 0; i < n; i++) {
    const r = (k) => (n === 16 && k % 2 ? radius * 0.765 : radius),
      a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    tri(out, 'motif', [mid, at(r(i), a), at(r(i + 1), b)], color, want);
  }
}
/** Irregular white bars of the round end glazing, [z, y] pairs from the photograph of the west end. */
const BARS = [
  [9.9, 13, -1.5, 16.3],
  [8.1, 15.4, 7, 11.2],
  [5.1, 14.4, 5.7, 9.6],
  [4.1, 16.9, 3.2, 9.3],
  [1.9, 17.2, 1, 15.6],
  [3.7, 14.1, -8.3, 13.2],
  [-1.6, 17.1, -0.5, 9.3],
  [2, 15, 1.1, 9.3],
  [-3.6, 16.6, -3.7, 13.6],
  [-2.4, 13.5, -2.6, 9.3],
  [-5.4, 15.6, -6.8, 9.4],
  [11.1, 11.2, 7, 11.2],
  [4.9, 10.9, -8.5, 11.2],
];
function bar(out, x, dir, [z0, y0, z1, y1], width, color) {
  const l = Math.hypot(z1 - z0, y1 - y0),
    n = [((y1 - y0) / l) * width * 0.5, (-(z1 - z0) / l) * width * 0.5],
    f = x + dir * 0.1;
  face(
    out,
    'motif',
    [f, y0 - n[1], z0 - n[0]],
    [f, y1 - n[1], z1 - n[0]],
    [f, y1 + n[1], z1 + n[0]],
    [f, y0 + n[1], z0 + n[0]],
    color,
    [dir, 0, 0],
  );
}
/** Glazed wall in the plane z, its head following `head(x)`; posts every `bay`. */
function glazed(out, x0, x1, y0, head, z, bay, tints, post, color, want = [0, 0, 1], lean = 0) {
  const n = Math.max(1, Math.round((x1 - x0) / bay));
  for (let i = 0; i < n; i++) {
    const a = lerp(x0, x1, i / n),
      b = lerp(x0, x1, (i + 1) / n);
    const p = (x, y, d = 0) => [x - (lean * (y - y0)) / 4.5, y, z + d];
    face(
      out,
      'glass',
      p(a, y0),
      p(b, y0),
      p(b, head(b)),
      p(a, head(a)),
      tints[(i * 7) % tints.length],
      want,
    );
    if (post)
      face(
        out,
        'motif',
        p(a - post / 2, y0, 0.05),
        p(a + post / 2, y0, 0.05),
        p(a + post / 2, head(a), 0.05),
        p(a - post / 2, head(a), 0.05),
        color,
        want,
      );
  }
}
const underWest = (z) => {
  const s = west.find((zz, yy) => zz >= z && yy < 7, 0.7);
  return west.at(s).y;
};
const underEast = (z) => {
  const s = east.find((zz, yy) => zz >= z && yy < 7, 0.7);
  return east.at(s).y;
};
/** Walls below an unrolled part: their head follows the sheet above. */
function under(out, tail, x0, x1, z0, z1, parts, color, sides) {
  for (let i = 0; i < parts; i++) {
    const a = lerp(z0, z1, i / parts),
      b = lerp(z0, z1, (i + 1) / parts);
    for (const [x, dir] of [
      [x0, -1],
      [x1, 1],
    ])
      if (sides.includes(dir))
        face(
          out,
          'stone',
          [x, FOOT, a],
          [x, FOOT, b],
          [x, tail(b) + 0.25, b],
          [x, tail(a) + 0.25, a],
          color,
          [dir, 0, 0],
        );
  }
  const h = tail(z1) + 0.25;
  face(out, 'stone', [x0, FOOT, z1], [x1, FOOT, z1], [x1, h, z1], [x0, h, z1], color, [0, 0, 1]);
}

function build(out, level) {
  const fine = level === 3,
    near = level >= 2,
    mid = level >= 1;
  const per = [0, 1, 2, 3][level] || 0;
  // the roll: patterned field, gold ends, dark joint line
  const field = (x0, x1, color, slot) => {
    if (!mid) return pull(out, slot, west, 0, BELLY, 20, x0, x1, color);
    const rows = Math.ceil((BELLY - SEAM) / PITCH),
      down = Math.ceil(SEAM / PITCH);
    pull(out, slot, west, SEAM, BELLY, rows * per + 2, x0, x1, color);
    pull(out, slot, west, 0, SEAM, down * per, x0, x1, color);
  };
  field(-FIELD, FIELD, mid ? PANEL : MEAN, 'shell');
  for (const s of [-1, 1]) field(...(s > 0 ? [FIELD, END] : [-END, -FIELD]), GOLD, 'shell');
  if (mid) {
    const line = (s, w, lift, color, x0 = -FIELD, x1 = FIELD) => {
      const a = west.at(s - w / 2, -lift),
        b = west.at(s + w / 2, -lift);
      face(out, 'motif', [x0, a.y, a.z], [x1, a.y, a.z], [x1, b.y, b.z], [x0, b.y, b.z], color, [
        0,
        a.ny,
        a.nz,
      ]);
    };
    line(SEAM, 0.16, 0.05, JOINT, -END + 1.4, END - 1.4);
    const rows = [];
    for (let r = -Math.floor(SEAM / PITCH); (r + 1) * PITCH < BELLY - SEAM + 0.8; r++) rows.push(r);
    for (const r of rows) {
      const s0 = SEAM + r * PITCH;
      if (near && r)
        for (const d of fine ? [-0.2, 0.2] : [0]) line(s0 + d, fine ? 0.09 : 0.3, 0.04, LINE);
      for (let i = 0; i < 32; i++) {
        const x = -FIELD + (i + 0.5) * PITCH,
          s = s0 + PITCH / 2;
        // the long dormer window takes the place of the row above the joint
        if (r === 0 && x > -13.6 && x < 13) continue;
        star(out, x, s, near ? 1.42 : 1.36, 0.05, STAR, near ? 8 : 4);
        if (!fine) continue;
        star(out, x, s, 0.98, 0.07, STAR_LIGHT, 8);
        star(out, x, s, 0.82, 0.09, STAR, 8);
        star(out, x, s, 0.42, 0.11, STAR_LIGHT, 4);
        star(out, x, s, 0.27, 0.125, STAR_CORE, 4);
      }
    }
    if (near)
      for (let i = 0; i <= 32; i++)
        for (const d of fine ? [-0.2, 0.2] : [0]) {
          const x = -FIELD + i * PITCH + (i === 0 ? Math.abs(d) : i === 32 ? -Math.abs(d) : d),
            w = fine ? 0.045 : 0.15,
            first = SEAM + rows[0] * PITCH;
          if (fine && (i === 0 || i === 32) && d < 0) continue;
          pull(out, 'motif', west, first, BELLY - 0.6, fine ? 34 : 22, x - w, x + w, LINE, -0.045);
        }
  }
  // dormer window on the promenade side
  {
    const a = west.at(SEAM, -0.12),
      b = west.at(TOP_JOINT, -0.05),
      back = west.at(TOP_JOINT + 0.3, 0.03),
      x0 = -13,
      x1 = 12.4;
    const f = (x, y, d = 0) => [x, y, a.z + d];
    face(out, 'glass', f(x0, a.y), f(x1, a.y), f(x1, b.y), f(x0, b.y), BLUE[2], [0, 0, 1]);
    face(
      out,
      'motif',
      f(x0, b.y),
      f(x1, b.y),
      [x1, back.y, back.z],
      [x0, back.y, back.z],
      DARKER,
      [0, 1, 0],
    );
    for (const [x, dir] of [
      [x0, -1],
      [x1, 1],
    ])
      tri(out, 'motif', [f(x, a.y), f(x, b.y), [x, b.y + 0.05, b.z - 0.1]], DARKER, [dir, 0, 0]);
    if (near) {
      const strip = (xa, xb, ya, yb) =>
        face(
          out,
          'motif',
          f(xa, ya, 0.06),
          f(xb, ya, 0.06),
          f(xb, yb, 0.06),
          f(xa, yb, 0.06),
          DARKER,
          [0, 0, 1],
        );
      strip(x0, x1, a.y, a.y + 0.16);
      strip(x0, x1, b.y - 0.2, b.y);
      for (let i = 0; i <= 14; i++) {
        const x = lerp(x0, x1 - 0.12, i / 14);
        strip(x, x + 0.12, a.y, b.y);
      }
    }
  }
  // the unrolled parts and the cut edges
  for (const [c, x0, x1, end] of [
    [west, 28.3, END, 1],
    [east, -END + 0.9, -39.6, -1],
  ]) {
    const n = near ? 14 : mid ? 9 : 4,
      e0 = end > 0 ? x0 : -END,
      e1 = end > 0 ? END : x1,
      ribs = near ? 6 : 0;
    pull(out, 'motif', c, BELLY, c.length, n, e0, e1, SOFFIT);
    // the open top of the sheet, and the inside of the roll seen in the open end
    pull(out, 'motif', c, BELLY, c.length, n, e0, e1, SHEET, THICK);
    const ex = end * END;
    pull(
      out,
      'motif',
      c,
      0,
      BELLY,
      near ? 26 : mid ? 18 : 10,
      Math.min(ex, end * GLASS_X),
      Math.max(ex, end * GLASS_X),
      GOLD,
      THICK,
    );
    edge(out, c, 0, BELLY, fine ? 46 : near ? 30 : mid ? 22 : 14, ex, end, ribs);
    edge(out, c, BELLY, c.length, n, ex, end, ribs);
    edge(
      out,
      c,
      c.find((z, y) => z > 3 && y < 7, 0.7),
      c.length,
      near ? 10 : mid ? 7 : 3,
      end > 0 ? e0 : e1,
      -end,
      ribs,
    );
    tip(out, c, e0, e1, ribs);
    // glass in the round end
    const x = end * GLASS_X,
      g = near ? 26 : mid ? 18 : 10,
      hub = [x, 13, 1],
      wallTop = c.find((z, y) => z < -5 && y < 9.35, 0.4);
    const p = (s) => {
      const q = c.at(s, THICK - 0.1);
      return [x, q.y, q.z];
    };
    for (let i = 0; i < g; i++) {
      const a = lerp(0, wallTop, i / g),
        b = lerp(0, wallTop, (i + 1) / g);
      tri(out, 'glass', [hub, p(a), p(b)], GREEN[mid ? (i >> 1) % 3 : 0], [end, 0, 0]);
    }
    const foot = c.at(0, THICK - 0.1),
      rise = c.at(wallTop, THICK - 0.1);
    tri(out, 'glass', [hub, [x, rise.y, rise.z], [x, foot.y, foot.z]], GREEN[1], [end, 0, 0]);
    // and between the roll and the sheet below it
    const low = near ? 8 : 3;
    for (let i = 0; i < low; i++) {
      const a = lerp(-8.4, 7.9, i / low),
        b = lerp(-8.4, 7.9, (i + 1) / low);
      const floor = (z) => (z < -5.5 ? lerp(6.6, 5, (z + 8.4) / 2.9) : z < -2 ? 4.72 : 4.5);
      face(
        out,
        'glass',
        [x, floor(a), a],
        [x, floor(b), b],
        [x, 8.35, b],
        [x, 8.35, a],
        GREEN[i % 3],
        [end, 0, 0],
      );
    }
    if (near) {
      for (const b of BARS) bar(out, x, end, b, 0.16, FRAME);
      for (const [z0, z1] of [
        [5.1, 3.8],
        [1.4, 1],
        [-2, -2.5],
        [-5, -5.6],
      ])
        bar(out, x, end, [z0, 8.3, z1, 4.5], 0.14, FRAME);
      bar(out, x, end, [7.72, 8.3, 7.72, 4.4], 0.5, FRAME);
    }
  }
  // continuous glass under the roll on the promenade side
  const bay = fine ? 1.78 : near ? 3.55 : mid ? 14 : 60;
  glazed(out, -GLASS_X, GLASS_X, 3, () => 8.4, 8, bay, BLUE, near ? 0.1 : 0, MULLION);
  // lower storey
  const z0 = -5.2;
  face(
    out,
    'stone',
    [-58.2, FOOT, z0],
    [58.6, FOOT, z0],
    [58.6, 4.6, z0],
    [-58.2, 4.6, z0],
    CONCRETE,
    [0, 0, -1],
  );
  under(out, underWest, 33, 58.6, z0, 24.6, mid ? 5 : 2, CONCRETE, [1]);
  face(
    out,
    'stone',
    [29, 3, 7.5],
    [29, 3, 19.6],
    [29, underWest(19.6) + 0.2, 19.6],
    [29, 3.8, 7.5],
    DARK,
    [-1, 0, 0],
  );
  under(out, underEast, -58.2, -42, z0, 33, mid ? 5 : 2, CONCRETE, [1, -1]);
  // terrace between them, café with its own flat roof, sign block of the restaurant
  block(out, 'base', [-42.6, FOOT, 0], [29, 3.15, 19.6], DARK, 's');
  block(out, 'stone', [-50.2, 1.5, 6], [-17.4, 3.95, 20], DARK, 'st');
  block(out, 'base', [-0.4, FOOT, 19.6], [24, 0.6, 28.1], DARKER, 'stw');
  glazed(out, 0, 24, 0.6, () => 2.2, 28, near ? 3 : 24, GREY_GLASS, near ? 0.1 : 0, DARKER);
  face(
    out,
    'stone',
    [24, FOOT, 19.6],
    [24, FOOT, 28.1],
    [24, 2.2, 28.1],
    [24, 2.2, 19.6],
    DARK,
    [1, 0, 0],
  );
  {
    // ribbed parapet of the terrace
    const y0 = 2.12,
      y1 = 3.17,
      ribs = near ? 6 : 0;
    block(out, 'motif', [-0.4, y0, 19.5], [24.6, y1, 28.8], ribs ? GROOVE : RIBBED, 'stb');
    face(
      out,
      'base',
      [-0.4, y1, 19],
      [24.6, y1, 19],
      [24.6, y1, 28.8],
      [-0.4, y1, 28.8],
      CONCRETE,
      [0, 1, 0],
    );
    for (let k = 0; k < ribs; k++) {
      const y = y0 + 0.02 + k * 0.184;
      face(
        out,
        'motif',
        [-0.4, y, 28.86],
        [24.66, y, 28.86],
        [24.66, y + 0.095, 28.86],
        [-0.4, y + 0.095, 28.86],
        RIB,
        [0, 0, 1],
      );
      face(
        out,
        'motif',
        [24.66, y, 19.6],
        [24.66, y, 28.86],
        [24.66, y + 0.095, 28.86],
        [24.66, y + 0.095, 19.6],
        RIB,
        [1, 0, 0],
      );
    }
    if (near)
      for (const dir of [1, -1])
        glazed(
          out,
          -0.2,
          24.4,
          y1,
          () => y1 + 1.05,
          28.3 + dir * 0.02,
          3.1,
          GREY_GLASS,
          0,
          MULLION,
          [0, 0, dir],
        );
  }
  block(out, 'stone', [-5.2, FOOT, 19.4], [-0.2, 4.47, 29], DARK);
  if (near)
    face(
      out,
      'motif',
      [-4.6, 1.2, 29.06],
      [-0.8, 1.2, 29.06],
      [-0.8, 4, 29.06],
      [-4.6, 4, 29.06],
      DARKER,
      [0, 0, 1],
    );
  if (fine)
    face(
      out,
      'motif',
      [-3.7, 2.75, 29.1],
      [-1.7, 2.75, 29.1],
      [-1.7, 3.3, 29.1],
      [-3.7, 3.3, 29.1],
      RIB,
      [0, 0, 1],
    );
  // steps from the lawn to the terrace level
  const steps = fine ? 16 : near ? 8 : 0;
  for (let k = 0; k < steps; k++) {
    const y = (3.15 * (steps - k)) / steps,
      z = 19.6 + (k * 9.4) / steps;
    block(out, 'base', [-15, y - 3.15 / steps, z], [-7, y, z + 9.4 / steps], PALE, 'sew');
  }
  if (steps)
    for (const [x, dir] of [
      [-15, -1],
      [-7, 1],
    ]) {
      const q = x - dir * 0.3,
        side = (v, want) =>
          face(
            out,
            'base',
            [v, FOOT, 19.6],
            [v, FOOT, 29.2],
            [v, 0.5, 29.2],
            [v, 3.75, 19.6],
            CONCRETE,
            [want, 0, 0],
          );
      side(x, dir);
      side(q, -dir);
      face(
        out,
        'base',
        [x, 3.75, 19.6],
        [q, 3.75, 19.6],
        [q, 0.5, 29.2],
        [x, 0.5, 29.2],
        CONCRETE,
        [0, 1, 0],
      );
      face(
        out,
        'base',
        [x, FOOT, 29.2],
        [q, FOOT, 29.2],
        [q, 0.5, 29.2],
        [x, 0.5, 29.2],
        CONCRETE,
        [0, 0, 1],
      );
      face(
        out,
        'base',
        [x, 3, 19.6],
        [q, 3, 19.6],
        [q, 3.75, 19.6],
        [x, 3.75, 19.6],
        CONCRETE,
        [0, 0, -1],
      );
    }
  {
    const x0 = -50.7,
      x1 = -17,
      zf = 20.5,
      y0 = 3.82,
      y1 = 7.4;
    block(out, 'motif', [x0, y0, 7], [x1, y0 + 0.62, zf], DARK, 'st');
    face(out, 'motif', [x0, y0, 7], [x1, y0, 7], [x1, y0, zf], [x0, y0, zf], DARKER, [0, -1, 0]);
    block(out, 'motif', [x0 - 0.25, y1 - 0.72, 7], [x1 + 0.25, y1, zf + 0.3], DARK, 'sb');
    face(
      out,
      'motif',
      [x0 - 0.2, y1 + 0.05, 7],
      [x1 + 0.2, y1 + 0.05, 7],
      [x1 + 0.2, y1 + 0.05, zf + 0.25],
      [x0 - 0.2, y1 + 0.05, zf + 0.25],
      PALE,
      [0, 1, 0],
    );
    const h = () => y1 - 0.7;
    glazed(
      out,
      x0 + 0.2,
      x1 - 0.2,
      y0 + 0.6,
      h,
      zf - 0.25,
      near ? 2.8 : 34,
      GREY_GLASS,
      near ? 0.14 : 0,
      MULLION,
    );
    for (const [x, dir] of [
      [x0 + 0.2, -1],
      [x1 - 0.2, 1],
    ]) {
      face(
        out,
        'glass',
        [x, y0 + 0.6, 7],
        [x, y0 + 0.6, zf - 0.25],
        [x, y1 - 0.7, zf - 0.25],
        [x, y1 - 0.7, 7],
        GREY_GLASS[1],
        [dir, 0, 0],
      );
      if (near)
        for (const z of [11, 14, 17, zf - 0.35])
          face(
            out,
            'motif',
            [x + dir * 0.05, y0 + 0.6, z - 0.08],
            [x + dir * 0.05, y0 + 0.6, z + 0.08],
            [x + dir * 0.05, y1 - 0.7, z + 0.08],
            [x + dir * 0.05, y1 - 0.7, z - 0.08],
            MULLION,
            [dir, 0, 0],
          );
    }
  }
  if (mid) {
    // round stair drum beside the café
    const n = near ? 20 : 10,
      at = (i, y) => [
        -55.2 + 2.1 * Math.cos((i * 2 * Math.PI) / n),
        y,
        16.8 + 2.1 * Math.sin((i * 2 * Math.PI) / n),
      ];
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * 2 * Math.PI) / n;
      face(out, 'motif', at(i, 3), at(i + 1, 3), at(i + 1, 7.3), at(i, 7.3), DARK, [
        Math.cos(a),
        0,
        Math.sin(a),
      ]);
      tri(out, 'motif', [at(i, 7.3), at(i + 1, 7.3), [-55.2, 7.3, 16.8]], DARKER, [0, 1, 0]);
    }
  }
  // entrance under the western canopy: leaning green glass, dark block, portal turned to the corner
  const head = underWest(27.4) + 0.2;
  glazed(
    out,
    32.1,
    60,
    FOOT,
    () => head,
    27.2,
    near ? 1.5 : 27,
    GREEN,
    near ? 0.09 : 0,
    MULLION,
    [0, 0, 1],
    1.4,
  );
  face(
    out,
    'glass',
    [57.9, 2.9, 27.2],
    [58.6, 2.9, 24.6],
    [58.6, head, 24.6],
    [57.2, head, 27.2],
    GREEN[1],
    [1, 0, 0.3],
  );
  face(
    out,
    'stone',
    [32.1, FOOT, 19],
    [32.1, FOOT, 27.2],
    [29.3, head, 27.2],
    [29.3, underWest(19) + 0.2, 19],
    DARK,
    [-1, 0, 0],
  );
  block(out, 'stone', [39, FOOT, 27], [58.2, 3.2, 28], DARK, 's');
  {
    const a = [58.2, 28],
      b = [61, 25.2],
      c = [58.6, 22.4];
    const wall = (p, q, y0, y1, color, slot, lift = 0) => {
      const w = [q[1] - p[1], 0, -(q[0] - p[0])],
        l = Math.hypot(...w),
        s = w[0] > 0 ? 1 : -1,
        n = w.map((v) => (v / l) * s);
      const f = (r, y) => [r[0] + n[0] * lift, y, r[1] + n[2] * lift];
      face(out, slot, f(p, y0), f(q, y0), f(q, y1), f(p, y1), color, n);
    };
    wall(a, b, FOOT, 3.05, DARK, 'stone');
    wall(b, c, FOOT, 3.05, DARK, 'stone');
    tri(
      out,
      'stone',
      [
        [a[0], 3.05, a[1]],
        [b[0], 3.05, b[1]],
        [c[0], 3.05, c[1]],
      ],
      DARK,
      [0, 1, 0],
    );
    if (near) {
      const on = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
      wall(on(0.09), on(0.91), 0, 2.45, FRAME, 'motif', 0.04);
      for (const [t0, t1] of [
        [0.12, 0.3],
        [0.32, 0.68],
        [0.7, 0.88],
      ])
        wall(on(t0), on(t1), 0.08, 2.35, t0 === 0.32 ? DARKER : GREY_GLASS[2], 'glass', 0.08);
      // second door in the block, posters on the pale wall
      for (const [x0, x1, color, slot, d] of [
        [41.6, 45.4, FRAME, 'motif', 28.04],
        [41.75, 42.7, GREY_GLASS[2], 'glass', 28.08],
        [42.8, 44.2, GREY_GLASS[0], 'glass', 28.08],
        [44.3, 45.25, GREY_GLASS[2], 'glass', 28.08],
      ])
        face(out, slot, [x0, 0.05, d], [x1, 0.05, d], [x1, 2.4, d], [x0, 2.4, d], color, [0, 0, 1]);
      for (const [za, zb, color] of [
        [16, 20.4, rgb('3f3a70')],
        [12, 14.4, rgb('b98f79')],
        [6, 10.8, rgb('58704a')],
        [-0.6, 5, rgb('c9d2c4')],
      ])
        face(
          out,
          'motif',
          [58.66, 0.35, za],
          [58.66, 0.35, zb],
          [58.66, 2.75, zb],
          [58.66, 2.75, za],
          color,
          [1, 0, 0],
        );
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
