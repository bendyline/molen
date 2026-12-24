/**
 * Barcelona Cathedral, Santa Creu i Santa Eulàlia: the neo-Gothic west front (1887-1890) with its splayed
 * portal, tracery gable and two spired towers, the cimborio finished in 1913 with its open stone spire, the
 * flat terraces over the medieval nave and aisles, the apse with its radiating buttress walls and ring of
 * chapels, the two octagonal bell towers over the transept arms (the northern one under its iron crown),
 * and the cloister with its garden, the chapter house block and the Romanesque chapel of Santa Llúcia.
 *
 * Frame (footprint.json): the cimborio stands at the origin, +Z runs out through the main front to the Pla
 * de la Seu (north-west) and +X to the cloister and the Carrer del Bisbe (south-west). Plan positions are
 * the mapped ones; heights are fitted to photographs from the square and from two towers (see facts).
 * Y = 0 is the Pla de la Seu; the church floor is the platform at the head of the portal steps. One recipe
 * draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  gableRoof,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.88 },
  old: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.8 },
  iron: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.3 },
  leaf: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.95 },
};

const STONE = rgb('c8baa1'),
  PALE = rgb('d6cab3'),
  GREY = rgb('b3a68e'),
  SHADE = rgb('8f826e'),
  FAR = rgb('b9ab93'); // the open tracery against its own shadow, from a distance
const OLD = rgb('ab9c84'),
  OLD_PALE = rgb('bdae95'),
  OLD_DARK = rgb('8b7d68'),
  TOWER = rgb('b7a78d');
const TERRACE = rgb('b79f85'),
  TILE = rgb('ab7657'),
  PAVE = rgb('b9ae9d');
const GLASS = rgb('4d5d69'),
  AMBER = rgb('6b5a4c'), // the cimborio's leaded lights
  VOID = rgb('2f2b27'),
  WOOD = rgb('6e4c34');
const IRON = rgb('41463f'),
  BRONZE = rgb('454a42');
const LEAF = rgb('5d7144'),
  LEAF_LIGHT = rgb('748a52'),
  TRUNK = rgb('8a7760'),
  WATER = rgb('5e7470');

const FLOOR = 1.8; // the platform at the head of the portal steps, and the cloister garth
const TERRACES = 23.6; // the flat roofs over the aisles
const DEG = Math.PI / 180;

const pick = (detail, ...values) => values[detail];

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.25, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}

/** A wall panel u0..u1, y0..y1 with one arched hole in it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) flat(out, slot, F, u0, left, y0, y1, d, color);
  if (u1 > right + 0.01) flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}

/** The reveal between two outlines of one arch: front at dA, back at dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

/** The outline filled in: glass, a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(
    out,
    slot,
    outline
      .slice()
      .reverse()
      .map(([u, y]) => F.P(u, y, d)),
    color,
  );

/** A bar lying on a wall: a moulding up close, a strip from farther off. */
function bar(out, F, a, b, d, width, detail, slot = 'stone', color = PALE) {
  if (detail === 3) {
    beam(out, slot, F.P(...a, d), F.P(...b, d), width, width, color);
    return;
  }
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / length) * (width / 2),
    y = ((b[0] - a[0]) / length) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d + 0.1), F.P(b[0] - u, b[1] - y, d + 0.1), F.P(b[0] + u, b[1] + y, d + 0.1), F.P(a[0] + u, a[1] + y, d + 0.1), color);
}

/** A box on a wall with only its front and sides: a pier that runs into an eave. */
function rib(out, slot, F, a, b, y, Y, d, color) {
  flat(out, slot, F, a, b, y, Y, d, color);
  quad4(out, slot, F.P(a, y, 0), F.P(a, y, d), F.P(a, Y, d), F.P(a, Y, 0), color);
  quad4(out, slot, F.P(b, y, d), F.P(b, y, 0), F.P(b, Y, 0), F.P(b, Y, d), color);
}

/** A cornice or string course: a moulding, or from afar a strip just off the wall. */
const course = (out, slot, F, a, b, y, Y, d, color, detail) =>
  detail < 2 ? flat(out, slot, F, a, b, y, Y, 0.12, color) : fbox(out, slot, F, a, b, y, Y, 0, d, color, { bottom: true });

/** The heads of a run of `n` small arches: pierced up close, corner triangles under a strip from farther off. */
function heads(out, F, a, b, y, Y, n, { gap = 0.05, rise = Y - y, steps = 3, d = 0, color = PALE } = {}, detail) {
  const step = (b - a) / n;
  if (detail < 3) flat(out, 'stone', F, a, b, y + rise * 0.75, Y, d, color);
  for (let i = 0; i < n; i++) {
    const u = a + step * i;
    if (detail === 3) {
      pierced(out, 'stone', F, [u, u + step], [y, Y], arch({ u: u + step / 2, half: step / 2 - gap, low: y, spring: y + 0.01, rise: rise * 0.94 }, steps), d, color);
      continue;
    }
    const top = y + rise * 0.75;
    tri(out, 'stone', F.P(u, y - 0.1, d), F.P(u + step * 0.42, top, d), F.P(u, top, d), color);
    tri(out, 'stone', F.P(u + step, y - 0.1, d), F.P(u + step, top, d), F.P(u + step * 0.58, top, d), color);
  }
}

/** A standing figure, a few facets: robe, shoulders, head. */
function figure(out, slot, [x, y, z], h, sides, color, width = 0.17) {
  const r = h * width;
  lathe(
    out,
    slot,
    [x, z],
    sides < 5
      ? [
          [y, r, r],
          [y + h * 0.8, r * 0.95, r * 0.95],
          [y + h, r * 0.35, r * 0.35],
        ]
      : [
          [y, r * 1.05, r * 1.05],
          [y + h * 0.45, r * 0.82, r * 0.82],
          [y + h * 0.76, r, r],
          [y + h * 0.83, r * 0.38, r * 0.38],
          [y + h * 0.92, r * 0.48, r * 0.48],
          [y + h, r * 0.2, r * 0.2],
        ],
    sides < 5 ? 3 : sides,
    color,
    { capBottom: false },
  );
}

/** A round column with base and capital. */
function column(out, [x, z], r, y, Y, detail, color = PALE, slot = 'stone') {
  if (detail < 3) {
    lathe(out, slot, [x, z], [[y, r, r], [Y, r, r]], r < 0.15 ? 3 : 4, color, { capTop: false, capBottom: false });
    return;
  }
  const h = Math.min(0.5, (Y - y) * 0.14);
  lathe(out, slot, [x, z], [[y, r * 1.45, r * 1.45], [y + h * 0.5, r, r], [Y - h, r * 0.92, r * 0.92], [Y, r * 1.6, r * 1.6]], r < 0.2 ? 5 : 8, color, { capTop: false, capBottom: false });
}

/** Small leaves along a gable's edge. */
function crockets(out, F, a, b, n, size, d) {
  for (let i = 1; i <= n; i++) {
    const t = (i - 0.5) / n,
      u = a[0] + (b[0] - a[0]) * t,
      y = a[1] + (b[1] - a[1]) * t;
    const s = Math.sign(b[0] - a[0]) || 1;
    const [x, h, z] = F.P(u - s * size * 0.55, y + size * 0.3, d);
    lathe(out, 'stone', [x, z], [[h - size * 0.7, size * 0.3, size * 0.3], [h, size * 0.62, size * 0.62], [h + size * 0.75, 0, 0]], 3, PALE);
  }
}

/** A steep little gable over a window: panel, raking bars, leaves, finial. */
function gablet(out, F, u, half, y, top, d, detail, { fill = PALE, roundel = true } = {}) {
  tri(out, 'stone', F.P(u - half, y, d), F.P(u + half, y, d), F.P(u, top, d), fill);
  if (detail < 2) return;
  const w = Math.max(0.16, half * 0.16);
  for (const s of [-1, 1]) {
    bar(out, F, [u + s * half, y], [u, top], d + w * 0.4, w, detail);
    if (detail === 3) crockets(out, F, [u + s * half, y], [u, top], Math.max(3, Math.round(half * 3)), w * 1.5, d + w * 0.4);
  }
  if (detail === 3) {
    const [x, , z] = F.P(u, 0, d + w * 0.4);
    lathe(out, 'stone', [x, z], [[top - 0.1, w * 0.7, w * 0.7], [top + 0.35, w * 1.4, w * 1.4], [top + 0.9, 0, 0]], 5, PALE);
    if (roundel) disc(out, F, u, y + (top - y) * 0.36, half * 0.26, d + 0.06, 8, SHADE);
  }
}

function disc(out, F, u, y, r, d, n, color, slot = 'stone') {
  fan(
    out,
    slot,
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * 2 * Math.PI;
      return F.P(u + r * Math.cos(a), y + r * Math.sin(a), d);
    }),
    color,
  );
}

/** A flat ring on a wall between radii r and R, with its rims when seen from close by. */
function ring(out, F, u, y, r, R, d, n, color, thick = 0) {
  const at = (i, rad, h) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), h);
  };
  for (let i = 0; i < n; i++) {
    quad4(out, 'stone', at(i, r, d), at(i, R, d), at(i + 1, R, d), at(i + 1, r, d), color);
    if (!thick) continue;
    quad4(out, 'stone', at(i, R, d - thick), at(i + 1, R, d - thick), at(i + 1, R, d), at(i, R, d), color);
    quad4(out, 'stone', at(i + 1, r, d - thick), at(i, r, d - thick), at(i, r, d), at(i + 1, r, d), color);
  }
}

/** The cathedral's lancet: two lights and an oculus in a moulded frame under a gablet. */
function lancet(out, F, u, low, half, spring, detail, { rise = half * 1.55, top, blind = false, frame = PALE } = {}) {
  const steps = pick(detail, 1, 1, 2, 4);
  const o = arch({ u, half, low, spring, rise }, steps);
  pane(out, blind ? 'stone' : 'glass', F, o, 0.12, blind ? GREY : GLASS);
  if (detail < 2) return;
  const grow = (g) => arch({ u, half: half + g, low, spring, rise: rise + g * 1.3 }, steps);
  const w = Math.max(0.42, half * 0.5);
  const wide = grow(w),
    mid = grow(w * 0.4);
  if (detail === 2) reveal(out, 'stone', F, wide, o, 0.36, 0.14, frame);
  else {
    reveal(out, 'stone', F, wide, mid, 0.34, 0.34, frame);
    reveal(out, 'stone', F, wide, wide, 0, 0.34, frame);
    reveal(out, 'stone', F, mid, o, 0.34, 0.14, SHADE);
    fbox(out, 'stone', F, u - half - w, u + half + w, low - 0.28, low, 0, 0.46, frame, { bottom: true });
    if (!blind) {
      fbox(out, 'stone', F, u - 0.07, u + 0.07, low, spring - half * 0.1, 0.12, 0.26, frame);
      for (const s of [-1, 1]) {
        const p = pointedArch(half * 0.46, half * 0.62, 2).map(([a, y]) => [u + (s * half) / 2 + a, spring - half * 0.35 + y]);
        for (let i = 0; i + 1 < p.length; i++) bar(out, F, p[i], p[i + 1], 0.12, 0.13, 2, 'stone', frame);
      }
      ring(out, F, u, spring + half * 0.62, half * 0.2, half * 0.36, 0.23, 8, frame);
    }
  }
  if (top) gablet(out, F, u, half + w * 1.3, spring + rise * 0.35, top, 0.1, detail);
}

// ------------------------------------------------------------------------------------ shared pieces

const mass = (out, [x0, z0, x1, z1], y, Y, slot = 'old', color = OLD, top) => {
  extrude(out, slot, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y, Y, color, top ? { topSlot: 'roof', topColor: top } : {});
};

/** The cimborio's side `k` (0 the main front, then clockwise seen from above) at `apothem`, about `center`. */
const side = (k, apothem = 0, [x, z] = [0, 0]) => {
  const a = k * 45 * DEG;
  return facade([x + apothem * Math.sin(a), z + apothem * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
};
/** An octagon with its sides on the axes: apothems up the height. */
const octagon = (out, slot, center, layers, color, options = {}) =>
  lathe(out, slot, center, layers.map(([y, a]) => [y, a / Math.cos(22.5 * DEG), a / Math.cos(22.5 * DEG)]), 8, color, { rotation: 22.5 * DEG, capTop: false, ...options });
const round = (out, slot, center, layers, sides, color, options = {}) =>
  lathe(out, slot, center, layers.map(([y, r]) => [y, r, r]), sides, color, { capTop: false, ...options });

/** A crocketed needle: square shaft, hood, and a pyramid broken by collars of leaves. */
function needle(out, [x, z], half, y0, y1, top, detail, { color = PALE, turn = 0, slot = 'stone' } = {}) {
  const r = half * Math.SQRT2;
  const options = { rotation: Math.PI / 4 + turn, capBottom: false, capTop: false };
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y0, r, r], [y1, r, r], [top, 0, 0]], detail ? 4 : 3, color, options);
    return;
  }
  const foot = y1 + r * 0.7;
  const layers = [[y0, r], [y1 - 0.02, r], [y1, r * 1.28], [foot, r * 0.72]];
  const n = detail === 3 ? Math.max(3, Math.round((top - foot) / 0.8)) : 2;
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1),
      y = foot + (top - foot) * t,
      q = r * 0.72 * (1 - t) + 0.07 * t;
    layers.push([y - 0.14, q], [y + 0.06, q + 0.1 + r * 0.16], [y + 0.12, q * 0.96]);
  }
  layers.push([top - 0.34, 0.08], [top - 0.18, 0.05 + r * 0.24], [top, 0]);
  lathe(out, slot, [x, z], layers.map(([y, q]) => [y, q, q]), 4, color, options);
}

/** A stone spire of open tracery: eight ribs tied by rings, leaves on the ribs, a foiled circle in each panel. */
function openSpire(out, [cx, cz], [y0, r0], [y1, r1], levels, detail, { rib: w = 0.36, foils = 0.6 } = {}) {
  const at = (k, t, grow = 0) => {
    const a = (k * 45 + 22.5) * DEG,
      r = r0 + (r1 - r0) * t + grow;
    return [cx + r * Math.sin(a), y0 + (y1 - y0) * t, cz + r * Math.cos(a)];
  };
  if (detail < 2) {
    lathe(out, 'stone', [cx, cz], [[y0, r0, r0], [y1, r1, r1]], detail ? 8 : 4, FAR, { rotation: (detail ? 22.5 : 45) * DEG, capTop: false });
    return;
  }
  for (let k = 0; k < 8; k++) {
    beam(out, 'stone', at(k, 0), at(k, 0.52), w, w, PALE);
    beam(out, 'stone', at(k, 0.5), at(k, 1), w * 0.78, w * 0.78, PALE);
  }
  const n = detail === 3 ? levels : Math.ceil(levels / 2);
  for (let i = 0; i < n; i++) {
    const t = i / n;
    for (let k = 0; k < 8; k++) {
      const a = at(k, t),
        b = at(k + 1, t);
      beam(out, 'stone', a, b, w * 0.62, w * 0.7, STONE);
      if (detail < 3) continue;
      if (i) {
        const [x, y, z] = at(k, t, w * 0.62);
        lathe(out, 'stone', [x, z], [[y - 0.2, w * 0.2, w * 0.2], [y + 0.02, w * 0.66, w * 0.66], [y + 0.26, 0, 0]], 3, PALE, { capBottom: false, capTop: false });
      }
      const t1 = (i + 1) / n;
      const c = at(k, t1),
        d = at(k + 1, t1);
      const mid = [0, 1, 2].map((j) => (a[j] + b[j] + c[j] + d[j]) / 4);
      const span = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const e = [(b[0] - a[0]) / span, (b[2] - a[2]) / span];
      if (t < foils) {
        // The circle leans with the panel.
        const R = Math.min((span + (span * (r1 - r0)) / (r0 * n)) / 2 - w * 0.4, (y1 - y0) / n / 2 - w * 0.3);
        const lean = [((c[0] + d[0]) / 2 - (a[0] + b[0]) / 2) / (c[1] - a[1]), ((c[2] + d[2]) / 2 - (a[2] + b[2]) / 2) / (c[1] - a[1])];
        const P = (q, h) => {
          const u = q * Math.cos(h),
            v = q * Math.sin(h);
          return [mid[0] + e[0] * u + lean[0] * v, mid[1] + v, mid[2] + e[1] * u + lean[1] * v];
        };
        for (let j = 0; j < 6; j++) {
          const h = j * 60 * DEG,
            g = (j + 1) * 60 * DEG;
          quad4(out, 'stone', P(R * 0.52, h), P(R * 1.05, h), P(R * 1.05, g), P(R * 0.52, g), GREY);
        }
      }
    }
  }
}

/** A pierced parapet: rails with a run of lozenges, or a panel from farther off. */
function parapet(out, F, a, b, y, Y, d, detail, { pitch = 1, color = PALE, slot = 'stone', low = false } = {}) {
  if (detail < 3) {
    if (detail === 0) return;
    fbox(out, slot, F, a, b, y, Y, d - 0.12, d + 0.12, color);
    if (detail === 2) flat(out, slot, F, a + 0.15, b - 0.15, y + (Y - y) * 0.24, Y - (Y - y) * 0.26, d + 0.19, SHADE);
    return;
  }
  const w = (Y - y) * 0.15;
  fbox(out, slot, F, a, b, y, y + w, d - 0.14, d + 0.14, color);
  fbox(out, slot, F, a, b, Y - w, Y, d - 0.17, d + 0.17, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / pitch)),
    p = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const u = a + i * p;
    const m = (y + Y) / 2;
    const runs = low ? [[u, y + w, u + p / 2, Y - w], [u + p / 2, Y - w, u + p, y + w]] : [[u, m, u + p / 2, Y - w], [u + p / 2, Y - w, u + p, m], [u, m, u + p / 2, y + w], [u + p / 2, y + w, u + p, m]];
    for (const [A, B, C, D] of runs) beam(out, slot, F.P(A, B, d), F.P(C, D, d), 0.11, 0.11, color);
  }
}

/** A blind arcade: thin shafts carrying pointed heads on a wall. */
function arcade(out, F, a, b, y, spring, Y, n, d, color, detail) {
  if (detail < 2) return;
  heads(out, F, a, b, spring, Y, n, { d, color, steps: 2, rise: Y - spring }, detail);
  if (detail < 3) return;
  for (let i = 0; i <= n; i++) {
    const u = a + ((b - a) * i) / n;
    rib(out, 'stone', F, u - 0.07, u + 0.07, y, spring + 0.05, d, color);
  }
}

/** A splayed doorway standing out from a wall: moulded orders, tympanum, leaves of the door. */
function doorway(out, F, u, low, half, spring, detail, { rise = half * 1.25, round: r = false, d = 0.8, grow = 0.9, w = half + 1.5, top, color = GREY, lintel } = {}) {
  const steps = pick(detail, 1, 1, 2, 5);
  const o = (k) => arch({ u, half: half + grow * k, low, spring, rise: rise + grow * k * 1.15, round: r }, steps);
  const Y = top ?? spring + (r ? half : rise) + grow * 1.6;
  if (detail < 2) {
    if (detail) pane(out, 'door', F, o(0), 0.12, VOID);
    return;
  }
  pierced(out, 'stone', F, [u - w, u + w], [low, Y], o(1), d, color);
  quad4(out, 'stone', F.P(u - w, low, 0), F.P(u - w, low, d), F.P(u - w, Y, d), F.P(u - w, Y, 0), color);
  quad4(out, 'stone', F.P(u + w, low, d), F.P(u + w, low, 0), F.P(u + w, Y, 0), F.P(u + w, Y, d), color);
  quad4(out, 'stone', F.P(u - w, Y, d), F.P(u + w, Y, d), F.P(u + w, Y, 0), F.P(u - w, Y, 0), color);
  const n = detail === 3 ? 4 : 2;
  for (let i = 0; i < n; i++) {
    const at = (j) => d - ((d - 0.12) * j) / n;
    reveal(out, 'stone', F, o(1 - i / n), o(1 - (i + 0.55) / n), at(i), at(i) - 0.03, i % 2 ? color : PALE);
    reveal(out, 'stone', F, o(1 - (i + 0.55) / n), o(1 - (i + 1) / n), at(i) - 0.03, at(i + 1), SHADE);
  }
  const h = lintel ?? spring;
  pane(out, 'stone', F, h < spring - 0.05 ? [[u - half, h], ...o(0).slice(1, -1), [u + half, h]] : o(0).slice(1, -1), 0.12, color);
  flat(out, 'door', F, u - half, u + half, low, h, 0.12, WOOD);
  if (detail < 3) return;
  flat(out, 'door', F, u - 0.04, u + 0.04, low, h, 0.17, VOID);
  fbox(out, 'stone', F, u - half, u + half, h - 0.12, h + 0.16, 0.1, 0.32, PALE, { bottom: true });
  fbox(out, 'stone', F, u - w - 0.1, u + w + 0.1, Y - 0.05, Y + 0.24, 0, d + 0.16, PALE, { bottom: true });
}

/** A plain square-headed window in an old wall. */
function slit(out, F, u, half, low, top, detail, color = OLD_PALE) {
  if (detail < 1) return;
  flat(out, 'glass', F, u - half, u + half, low, top, 0.08, VOID);
  if (detail < 3) return;
  for (const s of [-1, 1]) rib(out, 'stone', F, u + s * (half + 0.1) - 0.1, u + s * (half + 0.1) + 0.1, low, top, 0.16, color);
  fbox(out, 'stone', F, u - half - 0.25, u + half + 0.25, top, top + 0.24, 0, 0.18, color, { bottom: true });
  fbox(out, 'stone', F, u - half - 0.25, u + half + 0.25, low - 0.2, low, 0, 0.24, color, { bottom: true });
}

// ------------------------------------------------------------------------------------ west front

const W = facade([0, 14], [1, 0]); // the wall: u is x, d runs out to the square

function steps(out, detail) {
  // The platform the front stands on, and the flight before the portal.
  if (detail < 1) {
    abox(out, 'stone', [-20.6, -1.2, 13], [21, FLOOR, 17.6], PAVE, { bottom: false });
    return;
  }
  abox(out, 'stone', [-20.6, -1.2, 13], [21, FLOOR, 16.9], PAVE, { bottom: false });
  const n = pick(detail, 1, 3, 5, 10);
  for (let i = 0; i < n; i++) {
    const z = 20.9 - (i * 3.4) / Math.max(1, n - 1);
    abox(out, 'stone', [-7.7, i ? (FLOOR * i) / n - 0.05 : -1.2, 16.4], [7.7, (FLOOR * (i + 1)) / n, z], i % 2 && detail === 3 ? GREY : PAVE, { bottom: false });
  }
  if (detail < 3) return;
  for (const s of [-1, 1]) {
    abox(out, 'stone', [s < 0 ? -8.3 : 7.7, -1.2, 16.4], [s < 0 ? -7.7 : 8.3, FLOOR + 0.15, 21], GREY, { bottom: false });
    // Railing along the edge of the platform.
    const R = facade([0, 16.7], [1, 0]);
    const [a, b] = s < 0 ? [-20.4, -8.4] : [8.4, 20.8];
    fbox(out, 'iron', R, a, b, FLOOR + 0.92, FLOOR + 1, -0.03, 0.03, IRON, { bottom: true });
    for (let u = a; u <= b + 0.01; u += (b - a) / 10) fbox(out, 'iron', R, u - 0.03, u + 0.03, FLOOR, FLOOR + 0.95, -0.03, 0.03, IRON);
  }
}

function portal(out, detail) {
  const spring = 7.2,
    front = 1.45,
    back = detail < 2 ? 0.12 : -1.5,
    outer = 5.6,
    inner = 1.95;
  const n = pick(detail, 1, 2, 4, 7);
  const outline = (k) => arch({ half: outer + (inner - outer) * k, low: FLOOR, spring, rise: 7.7 - 3.8 * k }, n);
  const apex = 25.1,
    foot = 11.6;
  const edge = (y) => (y < foot ? 5.95 : (5.4 * (apex - y)) / (apex - foot));
  // The front plane between the arch and the raking sides of the gable.
  const o = outline(0);
  for (let i = 0; i + 1 < o.length; i++) {
    const [a, y] = o[i],
      [b, Y] = o[i + 1];
    const s = i < (o.length - 1) / 2 ? -1 : 1;
    const p = [W.P(a, y, front), W.P(b, Y, front), W.P(s * edge(Y), Y, front), W.P(s * edge(y), y, front)];
    if (Math.abs(a) + 0.02 >= edge(y) && Math.abs(b) + 0.02 >= edge(Y)) continue;
    quad4(out, 'stone', ...p, STONE);
  }
  const crown = spring + 7.7;
  tri(out, 'stone', W.P(-edge(crown), crown, front), W.P(edge(crown), crown, front), W.P(0, apex, front), detail === 3 ? GREY : STONE);
  // Sides and raking tops back to the wall.
  for (const s of [-1, 1]) {
    const p = [[s * 5.95, FLOOR], [s * 5.95, foot], [s * 5.4, foot], [0, apex]];
    for (let i = 0; i < 3; i++) {
      const q = [W.P(...p[i], front), W.P(...p[i], 0), W.P(...p[i + 1], 0), W.P(...p[i + 1], front)];
      quad4(out, 'stone', ...(s > 0 ? q : q.reverse()), STONE);
    }
  }
  const orders = pick(detail, 1, 1, 3, 6);
  for (let i = 0; i < orders; i++) {
    const a = outline(i / orders),
      m = outline((i + 0.5) / orders),
      b = outline((i + 1) / orders);
    const dA = front + ((back - front) * i) / orders,
      dB = front + ((back - front) * (i + 1)) / orders;
    if (detail < 2) {
      reveal(out, 'stone', W, a, b, dA, dB, SHADE);
      continue;
    }
    reveal(out, 'stone', W, a, m, dA, dA - 0.05, i % 2 ? GREY : PALE);
    reveal(out, 'stone', W, m, b, dA - 0.05, dB, SHADE);
    if (detail < 3) continue;
    // Shafts in the splay, a saint between every two, and leaves round the arches.
    const h = outer + (inner - outer) * ((i + 0.62) / orders);
    for (const s of [-1, 1]) {
      const [x, , z] = W.P(s * h, 0, dA - 0.1);
      column(out, [x, z], 0.14, FLOOR, spring, 3, GREY);
      if (i < 5) {
        const [X, , Z] = W.P(s * (h - 0.3), 0, dB + 0.36);
        figure(out, 'stone', [X, 4.1, Z], 2.05, 6, PALE, 0.15);
        round(out, 'stone', [X, Z], [[3.3, 0.1], [4.05, 0.3], [4.1, 0]], 5, GREY);
        round(out, 'stone', [X, Z], [[6.25, 0.32], [6.6, 0.34], [7.25, 0]], 5, PALE, { capBottom: true });
      }
    }
    const run = arch({ half: outer + (inner - outer) * ((i + 0.25) / orders), low: spring - 0.1, spring, rise: 7.7 - 3.8 * ((i + 0.25) / orders) }, 6).slice(1, -1);
    for (let j = 0; j < run.length; j++) {
      const [u, y] = run[j];
      const [x, Y, z] = W.P(u, y, dA + 0.04);
      lathe(out, 'stone', [x, z], [[Y - 0.17, 0, 0], [Y, 0.16, 0.16], [Y + 0.17, 0, 0]], 4, PALE, { capTop: false, capBottom: false });
    }
  }
  // Door and tympanum window.
  const t = outline(1);
  pane(out, 'glass', W, t.slice(1, -1), back, GLASS);
  flat(out, 'door', W, -inner, inner, FLOOR, spring, back + 0.02, WOOD);
  if (detail < 2) return;
  fbox(out, 'stone', W, -inner, inner, 6.55, spring + 0.12, back, back + 0.4, PALE, { bottom: true });
  fbox(out, 'stone', W, -0.24, 0.24, FLOOR, 6.6, back, back + 0.42, PALE);
  flat(out, 'door', W, 0.5, 1.62, FLOOR, 4.2, back + 0.1, VOID);
  // Raking gable: leaves, cross, and the great rosette with its smaller foils.
  for (const s of [-1, 1]) {
    bar(out, W, [s * 5.5, foot - 0.2], [0, apex + 0.15], front + 0.05, 0.44, detail, 'stone', PALE);
    if (detail === 3) crockets(out, W, [s * 5.55, foot], [0, apex + 0.3], 15, 0.42, front + 0.05);
  }
  const [gx, , gz] = W.P(0, 0, front);
  needle(out, [gx, gz], 0.24, apex - 0.4, apex + 0.9, apex + 2.4, detail);
  if (detail === 3) {
    fbox(out, 'stone', W, -0.75, 0.75, apex + 2.3, apex + 2.6, front - 0.14, front + 0.14, PALE, { bottom: true });
    fbox(out, 'stone', W, -0.16, 0.16, apex + 2.2, apex + 3.3, front - 0.14, front + 0.14, PALE);
    round(out, 'stone', [gx, W.P(0, 0, back + 0.62)[2]], [[2.6, 0.24], [3, 0.3], [3.05, 0]], 6, GREY);
    figure(out, 'stone', [0, 3.05, W.P(0, 0, back + 0.62)[2]], 2.5, 6, PALE, 0.15);
  }
  const hub = 17.35;
  disc(out, W, 0, hub, 1.5, front + 0.07, detail === 3 ? 16 : 8, VOID);
  if (detail < 3) return;
  ring(out, W, 0, hub, 1.42, 1.72, front + 0.2, 16, PALE, 0.2);
  for (let i = 0; i < 8; i++) {
    const a = (i * 45 + 22.5) * DEG;
    bar(out, W, [0.36 * Math.cos(a), hub + 0.36 * Math.sin(a)], [1.45 * Math.cos(a), hub + 1.45 * Math.sin(a)], front + 0.05, 0.14, 2, 'stone', PALE);
    ring(out, W, 1.0 * Math.cos(a + 22.5 * DEG), hub + 1.0 * Math.sin(a + 22.5 * DEG), 0.2, 0.33, front + 0.15, 6, PALE);
  }
  ring(out, W, 0, hub, 0.2, 0.42, front + 0.17, 8, PALE);
  for (const [u, y, r] of [
    [0, 19.75, 0.55], [-0.78, 19.35, 0.28], [0.78, 19.35, 0.28], [-0.42, 20.75, 0.3], [0.42, 20.75, 0.3], [0, 21.45, 0.38], [0, 22.45, 0.28], [0, 23.2, 0.2], [-2.3, 16.3, 0.4], [2.3, 16.3, 0.4], [-1.9, 17.6, 0.24], [1.9, 17.6, 0.24],
  ]) {
    disc(out, W, u, y, r, front + 0.07, 8, VOID);
    ring(out, W, u, y, r * 0.86, r * 1.24, front + 0.13, 8, PALE);
    bar(out, W, [u - r * 0.8, y], [u + r * 0.8, y], front + 0.02, 0.07, 2, 'stone', PALE);
    bar(out, W, [u, y - r * 0.8], [u, y + r * 0.8], front + 0.02, 0.07, 2, 'stone', PALE);
  }
  // The arch's label.
  const label = outline(-0.03);
  for (let i = 1; i + 2 < label.length; i++) bar(out, W, label[i], label[i + 1], front + 0.02, 0.24, 3, 'stone', PALE);
  // The tympanum's tracery, and panels on the doors.
  const B = facade([0, 14 + back], [1, 0]);
  for (const u of [-1, 0, 1]) bar(out, B, [u, spring], [u, spring + (u ? 2.2 : 3.6)], 0.02, 0.11, 2, 'stone', PALE);
  for (const [u, y, r] of [[-0.95, 8.5, 0.5], [0.95, 8.5, 0.5], [0, 9.6, 0.62]]) ring(out, B, u, y, r * 0.72, r, 0.13, 8, PALE);
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) for (const u of [0.55, 1.05, 1.55]) fbox(out, 'door', B, s * u - 0.2, s * u + 0.2, 2 + i * 1.1, 2.9 + i * 1.1, 0, u === 1.05 && s > 0 && i < 2 ? 0.05 : 0.08, rgb('7d583d'));
}

/** A buttress of the front: clustered shafts, niches with saints, and a needle over the parapet. */
function pier(out, u, half, depth, Y, top, tiers, detail) {
  fbox(out, 'stone', W, u - half, u + half, FLOOR, Y, 0, depth, STONE);
  const [x, , z] = W.P(u, 0, depth - half * 0.9);
  needle(out, [x, z], half * 0.72, Y - 0.1, Y + (top - Y) * 0.42, top, detail);
  if (detail < 2) return;
  fbox(out, 'stone', W, u - half - 0.16, u + half + 0.16, FLOOR, FLOOR + 0.9, 0, depth + 0.16, GREY);
  for (const y of [7.35, 15.15, 21.4]) if (y < Y - 1) fbox(out, 'stone', W, u - half - 0.12, u + half + 0.12, y - 0.18, y + 0.18, 0, depth + 0.13, PALE, { bottom: true });
  if (detail < 3) return;
  // Shafts at the corners and in the middle of the face.
  for (const s of [-1, -0.5, 0.5, 1]) {
    const [a, , b] = W.P(u + s * half * 0.96, 0, depth + 0.02);
    lathe(out, 'stone', [a, b], [[FLOOR + 0.9, 0.13, 0.13], [Y, 0.13, 0.13]], 4, PALE, { capTop: false, capBottom: false });
  }
  const [a, , b] = W.P(u, 0, depth + 0.16);
  for (const y of tiers) {
    round(out, 'stone', [a, b], [[y - 0.7, 0.05], [y, 0.34], [y + 0.02, 0]], 5, PALE);
    figure(out, 'stone', [a, y, b], 2, 6, PALE, 0.15);
    round(out, 'stone', [a, b], [[y + 2.25, 0.36], [y + 2.6, 0.38], [y + 4.1, 0]], 4, PALE, { capBottom: true });
    gablet(out, W, u, half * 0.8, y + 2.5, y + 4.4, depth + 0.1, 2);
  }
}

function front(out, detail) {
  // The block, open in the middle for the portal.
  mass(out, [-19.42, -8, 19.92, 11.6], -1.2, TERRACES - 0.04, 'old', OLD, TERRACE);
  if (detail < 2) mass(out, [-19.5, 11.5, 20, 14], -1.2, TERRACES, 'stone', STONE, TERRACE);
  else {
    mass(out, [-19.5, 11.5, -5.7, 14], -1.2, TERRACES, 'stone', STONE, TERRACE);
    mass(out, [5.7, 11.5, 20, 14], -1.2, TERRACES, 'stone', STONE, TERRACE);
    mass(out, [-5.8, 11.5, 5.8, 12.4], -1.2, 15.2, 'stone', STONE);
    mass(out, [-5.8, 11.5, 5.8, 14], 15, TERRACES, 'stone', STONE, TERRACE);
  }
  // Higher screens over the wall, between the terrace and the parapet.
  fbox(out, 'stone', W, -7.6, 7.6, TERRACES - 0.4, 24.95, -0.9, 0, STONE);
  if (detail > 0) for (const s of [-1, 1]) fbox(out, 'stone', W, s < 0 ? -19.5 : 7.4, s < 0 ? -7.4 : 20, TERRACES - 0.4, 24.4, -0.7, 0, STONE);
  portal(out, detail);
  for (const s of [-1, 1]) {
    pier(out, s * 6.85, 1, 1.9, 26, 32.8, [4.4, 11.1, 17.6], detail);
    if (detail > 0) pier(out, s * 13.1, 0.7, 1.25, 25.4, 29.4, [], detail);
    pier(out, s * 19.4, 0.8, 1, 25.6, 30.6, [], detail);
    const inner = s * 10.1,
      outer = s * 16.25;
    lancet(out, W, inner, 15.95, 1.4, 20, detail, { rise: 2.35, top: detail > 1 ? 26.8 : undefined });
    lancet(out, W, outer, 16.1, 0.95, 20.2, detail, { rise: 1.75 });
    if (detail < 1) continue;
    course(out, 'stone', W, s < 0 ? -18.6 : 7.8, s < 0 ? -7.8 : 18.6, 14.9, 15.3, 0.3, PALE, detail);
    course(out, 'stone', W, s < 0 ? -19.5 : 7.8, s < 0 ? -7.8 : 20, 24, 24.4, 0.45, PALE, detail);
    for (const [a, b] of [[7.85, 12.4], [13.8, 18.6]]) {
      const [p, q] = s < 0 ? [-b, -a] : [a, b];
      parapet(out, W, p, q, 24.4, 25.7, 0.2, detail, { low: true });
      if (detail < 2) continue;
      lancet(out, W, (p + q) / 2, 8.75, 0.68, 11.4, detail, { rise: 1.35 });
      course(out, 'stone', W, p, q, 7.15, 7.5, 0.26, PALE, detail);
      arcade(out, W, p + 0.05, q - 0.05, FLOOR + 0.5, 5.9, 7.15, 7, 0.14, GREY, detail);
      if (detail < 3) continue;
      // The broad hood over the lower window, with its knob.
      const hood = arch({ u: (p + q) / 2, half: 1.6, low: 10.9, spring: 11.2, rise: 2.7 }, 4);
      for (let i = 0; i + 1 < hood.length; i++) bar(out, W, hood[i], hood[i + 1], 0.12, 0.22, 3, 'stone', PALE);
      const [x, , z] = W.P((p + q) / 2, 0, 0.2);
      round(out, 'stone', [x, z], [[13.8, 0.08], [14.15, 0.24], [14.5, 0]], 5, PALE);
      heads(out, W, p, q, 23.4, 24, 9, { d: 0.12, color: PALE, steps: 2, rise: 0.5 }, 3);
      heads(out, W, p, q, 14.3, 14.9, 9, { d: 0.12, color: PALE, steps: 1, rise: 0.5 }, 3);
    }
  }
  // The middle: thin shafts up the wall behind the gable, arched corbels, a taller parapet and the little cap.
  if (detail < 1) return;
  course(out, 'stone', W, -5.9, 5.9, 24.5, 24.95, 0.4, PALE, detail);
  parapet(out, W, -5.9, 5.9, 24.95, 26.1, 0.2, detail);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    fbox(out, 'stone', W, s * 2.35 - 0.32, s * 2.35 + 0.32, 19.4, 26.4, 0, 0.5, STONE);
    const [x, , z] = W.P(s * 2.35, 0, 0.18);
    needle(out, [x, z], 0.26, 26.3, 27, 28.7, detail);
    course(out, 'stone', W, s < 0 ? -5.9 : 3.9, s < 0 ? -3.9 : 5.9, 14.9, 15.7, 0.3, PALE, detail);
    if (detail === 3) {
      for (const u of [3.6, 4.7]) rib(out, 'stone', W, s * u - 0.12, s * u + 0.12, 16.2, 23.4, 0.2, PALE);
      heads(out, W, s < 0 ? -5.8 : 2.7, s < 0 ? -2.7 : 5.8, 23.3, 24.5, 3, { d: 0.18, color: PALE, steps: 3, rise: 1 }, 3);
    }
  }
  tri(out, 'stone', W.P(-1.6, 26.1, 0.1), W.P(1.6, 26.1, 0.1), W.P(0, 26.9, 0.1), PALE);
  fbox(out, 'stone', W, -0.13, 0.13, 26.7, 28.3, -0.1, 0.16, PALE);
  fbox(out, 'stone', W, -0.6, 0.6, 27.5, 27.8, -0.1, 0.16, PALE, { bottom: true });
}

/** One of the two towers over the ends of the front: a chamfered square with a window on each side. */
function sideTower(out, s, detail) {
  const c = [s * 15.7, 9.5],
    h = 2.8,
    k = 1.55;
  const ringAt = (g) => [[-k, h + g], [k, h + g], [h + g, k], [h + g, -k], [k, -h - g], [-k, -h - g], [-h - g, -k], [-h - g, k]].map(([x, z]) => [c[0] + x, c[1] + z]);
  if (detail < 1) {
    // From afar: the body, a dark light on each side, four corner points and the spire.
    abox(out, 'stone', [c[0] - 2.6, 23, c[1] - 2.6], [c[0] + 2.6, 34.9, c[1] + 2.6], STONE, { bottom: false });
    for (let q = 0; q < 4; q++) {
      flat(out, 'glass', side(q * 2, 2.6, c), -0.65, 0.65, 27.7, 33.4, 0.15, GLASS);
      const [x, , z] = side(q * 2 + 1, 3, c).P(0, 0, 0);
      lathe(out, 'stone', [x, z], [[33.5, 0.75, 0.75], [39.8, 0, 0]], 3, PALE, { capTop: false });
    }
    lathe(out, 'stone', c, [[34.5, 2.5, 2.5], [47.6, 0, 0]], 5, FAR, { capTop: false });
    return;
  }
  extrude(out, 'stone', ringAt(0), 23, 34.6, STONE);
  if (detail < 2) {
    extrude(out, 'stone', ringAt(0.25), 34.5, 34.95, PALE);
  } else {
    extrude(out, 'stone', ringAt(0.12), 23, 26, STONE);
    extrude(out, 'stone', ringAt(0.35), 34.3, 34.95, PALE, { bottom: true });
    extrude(out, 'stone', ringAt(-0.9), 34.9, 36.4, GREY);
  }
  for (let q = 0; q < 4; q++) {
    const F = side(q * 2, h, c);
    if (detail < 2) {
      flat(out, 'glass', F, -0.65, 0.65, 27.7, 33.4, 0.12, GLASS);
      continue;
    }
    lancet(out, F, 0, 27.7, 0.62, 32.3, detail, { rise: 1.5, top: 37.4 });
    course(out, 'stone', F, -k, k, 30.4, 30.62, 0.18, PALE, detail);
    parapet(out, F, -k, k, 34.95, 35.9, 0.15, detail, { pitch: 0.8 });
  }
  for (let q = 0; q < 4; q++) {
    // Corner buttress and its needle.
    const F = side(q * 2 + 1, (h + k) / Math.SQRT2, c);
    if (detail > 1) {
      fbox(out, 'stone', F, -0.42, 0.42, 23.5, 34.5, 0, 0.42, STONE);
      if (detail === 3) for (const y of [27.2, 30.5]) fbox(out, 'stone', F, -0.52, 0.52, y, y + 0.24, 0, 0.55, PALE, { bottom: true });
    }
    const [x, , z] = F.P(0, 0, -0.1);
    needle(out, [x, z], 0.4, 34.5, 36.4, 39.8, detail, { turn: Math.PI / 4 });
  }
  openSpire(out, c, [35.6, 2.05], [45.4, 0.34], 8, detail, { rib: 0.24, foils: 0.5 });
  const top = detail < 2 ? [[45.3, 0.34], [47.6, 0]] : [[45.2, 0.34], [45.5, 0.55], [45.9, 0.3], [46.3, 0.24], [46.35, 0]];
  round(out, 'stone', c, top, pick(detail, 4, 4, 5, 8), PALE);
  if (detail < 2) return;
  const X = facade(c, [1, 0]);
  fbox(out, 'stone', X, -0.15, 0.15, 46.2, 47.6, -0.15, 0.15, PALE);
  fbox(out, 'stone', X, -0.55, 0.55, 46.75, 47.05, -0.15, 0.15, PALE, { bottom: true });
}

// ------------------------------------------------------------------------------------ cimborio

function cimborio(out, detail) {
  const o = [0, 0];
  const corner = (k, r) => {
    const a = (k * 45 + 22.5) * DEG;
    return facade([r * Math.sin(a), r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
  };
  if (detail < 1) {
    octagon(out, 'stone', o, [[23, 7.45], [32.3, 7.2], [46.5, 7.2], [49.5, 4.4], [72, 1.05], [74.4, 0.6], [74.41, 0]], STONE);
    for (let k = 0; k < 8; k++) {
      flat(out, 'glass', side(k, 7.2), -1.15, 1.15, 35.8, 43.6, 0.14, AMBER);
      const F = side(k, 6.4);
      tri(out, 'stone', F.P(-1.9, 45, 1), F.P(1.9, 45, 1), F.P(0, 49.4, 0.4), PALE);
      const [x, , z] = corner(k, 7).P(0, 0, 0);
      lathe(out, 'stone', [x, z], [[31, 1.35, 1.35], [47.6, 1, 1], [57, 0, 0]], 3, STONE, { rotation: (67.5 - k * 45) * DEG, capTop: false });
    }
    figure(out, 'iron', [0, 74.2, 0], 5.2, 4, BRONZE, 0.16);
    return;
  }
  octagon(out, 'stone', o, [[23, 7.45], [32.1, 7.45], [32.7, 6.95], [45.3, 6.95], [45.31, 0]], STONE);
  octagon(out, 'stone', o, [[45.2, 6.9], [45.7, 7.35], [46.5, 7.35], [46.9, 6.1], [46.91, 0]], PALE);
  octagon(out, 'stone', o, [[46.4, 4.3], [49.1, 4.1], [49.4, 3.4], [49.41, 0]], STONE);
  if (detail > 1) {
    // The square foot over the crossing: weathered corners running up to the octagon.
    abox(out, 'stone', [-7.6, 23, -7.6], [7.6, 24.6, 7.6], STONE, { bottom: false });
    for (const [x, z] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
      const a = [x * 7.55, 24.55, z * 3],
        b = [x * 7.55, 24.55, z * 7.55],
        c = [x * 3, 24.55, z * 7.55],
        d = [x * 5.4, 28.4, z * 5.4];
      const f = x * z > 0 ? [[b, a, d], [c, b, d]] : [[a, b, d], [b, c, d]];
      for (const t of f) tri(out, 'stone', ...t, GREY);
    }
  }
  for (let k = 0; k < 8; k++) {
    const F = side(k, 6.95),
      C = corner(k, 7.5);
    const turn = -(k * 45 + 22.5) * DEG;
    if (detail < 2) {
      flat(out, 'glass', F, -1.15, 1.15, 35.8, 43.6, 0.12, AMBER);
      tri(out, 'stone', F.P(-1.9, 44, 0.45), F.P(1.9, 44, 0.45), F.P(0, 48.8, 0.45), PALE);
      fbox(out, 'stone', C, -0.75, 0.75, 32, 46.4, -0.8, 0.9, STONE);
      const [x, , z] = C.P(0, 0, -0.3);
      needle(out, [x, z], 0.7, 46, 49, 55.6, detail, { turn });
      const [X, , Z] = corner(k, 4.3).P(0, 0, 0);
      needle(out, [X, Z], 0.5, 46.5, 52, 58.1, detail, { turn });
      continue;
    }
    // Great window: tall lights in tracery under a crocketed gable.
    lancet(out, F, 0, 35.8, 1.1, 42.3, detail, { rise: 2.3, top: 48.8 });
    pane(out, 'glass', F, arch({ half: 1.1, low: 35.8, spring: 42.3, rise: 2.3 }, pick(detail, 1, 1, 2, 4)), 0.17, AMBER);
    course(out, 'stone', F, -2.15, 2.15, 34.8, 35.15, 0.3, PALE, detail);
    course(out, 'stone', F, -2.15, 2.15, 32.45, 32.8, 0.3, PALE, detail);
    if (detail === 3) {
      heads(out, F, -2.1, 2.1, 33.9, 34.8, 6, { d: 0.14, color: PALE, steps: 2, rise: 0.75 }, 3);
      for (let i = 0; i <= 6; i++) rib(out, 'stone', F, -2.1 + i * 0.7 - 0.05, -2.1 + i * 0.7 + 0.05, 32.8, 34, 0.14, PALE);
      for (const u of [-0.37, 0.37]) fbox(out, 'stone', F, u - 0.055, u + 0.055, 35.8, 42.4, 0.16, 0.27, GREY);
      for (const y of [38, 40.2]) fbox(out, 'stone', F, -1.1, 1.1, y, y + 0.12, 0.16, 0.25, GREY, { bottom: true });
      for (const u of [-0.55, 0.55]) ring(out, F, u, 42.7, 0.18, 0.36, 0.26, 6, GREY);
      ring(out, F, 0, 43.5, 0.2, 0.4, 0.26, 6, GREY);
      ring(out, F, 0, 46, 0.28, 0.5, 0.42, 8, PALE);
      parapet(out, side(k, 7.2), -2.2, 2.2, 46.5, 47.3, 0, 3, { pitch: 0.75 });
    }
    // Corner buttress in two stages, with a gargoyle and three needles stepping up to the spire.
    fbox(out, 'stone', C, -0.8, 0.8, 24, 39.4, -0.9, 0.95, STONE);
    fbox(out, 'stone', C, -0.95, 0.95, 32.3, 32.75, -0.9, 1.1, PALE, { bottom: true });
    fbox(out, 'stone', C, -0.66, 0.66, 39.3, 45.2, -0.9, 0.62, STONE);
    quad4(out, 'stone', C.P(-0.8, 39.4, 0.95), C.P(0.8, 39.4, 0.95), C.P(0.66, 40.1, 0.62), C.P(-0.66, 40.1, 0.62), PALE);
    fbox(out, 'stone', C, -0.8, 0.8, 45, 46.5, -1, 0.8, PALE, { bottom: true });
    for (const [d, half, y0, y1, top] of [[0.25, 0.46, 46.3, 48.2, 51.2], [-1.15, 0.5, 46.3, 50.2, 55.6], [-3, 0.42, 46.3, 52.6, 58.1]]) {
      const [x, , z] = C.P(0, 0, d);
      needle(out, [x, z], half, y0, y1, top, detail, { turn });
    }
    beam(out, 'stone', C.P(0, 47.6, -0.2), C.P(0, 50.6, -2.8), 0.32, 0.5, PALE);
    if (detail < 3) continue;
    beam(out, 'stone', C.P(0, 44.6, 0.5), C.P(0, 44.9, 2), 0.26, 0.34, GREY);
    const [x, , z] = C.P(0, 0, 0.85);
    round(out, 'stone', [x, z], [[41.3, 0.05], [41.9, 0.34], [41.95, 0]], 5, PALE);
    figure(out, 'stone', [x, 41.9, z], 2, 6, PALE, 0.15);
    for (const s of [-1, 1]) {
      const [a, , b] = C.P(s * 0.8, 0, 0.7);
      lathe(out, 'stone', [a, b], [[32.8, 0.13, 0.13], [39.4, 0.13, 0.13]], 4, PALE, { capTop: false, capBottom: false });
    }
    // The low arcade round the foot of the spire.
    const I = side(k, 4.2);
    pane(out, 'glass', I, arch({ half: 0.75, low: 46.9, spring: 47.8, rise: 0.95 }, 3), 0.1, GLASS);
  }
  openSpire(out, o, [49, 3.7], [71.7, 0.95], 13, detail, { rib: 0.44, foils: 0.66 });
  const sides = pick(detail, 4, 6, 8, 12);
  round(out, 'stone', o, detail < 2 ? [[71.6, 0.95], [73.2, 1.3], [74.5, 0.6], [74.51, 0]] : [[71.4, 0.95], [71.8, 1.1], [72.2, 1.65], [72.7, 1.65], [72.75, 1.2], [73.1, 1.1], [73.5, 1.3], [73.8, 0.95], [74.4, 0.85], [74.41, 0]], sides, PALE);
  // Saint Helena with the cross.
  figure(out, 'iron', [0, 74.4, 0], 3.9, detail === 3 ? 8 : 4, BRONZE, 0.2);
  if (detail < 1) return;
  const X = facade(o, [1, 0]);
  fbox(out, 'iron', X, -0.06, 0.06, 78, 79.7, -0.06, 0.06, BRONZE);
  fbox(out, 'iron', X, -0.5, 0.5, 78.95, 79.07, -0.06, 0.06, BRONZE, { bottom: true });
  if (detail < 3) return;
  beam(out, 'iron', [0.3, 77.3, 0], [0.7, 78.6, 0.15], 0.2, 0.2, BRONZE);
  beam(out, 'iron', [-0.35, 77.2, 0], [-0.6, 76, 0.35], 0.2, 0.2, BRONZE);
}

// ------------------------------------------------------------------------------------ nave, aisles, apse

const APSE = [[6.7, -59.8], [6.3, -62.9], [4.2, -65.4], [1.6, -66.9], [-1.6, -66.9], [-4.2, -65.4], [-6.3, -62.9], [-6.7, -59.8]];
const AMBULATORY = [[14.1, -54.4], [14.2, -60.4], [12.8, -65.9], [8.7, -70.6], [3.1, -73.7], [-3.4, -73.4], [-8.9, -70.8], [-12.4, -66], [-13.6, -60.3], [-13.4, -54.4]];
const CHAPELS = [[16, -54.4], [19.2, -54.4], [17.4, -60], [18, -65], [16.2, -67.5], [15.7, -71], [11.7, -75.2], [6.1, -78], [1.4, -78.8], [-2.1, -78.9], [-4.7, -77.1], [-9.9, -76.2], [-14.7, -72.4], [-18, -68.4], [-19.3, -62.3], [-20.8, -58.5], [-20.6, -45.5], [-13, -45.5], [-13, -54.4]];

function body(out, detail) {
  // Aisles and transept under flat terraces.
  mass(out, [-15.6, -46.2, 20, -7.9], -1.2, TERRACES, 'old', OLD, TERRACE);
  mass(out, [-19.8, -16.7, -15, -7.9], -1.2, TERRACES, 'old', OLD, TERRACE);
  mass(out, [-20.3, -37, -15, -16.6], -1.2, 13.6, 'old', OLD, TERRACE);
  mass(out, [11, -54.5, 24.4, -45], -1.2, 21.1, 'old', OLD, TERRACE);
  mass(out, [-13.4, -56, 14.1, -46], -1.2, 19.4, 'old', OLD, TERRACE);
  // The high nave and the clerestory round the apse.
  const nave = [[-6.7, -7], ...APSE.slice().reverse(), [6.7, -7]];
  extrude(out, 'old', nave, 18, 25.2, OLD, { topSlot: 'roof', topColor: TERRACE });
  if (detail > 1) {
    const n = nave.length;
    for (let i = 0; i < n; i++) {
      const F = wallFace(nave[(i + 1) % n], nave[i]);
      fbox(out, 'old', F, -0.05, F.length + 0.05, 24.9, 25.5, -0.35, 0.3, OLD_PALE, { bottom: true });
    }
  }
  gableRoof(out, 'roof', [0, -8], [0, -58.5], 11.6, 25.2, 26.7, TERRACE, { overhang: 0.2, endSlot: 'old', endColor: OLD });
  extrude(out, 'old', AMBULATORY, -1.2, 17.6, OLD, { topSlot: 'roof', topColor: TERRACE });
  extrude(out, 'old', CHAPELS, -1.2, 15.2, OLD, { topSlot: 'roof', topColor: TERRACE });
  // The buttress walls sloping down from the clerestory over the ambulatory.
  const spokes = detail < 1 ? [] : [-85, -51, -17, 17, 51, 85];
  for (const a of spokes) {
    const s = Math.sin(a * DEG),
      c = Math.cos(a * DEG);
    const F = facade([0, -60], [s, -c]);
    const e = 0.42;
    const line = [[6.2, 23.6], [9.5, 22.2], [16.6, 17.2], [16.6, 14], [6.2, 14]];
    for (const d of [-e, e]) {
      const p = line.map(([u, y]) => F.P(u, y, d));
      fan(out, 'old', d > 0 ? p.slice().reverse() : p, OLD);
    }
    for (let i = 0; i < 3; i++) quad4(out, 'old', F.P(...line[i], e), F.P(...line[i + 1], e), F.P(...line[i + 1], -e), F.P(...line[i], -e), OLD_PALE);
  }
  if (detail < 1) return;
  for (let i = 1; i < 6; i++) {
    // Round windows between the buttress walls.
    const F = wallFace(APSE[i], APSE[i + 1]);
    const u = F.length / 2;
    disc(out, F, u, 21.7, 1.12, 0.1, detail === 3 ? 14 : 6, GLASS, 'glass');
    if (detail < 2) continue;
    ring(out, F, u, 21.7, 1.12, 1.42, 0.24, detail === 3 ? 14 : 8, OLD_PALE, detail === 3 ? 0.24 : 0);
    if (detail < 3) continue;
    for (let j = 0; j < 4; j++) {
      const h = j * 45 * DEG;
      bar(out, F, [u - Math.cos(h) * 1.1, 21.7 - Math.sin(h) * 1.1], [u + Math.cos(h) * 1.1, 21.7 + Math.sin(h) * 1.1], 0.06, 0.09, 2, 'stone', OLD_PALE);
    }
    ring(out, F, u, 21.7, 0.4, 0.58, 0.2, 8, OLD_PALE);
  }
  // The chapels' outer wall: a lancet to each face between piers with gargoyles, and a string course.
  for (let i = 1; i < 16; i++) {
    const F = wallFace(CHAPELS[i], CHAPELS[i + 1]);
    if (F.length < 2.4) continue;
    course(out, 'old', F, 0, F.length, 14.6, 15.2, 0.35, OLD_PALE, detail);
    course(out, 'old', F, 0, F.length, 4.6, 4.9, 0.22, OLD_PALE, detail);
    const bays = F.length > 9 ? 3 : 1;
    for (let j = 0; j < bays; j++) {
      const u = (F.length * (j + 0.5)) / bays;
      lancet(out, F, u, 6, F.length / bays > 4 ? 0.75 : 0.5, 10.3, detail, { rise: 1.5, frame: OLD_PALE });
    }
    for (const u of bays > 1 ? [0, F.length / 3, (F.length * 2) / 3] : [0]) {
      fbox(out, 'old', F, u - 0.5, u + 0.5, -1.2, 15.6, -0.2, 0.85, OLD);
      quad4(out, 'old', F.P(u - 0.5, 15.6, 0.85), F.P(u + 0.5, 15.6, 0.85), F.P(u + 0.5, 16.6, -0.1), F.P(u - 0.5, 16.6, -0.1), OLD_PALE);
      for (const s of [-1, 1]) {
        const t = [F.P(u + s * 0.5, 15.6, 0.85), F.P(u + s * 0.5, 15.6, -0.1), F.P(u + s * 0.5, 16.6, -0.1)];
        tri(out, 'old', ...(s > 0 ? t : t.reverse()), OLD);
      }
      if (detail === 3) beam(out, 'old', F.P(u, 14.3, 0.7), F.P(u, 14.55, 2), 0.26, 0.32, OLD_DARK);
    }
  }
  // The Carrer dels Comtes side: tall windows between buttresses, then the low chapels.
  const E = facade([-19.5, 0], [0, 1]);
  for (const [a, b] of [[13.3, 3.6], [3.6, -6.6], [-6.6, -16.4]]) {
    const d = a < 0 ? 0.32 : 0.02;
    fbox(out, 'old', E, b - 0.65, b + 0.65, -1.2, 22.8, 0, 1, OLD);
    quad4(out, 'old', E.P(b - 0.65, 22.8, 1), E.P(b + 0.65, 22.8, 1), E.P(b + 0.65, 23.8, 0), E.P(b - 0.65, 23.8, 0), OLD_PALE);
    const G = facade([-19.5 - d, 0], [0, 1]);
    lancet(out, G, (a + b) / 2, 12.6, 1.15, 18, detail, { rise: 2, frame: OLD_PALE });
    lancet(out, G, (a + b) / 2, 5, 0.8, 8.6, detail, { rise: 1.3, frame: OLD_PALE });
    course(out, 'old', G, b + 0.65, a - 0.7, 22.9, 23.6, 0.35, OLD_PALE, detail);
    course(out, 'old', G, b + 0.65, a - 0.7, 11.3, 11.65, 0.25, OLD_PALE, detail);
  }
  const L = facade([-20.3, 0], [0, 1]);
  for (const u of [-21.6, -28.4, -33.8]) lancet(out, L, u, 6, 0.75, 9.8, detail, { rise: 1.4, frame: OLD_PALE });
  for (const u of [-25, -31.6]) fbox(out, 'old', L, u - 0.45, u + 0.45, -1.2, 14.2, -0.1, 0.7, OLD);
  course(out, 'old', L, -36, -16.8, 13, 13.6, 0.3, OLD_PALE, detail);
  // Gallery windows over the chapels on both sides.
  const A = facade([-15.6, 0], [0, 1]),
    B = facade([20, 0], [0, -1]);
  for (const z of [-21.8, -31]) {
    lancet(out, A, z, 15, 1, 19.4, detail, { rise: 1.7, frame: OLD_PALE });
    lancet(out, B, -z, 15, 1, 19.4, detail, { rise: 1.7, frame: OLD_PALE });
  }
  lancet(out, B, 9.4, 15, 1, 19.4, detail, { rise: 1.7, frame: OLD_PALE });
  for (const z of [-16.6, -26.6]) {
    fbox(out, 'old', A, z - 0.5, z + 0.5, 13, 24, -0.2, 0.9, OLD);
    fbox(out, 'old', B, -z - 0.5, -z + 0.5, 13, 24, -0.2, 0.9, OLD);
  }
  if (detail < 3) return;
  // Ribs of the vaults' tiles showing on the terraces.
  for (const z of [3.4, -8, -17.6, -27, -36.4])
    for (const s of [-1, 1]) fbox(out, 'old', facade([0, z], [1, 0]), s < 0 ? (z > -10 ? -19.3 : -15.4) : 7.6, s < 0 ? -7.6 : 19.8, TERRACES - 0.1, TERRACES + 0.35, -0.22, 0.22, OLD_PALE);
}

// ------------------------------------------------------------------------------------ bell towers

function bellTower(out, c, ap, detail, { base, turret, r, crown }) {
  const w = ap * Math.tan(22.5 * DEG); // half a side
  if (detail < 1) {
    octagon(out, 'old', c, [[base - 1, ap + 0.1], [48.2, ap], [48.7, ap + 0.35], [51, ap + 0.35], [51.01, 0]], TOWER);
    for (let k = 0; k < 8; k++) flat(out, 'glass', side(k, ap, c), -0.62, 0.62, 39.8, 46.9, 0.12, VOID);
    if (crown) ironCrown(out, c, ap, 0);
    return;
  }
  octagon(out, 'old', c, [[-1.2, ap + 0.25], [base, ap + 0.25], [base + 0.5, ap], [39, ap], [39.01, 0]], TOWER);
  octagon(out, 'old', c, [[38.9, ap - 0.1], [48.4, ap - 0.1], [48.41, 0]], TOWER);
  if (detail > 0) octagon(out, 'old', c, [[38.7, ap - 0.05], [38.9, ap + 0.32], [39.2, ap + 0.32], [39.6, ap - 0.15]], OLD_PALE);
  octagon(out, 'old', c, [[48.1, ap - 0.1], [48.6, ap + 0.3], [49.5, ap + 0.35], [49.51, 0]], OLD_PALE);
  for (let k = 0; k < 8; k++) {
    const F = side(k, ap - 0.1, c);
    const half = Math.min(0.62, w * 0.34);
    if (detail < 3) pane(out, 'glass', F, arch({ half, low: 39.8, spring: 46.2, rise: 1.1 }, pick(detail, 1, 1, 2, 3)), 0.12, VOID);
    const P = side(k, ap + 0.2, c);
    parapet(out, P, -w - 0.1, w + 0.1, 49.5, 51, -0.1, detail, { pitch: 0.95, color: OLD_PALE, slot: 'old' });
    if (detail < 2) continue;
    // Buttress strips at the angles, the moulded opening, small arches under the string.
    for (const s of [-1, 1]) rib(out, 'old', F, s < 0 ? -w : w - w * 0.36, s < 0 ? -w + w * 0.36 : w, 39.5, 48.3, 0.34, TOWER);
    if (detail < 3) continue;
    const o = arch({ half, low: 39.8, spring: 46.2, rise: 1.1 }, 3),
      wide = arch({ half: half + 0.3, low: 39.8, spring: 46.2, rise: 1.45 }, 3);
    pierced(out, 'old', F, [-w * 0.8, w * 0.8], [39.5, 48.4], wide, 0.22, TOWER);
    reveal(out, 'old', F, wide, o, 0.22, 0.07, OLD_DARK);
    pane(out, 'glass', F, o, 0.07, VOID);
    fbox(out, 'old', F, -half, half, 45.4, 45.6, 0.06, 0.2, TOWER, { bottom: true });
    ring(out, F, 0, 46.25, half * 0.4, half * 0.72, 0.2, 6, OLD_PALE);
    fbox(out, 'old', F, -w, w, 43.4, 43.6, 0.2, 0.42, OLD_PALE, { bottom: true });
    const S = side(k, ap, c);
    heads(out, S, -w, w, 37.7, 38.75, 6, { d: 0.16, color: OLD_PALE, steps: 2, rise: 0.8 }, 3);
    for (const y of [26, 33]) if (k % 2 === 0) slit(out, S, 0, 0.11, y, y + 1.7, 2);
    const V = facade([c[0] + ((ap - 0.05) / Math.cos(22.5 * DEG)) * Math.sin((k * 45 + 22.5) * DEG), c[1] + ((ap - 0.05) / Math.cos(22.5 * DEG)) * Math.cos((k * 45 + 22.5) * DEG)], [Math.cos((k * 45 + 22.5) * DEG), -Math.sin((k * 45 + 22.5) * DEG)]);
    beam(out, 'old', V.P(0, 48.4, 0), V.P(0, 48.55, 1.3), 0.24, 0.3, OLD_DARK);
  }
  // The stair turret: a lantern of small arches under a cone.
  const n = pick(detail, 4, 6, 8, 8);
  round(out, 'old', turret, detail < 2 ? [[base - 1, r], [38.3, r], [39.9, 0]] : [[base - 2, r], [35.9, r], [36, r + 0.2], [36.3, r + 0.2], [36.31, r - 0.15], [38, r - 0.15], [38.05, r + 0.22], [38.35, r + 0.22], [39.9, 0]], n, TOWER);
  if (detail === 3)
    for (let k = 0; k < 8; k++) {
      const a = (k * 45 + 22.5) * DEG;
      const q = (r - 0.15) * Math.cos(22.5 * DEG);
      const F = facade([turret[0] + q * Math.sin(a), turret[1] + q * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
      pane(out, 'glass', F, arch({ half: r * 0.24, low: 36.5, spring: 37.3, rise: 0.4 }, 2), 0.05, VOID);
    }
  if (crown) ironCrown(out, c, ap, detail);
  else if (detail > 1) round(out, 'iron', c, [[49.4, 0.07], [54.2, 0.04], [54.3, 0]], 4, IRON);
}

/** The wrought-iron crown that carries the clock bell. */
function ironCrown(out, [cx, cz], ap, detail) {
  if (detail < 1) {
    lathe(out, 'iron', [cx, cz], [[50, 1.6, 1.6], [58.2, 0.25, 0.25], [64, 0, 0]], 4, IRON, { capTop: false });
    return;
  }
  const line = [[50.4, 2.95], [52.4, 2.75], [54.4, 2.2], [56.2, 1.35], [57.7, 0.55], [59.4, 0.3]];
  const thick = pick(detail, 0.2, 0.26, 0.2, 0.15);
  const n = detail < 2 ? 6 : 8;
  for (let k = 0; k < n; k++) {
    const a = ((k * 360) / n + 22.5) * DEG;
    const P = ([y, r]) => [cx + r * Math.sin(a), y, cz + r * Math.cos(a)];
    const pts = detail < 2 ? [line[0], line[2], line[4], line[5]] : line;
    for (let i = 0; i + 1 < pts.length; i++) beam(out, 'iron', P(pts[i]), P(pts[i + 1]), thick, thick, IRON);
    if (detail < 3) continue;
    // Curled leaves along each rib, a second thinner rib inside, ties between.
    for (let i = 0; i < 9; i++) {
      const t = (i / 9) * 4,
        j = Math.floor(t),
        f = t - j;
      const q = [line[j][0] + (line[j + 1][0] - line[j][0]) * f, line[j][1] + (line[j + 1][1] - line[j][1]) * f];
      beam(out, 'iron', P(q), P([q[0] + 0.28, q[1] + 0.5]), 0.07, 0.07, IRON);
    }
    for (let i = 0; i < 4; i++) beam(out, 'iron', P([line[i][0], line[i][1] - 0.42]), P([line[i + 1][0], line[i + 1][1] - 0.36 + i * 0.05]), 0.07, 0.07, IRON);
    const b = a + (360 / n) * DEG;
    for (const [y, r] of [line[1], line[2], line[3]]) beam(out, 'iron', [cx + r * Math.sin(a), y, cz + r * Math.cos(a)], [cx + r * Math.sin(b), y, cz + r * Math.cos(b)], 0.08, 0.08, IRON);
  }
  // Bell, stem, the small bell in its cage and the vane.
  round(out, 'iron', [cx, cz], detail < 2 ? [[53.4, 1], [55.4, 0.4], [55.5, 0]] : [[53.3, 1.05], [53.5, 0.95], [54.3, 0.66], [55.1, 0.56], [55.4, 0.3], [55.6, 0]], detail === 3 ? 12 : 6, BRONZE, { capBottom: true });
  beam(out, 'iron', [cx, 55.3, cz], [cx, 57.8, cz], 0.14, 0.14, IRON);
  round(out, 'iron', [cx, cz], detail < 2 ? [[59.2, 0.3], [61.4, 0.5], [64.2, 0]] : [[59.2, 0.28], [59.8, 0.42], [60.1, 0.25], [60.6, 0.62], [61.4, 0.62], [61.9, 0.3], [62.4, 0.1], [64.2, 0]], 6, IRON);
  if (detail === 3) beam(out, 'iron', [cx - 0.6, 62.9, cz], [cx + 0.6, 62.9, cz], 0.06, 0.24, IRON);
}

// ------------------------------------------------------------------------------------ cloister side

const COURT = [30.3, -36.3, 50.6, -7.9];

function chapterHouse(out, detail) {
  // The block beside the front, the corner chapel of Santa Llúcia and the cloister's street wings.
  mass(out, [20, -1.7, 36.4, 14], -1.2, 21, 'old', OLD);
  mass(out, [36.3, -1.6, 52.4, 14], -1.2, 21, 'old', OLD);
  for (const [a, b] of [[20.2, 36.4], [36.3, 52.4]]) hipped(out, [a, -1.6, b, 13.9], 21, 23.4, TILE);
  mass(out, [19.9, -25.6, 28.4, -1.6], -1.2, 13.6, 'old', OLD, TERRACE);
  mass(out, [28.3, -6, 45.9, -1.6], -1.2, 13.6, 'old', OLD, TERRACE);
  mass(out, [52.2, -2, 63.4, 14.4], -1.2, 9.6, 'old', OLD_PALE);
  gableRoof(out, 'roof', [57.8, 14.3], [57.8, -2], 11.2, 9.6, 11.6, TILE, { overhang: 0.2, endSlot: 'old', endColor: OLD_PALE });
  if (detail < 1) return;
  const N = facade([0, 14], [1, 0]);
  for (const [a, b] of [[20.6, 36.3], [36.4, 51.8]]) {
    course(out, 'old', N, a, b, 20.4, 21, 0.4, OLD_PALE, detail);
    course(out, 'old', N, a, b, 9.6, 9.9, 0.2, OLD_PALE, detail);
    for (const t of [0.2, 0.5, 0.8]) {
      const u = a + (b - a) * t;
      slit(out, N, u, 0.55, 15.6, 17.8, detail);
      slit(out, N, u, 0.45, 11.4, 13.2, detail);
      lancet(out, N, u, 4, 0.55, 6.6, detail, { rise: 0.9, frame: OLD_PALE });
    }
    for (const t of [0.34, 0.66]) fbox(out, 'old', N, a + (b - a) * t - 0.45, a + (b - a) * t + 0.45, -1.2, 19, 0, 0.6, OLD);
  }
  // Santa Llúcia: the round-arched door, a window over it and the bell gable.
  const S = facade([0, 14.4], [1, 0]);
  doorway(out, S, 57.6, -0.6, 1.1, 2.6, detail, { round: true, d: 0.75, grow: 1, w: 2.4, top: 5.6, color: OLD_PALE });
  slit(out, S, 57.6, 0.3, 7.2, 8.6, detail);
  fbox(out, 'old', S, 56.4, 58.8, 11, 13.6, -0.9, 0, OLD_PALE);
  tri(out, 'old', S.P(56.4, 13.6, 0), S.P(58.8, 13.6, 0), S.P(57.6, 14.6, 0), OLD_PALE);
  tri(out, 'old', S.P(58.8, 13.6, -0.9), S.P(56.4, 13.6, -0.9), S.P(57.6, 14.6, -0.9), OLD_PALE);
  quad4(out, 'old', S.P(56.4, 13.6, -0.9), S.P(56.4, 13.6, 0), S.P(57.6, 14.6, 0), S.P(57.6, 14.6, -0.9), OLD_PALE);
  quad4(out, 'old', S.P(58.8, 13.6, 0), S.P(58.8, 13.6, -0.9), S.P(57.6, 14.6, -0.9), S.P(57.6, 14.6, 0), OLD_PALE);
  for (const u of [57, 58.2]) pane(out, 'glass', S, arch({ u, half: 0.34, low: 11.8, spring: 12.7, round: true }, pick(detail, 1, 1, 2, 3)), 0.08, VOID);
  const B = facade([63.4, 0], [0, -1]);
  for (const u of [-9, -2]) slit(out, B, u, 0.35, 5.6, 7.4, detail);
}

function hipped(out, [x0, z0, x1, z1], y, Y, color, over = 0.45) {
  const [a, b, c, d] = [x0 - over, z0 - over, x1 + over, z1 + over];
  const k = Math.min(c - a, d - b) / 2;
  const long = c - a >= d - b;
  const P = long ? [a + k, Y, (b + d) / 2] : [(a + c) / 2, Y, b + k],
    Q = long ? [c - k, Y, (b + d) / 2] : [(a + c) / 2, Y, d - k];
  const A = [a, y, b],
    B = [c, y, b],
    C = [c, y, d],
    D = [a, y, d];
  const faces = long ? [[D, C, Q, P], [B, A, P, Q], [A, D, P], [C, B, Q]] : [[A, D, Q, P], [C, B, P, Q], [B, A, P], [D, C, Q]];
  for (const f of faces) (f.length === 3 ? tri : quad4)(out, 'roof', ...f, color);
  quad4(out, 'roof', A, B, C, D, color);
}

function cloister(out, detail) {
  const [x0, z0, x1, z1] = COURT;
  const Y = 8.6,
    g = detail < 2 ? 0 : 1.3; // the arcade's depth, seen through its arches
  extrude(out, 'old', [[24, -48.1], [63.8, -48.1], [63.8, -1.8], [24, -1.8]], -1.2, Y, OLD, {
    holes: [[[x0 - g, z0 - g], [x1 + g, z0 - g], [x1 + g, z1 + g], [x0 - g, z1 + g]]],
    topSlot: 'roof',
    topColor: TERRACE,
  });
  // The garth: paving, beds, the pond with its geese's corner, palms and magnolias.
  quad4(out, 'stone', [x0 - g, FLOOR, z1 + g], [x1 + g, FLOOR, z1 + g], [x1 + g, FLOOR, z0 - g], [x0 - g, FLOOR, z0 - g], PAVE);
  garden(out, detail);
  // Lean-to tile roofs over the street wings.
  gableRoof(out, 'roof', [57.6, -2.4], [57.6, -47.6], 10.4, Y, 10.3, TILE, { overhang: 0.25, endSlot: 'old', endColor: OLD });
  if (detail < 1) return;
  const walls = [
    [facade([x0, z0], [1, 0]), x1 - x0, 4],
    [facade([x1, z0], [0, 1]), z1 - z0, 6],
    [facade([x1, z1], [-1, 0]), x1 - x0, 4],
    [facade([x0, z1], [0, -1]), z1 - z0, 6],
  ];
  for (const [F, length, n] of walls) {
    for (let i = 0; i < n; i++) {
      const p = length / n,
        u = p * (i + 0.5),
        half = p * 0.33;
      if (detail < 2) {
        pane(out, 'door', F, arch({ u, half, low: FLOOR, spring: 5, rise: 2.2 }, 1), 0.12, VOID);
        continue;
      }
      const o = arch({ u, half, low: FLOOR + 0.9, spring: 4.9, rise: 2.4 }, pick(detail, 1, 1, 3, 5));
      pierced(out, 'old', F, [u - p / 2, u + p / 2], [FLOOR, Y], o, 0, OLD_PALE);
      reveal(out, 'old', F, o, o, 0, -0.55, OLD_DARK);
      pane(out, 'door', F, arch({ u, half: half + 0.5, low: FLOOR, spring: 5, rise: 2.7 }, 2), -g + 0.08, VOID);
      fbox(out, 'old', F, u - p / 2 - 0.35, u - p / 2 + 0.35, FLOOR, 8, -0.05, 0.55, OLD);
      if (detail < 3) continue;
      const wide = arch({ u, half: half + 0.24, low: FLOOR + 0.9, spring: 4.9, rise: 2.7 }, 5);
      for (let j = 1; j + 2 < wide.length; j++) bar(out, F, wide[j], wide[j + 1], 0.06, 0.2, 3, 'stone', OLD_PALE);
      for (const s of [-0.34, 0.34]) flat(out, 'old', F, u + s * half - 0.07, u + s * half + 0.07, FLOOR + 0.9, 5.4, -0.3, OLD_PALE);
      ring(out, F, u, 5.95, half * 0.3, half * 0.44, -0.3, 8, OLD_PALE);
      for (let j = 1; j < 7; j++) flat(out, 'iron', F, u - half + (2 * half * j) / 7 - 0.025, u - half + (2 * half * j) / 7 + 0.025, FLOOR + 0.9, 4, -0.2, IRON);
    }
    if (detail > 1) fbox(out, 'old', F, 0, length, Y - 0.05, Y + 0.45, -g, 0.25, OLD_PALE, { bottom: true });
  }
  // The street walls: Santa Eulàlia's portal on the Carrer del Bisbe, the Pietat portal round the corner.
  const B = facade([63.8, 0], [0, -1]);
  course(out, 'old', B, 2, 48, 8.1, 8.7, 0.35, OLD_PALE, detail);
  doorway(out, B, 24.2, -0.1, 1.25, 3.6, detail, { rise: 1.6, d: 0.9, grow: 1.1, w: 2.7, top: 7.4 });
  for (const u of [8, 14, 34.5, 41]) lancet(out, B, u, 3.4, 0.5, 5.4, detail, { rise: 0.8, frame: OLD_PALE });
  for (const u of [4.8, 11, 17.4, 31, 38, 47.4]) fbox(out, 'old', B, u - 0.45, u + 0.45, -1.2, 7.9, 0, 0.6, OLD);
  const P = facade([0, -48.1], [-1, 0]);
  course(out, 'old', P, -63.8, -24, 8.1, 8.7, 0.35, OLD_PALE, detail);
  doorway(out, P, -27.6, 0.75, 1.2, 4, detail, { rise: 1.5, d: 0.8, grow: 1, w: 2.5, top: 7.4 });
  for (const u of [-58, -51, -44, -37]) lancet(out, P, u, 3.4, 0.5, 5.4, detail, { rise: 0.8, frame: OLD_PALE });
  for (const u of [-61, -54.5, -47.5, -40.5, -33.4]) fbox(out, 'old', P, u - 0.45, u + 0.45, -1.2, 7.9, 0, 0.6, OLD);
}

function palm(out, [x, z], h, detail) {
  round(out, 'leaf', [x, z], [[FLOOR, 0.26], [FLOOR + h, 0.17], [FLOOR + h + 0.1, 0]], detail === 3 ? 6 : 3, TRUNK);
  const n = detail === 3 ? 9 : 5;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI + x,
      up = i % 2 ? 0.9 : 0.35;
    const P = (r, y) => [x + r * Math.cos(a), FLOOR + h + y, z + r * Math.sin(a)];
    if (detail < 3) {
      beam(out, 'leaf', P(0.05, 0.3), P(2.1, up - 0.6), 0.5, 0.08, LEAF);
      continue;
    }
    beam(out, 'leaf', P(0.05, 0), P(1.2, up), 0.42, 0.06, LEAF_LIGHT);
    beam(out, 'leaf', P(1.15, up), P(2.3, up - 1.1), 0.55, 0.06, LEAF);
  }
}

function tree(out, [x, z], h, r, detail) {
  round(out, 'leaf', [x, z], [[FLOOR, 0.2], [FLOOR + h * 0.5, 0.15]], 4, TRUNK);
  round(out, 'leaf', [x, z], [[FLOOR + h * 0.34, 0], [FLOOR + h * 0.46, r * 0.72], [FLOOR + h * 0.66, r], [FLOOR + h * 0.86, r * 0.7], [FLOOR + h, 0]], detail === 3 ? 8 : 5, LEAF);
  if (detail === 3) round(out, 'leaf', [x + r * 0.45, z - r * 0.35], [[FLOOR + h * 0.4, 0], [FLOOR + h * 0.55, r * 0.6], [FLOOR + h * 0.78, r * 0.55], [FLOOR + h * 0.92, 0]], 6, LEAF_LIGHT);
}

function garden(out, detail) {
  if (detail < 1) {
    abox(out, 'leaf', [35, FLOOR, -31], [46, 6.6, -13], LEAF, { bottom: false });
    return;
  }
  const beds = [[37.6, -33.4, 47.6, -23.6], [33.4, -20.6, 47.6, -11.4]];
  for (const [a, b, c, d] of beds) {
    abox(out, 'stone', [a, FLOOR - 0.1, b], [c, FLOOR + 0.35, d], GREY, { bottom: false });
    quad4(out, 'leaf', [a + 0.3, FLOOR + 0.42, d - 0.3], [c - 0.3, FLOOR + 0.42, d - 0.3], [c - 0.3, FLOOR + 0.42, b + 0.3], [a + 0.3, FLOOR + 0.42, b + 0.3], LEAF_LIGHT);
  }
  tree(out, [40, -16.4], 7.4, 2.5, detail);
  tree(out, [44.6, -27.4], 6.8, 2.3, detail);
  if (detail < 2) return;
  for (const [x, z, h] of [[36, -13.6, 9.2], [45.4, -18.8, 8.4], [39.6, -30.6, 9.8], [41, -25, 7.8]]) palm(out, [x, z], h, detail);
  // The pond in the northern bed.
  round(out, 'stone', [42.8, -13.9], [[FLOOR, 1.9], [FLOOR + 0.75, 1.9], [FLOOR + 0.8, 1.6]], detail === 3 ? 12 : 8, GREY);
  fan(out, 'glass', Array.from({ length: 12 }, (_, i) => [42.8 + 1.7 * Math.cos((-i * Math.PI) / 6), FLOOR + 0.66, -13.9 + 1.7 * Math.sin((-i * Math.PI) / 6)]), WATER);
  // The vaulted pavilion of Sant Jordi's fountain in the southern corner.
  mass(out, [30.2, -36.4, 36.4, -29.8], 7.2, 9.4, 'old', OLD, TERRACE);
  for (const [x, z] of [[36, -30.2], [30.7, -30.2], [36, -35.9]]) mass(out, [x - 0.45, z - 0.45, x + 0.45, z + 0.45], FLOOR - 0.2, 7.4, 'old', OLD_PALE);
  for (const F of [facade([33.3, -29.8], [1, 0]), facade([36.4, -33.1], [0, -1])]) {
    const o = arch({ half: 2.5, low: 5, spring: 5.1, rise: 2 }, pick(detail, 1, 1, 2, 5));
    pierced(out, 'old', F, [-2.9, 2.9], [5, 7.6], o, 0, OLD_PALE);
    reveal(out, 'old', F, o, o, 0, -0.5, OLD_DARK);
  }
  round(out, 'stone', [33.3, -33], [[FLOOR, 1.15], [FLOOR + 0.8, 1.2], [FLOOR + 0.82, 0.3], [FLOOR + 1.8, 0.25], [FLOOR + 1.9, 0.6], [FLOOR + 2.1, 0]], 8, GREY);
}

// ------------------------------------------------------------------------------------ levels

function build(out, detail) {
  steps(out, detail);
  front(out, detail);
  for (const s of [-1, 1]) sideTower(out, s, detail);
  cimborio(out, detail);
  body(out, detail);
  bellTower(out, [18.1, -39.7], 5.6, detail, { base: 21.1, turret: [22.6, -43.9], r: 1.75 });
  bellTower(out, [-17.2, -40.3], 4.5, detail, { base: 13.6, turret: [-19.2, -44.4], r: 1.6, crown: true });
  if (detail > 1) doorway(out, facade([-21.93, -40.3], [0, 1]), 0, FLOOR, 1.1, 4.9, detail, { rise: 1.5, d: 0.55, grow: 0.7, w: 1.95, top: 8.4 });
  chapterHouse(out, detail);
  cloister(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), {
    over: ['stone', 'old', 'roof', 'door', 'iron', 'glass', 'leaf'],
  });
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
