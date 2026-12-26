/**
 * Armenian Church of the Holy Mother of God in Aleppo as the photographs of 2009 and 2010 show it: a
 * limestone cross-shaped church with stepped gables, two square front towers under open eight-sided
 * belfries, a sixteen-sided drum with slender windows and a tall stone cone, and a gabled porch.
 * +Z is the entrance front. The proportions come from one joint camera fit to four photographs.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  limestone: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.88, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.84, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.86, metallic: 0 },
  tiles: { graph: 'tile_flat', slot: 'roof', roughness: 0.88, metallic: 0 },
  wood: { graph: 'wood_vertical', slot: 'trim', roughness: 0.75, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.15 },
  window: {
    localRef: 'palette:#ffffff',
    name: 'dark church glazing',
    slot: 'window',
    roughness: 0.42,
    metallic: 0.05,
  },
};
const stone = rgb('d3c5a8'),
  smooth = rgb('c9bb9f'),
  coping = rgb('a69b88'),
  cream = rgb('dccd9f'),
  drum = rgb('b9ab97'),
  panel = rgb('cbb092'),
  cone = rgb('b9b4a8'),
  red = rgb('a75a45'),
  floor = rgb('b3a995'),
  shade = rgb('7d705c'),
  timber = rgb('5a4232'),
  pane = rgb('343c42'),
  bar = rgb('d9dcdc'),
  silver = rgb('c9cdce');

const BASE = -1;
const NAVE = 4.28; // half width of the nave arm
const FRONT = 11.87;
const ARM = 4.75; // half width of the cross arm
const SIDE = 8.1;
const AISLE = 7.6;
const EAVE = 13.8;
const STRING = 6;
const TOWER = { x0: 3.9, x1: 6.55, z0: 7.3, z1: 9.9, top: 15.4 };
const BELFRY = [5.22, 8.6];
const PORCH = { x: 3, z: 16.8, eave: 6.65, spring: 3.73 };

const facing = {
  front: (z) => facade([0, z], [1, 0]),
  back: (z) => facade([0, z], [-1, 0]),
  right: (x) => facade([x, 0], [0, -1]),
  left: (x) => facade([x, 0], [0, 1]),
};
const mirror = (points) => [...points, ...points.slice().reverse().map(([u, y]) => [-u, y])];

/** A strip of the given thickness below a line of [u, y] points, from depth d0 to d1. */
function strip(out, slot, F, line, thick, d0, d1, color, ends = true) {
  const p = line[0][0] < line.at(-1)[0] ? line : line.slice().reverse();
  for (let i = 0; i + 1 < p.length; i++) {
    const [ua, ya] = p[i],
      [ub, yb] = p[i + 1];
    quad4(out, slot, F.P(ua, ya - thick, d1), F.P(ub, yb - thick, d1), F.P(ub, yb, d1), F.P(ua, ya, d1), color);
    quad4(out, slot, F.P(ub, yb - thick, d0), F.P(ua, ya - thick, d0), F.P(ua, ya, d0), F.P(ub, yb, d0), color);
    quad4(out, slot, F.P(ua, ya, d1), F.P(ub, yb, d1), F.P(ub, yb, d0), F.P(ua, ya, d0), color);
    quad4(out, slot, F.P(ua, ya - thick, d0), F.P(ub, yb - thick, d0), F.P(ub, yb - thick, d1), F.P(ua, ya - thick, d1), color);
  }
  if (!ends) return;
  for (const [[u, y], s] of [
    [p[0], -1],
    [p.at(-1), 1],
  ]) {
    const q = [F.P(u, y - thick, d0), F.P(u, y - thick, d1), F.P(u, y, d1), F.P(u, y, d0)];
    if (s > 0) q.reverse();
    quad4(out, slot, ...q, color);
  }
}
const arc = (u, y, r, steps, from = Math.PI, to = 0) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / steps;
    return [u + r * Math.cos(a), y + r * Math.sin(a)];
  });
/** Flat ring segment between two arcs, raised to depth d, with its outer and inner edges. */
function band(out, slot, F, u, y, r0, r1, steps, d0, d1, color, from = Math.PI, to = 0) {
  const a = arc(u, y, r0, steps, from, to),
    b = arc(u, y, r1, steps, from, to);
  for (let i = 0; i < steps; i++) {
    quad4(out, slot, F.P(...a[i], d1), F.P(...a[i + 1], d1), F.P(...b[i + 1], d1), F.P(...b[i], d1), color);
    quad4(out, slot, F.P(...b[i], d1), F.P(...b[i + 1], d1), F.P(...b[i + 1], d0), F.P(...b[i], d0), color);
    quad4(out, slot, F.P(...a[i + 1], d1), F.P(...a[i], d1), F.P(...a[i], d0), F.P(...a[i + 1], d0), color);
  }
}
/** Wall between a lower line (with an arch) and an upper line; both are functions of u. */
function archedWall(out, slot, F, us, low, high, d, color) {
  for (let i = 0; i + 1 < us.length; i++) {
    const a = us[i],
      b = us[i + 1];
    if (b - a < 1e-4) continue;
    quad4(out, slot, F.P(a, low(a), d), F.P(b, low(b), d), F.P(b, high(b), d), F.P(a, high(a), d), color);
  }
}
const along = (line) => (u) => {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, ya] = line[i],
      [b, yb] = line[i + 1];
    if (u >= a - 1e-6 && u <= b + 1e-6) return ya + ((yb - ya) * (u - a)) / (b - a);
  }
  return line[0][1];
};
const merge = (...lists) =>
  [...new Set(lists.flat().map((v) => +v.toFixed(4)))].sort((a, b) => a - b);

function cross(out, x, y, z, height, span, w, both) {
  abox(out, 'metal', [x - w / 2, y, z - w / 2], [x + w / 2, y + height, z + w / 2], silver);
  const h = y + height * 0.68;
  abox(out, 'metal', [x - span / 2, h - w / 2, z - w * 0.45], [x + span / 2, h + w / 2, z + w * 0.45], silver);
  if (both)
    abox(out, 'metal', [x - w * 0.45, h - w * 0.45, z - span / 2], [x + w * 0.45, h + w * 0.45, z + span / 2], silver);
}

/** String course on a face, with a round hood over each listed window. */
function course(out, F, u0, u1, hoods, detail) {
  let u = u0;
  for (const [c, r] of hoods) {
    fbox(out, 'trim', F, u, c - r, STRING - 0.28, STRING, 0, 0.22, coping, { bottom: true });
    if (detail > 1) band(out, 'trim', F, c, STRING, r - 0.3, r, 8, 0, 0.22, coping);
    u = c + r;
  }
  if (u1 > u) fbox(out, 'trim', F, u, u1, STRING - 0.28, STRING, 0, 0.22, coping, { bottom: true });
}
/** Slim round-headed window with pale bars. */
function slim(out, F, u, y, w, h, detail, hood = true) {
  opening(out, F, u, y, w, h, { head: 'round', glassSlot: 'window', glass: pane, frameWidth: 0, sill: false, d: 0.04 });
  if (detail < 2) return;
  fbox(out, 'metal', F, u - 0.035, u + 0.035, y, y + h - w * 0.2, 0.04, 0.1, bar);
  fbox(out, 'metal', F, u - w / 2, u + w / 2, y + h * 0.72, y + h * 0.72 + 0.07, 0.04, 0.1, bar);
  fbox(out, 'trim', F, u - w / 2 - 0.2, u + w / 2 + 0.2, y - 0.18, y, 0, 0.26, smooth, { bottom: true });
  if (hood) {
    band(out, 'trim', F, u, y + h - w / 2, w / 2 + 0.05, w / 2 + 0.25, 8, 0, 0.16, smooth);
    for (const s of [-1, 1])
      fbox(out, 'trim', F, u + s * (w / 2 + 0.28) - 0.16, u + s * (w / 2 + 0.28) + 0.16, y + h - w / 2 - 0.12, y + h - w / 2 + 0.03, 0, 0.16, smooth, { bottom: true });
  }
}

/** Gable wall of a cross arm with its raised coping. The line runs over the kneelers to the ridge. */
function gable(out, F, half, peak, detail) {
  const line = mirror([
    [half + 0.33, EAVE],
    [half - 0.62, EAVE],
    [0, peak],
  ]).filter((p, i, all) => i === 0 || p[0] !== all[i - 1][0]);
  const p = line.slice().reverse();
  const wall = [[-half, BASE], [half, BASE], [half, EAVE - 0.3], [half - 0.62, EAVE - 0.3], [0, peak - 0.3], [0.62 - half, EAVE - 0.3], [-half, EAVE - 0.3]];
  fan(out, 'limestone', [wall[0], wall[1], wall[2], wall[6]].map(([u, y]) => F.P(u, y, 0)), stone);
  tri(out, 'limestone', F.P(...wall[3], 0), F.P(...wall[4], 0), F.P(...wall[5], 0), stone);
  strip(out, 'trim', F, p, 0.36, -0.6, detail ? 0.33 : 0.2, coping);
  if (detail > 1) strip(out, 'trim', F, p.map(([u, y]) => [u * 0.985, y - 0.36]), 0.2, 0, 0.16, smooth);
}
/** Steep red roof of a cross arm from the crossing to just behind the gable. */
function armRoof(out, F, half, length, peak) {
  const e = half + 0.12;
  const p = (u, y, d) => F.P(u, y, -d);
  // Wall under the front edge of the roof, seen above the kneelers of the gable.
  quad4(out, 'limestone', p(-e, EAVE - 0.55, 0.41), p(e, EAVE - 0.55, 0.41), p(e, EAVE - 0.25, 0.41), p(-e, EAVE - 0.25, 0.41), stone);
  tri(out, 'limestone', p(-e, EAVE - 0.25, 0.41), p(e, EAVE - 0.25, 0.41), p(0, peak - 0.45, 0.41), stone);
  quad4(out, 'tiles', p(e, EAVE - 0.25, 0.4), p(e, EAVE - 0.25, length), p(0, peak - 0.45, length), p(0, peak - 0.45, 0.4), red);
  quad4(out, 'tiles', p(-e, EAVE - 0.25, length), p(-e, EAVE - 0.25, 0.4), p(0, peak - 0.45, 0.4), p(0, peak - 0.45, length), red);
  for (const s of [-1, 1]) {
    const a = p(s * e, EAVE - 0.55, 0.4),
      b = p(s * e, EAVE - 0.55, length),
      c = p(s * e, EAVE - 0.25, length),
      d = p(s * e, EAVE - 0.25, 0.4);
    quad4(out, 'trim', ...(s > 0 ? [a, b, c, d] : [b, a, d, c]), coping);
    const f = p(s * half, EAVE - 0.55, 0.4),
      g = p(s * half, EAVE - 0.55, length);
    quad4(out, 'trim', ...(s > 0 ? [f, g, b, a] : [g, f, a, b]), coping);
  }
}

function sideFront(out, s, detail) {
  const F = s > 0 ? facing.right(SIDE) : facing.left(-SIDE);
  gable(out, F, ARM, 16.8, detail);
  // Lower shoulders over the side aisles, with their own coping.
  for (const e of [-1, 1]) {
    const pts = [[e * ARM, BASE], [e * AISLE, BASE], [e * AISLE, 9.6], [e * 7, 9.6], [e * ARM, 11.6]];
    fan(out, 'limestone', (e > 0 ? pts : pts.reverse()).map(([u, y]) => F.P(u, y, 0)), stone);
    strip(out, 'trim', F, [[e * (AISLE + 0.33), 9.9], [e * 7, 9.9], [e * (ARM - 0.02), 11.9]], 0.36, -0.45, 0.33, coping);
  }
  if (!detail) return;
  course(out, F, -AISLE - 0.2, -1.8, [[-5.75, 0.9]], detail);
  course(out, F, 1.8, AISLE + 0.2, [[5.75, 0.9]], detail);
  for (const u of [-5.75, 5.75]) slim(out, F, u, 4.15, 0.72, 2.45, detail, false);
  // Wheel window in stepped rings.
  const y = 11.05,
    n = detail > 1 ? 20 : 12;
  const rings = detail > 1 ? [[1.5, 1.8, 0.16], [1.28, 1.5, 0.12], [1.08, 1.28, 0.08], [0.88, 1.08, 0.05]] : [[0.9, 1.75, 0.1]];
  for (const [r0, r1, d] of rings) band(out, 'trim', F, 0, y, r0, r1, n, 0, d, smooth, Math.PI, -Math.PI);
  fan(out, 'window', arc(0, y, 0.92, n, 0, 2 * Math.PI).slice(0, -1).map(([u, v]) => F.P(u, v, 0.03)), pane);
  if (detail > 1)
    for (const t of [-0.28, 0.28]) {
      fbox(out, 'metal', F, t - 0.035, t + 0.035, y - 0.8, y + 0.8, 0.03, 0.09, bar);
      fbox(out, 'metal', F, -0.8, 0.8, y + t - 0.035, y + t + 0.035, 0.03, 0.08, bar);
    }
  // Tall middle window in two stepped frames.
  if (detail > 1) {
    for (const e of [-1, 1]) {
      fbox(out, 'trim', F, e * 1.7 - 0.1, e * 1.7 + 0.1, STRING - 0.28, 8.5, 0, 0.16, smooth);
      fbox(out, 'trim', F, e * 0.98 - 0.12, e * 0.98 + 0.12, 3.35, 7.4, 0, 0.14, smooth);
    }
    fbox(out, 'trim', F, -1.6, 1.6, 8.22, 8.5, 0, 0.2, smooth, { bottom: true });
    fbox(out, 'trim', F, -0.86, 0.86, 7.15, 7.4, 0, 0.18, smooth, { bottom: true });
    fbox(out, 'trim', F, -0.86, 0.86, 3.35, 3.6, 0, 0.18, smooth);
  }
  opening(out, F, 0, 3.8, 1.2, 2.8, { glassSlot: 'window', glass: pane, frameWidth: detail > 1 ? 0.14 : 0, frameDepth: 0.1, frame: smooth, sill: false, d: 0.04 });
  if (detail > 1) {
    for (const t of [-0.2, 0.2]) fbox(out, 'metal', F, t - 0.035, t + 0.035, 3.8, 6.6, 0.04, 0.1, bar);
    fbox(out, 'metal', F, -0.6, 0.6, 5.75, 5.84, 0.04, 0.11, bar);
  }
}

/** Side aisle block in the corner between two arms: red lean-to roof against the arm wall. */
function aisle(out, s, e, detail) {
  const x0 = s * NAVE,
    x1 = s * SIDE,
    z1 = e * AISLE;
  const [a, b] = s * e > 0 ? [x0, x1] : [x1, x0];
  const F = e > 0 ? wallFace([Math.min(x0, x1), z1], [Math.max(x0, x1), z1]) : wallFace([Math.max(x0, x1), z1], [Math.min(x0, x1), z1]);
  fbox(out, 'limestone', F, 0, F.length, BASE, 9.6, -0.3, 0, stone);
  strip(out, 'trim', F, [[0, 9.9], [F.length + (s * e > 0 ? 0.33 : 0), 9.9]].map(([u, y]) => [s * e > 0 ? u : u, y]), 0.36, -0.3, 0.33, coping);
  if (detail) course(out, F, 0, F.length, [], detail);
  const roof = [[a, 9.72, z1], [b, 9.72, z1], [b, 11.62, e * ARM], [a, 11.62, e * ARM]];
  quad4(out, 'tiles', ...roof, red);
}

function tower(out, s, detail) {
  const { x0, x1, z0, z1, top } = TOWER;
  const lo = Math.min(s * x0, s * x1),
    hi = Math.max(s * x0, s * x1);
  abox(out, 'limestone', [lo, BASE, z0], [hi, top - 0.4, z1], stone, { bottom: false });
  abox(out, 'trim', [lo - 0.33, top - 0.24, z0 - 0.33], [hi + 0.33, top, z1 + 0.33], coping);
  if (detail) abox(out, 'trim', [lo - 0.17, top - 0.5, z0 - 0.17], [hi + 0.17, top - 0.24, z1 + 0.17], smooth);
  const F = facing.front(z1);
  if (detail) {
    slim(out, F, s * 5.5, 10.45, 0.58, 1.85, detail);
    const inner = s > 0 ? [NAVE, x1 + 0.22] : [-x1 - 0.22, -NAVE];
    course(out, F, ...inner, [[s * 5.45, 0.78]], detail);
    slim(out, F, s * 5.45, 4.75, 0.64, 1.15, detail, false);
    course(out, s > 0 ? facing.right(x1) : facing.left(-x1), ...(s > 0 ? [-z1, -AISLE] : [AISLE, z1]), [], detail);
  }
  // Open belfry: eight thin columns, an arcaded ring and a pointed stone roof.
  const c = [s * BELFRY[0], BELFRY[1]],
    turn = Math.PI / 8;
  const at = (i, r) => {
    const a = turn + (i * Math.PI) / 4;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  };
  if (!detail) {
    lathe(out, 'concrete', c, [[top, 1.2, 1.2], [18.55, 1.36, 1.36]], 8, drum, { rotation: turn });
    lathe(out, 'concrete', c, [[18.55, 1.42, 1.42], [21.6, 0, 0]], 8, cone, { rotation: turn });
    return;
  }
  const spring = 17.5,
    steps = detail > 1 ? 8 : 4;
  for (let i = 0; i < 8; i++) {
    const [x, z] = at(i, 1.25);
    lathe(out, 'concrete', [x, z], [[top, 0.11, 0.11], [spring, 0.1, 0.1]], detail > 1 ? 8 : 4, drum, { capTop: false });
    if (detail > 1) lathe(out, 'concrete', [x, z], [[spring - 0.12, 0.1, 0.1], [spring - 0.02, 0.17, 0.17], [spring + 0.04, 0.17, 0.17]], 8, drum);
    for (const [r, inward] of detail > 1 ? [[1.4, false], [1.2, true]] : [[1.38, false]]) {
      const F = inward ? wallFace(at(i, r), at(i + 1, r)) : wallFace(at(i + 1, r), at(i, r));
      const h = F.length / 2,
        w = inward ? 0.36 : 0.4,
        lift = 1 / (Math.cos(Math.PI / 8) * 1);
      const low = (u) => (Math.abs(u - h) >= w - 1e-6 ? spring : spring + Math.sqrt(Math.max(0, w * w - (u - h) ** 2)));
      archedWall(out, 'concrete', F, merge([0, F.length], arc(h, 0, w, steps).map((p) => p[0])), low, () => 18.5 * lift ** 0, 0, drum);
    }
    if (detail > 1) {
      const F = wallFace(at(i + 1, 1.4), at(i, 1.4));
      const G = arc(F.length / 2, spring, 0.4, steps);
      for (let k = 0; k < steps; k++)
        quad4(out, 'concrete', F.P(...G[k], -0.18), F.P(...G[k + 1], -0.18), F.P(...G[k + 1], 0), F.P(...G[k], 0), drum);
    }
  }
  fan(out, 'concrete', Array.from({ length: 8 }, (_, i) => { const [x, z] = at(i, 1.3); return [x, 18.3, z]; }), shade);
  lathe(out, 'concrete', c, [[18.45, 1.39, 1.39], [18.55, 1.47, 1.47], [21.6, 0, 0]], 8, cone, { rotation: turn, capBottom: true });
  cross(out, c[0], 21.45, c[1], 0.95, 0.55, 0.08, false);
}

function crossing(out, detail) {
  // Square block with red corner roofs, eight-sided base, then the drum.
  const h = 3.3;
  abox(out, 'limestone', [-h, 13, -h], [h, 15.9, h], stone, { bottom: false });
  abox(out, 'trim', [-h - 0.22, 15.8, -h - 0.22], [h + 0.22, 16.15, h + 0.22], coping);
  const ring = (n, r, y, turn = Math.PI / n) => Array.from({ length: n }, (_, i) => [r * Math.cos(turn + (2 * i * Math.PI) / n), y, r * Math.sin(turn + (2 * i * Math.PI) / n)]);
  const oct = ring(8, 3.8, 17.4);
  for (let q = 0; q < 4; q++) {
    // Corner roof from the block corner up to the diagonal face of the base.
    const a = oct[2 * q],
      b = oct[2 * q + 1];
    const sx = Math.sign(a[0] + b[0]),
      sz = Math.sign(a[2] + b[2]);
    const corner = [sx * (h + 0.1), 16.15, sz * (h + 0.1)];
    const pa = Math.abs(a[0]) > Math.abs(a[2]) ? [corner[0], 16.15, a[2]] : [a[0], 16.15, corner[2]];
    const pb = Math.abs(b[0]) > Math.abs(b[2]) ? [corner[0], 16.15, b[2]] : [b[0], 16.15, corner[2]];
    const m = [(a[0] + b[0]) / 2, 17.4, (a[2] + b[2]) / 2];
    tri(out, 'tiles', pa, m, corner, red);
    tri(out, 'tiles', corner, m, pb, red);
  }
  lathe(out, 'concrete', [0, 0], [[15.9, 3.8, 3.8], [18.8, 3.8, 3.8]], 8, drum, { rotation: Math.PI / 8 });
  const N = 16,
    R = 3.54,
    foot = 18.8,
    eave = 23.45;
  const at = (i, r) => {
    const a = ((i + 0.5) * 2 * Math.PI) / N;
    return [r * Math.cos(a), r * Math.sin(a)];
  };
  if (detail < 1) lathe(out, 'concrete', [0, 0], [[foot, R, R], [eave, 3.7, 3.7]], 8, panel, { rotation: Math.PI / 8 });
  else
    for (let i = 0; i < N; i++) {
      const F = wallFace(at(i + 1, R), at(i, R)),
        L = F.length,
        c = L / 2;
      const w = 0.52,
        spring = 21.95,
        steps = 8;
      if (detail > 1) {
        const low = (u) => (Math.abs(u - c) >= w - 1e-6 ? foot : spring + Math.sqrt(Math.max(0, w * w - (u - c) ** 2)));
        const us = arc(c, 0, w, steps).map((p) => p[0]);
        for (const [a, b] of [[0, c - w], [c + w, L]]) quad4(out, 'concrete', F.P(a, foot), F.P(b, foot), F.P(b, spring), F.P(a, spring), drum);
        archedWall(out, 'concrete', F, merge([0, L], us), (u) => Math.max(spring, low(u)), () => 22.62, 0, drum);
        const G = [[c - w, foot], ...arc(c, spring, w, steps), [c + w, foot]];
        for (let k = 0; k + 1 < G.length; k++) quad4(out, 'concrete', F.P(...G[k], -0.16), F.P(...G[k + 1], -0.16), F.P(...G[k + 1], 0), F.P(...G[k], 0), drum);
        quad4(out, 'concrete', F.P(c - w, foot, -0.16), F.P(c + w, foot, -0.16), F.P(c + w, spring + w, -0.16), F.P(c - w, spring + w, -0.16), panel);
        // Slim leaded window under a small hood.
        opening(out, F, c, foot + 0.04, 0.36, 2.6, { head: 'round', glassSlot: 'window', glass: pane, frameWidth: 0, sill: false, d: -0.12 });
        band(out, 'concrete', F, c, foot + 2.46, 0.2, 0.32, 4, -0.16, -0.05, drum);
        for (const e of [-1, 1]) fbox(out, 'concrete', F, c + e * 0.34 - 0.08, c + e * 0.34 + 0.08, foot + 2.34, foot + 2.46, -0.16, -0.05, drum, { bottom: true });
        // Slender shaft on the corner.
        const [x, z] = at(i, R + 0.02);
        lathe(out, 'concrete', [x, z], [[foot, 0.1, 0.1], [22.62, 0.1, 0.1]], 6, drum, { capTop: false });
      } else {
        quad4(out, 'concrete', F.P(0, foot), F.P(L, foot), F.P(L, 22.62), F.P(0, 22.62), panel);
        quad4(out, 'window', F.P(c - 0.18, foot + 0.05, 0.04), F.P(c + 0.18, foot + 0.05, 0.04), F.P(c + 0.18, foot + 2.6, 0.04), F.P(c - 0.18, foot + 2.6, 0.04), pane);
        fbox(out, 'concrete', F, -0.12, 0.12, foot, 22.62, 0, 0.08, drum);
      }
    }
  if (detail > 0)
    lathe(out, 'concrete', [0, 0], [[22.6, R + 0.13, R + 0.13], [eave - 0.08, 3.68, 3.68]], N, drum, { rotation: Math.PI / N, capBottom: true, capTop: false });
  lathe(out, 'concrete', [0, 0], [[eave - 0.1, 3.84, 3.84], [eave, 3.84, 3.84], [30, 0, 0]], detail > 0 ? N : 8, cone, { rotation: Math.PI / (detail > 0 ? N : 8), capBottom: true });
  cross(out, 0, 29.75, 0, 2.6, 1.75, 0.17, detail > 1);
}

function porch(out, detail) {
  const { x, z, eave, spring } = PORCH;
  const F = facing.front(z);
  const slope = mirror([[x + 0.33, eave], [x - 0.6, eave], [0.68, 8.75]]).slice().reverse();
  const top = [slope[0], slope[1], slope[2], slope[3], slope[4], slope[5]];
  const line = along(top);
  const R = 1.87,
    steps = detail > 1 ? 14 : 8;
  const low = (u) => (Math.abs(u) >= R - 1e-6 ? spring : spring + Math.sqrt(Math.max(0, R * R - u * u)));
  const us = merge([-x, x, x - 0.6, 0.6 - x, -0.68, 0.68], arc(0, 0, R, steps).map((p) => p[0]));
  archedWall(out, 'limestone', F, us, low, (u) => line(u) - 0.2, 0, stone);
  // Inner face, arch soffit, ceiling and side walls with their own arches.
  const B = facing.back(z - 0.6);
  archedWall(out, 'limestone', B, us, low, () => 6.3, 0, stone);
  const soffit = (G, pts) => {
    for (let k = 0; k + 1 < pts.length; k++) quad4(out, 'limestone', G.P(...pts[k], -0.6), G.P(...pts[k + 1], -0.6), G.P(...pts[k + 1], 0), G.P(...pts[k], 0), stone);
  };
  const impost = (G, a, b) => quad4(out, 'limestone', G.P(a, spring, -0.6), G.P(b, spring, -0.6), G.P(b, spring, 0), G.P(a, spring, 0), stone);
  soffit(F, arc(0, spring, R, steps));
  impost(F, -x, -R);
  impost(F, R, x);
  const mid = 14.05,
    r = 1.7;
  for (const s of [-1, 1]) {
    const G = s > 0 ? facing.right(x) : facing.left(-x),
      H = s > 0 ? facing.left(x - 0.6) : facing.right(0.6 - x);
    const c = -s * mid;
    const span = s > 0 ? [-z, -FRONT] : [FRONT, z];
    const lowS = (o) => (u) => (Math.abs(u - o) >= r - 1e-6 ? spring : spring + Math.sqrt(Math.max(0, r * r - (u - o) ** 2)));
    archedWall(out, 'limestone', G, merge(span, arc(c, 0, r, steps).map((p) => p[0])), lowS(c), () => eave - 0.2, 0, stone);
    archedWall(out, 'limestone', H, merge([-span[1], -span[0]], arc(-c, 0, r, steps).map((p) => p[0])), lowS(-c), () => 6.3, 0, stone);
    soffit(G, arc(c, spring, r, steps));
    impost(G, span[0], c - r);
    impost(G, c + r, span[1]);
    fbox(out, 'trim', G, span[0] - (s > 0 ? 0.33 : 0), span[1] + (s > 0 ? 0 : 0.33), eave - 0.36, eave, -0.2, 0.33, coping, { bottom: true });
    for (const cx of [2.15, 2.8]) for (const cz of [z - 0.32]) column(out, s * cx, cz, spring, detail);
    column(out, s * 2.72, FRONT + 0.32, spring, detail);
  }
  // Flat roof behind the gable, which stands free as a parapet.
  quad4(out, 'concrete', [-x, eave - 0.12, z], [x, eave - 0.12, z], [x, eave - 0.12, FRONT], [-x, eave - 0.12, FRONT], cone);
  archedWall(out, 'limestone', facing.back(z - 0.33), merge([0.6 - x, x - 0.6, -0.68, 0.68]), () => eave - 0.3, (u) => line(u) - 0.2, 0, stone);
  quad4(out, 'concrete', [-x, 6.3, FRONT], [x, 6.3, FRONT], [x, 6.3, z - 0.1], [-x, 6.3, z - 0.1], shade);
  // Coping, raised middle block with a small cross, stepped band and arch molding.
  strip(out, 'trim', F, top.slice(0, 3), 0.34, -0.35, 0.33, coping);
  strip(out, 'trim', F, top.slice(3), 0.34, -0.35, 0.33, coping);
  fbox(out, 'limestone', F, -0.68, 0.68, 8.2, 9.2, -0.35, 0.33, stone, { bottom: true });
  fbox(out, 'trim', F, -0.8, 0.8, 9.2, 9.45, -0.45, 0.43, coping, { bottom: true });
  if (detail > 1) {
    abox(out, 'trim', [-0.09, 9.45, z - 0.1], [0.09, 10.15, z + 0.08], smooth);
    abox(out, 'trim', [-0.28, 9.76, z - 0.09], [0.28, 9.93, z + 0.07], smooth);
    fbox(out, 'metal', F, -0.045, 0.045, 8.35, 8.95, 0.33, 0.37, bar);
    fbox(out, 'metal', F, -0.2, 0.2, 8.64, 8.73, 0.33, 0.37, bar);
    const n = 8;
    for (const s of [-1, 1])
      for (let i = 0; i <= n; i++) {
        const a = i === n ? x : 0.32 + (i * 2) / n,
          b = i === n ? 2.32 : 0.32 + ((i + 1) * 2) / n;
        const [u0, u1] = [Math.min(a, b), Math.max(a, b)].map((v) => s * v).sort((p, q) => p - q);
        const y = 8.05 - 0.27 * Math.min(i, n);
        quad4(out, 'trim', F.P(u0, y, 0.12), F.P(u1, y, 0.12), F.P(u1, line(u1) - 0.3, 0.12), F.P(u0, line(u0) - 0.3, 0.12), smooth);
        quad4(out, 'trim', F.P(u0, y, 0), F.P(u1, y, 0), F.P(u1, y, 0.12), F.P(u0, y, 0.12), smooth);
        const inner = s > 0 ? u0 : u1;
        if (i > 0) {
          const q = [F.P(inner, y, 0), F.P(inner, y, 0.12), F.P(inner, y + 0.27, 0.12), F.P(inner, y + 0.27, 0)];
          quad4(out, 'trim', ...(s > 0 ? q : q.reverse()), smooth);
        }
      }
    band(out, 'trim', F, 0, spring, R + 0.02, R + 0.24, steps, 0, 0.09, smooth);
  }
  abox(out, 'trim', [-x - 0.2, BASE, FRONT], [x + 0.2, 0.15, z + 0.2], floor, { bottom: false });
  // Church door behind the porch.
  const D = facing.front(FRONT);
  opening(out, D, 0, 0.15, 2.3, 4.4, { head: 'round', glassSlot: 'wood', glass: timber, frameWidth: detail > 1 ? 0.25 : 0, frame: smooth, sill: false, d: 0.05 });
}
function column(out, x, z, top, detail) {
  if (detail > 1) {
    abox(out, 'trim', [x - 0.24, 0.15, z - 0.24], [x + 0.24, 0.45, z + 0.24], smooth);
    lathe(out, 'trim', [x, z], [[0.45, 0.17, 0.17], [top - 0.3, 0.15, 0.15]], 10, smooth, { capTop: false });
    abox(out, 'trim', [x - 0.24, top - 0.3, z - 0.24], [x + 0.24, top, z + 0.24], smooth);
  } else abox(out, 'trim', [x - 0.17, 0.15, z - 0.17], [x + 0.17, top, z + 0.17], smooth, { bottom: false });
}

function memorial(out) {
  // Three carved slabs of pale stone in front of the right tower.
  abox(out, 'trim', [4.35, BASE, 10.35], [6.95, 0.5, 11.1], cream);
  abox(out, 'trim', [5.07, 0.5, 10.4], [6.17, 4.7, 10.85], cream);
  for (const x of [4.47, 6.17]) abox(out, 'trim', [x, 0.5, 10.45], [x + (x < 5 ? 0.6 : 0.68), 3.95, 10.78], cream);
  const F = facing.front(10.85),
    G = facing.front(10.78);
  band(out, 'trim', F, 5.62, 2.9, 0.3, 0.42, 8, 0, 0.05, smooth);
  fbox(out, 'trim', F, 5.55, 5.69, 1.5, 3.1, 0, 0.05, smooth);
  fbox(out, 'trim', F, 5.3, 5.94, 2.35, 2.5, 0, 0.06, smooth);
  for (const u of [4.77, 6.51]) band(out, 'trim', G, u, 3.35, 0.1, 0.22, 8, 0, 0.05, smooth, Math.PI, -Math.PI);
}

function church(out, detail) {
  // Nave arm with the cross window, rear arm, and the two side fronts.
  const F = facing.front(FRONT);
  gable(out, F, NAVE, 17, detail);
  gable(out, facing.back(-FRONT), NAVE, 17, detail);
  for (const s of [-1, 1])
    for (const e of [-1, 1]) {
      const near = e > 0 ? FRONT : -FRONT;
      const W = s > 0 ? wallFace([NAVE, Math.max(near, e * ARM)], [NAVE, Math.min(near, e * ARM)]) : wallFace([-NAVE, Math.min(near, e * ARM)], [-NAVE, Math.max(near, e * ARM)]);
      quad4(out, 'limestone', W.P(0, BASE), W.P(W.length, BASE), W.P(W.length, EAVE - 0.55), W.P(0, EAVE - 0.55), stone);
      const C = wallFace(...(e > 0 ? [[s > 0 ? NAVE : -SIDE, ARM], [s > 0 ? SIDE : -NAVE, ARM]] : [[s > 0 ? SIDE : -NAVE, -ARM], [s > 0 ? NAVE : -SIDE, -ARM]]));
      quad4(out, 'limestone', C.P(0, 9), C.P(C.length, 9), C.P(C.length, EAVE - 0.55), C.P(0, EAVE - 0.55), stone);
      aisle(out, s, e, detail);
      if (detail) {
        const G = s > 0 ? facing.right(NAVE) : facing.left(-NAVE);
        const [z0, z1] = e > 0 ? [TOWER.z1, FRONT + 0.22] : [-FRONT - 0.22, -AISLE];
        course(out, G, ...(s > 0 ? [-z1, -z0] : [z0, z1]), [], detail);
      }
    }
  armRoof(out, F, NAVE, FRONT, 17);
  armRoof(out, facing.back(-FRONT), NAVE, FRONT, 17);
  for (const s of [-1, 1]) {
    armRoof(out, s > 0 ? facing.right(SIDE) : facing.left(-SIDE), ARM, SIDE, 16.8);
    sideFront(out, s, detail);
    tower(out, s, detail);
  }
  if (detail) {
    course(out, F, -NAVE - 0.22, -PORCH.x, [], detail);
    course(out, F, PORCH.x, NAVE + 0.22, [], detail);
    course(out, facing.back(-FRONT), -NAVE - 0.22, NAVE + 0.22, [], detail);
    // Cross-shaped window with a stepped outer frame.
    for (const [u0, u1, y0, y1] of [
      [-0.47, 0.47, 10.15, 13.25],
      [-1.6, -0.47, 11.15, 12.15],
      [0.47, 1.6, 11.15, 12.15],
    ]) {
      quad4(out, 'window', F.P(u0, y0, 0.03), F.P(u1, y0, 0.03), F.P(u1, y1, 0.03), F.P(u0, y1, 0.03), pane);
      if (detail > 1)
        for (const [a, b, c, d] of [
          [u0, u1, y1 - 0.07, y1],
          [u0, u1, y0, y0 + 0.07],
          [u0, u0 + 0.07, y0, y1],
          [u1 - 0.07, u1, y0, y1],
        ])
          fbox(out, 'metal', F, a, b, c, d, 0.03, 0.09, bar);
    }
    if (detail > 1) {
      fbox(out, 'metal', F, -0.4, 0.4, 11.12, 11.2, 0.03, 0.09, bar);
      fbox(out, 'metal', F, -0.4, 0.4, 12.1, 12.18, 0.03, 0.09, bar);
      for (const [a, b, c, d] of [
        [-0.85, 0.85, 13.5, 13.68],
        [-1.98, -0.67, 12.4, 12.58],
        [0.67, 1.98, 12.4, 12.58],
        [-0.85, -0.67, 12.58, 13.5],
        [0.67, 0.85, 12.58, 13.5],
        [-1.98, -1.8, 10.75, 12.4],
        [1.8, 1.98, 10.75, 12.4],
        [-1.8, -0.67, 10.75, 10.93],
        [0.67, 1.8, 10.75, 10.93],
        [-0.85, -0.67, 9.72, 10.75],
        [0.67, 0.85, 9.72, 10.75],
        [-0.67, 0.67, 9.72, 9.9],
      ])
        fbox(out, 'trim', F, a, b, c, d, 0, 0.13, smooth, { bottom: true });
    }
  }
  crossing(out, detail);
  if (detail) porch(out, detail);
  else {
    const P = facing.front(PORCH.z);
    abox(out, 'limestone', [-PORCH.x, BASE, FRONT], [PORCH.x, 6.5, PORCH.z], stone, { bottom: false });
    tri(out, 'limestone', P.P(-PORCH.x, 6.5), P.P(PORCH.x, 6.5), P.P(0, 9.2), stone);
    quad4(out, 'concrete', [PORCH.x, 6.5, PORCH.z], [PORCH.x, 6.5, FRONT], [0, 9.2, FRONT], [0, 9.2, PORCH.z], cone);
    quad4(out, 'concrete', [-PORCH.x, 6.5, FRONT], [-PORCH.x, 6.5, PORCH.z], [0, 9.2, PORCH.z], [0, 9.2, FRONT], cone);
    quad4(out, 'window', F.P(-0.47, 10.15, 0.05), F.P(0.47, 10.15, 0.05), F.P(0.47, 13.25, 0.05), F.P(-0.47, 13.25, 0.05), pane);
    quad4(out, 'window', F.P(-1.6, 11.15, 0.09), F.P(1.6, 11.15, 0.09), F.P(1.6, 12.15, 0.09), F.P(-1.6, 12.15, 0.09), pane);
    quad4(out, 'window', P.P(-1.6, 0.2, 0.05), P.P(1.6, 0.2, 0.05), P.P(1.6, 5.2, 0.05), P.P(-1.6, 5.2, 0.05), shade);
    for (const f of [facing.right(SIDE), facing.left(-SIDE)]) quad4(out, 'window', f.P(-0.8, 10.2, 0.05), f.P(0.8, 10.2, 0.05), f.P(0.8, 11.9, 0.05), f.P(-0.8, 11.9, 0.05), pane);
  }
  if (detail > 1) memorial(out);
}

const OVER = ['limestone', 'concrete', 'trim', 'wood', 'metal', 'window', 'tiles'];
export const buildMaster = layered(outward((out) => church(out, 2), { grade: 0 }), { over: OVER });
export const buildDistrict = layered(outward((out) => church(out, 1), { maxTriangles: 4000 }), {
  over: OVER,
});
export const buildSkyline = layered(outward((out) => church(out, 0), { maxTriangles: 1000 }), {
  over: OVER,
});
