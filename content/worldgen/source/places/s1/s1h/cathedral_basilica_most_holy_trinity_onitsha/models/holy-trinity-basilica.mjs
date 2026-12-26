/**
 * The basilica at Onitsha, measured from two open photographs that were solved together: a slim
 * tower in front of the nave with a white rose, tall barred windows, four gables, an octagonal belfry
 * and a sheet metal spire, stepped nave and aisle fronts, gabled chapels and a large transept.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9, metallic: 0 },
  quoin: { slot: 'trim', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  sheet: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.1 },
  step: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45, metallic: 0.05 },
  door: { slot: 'door', graph: 'wood_vertical', roughness: 0.8, metallic: 0 },
};

const wall = rgb('95abb9'),
  wallDark = rgb('7d93a2'),
  coping = rgb('abbec9'),
  block = rgb('a3b7c4'),
  joint = rgb('6c8190'),
  roof = rgb('cabc8e'),
  roofEdge = rgb('9d9474'),
  spire = rgb('d6c99d'),
  soffit = rgb('6f7a88'),
  red = rgb('a94f43'),
  paving = rgb('8d959f'),
  pane = rgb('28303a'),
  hollow = rgb('161a20'),
  white = rgb('eef1f3'),
  leaf = rgb('4a2723'),
  iron = rgb('3a4048');

/** Portal floor above the model's zero, and the building's own frame on the mapped outline. */
const FLOOR = 1.7;
const TURN = 0.0384,
  LONG = Math.sqrt(1 - TURN * TURN);
/** x to the right of someone facing the front, y above the portal floor, z out of the nave front. */
const at = (x, y, z) => [-1.71 + x * LONG - z * TURN, FLOOR + y, 26.7 + x * TURN + z * LONG];
const COURT = -1.24,
  FOOT = -4.9;

/** Walls seen from outside: u to the viewer's right, d off the wall. */
const front = (z) => (u, y, d) => at(u, y, z + d);
const back = (z) => (u, y, d) => at(-u, y, z - d);
const right = (x) => (u, y, d) => at(x + d, y, -u);
const left = (x) => (u, y, d) => at(-x - d, y, u);

const rect = (out, slot, P, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, P(u0, y0, d), P(u1, y0, d), P(u1, y1, d), P(u0, y1, d), color);
const poly = (out, slot, P, points, d, color) =>
  fan(out, slot, points.map((p) => P(...p, d)), color);
/** Block standing off a wall, open where it touches the wall. */
function block3(out, slot, P, u0, u1, y0, y1, d0, d1, color, bottom = true) {
  rect(out, slot, P, u0, u1, y0, y1, d1, color);
  quad4(out, slot, P(u0, y1, d1), P(u1, y1, d1), P(u1, y1, d0), P(u0, y1, d0), color);
  if (bottom) quad4(out, slot, P(u0, y0, d0), P(u1, y0, d0), P(u1, y0, d1), P(u0, y0, d1), color);
  quad4(out, slot, P(u0, y0, d0), P(u0, y0, d1), P(u0, y1, d1), P(u0, y1, d0), color);
  quad4(out, slot, P(u1, y0, d1), P(u1, y0, d0), P(u1, y1, d0), P(u1, y1, d1), color);
}
/** Sloping bar along a wall, such as the coping of a gable. */
function bar(out, slot, P, a, b, thick, d0, d1, color, ends = false) {
  const lo = (p, d) => P(p[0], p[1], d),
    hi = (p, d) => P(p[0], p[1] + thick, d);
  quad4(out, slot, lo(a, d1), lo(b, d1), hi(b, d1), hi(a, d1), color);
  quad4(out, slot, hi(a, d1), hi(b, d1), hi(b, d0), hi(a, d0), color);
  quad4(out, slot, lo(b, d0), lo(a, d0), hi(a, d0), hi(b, d0), color);
  quad4(out, slot, lo(a, d0), lo(b, d0), lo(b, d1), lo(a, d1), color);
  if (ends) {
    quad4(out, slot, lo(a, d0), lo(a, d1), hi(a, d1), hi(a, d0), color);
    quad4(out, slot, lo(b, d1), lo(b, d0), hi(b, d0), hi(b, d1), color);
  }
}
/** Rough-faced corner strip with its courses. */
function strip(out, level, P, u0, u1, y0, y1, d, courses = true) {
  if (level < 1) return;
  block3(out, 'quoin', P, u0, u1, y0, y1, 0, d, block, false);
  if (level < 2 || !courses) return;
  for (let y = y0 + 0.44; y < y1 - 0.15; y += 0.44) {
    rect(out, 'quoin', P, u0, u1, y - 0.025, y + 0.025, d + 0.03, joint);
  }
}
const arc = (u, y, r, n) =>
  Array.from({ length: n + 1 }, (_, i) => [u + r * Math.cos((Math.PI * i) / n), y + r * Math.sin((Math.PI * i) / n)]);

/** Round-arched window with white bars, or a dark opening. */
function arched(out, level, P, u, y0, top, w, options = {}) {
  const { d = 0.04, color = pane, down = 0, across = 0, frame = null, slot = 'glass', sill = true } = options;
  const r = w / 2,
    spring = top - r;
  if (level < 1) return rect(out, slot, P, u - r, u + r, y0, top - r * 0.3, d, color);
  const n = level > 1 ? 10 : 4;
  poly(out, slot, P, [[u - r, y0], [u + r, y0], ...arc(u, spring, r, n)], d, color);
  if (level < 2) return;
  if (frame) {
    const inner = [[u + r, y0], ...arc(u, spring, r, n), [u - r, y0]],
      outer = [[u + r + 0.09, y0], ...arc(u, spring, r + 0.09, n), [u - r - 0.09, y0]];
    for (let i = 0; i < inner.length - 1; i++)
      quad4(out, slot, P(...inner[i], d + 0.05), P(...outer[i], d + 0.05), P(...outer[i + 1], d + 0.05), P(...inner[i + 1], d + 0.05), frame);
  }
  const t = 0.028;
  for (let i = 1; i <= down; i++) {
    const x = -r + (w * i) / (down + 1);
    rect(out, slot, P, u + x - t, u + x + t, y0, spring + Math.sqrt(r * r - x * x) - 0.02, d + 0.04, white);
  }
  for (let i = 1; i <= across; i++) {
    const y = y0 + ((spring - y0) * i) / across;
    rect(out, slot, P, u - r, u + r, y - t, y + t, d + 0.08, white);
  }
  if (sill) block3(out, 'render', P, u - r - 0.12, u + r + 0.12, y0 - 0.16, y0, 0, 0.16, coping);
}
function disc(out, slot, P, u, y, rx, ry, turn, n, d, color) {
  const c = Math.cos(turn),
    s = Math.sin(turn);
  poly(
    out,
    slot,
    P,
    Array.from({ length: n }, (_, i) => {
      const t = (2 * Math.PI * i) / n,
        a = rx * Math.cos(t),
        b = ry * Math.sin(t);
      return [u + a * c - b * s, y + a * s + b * c];
    }),
    d,
    color,
  );
}
/** White stone rose with eight dark petals. */
function rose(out, level, P, u, y, r) {
  disc(out, 'glass', P, u, y, r, r, 0, level > 1 ? 28 : level > 0 ? 14 : 8, 0.05, white);
  if (level < 1) return disc(out, 'glass', P, u, y, r * 0.72, r * 0.72, 0, 8, 0.16, rgb('6f7680'));
  for (let i = 0; i < 8; i++) {
    const t = (Math.PI * i) / 4 + Math.PI / 8;
    disc(out, 'glass', P, u + 0.6 * r * Math.cos(t), y + 0.6 * r * Math.sin(t), r * 0.28, r * 0.19, t, level > 1 ? 10 : 6, 0.09, pane);
  }
  disc(out, 'glass', P, u, y, r * 0.15, r * 0.15, 0, level > 1 ? 10 : 6, 0.09, pane);
}
function cross(out, level, P, u, y, h, d = 0) {
  if (level < 1) return;
  const t = h * 0.075;
  for (const [x0, x1, y0, y1] of [[-t, t, 0, h], [-h * 0.32, h * 0.32, h * 0.55, h * 0.55 + 2 * t]]) {
    rect(out, 'quoin', P, u + x0, u + x1, y + y0, y + y1, d + t, coping);
    rect(out, 'quoin', (a, b, c) => P(2 * u - a, b, -c), u + x0, u + x1, y + y0, y + y1, t - d, coping);
    if (level > 1)
      for (const x of [x0, x1])
        quad4(out, 'quoin', P(u + x, y + y0, d - t), P(u + x, y + y0, d + t), P(u + x, y + y1, d + t), P(u + x, y + y1, d - t), coping);
  }
}

/** Gable front between two shoulders: wall, coping and (from behind) the back of the parapet. */
function gable(out, level, P, half, foot, shoulder, peak, deep = 0.45) {
  poly(out, 'render', P, [[-half, foot], [half, foot], [half, shoulder], [0, peak], [-half, shoulder]], 0, wall);
  poly(out, 'render', (u, y, d) => P(-u, y, -deep - d), [[-half, shoulder - 2], [half, shoulder - 2], [half, shoulder], [0, peak], [-half, shoulder]], 0, wall);
  if (level < 1) {
    for (const s of [-1, 1])
      quad4(out, 'render', P(s * half, shoulder, 0), P(0, peak, 0), P(0, peak, -deep), P(s * half, shoulder, -deep), coping);
    return;
  }
  const slope = (peak - shoulder) / half;
  for (const s of [-1, 1]) bar(out, 'render', P, [s * (half + 0.15), shoulder - 0.15 * slope], [0, peak], 0.28, -deep - 0.08, 0.14, coping, true);
}

/** Round shaft. */
function shaft(out, level, x, z, r, y0, y1) {
  const n = level > 1 ? 10 : 4;
  for (let i = 0; i < n; i++) {
    const p = (k, y) => {
      const t = (2 * Math.PI * k) / n + Math.PI / n;
      return at(x + r * Math.cos(t), y, z - r * Math.sin(t));
    };
    quad4(out, 'render', p(i, y0), p(i + 1, y0), p(i + 1, y1), p(i, y1), coping);
  }
}

/** Red steps on three sides of a landing. */
function steps(out, level, c, half, z0, z1) {
  const n = level > 1 ? 7 : level > 0 ? 3 : 1,
    rise = -COURT / 7;
  for (let k = 0; k < n; k++) {
    const j = level > 1 ? k : level > 0 ? k * 3 : 0;
    const grow = 0.27 * j,
      y1 = -rise * j,
      y0 = k === n - 1 ? COURT - 0.2 : -rise * (level > 1 ? k + 1 : (k + 1) * 3);
    const x0 = c - half - grow,
      x1 = c + half + grow,
      z = z1 + grow;
    quad4(out, 'step', at(x0, y1, z), at(x1, y1, z), at(x1, y1, z0), at(x0, y1, z0), red);
    quad4(out, 'step', at(x0, y0, z), at(x1, y0, z), at(x1, y1, z), at(x0, y1, z), red);
    quad4(out, 'step', at(x1, y0, z), at(x1, y0, z0), at(x1, y1, z0), at(x1, y1, z), red);
    quad4(out, 'step', at(x0, y0, z0), at(x0, y0, z), at(x0, y1, z), at(x0, y1, z0), red);
  }
}

/** Projecting doorway with columns, an entablature and a gable. */
function portal(out, level, c, z, size) {
  const P = (u, y, d) => at(c + u, y, z + d);
  const { half, door, lintel, band, peak, deep, arch } = size;
  if (level < 1) {
    rect(out, 'door', P, -door, door, 0, lintel, 0.05, leaf);
    return;
  }
  rect(out, 'door', P, -door, door, 0.02, lintel, 0.05, leaf);
  if (level > 1) {
    rect(out, 'door', P, -0.03, 0.03, 0.02, lintel, 0.09, hollow);
    for (const s of [-1, 1])
      for (const y of [0.35, 1.35, 2.35]) rect(out, 'door', P, (s * door) / 2 - 0.32, (s * door) / 2 + 0.32, y, y + 0.75, 0.09, rgb('5c342e'));
  }
  for (const s of [-1, 1]) {
    const inner = s * (door + 0.02),
      outer = s * half * 0.93;
    block3(out, 'render', P, Math.min(inner, outer), Math.max(inner, outer), 0, lintel, 0, deep - 0.45, wall, false);
    if (level > 1) block3(out, 'render', P, s * half * 0.77 - 0.34, s * half * 0.77 + 0.34, 0, 0.32, deep - 0.45, deep + 0.05, coping, false);
    shaft(out, level, c + s * half * 0.77, z + deep - 0.26, 0.23, level > 1 ? 0.3 : 0, lintel);
  }
  block3(out, 'render', P, -half * 0.96, half * 0.96, lintel, band, 0, deep, coping);
  const eave = arch ? band + 0.85 : band;
  const h = half * 0.92,
    foot = arch ? [[-h, band], [h, band], [h, eave], [-h, eave]] : [[-h, band], [h, band]];
  poly(out, 'render', P, [...foot.slice(0, arch ? 3 : 2), [0, peak - 0.25], ...foot.slice(3)], deep - 0.08, wall);
  for (const s of [-1, 1]) {
    const a = [s * half * 1.04, eave - 0.1],
      b = [0, peak - 0.22];
    bar(out, 'render', P, a, b, 0.22, 0, deep + 0.12, coping, true);
    if (arch) {
      const x = s * half * 0.92;
      const q = [P(x, band, 0), P(x, band, deep - 0.08), P(x, eave, deep - 0.08), P(x, eave, 0)];
      quad4(out, 'render', ...(s < 0 ? q : q.reverse()), wall);
    }
  }
  if (arch) {
    const n = level > 1 ? 14 : 6;
    poly(out, 'render', P, arc(0, band, 1.32, n), deep - 0.03, wallDark);
    if (level > 1) {
      // Crossed keys and a round medallion in white relief.
      const q = (a, b, t) => {
        const l = Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2),
          n0 = [(-(b[1] - a[1]) / l) * t, ((b[0] - a[0]) / l) * t];
        quad4(out, 'glass', P(a[0] - n0[0], a[1] - n0[1], deep + 0.02), P(b[0] - n0[0], b[1] - n0[1], deep + 0.02), P(b[0] + n0[0], b[1] + n0[1], deep + 0.02), P(a[0] + n0[0], a[1] + n0[1], deep + 0.02), white);
      };
      q([-0.6, band + 0.22], [0.5, band + 1.08], 0.07);
      q([0.6, band + 0.22], [-0.5, band + 1.08], 0.07);
      disc(out, 'glass', P, 0, band + 0.4, 0.3, 0.2, 0, 10, deep + 0.05, white);
      disc(out, 'glass', P, 0, peak - 1.27, 0.42, 0.42, 0, 14, deep - 0.03, white);
    }
    cross(out, level, P, 0, peak, 0.7, deep - 0.1);
  } else if (level > 1) {
    disc(out, 'glass', P, 0, band + 0.72, 0.3, 0.13, 0, 8, deep - 0.03, white);
    disc(out, 'glass', P, 0, band + 0.72, 0.13, 0.3, 0, 8, deep, white);
  }
}

function tower(out, level) {
  const z0 = 0.5,
    z1 = 7.6,
    mid = (z0 + z1) / 2,
    half = 3.55;
  const sides = (h) => [
    (u, y, d) => at(u, y, mid + h + d),
    (u, y, d) => at(h + d, y, mid - u),
    (u, y, d) => at(-u, y, mid - h - d),
    (u, y, d) => at(-h - d, y, mid + u),
  ];
  const low = sides(half - 0.12),
    high = sides(3.2);
  const band = 13.1;
  for (const [k, P] of low.entries()) {
    const h = half - 0.12;
    rect(out, 'render', P, -h, h, k === 2 ? 9 : FOOT, band, 0, wall);
    if (level > 0) block3(out, 'render', P, -h - 0.28, h + 0.28, band - 0.12, band + 0.22, 0, 0.28, coping);
    if (level > 1 && k === 0) block3(out, 'render', P, -2.1, 2.1, 7.72, 7.86, 0, 0.08, coping);
  }
  // The tower is bonded into the nave front.
  for (const [x, y0, y1] of [[half - 0.12, FOOT, band], [3.2, band, 17.4]])
    for (const P of [right(x), left(x)]) rect(out, 'render', P, -0.5, 0.5, y0, y1, 0, wall);
  rose(out, level, low[0], 0, 10.0, 1.45);
  for (const k of [1, 3]) arched(out, level, low[k], 0, 7.25, 11.1, 0.95, { down: 3, across: 7, frame: white });
  for (const P of high) {
    const h = 3.2;
    // The four walls end in gables; the belfry rises behind them.
    poly(out, 'render', P, [[-h, band], [h, band], [h, 22.6], [2.55, 22.95], [0, 25.75], [-2.55, 22.95], [-h, 22.6]], 0, wall);
    if (level > 0)
      for (const s of [-1, 1]) bar(out, 'render', P, [s * 2.75, 22.75], [0, 25.75], 0.26, -0.5, 0.16, coping, true);
    for (const s of [-1, 1]) arched(out, level, P, s * 0.83, 14.0, 19.95, 1.0, { down: 3, across: 12, frame: white });
    arched(out, level, P, 0, 21.9, 23.95, 0.66, { color: hollow });
  }
  // Rough corner posts below and above the string course, with their caps.
  if (level > 0) {
    for (const [P, h, w, y0, y1] of [
      ...low.map((P) => [P, half - 0.12, 1.3, FOOT, band - 0.12]),
      ...high.map((P) => [P, 3.2, 0.78, band + 0.22, 21.7]),
    ])
      for (const s of [-1, 1]) {
        const a = s * (h + 0.12),
          b = s * (h - w);
        strip(out, level, P, Math.min(a, b), Math.max(a, b), y0, y1, 0.12);
      }
    for (const P of high)
      for (const s of [-1, 1]) {
        const a = s * (3.2 + 0.3),
          b = s * 2.45;
        block3(out, 'render', P, Math.min(a, b), Math.max(a, b), 21.7, 22.05, 0, 0.3, coping);
        block3(out, 'render', P, Math.min(s * 3.32, b), Math.max(s * 3.32, b), 22.05, 22.85, 0, 0.12, wall, false);
      }
  }
  const ring = (r, y) =>
    Array.from({ length: 8 }, (_, i) => {
      const t = Math.PI / 8 + (Math.PI * i) / 4;
      return at(r * Math.cos(t), y, mid - r * Math.sin(t));
    });
  // Little sloped shoulders at the four corners under the belfry.
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
    const c = at(sx * 3.1, 22.85, mid + sz * 3.1),
      a = at(sx * 3.1, 22.85, mid + sz * 0.6),
      b = at(sx * 0.6, 22.85, mid + sz * 3.1),
      t = at(sx * 2.1, 24.6, mid + sz * 2.1);
    if (sx * sz > 0) {
      tri(out, 'render', c, a, t, coping);
      tri(out, 'render', b, c, t, coping);
    } else {
      tri(out, 'render', a, c, t, coping);
      tri(out, 'render', c, b, t, coping);
    }
  }
  const R = 1 / Math.cos(Math.PI / 8);
  const foot = ring(3.12 * R, 22.8),
    head = ring(3.12 * R, 30.0),
    eave = ring(3.6 * R, 29.95),
    lip = ring(3.6 * R, 30.13),
    top = at(0, 36.2, mid);
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    quad4(out, 'render', foot[i], foot[j], head[j], head[i], wall);
    quad4(out, 'sheet', eave[i], eave[j], lip[j], lip[i], roofEdge);
    if (level > 0) quad4(out, 'sheet', head[i], head[j], eave[j], eave[i], soffit);
    tri(out, 'sheet', lip[i], lip[j], top, spire);
    const t = (Math.PI * i) / 4;
    const P = (u, y, d) => {
      const r = 3.12 + d;
      return at(r * Math.sin(t) + u * Math.cos(t), y, mid + r * Math.cos(t) - u * Math.sin(t));
    };
    for (const u of level > 0 ? [-0.41, 0.41] : [0])
      arched(out, level, P, u, 26.35, 28.8, level > 0 ? 0.5 : 1.25, { color: hollow });
    if (level > 1) {
      // Lighter hip strips on the spire.
      const m = lip[i],
        w = 0.16;
      const e = lip.map((p) => p);
      const mixed = (p, q, f) => p.map((v, k) => v + (q[k] - v) * f);
      const up = (p) => [p[0], p[1] + 0.035, p[2]];
      const l = Math.sqrt(e[j].reduce((s, v, k) => s + (v - m[k]) ** 2, 0));
      tri(out, 'sheet', up(m), up(mixed(m, e[j], w / l)), up(top), coping);
      tri(out, 'sheet', up(mixed(m, e[(i + 7) % 8], w / l)), up(m), up(top), coping);
    }
  }
  // Tall iron cross.
  const thin = level > 0 ? 0.07 : 0.13;
  for (const P of sides(0)) rect(out, 'quoin', P, -thin, thin, 36.0, 40.2, thin, iron);
  for (const P of [front(mid), back(mid)]) rect(out, 'quoin', P, -0.75, 0.75, 39.05, 39.05 + (level > 0 ? 0.14 : 0.24), level > 0 ? 0.1 : 0.15, iron);
  if (level > 1)
    for (const P of [front(mid), back(mid)])
      for (let i = 0; i < 12; i++) {
        const p = (r, k) => [r * Math.cos((Math.PI * k) / 6), 39.12 + r * Math.sin((Math.PI * k) / 6)];
        quad4(out, 'quoin', P(...p(0.34, i), 0.05), P(...p(0.43, i), 0.05), P(...p(0.43, i + 1), 0.05), P(...p(0.34, i + 1), 0.05), iron);
      }
}

const RIDGE = 17.9,
  BACK = -56.7;
/** Roof slope from a high edge to an eave, with its sheet edge and underside. */
function slope(out, level, high0, high1, low1, low0, wallY) {
  quad4(out, 'sheet', low0, low1, high1, high0, roof);
  if (level < 1) return;
  const down = (p, d) => [p[0], p[1] - d, p[2]];
  quad4(out, 'sheet', down(low0, 0.2), down(low1, 0.2), low1, low0, roofEdge);
  if (wallY) quad4(out, 'sheet', wallY[0], wallY[1], down(low1, 0.2), down(low0, 0.2), soffit);
}

function nave(out, level) {
  const w = 8.3,
    eave = 11.35,
    tip = 8.95;
  const F = front(0);
  for (const s of [-1, 1]) {
    // Front wall beside the tower, with its sloping parapet.
    const inner = s * 3.3,
      outer = s * 8.45,
      y = (u) => 13.3 + (8.45 - Math.abs(u)) * 0.765;
    const pts = [[outer, FOOT], [inner, FOOT], [inner, y(inner)], [outer, 13.3]];
    if (s < 0) poly(out, 'render', F, pts, 0, wall);
    else poly(out, 'render', F, pts.reverse(), 0, wall);
    const B = front(-0.5),
      behind = [[outer, 9], [0, 9], [0, y(0)], [outer, 13.3]];
    if (s > 0) poly(out, 'render', B, behind, 0, wallDark);
    else poly(out, 'render', B, behind.reverse(), 0, wallDark);
    const S = s > 0 ? right(8.45) : left(8.45);
    rect(out, 'render', S, s > 0 ? 0 : -0.5, s > 0 ? 0.5 : 0, 6, 13.3, 0, wall);
    if (level > 0) {
      bar(out, 'render', F, [s * 8.7, y(8.7)], [inner, y(inner)], 0.3, -0.62, 0.16, coping, true);
      bar(out, 'render', F, [inner, y(inner)], [0, y(0)], 0.3, -0.62, 0.5, coping);
      strip(out, level, F, Math.min(s * 7.55, s * 8.5), Math.max(s * 7.55, s * 8.5), FOOT, 12.1, 0.2);
      block3(out, 'render', F, Math.min(s * 7.45, s * 8.6), Math.max(s * 7.45, s * 8.6), 12.1, 12.35, 0, 0.3, coping);
    } else {
      quad4(out, 'render', at(outer, 13.3, 0), at(inner, y(inner), 0), at(inner, y(inner), -0.5), at(outer, 13.3, -0.5), coping);
      quad4(out, 'render', at(inner, y(inner), 0.5), at(0, y(0), 0.5), at(0, y(0), -0.5), at(inner, y(inner), -0.5), coping);
    }
    if (level > 1)
      for (const h of [6.42, 12.8]) block3(out, 'render', F, Math.min(s * 3.6, s * 7.5), Math.max(s * 3.6, s * 7.5), h - 0.07, h + 0.09, 0, 0.09, coping);
    arched(out, level, F, s * 5.6, 7.0, 10.97, 1.15, { down: 3, across: 6, frame: white });
    // Clerestory and nave roof.
    const C = s > 0 ? right(w) : left(w);
    const z = (v) => (s > 0 ? -v : v);
    rect(out, 'render', C, Math.min(z(-0.4), z(BACK)), Math.max(z(-0.4), z(BACK)), 5.5, eave - 0.2, 0, wall);
    rect(out, 'render', C, Math.min(z(-55.2), z(BACK)), Math.max(z(-55.2), z(BACK)), FOOT, 5.5, 0, wall);
    if (level > 0)
      for (let k = 0; k < 11; k++) {
        const u = z(-2.2 - 3.4 * k);
        for (const m of [-0.45, 0.45]) arched(out, level, C, u + m, 9.95, 11.05, 0.55, { color: hollow, sill: false });
      }
    const e = (v, y) => at(s * tip, y, v),
      r = (v) => at(0, RIDGE, v),
      i = (v) => at(s * w, eave - 0.2, v);
    if (s > 0) slope(out, level, r(-0.4), r(BACK - 0.5), e(BACK - 0.5, eave), e(-0.4, eave), [i(-0.4), i(BACK - 0.5)]);
    else slope(out, level, r(BACK - 0.5), r(-0.4), e(-0.4, eave), e(BACK - 0.5, eave), [i(BACK - 0.5), i(-0.4)]);
  }
  poly(out, 'render', back(BACK), [[-w, FOOT], [w, FOOT], [w, eave - 0.1], [0, RIDGE - 0.1], [-w, eave - 0.1]], 0, wall);
  // Low polygonal apse on the mapped back projection.
  const plan = [[-5.9, BACK], [-2.9, BACK - 4.1], [2.9, BACK - 4.1], [5.9, BACK]];
  for (let k = 0; k < 3; k++) {
    const a = plan[k],
      b = plan[k + 1];
    quad4(out, 'render', at(b[0], FOOT, b[1]), at(a[0], FOOT, a[1]), at(a[0], 9.4, a[1]), at(b[0], 9.4, b[1]), wall);
    const g = (p) => at(p[0] * 1.06, 9.4, BACK + (p[1] - BACK) * 1.1);
    tri(out, 'sheet', g(b), g(a), at(0, 13.6, BACK - 0.05), roof);
    if (level > 0) quad4(out, 'sheet', at(a[0], 9.35, a[1]), at(b[0], 9.35, b[1]), g(b), g(a), soffit);
    if (level > 0) {
      const l = Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2),
        ux = (a[0] - b[0]) / l,
        uz = (a[1] - b[1]) / l,
        mx = (a[0] + b[0]) / 2,
        mz = (a[1] + b[1]) / 2;
      const P = (u, y, d) => at(mx + ux * u - uz * d, y, mz + uz * u + ux * d);
      arched(out, level, P, 0, 4.2, 7.6, 1.1, { down: 2, across: 5, frame: white });
    }
  }
}

function aisles(out, level) {
  const F = front(0);
  for (const s of [-1, 1]) {
    const lo = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)];
    const wind = (P, pts, d, color, slot = 'render') => poly(out, slot, P, s > 0 ? pts : pts.slice().reverse(), d, color);
    // Aisle front with a sloping parapet and its own doorway.
    const pts = [[s * 8.45, FOOT], [s * 14.55, FOOT], [s * 14.55, 6.75], [s * 8.45, 10.35]];
    wind(F, pts, 0, wall);
    wind((u, y, d) => at(u, y, -0.45 - d), [[s * 14.55, 5], [s * 8.45, 5], [s * 8.45, 10.35], [s * 14.55, 6.75]], 0, wallDark);
    const side = s > 0 ? right(14.55) : left(14.55);
    const z = (v) => (s > 0 ? -v : v);
    const span = (a, b) => [Math.min(z(a), z(b)), Math.max(z(a), z(b))];
    rect(out, 'render', side, ...span(0, -0.45), FOOT, 6.75, 0, wall);
    rect(out, 'render', side, ...span(-0.45, -1.4), FOOT, 6.4, 0, wall);
    if (level > 0) {
      bar(out, 'render', F, [s * 14.8, 6.6], [s * 8.5, 10.32], 0.28, -0.55, 0.14, coping, true);
      strip(out, level, F, ...lo(13.65, 14.6), FOOT, 5.45, 0.2);
      strip(out, level, F, ...lo(13.6, 14.7), FOOT, 2.8, 0.38);
    } else quad4(out, 'render', at(s * 14.55, 6.75, 0), at(s * 8.45, 10.35, 0), at(s * 8.45, 10.35, -0.45), at(s * 14.55, 6.75, -0.45), coping);
    if (level > 1) block3(out, 'render', F, ...lo(8.6, 14.5), 6.35, 6.5, 0, 0.09, coping);
    portal(out, level, s * 11.05, 0, { half: 2.3, door: 1.17, lintel: 3.36, band: 3.88, peak: 5.6, deep: 1.0 });
    steps(out, level, s * 11.05, 2.6, 0, 1.75);
    // Short piece of aisle roof up to the chapel.
    const q = [at(s * 8.3, 9.9, -0.4), at(s * 8.3, 9.9, -4.5), at(s * 14.95, 6.2, -1.15), at(s * 14.95, 6.2, -0.4)];
    quad4(out, 'sheet', ...(s > 0 ? [q[3], q[2], q[1], q[0]] : q), roof);

    // Gabled chapel.
    const G = s > 0 ? (u, y, d) => at(18.2 + d, y, -4.5 - u) : (u, y, d) => at(-18.2 - d, y, -4.5 + u);
    gable(out, level, G, 3.2, FOOT, 6.75, 10.15);
    if (level > 0) {
      cross(out, level, G, 0, 10.4, 1.15, -0.2);
      for (const m of [-1, 1]) strip(out, level, G, Math.min(m * 3.25, m * 2.45), Math.max(m * 3.25, m * 2.45), FOOT, 6.2, 0.15);
      disc(out, 'glass', G, 0, 6.15, 0.42, 0.62, 0, level > 1 ? 14 : 6, 0.06, white);
      if (level > 1) disc(out, 'glass', G, 0, 6.15, 0.2, 0.36, 0, 10, 0.1, pane);
    }
    for (const u of [-1.25, 1.25]) arched(out, level, G, u, 1.6, 4.42, 0.95, { down: 3, across: 6, frame: white });
    const W = front(-1.3);
    rect(out, 'render', W, ...lo(14.5, 18.2), FOOT, 5.95, 0, wall);
    strip(out, level, W, ...lo(17.35, 18.3), FOOT, 5.9, 0.15);
    arched(out, level, W, s * 16.15, 1.7, 4.4, 0.85, { down: 3, across: 6, frame: white });
    for (const m of [-1, 1]) {
      const x0 = s * 8.3,
        x1 = s * 17.8,
        zr = -4.5,
        ze = -4.5 + m * 3.75;
      const h0 = at(x0, 9.85, zr),
        h1 = at(x1, 9.85, zr),
        l0 = at(x0, 5.95, ze),
        l1 = at(x1, 5.95, ze),
        i0 = at(x0, 5.75, -4.5 + m * 3.2),
        i1 = at(x1, 5.75, -4.5 + m * 3.2);
      if (s * m > 0) slope(out, level, h0, h1, l1, l0, [i0, i1]);
      else slope(out, level, h1, h0, l0, l1, [i1, i0]);
    }

    // Wide double aisle between chapel and transept.
    const O = s > 0 ? right(21.5) : left(21.5),
      A = front(-7.7);
    const roofY = (x) => 9.2 - 0.285 * (x - 8.3);
    const end = -40.6;
    rect(out, 'render', O, ...span(-7.7, end), FOOT, roofY(21.5) - 0.2, 0, wall);
    wind(A, [[s * 18.1, FOOT], [s * 21.5, FOOT], [s * 21.5, 5.75], [s * 18.1, 6.7]], 0, wall);
    if (level > 0) bar(out, 'render', A, [s * 21.95, 5.55], [s * 18.1, 6.62], 0.26, -0.45, 0.14, coping, true);
    strip(out, level, A, ...lo(20.6, 21.6), FOOT, 4.4, 0.15);
    const E = (u, y, d) => at(u, y, end - d);
    wind(E, [[s * 21.5, FOOT], [s * 18.5, FOOT], [s * 18.5, roofY(18.5)], [s * 21.5, roofY(21.5)]], 0, wall);
    const top = [at(s * 8.3, 9.2, -5.1), at(s * 8.3, 9.2, end), at(s * 21.95, roofY(21.95), end), at(s * 21.95, roofY(21.95), -7.85), at(s * 18.2, roofY(18.2), -7.85)];
    // Fanned from its inward corner, the last point, so that it keeps to the outline on both sides.
    fan(out, 'sheet', s > 0 ? top.slice().reverse() : [top[4], ...top.slice(0, 4)], roof);
    if (level > 0) {
      const e = [at(s * 21.95, roofY(21.95) - 0.2, -7.85), at(s * 21.95, roofY(21.95) - 0.2, end), top[2], top[3]];
      quad4(out, 'sheet', ...(s > 0 ? e : [e[1], e[0], e[3], e[2]]), roofEdge);
      const u = [at(s * 21.5, roofY(21.5) - 0.2, -7.85), at(s * 21.5, roofY(21.5) - 0.2, end), e[1], e[0]];
      quad4(out, 'sheet', ...(s > 0 ? u : u.reverse()), soffit);
    }
    const bays = level > 0 ? 10 : 4,
      step = (end + 7.7) / bays;
    for (let k = 0; k < bays; k++) {
      const c = z(-7.7 + step * (k + 0.5));
      arched(out, level, O, c, 1.05, 3.9, level > 0 ? 1.0 : 2.0, { down: 3, across: 6, frame: white });
      if (k) {
        const p = z(-7.7 + step * k);
        strip(out, level, O, p - 0.27, p + 0.27, FOOT, 4.3, 0.28);
      }
    }
    for (const v of [-8.1, end + 0.4]) strip(out, level, O, z(v) - 0.45, z(v) + 0.45, FOOT, 4.4, 0.2);

    // Transept.
    const mid = -47.9,
      half = 7.4;
    const T = s > 0 ? (u, y, d) => at(18.6 + d, y, mid - u) : (u, y, d) => at(-18.6 - d, y, mid + u);
    gable(out, level, T, half, FOOT, 10.7, 17.4);
    rose(out, level, T, 0, 13.5, 1.5);
    if (level > 0) {
      cross(out, level, T, 0, 17.65, 1.6, -0.2);
      for (const m of [-1, 1]) strip(out, level, T, Math.min(m * (half + 0.1), m * (half - 0.85)), Math.max(m * (half + 0.1), m * (half - 0.85)), FOOT, 10.4, 0.18);
      block3(out, 'render', T, -half, half, 10.3, 10.48, 0, 0.1, coping);
    }
    for (const u of [-3.6, 0, 3.6]) arched(out, level, T, u, 3.2, 7.8, 1.3, { down: 3, across: 7, frame: white });
    const flank = (v, P0) => rect(out, 'render', P0, ...lo(8.3, 18.6), FOOT, 9.75, 0, wall);
    flank(0, front(mid + half));
    rect(out, 'render', back(mid - half), ...lo(8.3, 18.6), FOOT, 9.75, 0, wall);
    for (const m of [-1, 1]) {
      const ze = mid + m * (half + 0.5);
      const h0 = at(0, 17.0, mid),
        h1 = at(s * 18.2, 17.0, mid),
        l0 = at(0, 9.75, ze),
        l1 = at(s * 18.2, 9.75, ze),
        i0 = at(0, 9.55, mid + m * half),
        i1 = at(s * 18.2, 9.55, mid + m * half);
      if (s * m > 0) slope(out, level, h0, h1, l1, l0, [i0, i1]);
      else slope(out, level, h1, h0, l0, l1, [i1, i0]);
    }
  }
}

function court(out, level) {
  const X = 22,
    z1 = 11.85,
    z0 = -31;
  quad4(out, 'step', at(-X, COURT, z1), at(X, COURT, z1), at(X, COURT, z0), at(-X, COURT, z0), paving);
  for (const [P, a, b] of [[right(X), -z1, -z0], [left(X), z0, z1]]) rect(out, 'step', P, a, b, -5.2, COURT, 0, wallDark);
  // Broad red flight across the whole front.
  const n = level > 1 ? 12 : level > 0 ? 6 : 1,
    rise = 2.04 / n,
    tread = 3.2 / n;
  for (let k = 0; k < n; k++) {
    const y1 = COURT - rise * k,
      z = z1 + tread * k;
    if (k) quad4(out, 'step', at(-X, y1, z), at(X, y1, z), at(X, y1, z - tread), at(-X, y1, z - tread), red);
    rect(out, 'step', front(z), -X, X, k === n - 1 ? -5.2 : y1 - rise, y1, 0, k === n - 1 && n > 1 ? wallDark : red);
  }
  rect(out, 'step', back(z0), -X, X, -5.2, COURT, 0, wallDark);
  if (level < 1) return;
  for (const s of [-1, 1]) {
    // Closed cheek walls beside the flight.
    const P = s > 0 ? right(X) : left(X);
    const u = (z) => (s > 0 ? -z : z);
    const end = z1 + tread * (n - 1);
    const pts = [[u(z1), -5.2], [u(end), -5.2], [u(end), COURT - rise * (n - 1)], [u(z1), COURT]];
    poly(out, 'step', P, s > 0 ? pts.reverse() : pts, 0, wallDark);
  }
}

function basilica(out, level) {
  court(out, level);
  tower(out, level);
  portal(out, level, 0.1, 7.6, { half: 2.42, door: 1.17, lintel: 3.58, band: 4.12, peak: 7.6, deep: 1.0, arch: true });
  steps(out, level, 0.3, 4.1, 7.4, 9.5);
  nave(out, level);
  aisles(out, level);
}
const open = { grade: -3.3 };
export const buildCloseup = outward((out) => basilica(out, 2), { ...open, maxTriangles: 16000 });
export const buildStreet = buildCloseup;
export const buildDistrict = outward((out) => basilica(out, 1), { ...open, maxTriangles: 4000 });
export const buildSkyline = outward((out) => basilica(out, 0), { ...open, maxTriangles: 1000 });
