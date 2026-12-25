/**
 * Siena Cathedral, Santa Maria Assunta: Giovanni Pisano's west front with its three splayed portals,
 * the great round window and the mosaic gables; nave and choir in white and dark green marble under a
 * lead roof; the dome on its two-storey twelve-sided drum with the lantern; the striped campanile whose
 * openings grow from one light to six; the baptistery's front a storey lower under the choir; and the
 * nave of the Duomo Nuovo, begun in 1339 and abandoned: its open arches, the museum built into them and
 * the Facciatone standing alone at the end.
 *
 * Frame (footprint.json): the dome stands at the origin, +X runs to the choir and +Z to the campanile
 * and the Duomo Nuovo, so the west front faces -X at x = -50. Plan positions are the mapped ones; heights
 * are fitted to photographs from two sides (see facts). One recipe draws four levels: 0 skyline,
 * 1 district, 2 street, 3 closeup.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.82 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6, metallic: 0.15 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.75 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.42, metallic: 0.25 },
};

const WHITE = rgb('e8e1d2'),
  PALE = rgb('efe8d9'),
  GREY = rgb('c9c1b1'),
  DARK = rgb('4a544e'),
  PINK = rgb('d5b1a0'),
  SHADE = rgb('8f8779'),
  FAR = rgb('c6bfb1'), // the striped walls run together from a distance
  FARTHER = rgb('aaa498');
const BRICK = rgb('a5795f'),
  PLASTER = rgb('c8ae86'),
  FIN = rgb('a98a66'),
  TILE = rgb('a67a5e'),
  LEAD = rgb('7c8792'),
  LEAD_ROOF = rgb('8a8480'),
  LEAD_DARK = rgb('5d6871');
const GLASS = rgb('3a4650'),
  ROSE = rgb('4c6c86'),
  VOID = rgb('2e2c2a'),
  BRONZE = rgb('57685e'),
  WOOD = rgb('765238'),
  GOLD = rgb('d9b45c'),
  VERDIGRIS = rgb('5f8379');

const FLOOR = 1.7; // the platform at the top of the steps
const EAVE = 17.5,
  LEAN = 20.4,
  HIGH = 26.5,
  RIDGE = 29.4,
  PIAZZA = -9.5; // Piazza San Giovanni, before the baptistery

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

/** Bands of dark marble across a wall, cut round the openings `holes` [u0, u1, y0, y1]. */
function bands(out, F, u0, u1, y0, y1, { pitch = 1.4, thick = 0.32, d = 0.05, color = DARK, holes = [] } = {}) {
  for (let y = y0; y + thick <= y1 + 1e-6; y += pitch) {
    let runs = [[u0, u1]];
    for (const [a, b, c, e] of holes)
      if (e > y && c < y + thick)
        runs = runs.flatMap(([p, q]) =>
          [
            [p, Math.min(q, a)],
            [Math.max(p, b), q],
          ].filter(([m, n]) => n - m > 0.05),
        );
    for (const [a, b] of runs) flat(out, 'marble', F, a, b, y, y + thick, d, color);
  }
}

/** A bar lying on a wall: a moulding up close, a strip from farther off. */
function bar(out, F, a, b, d, width, detail, slot = 'marble', color = PALE) {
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
  if (detail < 3) flat(out, 'marble', F, a, b, y + rise * 0.75, Y, d, color);
  for (let i = 0; i < n; i++) {
    const u = a + step * i;
    if (detail === 3) {
      pierced(out, 'marble', F, [u, u + step], [y, Y], arch({ u: u + step / 2, half: step / 2 - gap, low: y, spring: y + 0.01, rise: rise * 0.94 }, steps), d, color);
      continue;
    }
    const top = y + rise * 0.75;
    tri(out, 'marble', F.P(u, y - 0.1, d), F.P(u + step * 0.42, top, d), F.P(u, top, d), color);
    tri(out, 'marble', F.P(u + step, y - 0.1, d), F.P(u + step, top, d), F.P(u + step * 0.58, top, d), color);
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

/** A tapered marble finial on a square or octagonal shaft. */
function pinnacle(out, [x, z], r, y0, y1, top, sides, color = PALE) {
  if (sides < 5) {
    lathe(out, 'marble', [x, z], [[y0, r, r], [y1, r * 1.12, r * 1.12], [top, 0.07, 0.07]], 4, color, { rotation: Math.PI / 4, capBottom: false });
    return;
  }
  lathe(
    out,
    'marble',
    [x, z],
    [
      [y0, r, r],
      [y1, r, r],
      [y1 + 0.02, r * 1.25, r * 1.25],
      [y1 + (top - y1) * 0.12, r * 0.85, r * 0.85],
      [top, 0.07, 0.07],
    ],
    sides,
    color,
    { rotation: Math.PI / sides },
  );
}

/** A round column with base and capital. */
function column(out, [x, z], r, y, Y, detail, color = PALE, slot = 'marble') {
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
    lathe(out, 'marble', [x, z], [[h - size * 0.7, size * 0.3, size * 0.3], [h, size * 0.62, size * 0.62], [h + size * 0.75, 0, 0]], 3, PALE);
  }
}

/** A steep little gable over a window: panel, raking bars, leaves, finial. */
function gablet(out, F, u, half, y, top, d, detail, { fill = PALE, roundel = true } = {}) {
  tri(out, 'marble', F.P(u - half, y, d), F.P(u + half, y, d), F.P(u, top, d), fill);
  if (detail < 2) return;
  const w = Math.max(0.16, half * 0.16);
  for (const s of [-1, 1]) {
    bar(out, F, [u + s * half, y], [u, top], d + w * 0.4, w, detail);
    if (detail === 3) crockets(out, F, [u + s * half, y], [u, top], Math.max(3, Math.round(half * 3)), w * 1.5, d + w * 0.4);
  }
  if (detail === 3) {
    const [x, , z] = F.P(u, 0, d + w * 0.4);
    lathe(out, 'marble', [x, z], [[top - 0.1, w * 0.7, w * 0.7], [top + 0.35, w * 1.4, w * 1.4], [top + 0.9, 0, 0]], 5, PALE);
    if (roundel) disc(out, F, u, y + (top - y) * 0.36, half * 0.26, d + 0.06, 8, SHADE);
  }
}

function disc(out, F, u, y, r, d, n, color, slot = 'marble') {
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
    quad4(out, 'marble', at(i, r, d), at(i, R, d), at(i + 1, R, d), at(i + 1, r, d), color);
    if (!thick) continue;
    quad4(out, 'marble', at(i, R, d - thick), at(i + 1, R, d - thick), at(i + 1, R, d), at(i, R, d), color);
    quad4(out, 'marble', at(i + 1, r, d - thick), at(i, r, d - thick), at(i, r, d), at(i + 1, r, d), color);
  }
}

/** The cathedral's lancet: two lights and an oculus in a moulded frame under a gablet. */
function lancet(out, F, u, low, half, spring, detail, { rise = half * 1.55, top, blind = false, frame = PALE } = {}) {
  const steps = pick(detail, 1, 1, 2, 4);
  const o = arch({ u, half, low, spring, rise }, steps);
  pane(out, blind ? 'marble' : 'glass', F, o, 0.12, blind ? GREY : GLASS);
  if (detail < 2) return;
  const grow = (g) => arch({ u, half: half + g, low, spring, rise: rise + g * 1.3 }, steps);
  const w = Math.max(0.42, half * 0.5);
  const wide = grow(w),
    mid = grow(w * 0.4);
  if (detail === 2) reveal(out, 'marble', F, wide, o, 0.36, 0.14, frame);
  else {
    reveal(out, 'marble', F, wide, mid, 0.34, 0.34, frame);
    reveal(out, 'marble', F, wide, wide, 0, 0.34, frame);
    reveal(out, 'marble', F, mid, o, 0.34, 0.14, SHADE);
    fbox(out, 'marble', F, u - half - w, u + half + w, low - 0.28, low, 0, 0.46, frame, { bottom: true });
    if (!blind) {
      fbox(out, 'marble', F, u - 0.07, u + 0.07, low, spring - half * 0.1, 0.12, 0.26, frame);
      for (const s of [-1, 1]) {
        const p = pointedArch(half * 0.46, half * 0.62, 2).map(([a, y]) => [u + (s * half) / 2 + a, spring - half * 0.35 + y]);
        for (let i = 0; i + 1 < p.length; i++) bar(out, F, p[i], p[i + 1], 0.12, 0.13, 2, 'marble', frame);
      }
      ring(out, F, u, spring + half * 0.62, half * 0.2, half * 0.36, 0.23, 8, frame);
    }
  }
  if (top) gablet(out, F, u, half + w * 1.3, spring + rise * 0.35, top, 0.1, detail);
}

/** Prism with a rectangular plan in x/z, no bottom: the masses everything else stands on. */
const mass = (out, [x0, z0, x1, z1], y, Y, slot = 'marble', color = WHITE) =>
  abox(out, slot, [x0, y, z0], [x1, Y, z1], color, { bottom: false });

// ---------------------------------------------------------------------------------- west front

const W = facade([-50, 0], [0, 1]); // the portals' plane: u is z, d runs out to the piazza
const G = facade([-48.3, 0], [0, 1]); // the upper storey, set back behind the gallery

// The square falls away at the west corner, so the lowest step goes deep into the ground.
const STEPS_FOOT = -3.4;

function steps(out, detail) {
  const n = pick(detail, 1, 1, 6, 7);
  for (let i = 0; i < n; i++) {
    const y = n === 1 ? 1.4 : 0.35 + ((FLOOR - 0.35) * i) / (n - 1),
      e = n === 1 ? 2.2 : 4.4 * (1 - i / (n - 1));
    extrude(
      out,
      'marble',
      [
        [-44, -15.4 - e],
        [-57.4 - e, -15.4 - e],
        [-56.4 - e, 22.4 + e],
        [-22.2 - e, 22.4 + e],
        [-22.2 - e, 26.2 + e],
        [-18, 26.2 + e],
        [-18, 13],
        [-44, 13],
      ],
      i === 0 ? STEPS_FOOT : y - 0.5,
      y,
      i === n - 1 ? rgb('d6cfc0') : i % 2 ? GREY : rgb('d3cbbb'),
    );
  }
  if (detail < 3) return;
  // Dark lines let into the paving.
  for (const [a, b, c, d] of [
    [-56, -14.6, -50.9, -14.3],
    [-56, 21.4, -24, 21.7],
    [-56, -14.3, -55.7, 21.4],
    [-24.3, 14.6, -24, 21.4],
    [-46, 17.8, -26, 18],
  ])
    quad4(out, 'marble', [a, FLOOR + 0.05, d], [c, FLOOR + 0.05, d], [c, FLOOR + 0.05, b], [a, FLOOR + 0.05, b], DARK);
}

function portal(out, { u, half, door, height, wood, apex }, detail) {
  const spring = 9.4,
    depth = 2.3,
    low = FLOOR,
    n = pick(detail, 1, 2, 4, 7);
  const outline = (k) => arch({ u, half: half + (door - half) * k, low, spring, round: true }, n);
  const s0 = u < -1 ? -10.3 : u > 1 ? 3.55 : -3.55,
    s1 = u < -1 ? -3.55 : u > 1 ? 10.3 : 3.55;
  pierced(out, 'marble', W, [s0, s1], [low, 16.4], outline(0), 0, WHITE);
  const orders = pick(detail, 1, 1, 3, 6);
  for (let i = 0; i < orders; i++) {
    const a = outline(i / orders),
      m = outline((i + 0.55) / orders),
      b = outline((i + 1) / orders);
    const dA = (-depth * i) / orders,
      dB = (-depth * (i + 1)) / orders;
    if (detail < 2) {
      reveal(out, 'marble', W, a, b, dA, dB, GREY);
      continue;
    }
    reveal(out, 'marble', W, a, m, dA, dA - 0.06, i % 2 ? PINK : PALE);
    reveal(out, 'marble', W, m, b, dA - 0.06, dB, i % 2 ? GREY : PINK);
    // Shafts in the angles of the splay, white and red by turns.
    const h = half + (door - half) * ((i + 0.6) / orders);
    for (const s of [-1, 1]) {
      const [x, , z] = W.P(u + s * h, 0, dA - 0.04);
      column(out, [x, z], detail === 3 ? 0.16 : 0.18, low, 8.5, detail, i % 2 ? PINK : PALE);
    }
  }
  const back = outline(1);
  // The capitals' frieze running into the splay on either side.
  if (detail > 0)
    for (const s of [-1, 1]) {
      const p = [W.P(u + s * (half - 0.12), 8.4, 0.22), W.P(u + s * (door - 0.12), 8.4, -depth + 0.16)];
      const q = p.map(([x, , z]) => [x, spring, z]);
      if (s < 0) quad4(out, 'marble', p[0], p[1], q[1], q[0], PALE);
      else quad4(out, 'marble', p[1], p[0], q[0], q[1], PALE);
    }
  // Lintel, lunette and door.
  pane(out, 'marble', W, [[u - door, height], ...back.slice(1, -1), [u + door, height]], -depth, PALE);
  flat(out, 'door', W, u - door, u + door, low, height, -depth + 0.06, wood);
  if (detail < 2) return;
  for (const s of [-1, 1]) fbox(out, 'marble', W, u + s * door - 0.2, u + s * door + 0.2, low, height, -depth, -depth + 0.3, PALE);
  fbox(out, 'marble', W, u - door - 0.2, u + door + 0.2, height, height + 0.34, -depth, -depth + 0.36, PALE, { bottom: true });
  if (wood !== BRONZE) flat(out, 'door', W, u - door * 0.55, u + door * 0.62, low, low + 2.9, -depth + 0.12, VOID);
  if (detail === 3) {
    fbox(out, 'marble', W, u - door - 0.1, u + door + 0.1, spring - 0.55, spring - 0.05, -depth, -depth + 0.4, PALE, { bottom: true });
    flat(out, 'door', W, u - 0.05, u + 0.05, low, height, -depth + 0.16, rgb('33261b'));
    for (let k = 1; k < 5; k++) flat(out, 'door', W, u - door + 0.25, u + door - 0.25, low + (k * (height - low)) / 5, low + (k * (height - low)) / 5 + 0.09, -depth + 0.1, wood === BRONZE ? rgb('45544c') : rgb('55341d'));
  }
  if (u === 0) {
    // San Bernardino's sun in the middle lunette, between striped voussoirs.
    const m = 9;
    if (detail === 3)
      for (let k = 0; k < m; k++) {
        const a = Math.PI * ((k + 0.15) / m),
          b = Math.PI * ((k + 0.6) / m);
        const P = (r, t) => W.P(r * Math.cos(t), spring + r * Math.sin(t), -depth + 0.06);
        quad4(out, 'marble', P(door * 0.72, a), P(door * 0.98, a), P(door * 0.98, b), P(door * 0.72, b), DARK);
      }
    disc(out, W, 0, spring + 0.65, 0.62, -depth + 0.14, 12, SHADE);
    if (detail === 3)
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * 2 * Math.PI;
        tri(out, 'marble', W.P(0.6 * Math.cos(a - 0.16), spring + 0.65 + 0.6 * Math.sin(a - 0.16), -depth + 0.12), W.P(0.6 * Math.cos(a + 0.16), spring + 0.65 + 0.6 * Math.sin(a + 0.16), -depth + 0.12), W.P(1.02 * Math.cos(a), spring + 0.65 + 1.02 * Math.sin(a), -depth + 0.12), SHADE);
      }
  } else ring(out, W, u, spring + 0.55, 0.36, 0.58, -depth + 0.1, detail === 3 ? 12 : 8, SHADE);
  // The gable over the arch.
  const w = half + 0.28,
    foot = 11.9;
  for (const s of [-1, 1]) {
    // Spandrels between arch and rake.
    const crown = outline(0)
      .slice(1, -1)
      .filter(([a, y]) => (a - u) * s >= -0.01 && y > foot);
    const rake = (y) => u + (s * w * (apex - y)) / (apex - foot);
    const pts = s < 0 ? crown : crown.slice().reverse();
    for (let i = 0; i + 1 < pts.length; i++) {
      const [a, y] = pts[i],
        [b, Y] = pts[i + 1];
      const q = [W.P(rake(y), y, 0.14), W.P(a, y, 0.14), W.P(b, Y, 0.14), W.P(rake(Y), Y, 0.14)];
      quad4(out, 'marble', ...(s < 0 ? q : q.reverse()), PALE);
    }
    const [, Yc] = pts.at(-1);
    const q = [W.P(rake(Yc), Yc, 0.14), W.P(u, Yc, 0.14), W.P(u, apex, 0.14)];
    tri(out, 'marble', ...(s < 0 ? q : q.reverse()), PALE);
    bar(out, W, [u + s * w, foot], [u, apex], 0.26, 0.34, detail);
    if (detail === 3) crockets(out, W, [u + s * w, foot], [u, apex], 9, 0.36, 0.3);
  }
  // Two rolls round the arch itself.
  const roll = arch({ u, half: half + 0.24, low: spring, spring, round: true }, n);
  for (let i = 1; i + 2 < roll.length; i++) bar(out, W, roll[i], roll[i + 1], 0.12, 0.26, detail === 3 ? 3 : 2, 'marble', i % 2 && detail === 3 ? PALE : WHITE);
  disc(out, W, u, apex - 2.35, 0.72, 0.24, detail === 3 ? 14 : 8, PINK);
  ring(out, W, u, apex - 2.35, 0.7, 0.92, 0.3, detail === 3 ? 14 : 8, PALE);
  if (detail === 3) figure(out, 'marble', W.P(u, apex - 2.95, 0.36), 1.15, 6, PALE, 0.26);
  figure(out, 'marble', W.P(u, apex, 0.24), 2, detail === 3 ? 7 : 4, PALE, 0.18);
}

function lowerFront(out, detail) {
  mass(out, [-47.6, -13.9, -45.5, 13.9], -1.2, 16.4);
  fbox(out, 'marble', W, -14, 14, -1.2, FLOOR + 0.02, -2.4, 0.3, GREY);
  portal(out, { u: -7, half: 3.15, door: 1.42, height: 7.1, wood: WOOD, apex: 17 }, detail);
  portal(out, { u: 0, half: 3.4, door: 1.65, height: 8, wood: BRONZE, apex: 17.4 }, detail);
  portal(out, { u: 7, half: 3.15, door: 1.42, height: 7.1, wood: WOOD, apex: 17 }, detail);
  // Panels of dark marble with their rosettes, between the gables.
  if (detail > 0)
    for (const [a, b] of [
      [-10.2, -8.9],
      [-5.1, -3.9],
      [-3.2, -1.9],
      [1.9, 3.2],
      [3.9, 5.1],
      [8.9, 10.2],
    ]) {
      flat(out, 'marble', W, a, b, 13.6, 16.2, 0.06, DARK);
      if (detail === 3) disc(out, W, (a + b) / 2, 15.3, 0.5, 0.12, 8, PALE);
    }
  // The piers between the portals: statue on its console, then a pinnacled shaft.
  for (const u of [-3.55, 3.55, -10.3, 10.3]) {
    const r = detail === 3 ? 0.34 : 0.32;
    column(out, [W.P(u, 0, 0.2)[0], u], r, FLOOR, 8.45, detail, Math.abs(u) < 5 ? PALE : GREY);
    if (detail < 2) continue;
    fbox(out, 'marble', W, u - 0.6, u + 0.6, 8.4, 9.4, -0.2, 0.75, PALE, { bottom: true });
    figure(out, 'marble', W.P(u, 9.4, 0.5), 1.1, detail === 3 ? 6 : 4, GREY, 0.36);
    figure(out, 'marble', W.P(u, 10.5, 0.45), 2.2, detail === 3 ? 7 : 4, PALE, 0.18);
    const [x, , z] = W.P(u, 0, 0.25);
    fbox(out, 'marble', W, u - 0.3, u + 0.3, 12.7, 15.6, 0, 0.42, PALE, { bottom: true });
    pinnacle(out, [x, z], 0.3, 15.6, 15.8, 17.1, detail === 3 ? 6 : 4);
  }
  if (detail === 3)
    for (const s of [-1, 1]) {
      // The twisted outer columns.
      const [x, , z] = W.P(s * 10.15, 0, 0.36);
      for (let k = 0; k < 16; k++) {
        const a = k * 0.9,
          b = a + 0.9;
        beam(out, 'marble', [x + 0.3 * Math.cos(a), FLOOR + 0.4 + k * 0.4, z + 0.3 * Math.sin(a)], [x + 0.3 * Math.cos(b), FLOOR + 0.8 + k * 0.4, z + 0.3 * Math.sin(b)], 0.12, 0.12, PINK);
      }
    }
  // The gallery's cornice.
  fbox(out, 'marble', W, -10.4, 10.4, 16.4, 17.2, -2.2, 0.42, PALE, { bottom: true });
  if (detail > 1) flat(out, 'marble', W, -10.3, 10.3, 16.55, 16.85, 0.48, DARK);
}

/** The corner towers: striped pier, statues on brackets, a two-storey tabernacle and its spirelet. */
function cornerTower(out, s, detail) {
  const c = s * 12.2;
  const box = (h, y, Y, x0, x1, color = WHITE) => mass(out, [x0, c - h, x1, c + h], y, Y, 'marble', color);
  const front = (d) => facade([d, c], [0, 1]),
    side = (z) => (s > 0 ? facade([-48.6, c + z], [1, 0]) : facade([-48.6, c - z], [-1, 0]));
  box(1.85, -1.2, 8.4, -50.35, -46, WHITE);
  const o = pick(detail, { pitch: 2.8, thick: 0.6 }, { pitch: 2.8, thick: 0.6 }, {}, {});
  bands(out, front(-50.35), -1.85, 1.85, 2.4, 8.2, o);
  bands(out, side(1.85), -1.75, 2.6, 2.4, 8.2, o);
  box(2.05, 8.4, 9.4, -50.55, -46.4, PALE);
  if (detail > 1) {
    bands(out, front(-50.55), -2.05, 2.05, 9, 9.4, { thick: 0.22 });
    bands(out, side(2.05), -1.95, 2.2, 9, 9.4, { thick: 0.22 });
  }
  box(1.6, 9.4, 17.1, -50, -46.4, PALE);
  box(1.95, 17.1, 17.7, -50.4, -46.3, PALE);
  box(1.45, 17.7, 25.4, -49.9, -46.8, PALE);
  if (detail === 0) return;
  bands(out, front(-50.4), -1.95, 1.95, 17.25, 17.6, { thick: 0.24 });
  bands(out, side(1.95), -1.8, 2.3, 17.25, 17.6, { thick: 0.24 });
  const faces = [
    [front(-50), front(-49.9), 0],
    [side(1.6), side(1.45), 0.2],
  ];
  for (const [low, high, mid] of faces) {
    // The deep slits of the tabernacle.
    const n = pick(detail, 1, 1, 2, 3);
    pane(out, 'glass', low, arch({ u: mid, half: 0.42, low: 10.6, spring: 15.4, rise: 0.8 }, n), 0.07, VOID);
    pane(out, 'glass', high, arch({ u: mid, half: 0.42, low: 18, spring: 20.4, rise: 0.8 }, n), 0.07, VOID);
    pane(out, 'glass', high, arch({ u: mid, half: 0.42, low: 22.1, spring: 24, rise: 0.8 }, n), 0.07, VOID);
    if (detail < 2) continue;
    for (const [F, y, Y, top] of [
      [high, 17.7, 20.6, 22.6],
      [high, 21.8, 24.3, 26.2],
    ]) {
      for (const e of [-1.2, 1.2]) {
        (detail === 3 ? fbox : (o, m, f, a, b, c, e2, d0, d1, k) => rib(o, m, f, a, b, c, e2, d1, k))(out, 'marble', F, mid + e - 0.26, mid + e + 0.26, y, Y + 0.7, 0, 0.3, PALE, { bottom: true });
        gablet(out, F, mid + e, 0.42, Y + 0.1, top - 0.5, 0.34, detail === 3 ? 2 : 1);
      }
      gablet(out, F, mid, 0.85, Y + 0.45, top, 0.2, detail, { fill: WHITE });
      fbox(out, 'marble', F, mid - 1.5, mid + 1.5, y - 0.12, y + 0.12, 0, 0.36, PINK, { bottom: true });
    }
    gablet(out, low, mid, 0.95, 15.6, 16.9, 0.1, detail === 3 ? 2 : 1);
    // Statues on the brackets.
    for (const e of [-1.15, 1.15]) {
      fbox(out, 'marble', low, mid + e - 0.4, mid + e + 0.4, 9.4, 10.5, 0, 0.7, GREY);
      figure(out, 'marble', low.P(mid + e, 10.5, 0.35), 2.3, detail === 3 ? 7 : 4, PALE, 0.17);
      figure(out, 'marble', low.P(mid + e, 13.9, 0.3), 2.2, detail === 3 ? 7 : 4, PALE, 0.17);
      fbox(out, 'marble', low, mid + e - 0.4, mid + e + 0.4, 13.4, 13.9, 0, 0.66, GREY, { bottom: true });
      figure(out, 'marble', high.P(mid + e, 17.7, 0.5), 2.2, detail === 3 ? 7 : 4, PALE, 0.17);
    }
  }
  // Rear and inner faces are plain and striped.
  bands(out, s > 0 ? facade([-48.35, c - 1.45], [-1, 0]) : facade([-48.35, c + 1.45], [1, 0]), -1.5, 1.5, 18, 25.2, { pitch: detail < 2 ? 2.4 : 1.2, thick: detail < 2 ? 1 : 0.55 });
  bands(out, facade([-46.8, c], [0, -1]), -1.45, 1.45, 18, 25.2, { pitch: detail < 2 ? 2.4 : 1.2, thick: detail < 2 ? 1 : 0.55 });
  const X = -48.35;
  for (const [dx, dz] of [
    [-1.3, -1.25],
    [-1.3, 1.25],
    [1.3, -1.25],
    [1.3, 1.25],
  ])
    if (detail === 1) lathe(out, 'marble', [X + dx, c + dz], [[25.2, 0.42, 0.42], [28, 0, 0]], 4, PALE, { rotation: Math.PI / 4, capBottom: false });
    else pinnacle(out, [X + dx, c + dz], 0.28, 25.2, 25.8, 28, detail === 3 ? 6 : 4);
  if (detail === 1) lathe(out, 'marble', [X, c], [[25.3, 1.2, 1.2], [27.8, 0.85, 0.85], [29.5, 0.06, 0.06]], 5, PALE);
  else lathe(
    out,
    'marble',
    [X, c],
    [
      [25.3, 1.35, 1.35],
      [26.6, 0.85, 0.85],
      [27.6, 0.78, 0.78],
      [27.62, 1, 1],
      [27.9, 1, 1],
      [27.92, 0.5, 0.5],
      [29.5, 0.06, 0.06],
    ],
    detail === 3 ? 8 : 6,
    PALE,
  );
  if (detail === 3)
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * 2 * Math.PI;
      pinnacle(out, [X + 0.85 * Math.cos(a), c + 0.85 * Math.sin(a)], 0.09, 27.8, 28.3, 28.8, 4);
    }
  if (detail > 1) {
    // The beast that leans out at the corner.
    const F = front(-50);
    beam(out, 'marble', F.P(s * 1.5, 13.2, 0), F.P(s * 2.9, 13.35, 1.3), 0.4, 0.5, PALE);
  }
}

/** One mosaic gable: raking mouldings, gold ground and the colours of its figures. */
function mosaicGable(out, u, half, y, apex, detail, big) {
  const t = 1.3;
  tri(out, 'marble', G.P(u - half, y, 0), G.P(u + half, y, 0), G.P(u, apex, 0), PALE);
  const B = facade([-48.3 + t, 0], [0, -1]);
  tri(out, 'marble', B.P(-u - half, y, 0), B.P(-u + half, y, 0), B.P(-u, apex, 0), WHITE);
  for (const s of [-1, 1]) {
    const q = [G.P(u + s * half, y, 0), G.P(u + s * half, y, -t), G.P(u, apex, -t), G.P(u, apex, 0)];
    quad4(out, 'marble', ...(s > 0 ? q : q.reverse()), PALE);
  }
  const k = big ? 0.72 : 0.68,
    base = y + (apex - y) * (big ? 0.07 : 0.1);
  const top = base + (apex - y) * k;
  tri(out, 'gold', G.P(u - half * k, base, 0.12), G.P(u + half * k, base, 0.12), G.P(u, top, 0.12), GOLD);
  if (detail > 1) {
    const at = (a, b) => G.P(u + a * half * k, base + b * (top - base), 0.17);
    const blot = (color, ...pts) => fan(out, 'gold', pts.map(([a, b]) => at(a, b)), color);
    if (big) {
      blot(rgb('8f8b92'), [-0.5, 0.36], [0.5, 0.36], [0.38, 0.45], [-0.38, 0.45]);
      blot(rgb('b7ab9e'), [-0.3, 0.44], [-0.02, 0.44], [-0.05, 0.6], [-0.14, 0.66], [-0.22, 0.58]);
      blot(rgb('4a6a7e'), [0, 0.44], [0.27, 0.44], [0.2, 0.62], [0.1, 0.7], [0.02, 0.6]);
      blot(rgb('8a4a4c'), [0.02, 0.6], [0.14, 0.56], [0.12, 0.68], [0.06, 0.7]);
      blot(rgb('8d5a5e'), [-0.62, 0.16], [-0.3, 0.2], [-0.22, 0.32], [-0.4, 0.3]);
      blot(rgb('6f7a58'), [-0.55, 0.05], [-0.2, 0.08], [-0.1, 0.26], [-0.2, 0.28]);
      blot(rgb('8c6a86'), [0.2, 0.08], [0.55, 0.05], [0.2, 0.28], [0.1, 0.26]);
      blot(rgb('4f6b55'), [0.3, 0.2], [0.64, 0.16], [0.42, 0.3], [0.24, 0.32]);
    } else {
      blot(rgb('6d6a5a'), [-0.7, 0.02], [0.7, 0.02], [0.4, 0.3], [-0.4, 0.3]);
      blot(rgb('9a4f3f'), [-0.5, 0.06], [-0.2, 0.06], [-0.16, 0.36], [-0.34, 0.36]);
      blot(rgb('5b7690'), [0.05, 0.06], [0.32, 0.06], [0.24, 0.44], [0.1, 0.44]);
    }
  }
  const w = big ? 0.62 : 0.36;
  if (detail > 0)
    for (const s of [-1, 1]) {
      const a = [u + s * (half - w * 0.2), y + 0.1],
        b = [u, apex - w * 0.5];
      if (detail === 3) beam(out, 'marble', G.P(...a, 0.05), G.P(...b, 0.05), w, w * 0.8, PALE);
      else bar(out, G, a, b, 0.14, w, detail);
      if (detail === 3) crockets(out, G, a, b, big ? 14 : 7, big ? 0.5 : 0.36, -0.1);
    }
}

/** An arcaded frieze of busts. */
function busts(out, a, b, y, Y, n, detail) {
  flat(out, 'marble', G, a, b, y, Y, 0.06, PINK);
  fbox(out, 'marble', G, a, b, y - 0.16, y + 0.06, 0, 0.32, PALE, { bottom: true });
  fbox(out, 'marble', G, a, b, Y - 0.06, Y + 0.14, 0, 0.32, PALE, { bottom: true });
  if (detail < 2) return;
  const step = (b - a) / n;
  for (let i = 0; i <= n; i++) {
    const u = a + step * i;
    flat(out, 'marble', G, Math.max(a, u - 0.09), Math.min(b, u + 0.09), y, Y, 0.2, PALE);
    if (i === n) break;
    if (detail === 3) gablet(out, G, u + step / 2, step * 0.42, Y - (Y - y) * 0.36, Y, 0.18, 1);
    figure(out, 'marble', G.P(u + step / 2, y + 0.06, 0.16), (Y - y) * 0.72, detail === 3 ? 6 : 4, PALE, 0.24);
  }
}

function upperFront(out, detail) {
  const y0 = 17.2;
  mass(out, [-48.3, -5.35, -46.6, 5.35], 16, 29.6);
  for (const s of [-1, 1]) {
    // Side bays: a little open gallery under a mosaic gable.
    const a = s < 0 ? -10.75 : 6.7,
      b = s < 0 ? -6.7 : 10.75,
      c = (a + b) / 2;
    mass(out, [-47.3, a, -46.8, b], 16, 22.8);
    fbox(out, 'marble', G, a, b, 21.2, 22.7, -1.3, 0, WHITE, { bottom: true });
    if (detail > 0) flat(out, 'marble', G, a, b, 21.3, 22.2, 0.05, PINK);
    fbox(out, 'marble', G, a, b, 22.4, 22.8, -1.3, 0.3, PALE, { bottom: true });
    flat(out, 'glass', G, a, b, y0, 21.2, -0.95, VOID);
    if (detail > 0) {
      const n = 5,
        step = (b - a) / n;
      if (detail > 1) fbox(out, 'marble', G, a, b, y0, 18.3, -0.2, 0, PALE);
      for (let i = 0; i <= n; i++) {
        const u = a + step * i;
        if (i > 0 && i < n && detail === 1) flat(out, 'marble', G, u - 0.17, u + 0.17, y0, 21.2, -0.3, PALE);
        if (i > 0 && i < n && detail > 1) column(out, [G.P(u, 0, -0.2)[0], u], detail === 3 ? 0.14 : 0.16, detail > 1 ? 18.3 : y0, 20.5, detail, PALE);
      }
      if (detail > 1) heads(out, G, a, b, 20.4, 21.2, n, { gap: step * 0.12, rise: 0.66, d: -0.12 }, detail);
      if (detail > 1) bands(out, facade([-46.8, 0], [0, -1]), -b, -a, 18, 22.4, { pitch: 0.95, thick: 0.42 });
    }
    mosaicGable(out, c, 2.02, 22.8, 26.6, detail, false);
    if (detail > 0) figure(out, 'marble', G.P(c, 26.4, -0.3), 2, detail === 3 ? 7 : 4, PALE, 0.17);
    // The towers either side of the great window.
    const t = s * 6.05;
    mass(out, [-48.75, t - 0.78, -46.9, t + 0.78], 16, 33.5, 'marble', PALE);
    const T = facade([-48.75, 0], [0, 1]);
    const outer = s > 0 ? facade([-47.8, t + 0.78], [1, 0]) : facade([-47.8, t - 0.78], [-1, 0]);
    if (detail > 0) {
      for (const e of [-0.4, 0.4]) flat(out, 'marble', T, t + e - 0.13, t + e + 0.13, 21.5, 32.4, 0.06, PINK);
      flat(out, 'marble', outer, -0.2, 0.2, 21.5, 32.4, 0.06, PINK);
    }
    if (detail > 1) {
      for (const e of [-0.4, 0.4]) {
        figure(out, 'marble', T.P(t + e, 18, 0.35), 2.2, detail === 3 ? 7 : 4, PALE, 0.17);
        for (const [y, Y] of [
          [21.4, 23.1],
          [27.4, 29],
          [31.9, 33.4],
        ])
          gablet(out, T, t + e, 0.36, y, Y, 0.16, detail === 3 ? 2 : 1);
      }
      fbox(out, 'marble', T, t - 0.85, t + 0.85, 17.4, 18, 0, 0.75, GREY, { bottom: true });
      for (const y of [21.2, 27.2, 29.4, 31.6]) {
        fbox(out, 'marble', T, t - 0.86, t + 0.86, y, y + 0.16, 0, 0.16, PINK, { bottom: true });
        fbox(out, 'marble', outer, -0.95, 0.95, y, y + 0.16, 0, 0.12, PINK, { bottom: true });
      }
    }
    const X = -47.85;
    if (detail > 1)
      for (const [dx, dz] of [
        [-0.7, -0.6],
        [-0.7, 0.6],
        [0.7, -0.6],
        [0.7, 0.6],
      ])
        pinnacle(out, [X + dx, t + dz], 0.17, 33.4, 34, 35.4, 4);
    pinnacle(out, [X, t], 0.62, 33.4, 34.4, 36.9, detail === 3 ? 8 : 4);
    if (detail > 1) figure(out, 'marble', [X, 36.4, t], 1.8, detail === 3 ? 7 : 4, PALE, 0.17);
  }
  // The great window in its square frame of prophets.
  const Y = 23.1,
    r = 3.02;
  const n = pick(detail, 10, 12, 24, 40);
  disc(out, G, 0, Y, r, detail === 3 ? 0.05 : 0.14, n, ROSE, 'glass');
  if (detail > 0) ring(out, G, 0, Y, r * 1.0, r * 1.2, 0.26, n, PALE, detail === 3 ? 0.24 : 0);
  if (detail > 1) {
    ring(out, G, 0, Y, r * 1.2, r * 1.27, 0.14, n, GREY);
    const chord = (o) => Math.sqrt(r * r - o * o);
    for (const o of [-1.8, -0.6, 0.6, 1.8]) {
      const c = chord(o),
        w = detail === 3 ? 0.06 : 0.08;
      flat(out, 'glass', G, o - w, o + w, Y - c, Y + c, 0.2, VOID);
      flat(out, 'glass', G, -c, c, Y + o - w, Y + o + w, 0.21, VOID);
    }
    for (const s of [-1, 1]) {
      flat(out, 'marble', G, s * 4.25 - 0.36, s * 4.25 + 0.36, 20.1, 27, 0.08, PINK);
      flat(out, 'marble', G, s * 5 - 0.3, s * 5 + 0.3, 18.2, 27, 0.07, DARK);
      const m = detail === 3 ? 6 : 3;
      for (let i = 0; i < m; i++) {
        const y = 20.2 + (i * 6.8) / m;
        figure(out, 'marble', G.P(s * 4.25, y + 0.12, 0.12), Math.min(1, 6 / m) * 0.86, detail === 3 ? 6 : 4, PALE, 0.26);
        fbox(out, 'marble', G, s * 4.25 - 0.4, s * 4.25 + 0.4, y - 0.06, y + 0.1, 0, 0.26, PALE, { bottom: true });
      }
      // Saints in the corners of the square.
      for (const [y, h] of [
        [20.2, 1.6],
        [25.6, 1.4],
      ])
        figure(out, 'marble', G.P(s * 3.35, y, 0.2), h, detail === 3 ? 7 : 4, PALE, 0.2);
    }
  }
  busts(out, -5.2, 5.2, 18.1, 19.8, detail === 3 ? 14 : 8, detail);
  busts(out, -5.2, 5.2, 27.1, 28.7, detail === 3 ? 15 : 8, detail);
  fbox(out, 'marble', G, -5.4, 5.4, 28.9, 29.6, -1.4, 0.4, PALE, { bottom: true });
  mosaicGable(out, 0, 5.3, 29.6, 38.4, detail, true);
  if (detail > 0) {
    const B = facade([-47, 0], [0, -1]);
    for (let y = 29.9; y < 37; y += detail === 1 ? 2.4 : 1.2) {
      const h = detail === 1 ? 1 : 0.52,
        w = (Yy) => (5.3 * (38.4 - Yy)) / 8.8;
      quad4(out, 'marble', B.P(-w(y), y, 0.05), B.P(w(y), y, 0.05), B.P(w(y + h), y + h, 0.05), B.P(-w(y + h), y + h, 0.05), DARK);
    }
  }
  // Tommaso Redi's angel at the very top.
  const X = -47.7;
  lathe(out, 'marble', [X, 0], [[38, 0.5, 0.5], [39.1, 0.75, 0.75], [39.12, 0.52, 0.52], [39.9, 0.46, 0.46]], detail > 1 ? 8 : 4, PALE);
  figure(out, 'marble', [X, 39.9, 0], 2.2, detail === 3 ? 8 : 4, PALE, 0.17);
  if (detail > 0)
    for (const s of [-1, 1]) {
      const P = [
        [X + 0.2, 41.2, s * 0.12],
        [X + 0.35, 40.5, s * 0.5],
        [X + 0.4, 41.6, s * 1.05],
        [X + 0.45, 42.7, s * 1.15],
        [X + 0.3, 41.9, s * 0.45],
      ];
      fan(out, 'gold', s > 0 ? P : P.slice().reverse(), VERDIGRIS);
    }
  if (detail > 1) beam(out, 'gold', [X - 0.35, 40.2, -0.3], [X - 0.2, 43.2, -0.75], 0.09, 0.09, VERDIGRIS);
}

// ---------------------------------------------------------------------------------- nave, choir, transepts

const NAVE_PIERS = [-39.1, -31.6, -23.8],
  CHOIR_PIERS = [24.9, 32.4];
const FINS = [24.1, 31.7, 39.4],
  NAVE_FINS = [-39.1, -31.6, -23.8, -15.6];

/** Clasping piers on an aisle wall, banded like the wall and topped by a statue on the south side. */
function piers(out, F, list, low, detail, statues, from = FLOOR + 1.1) {
  for (const u of list) {
    if (detail < 2 || !statues) rib(out, 'marble', F, u - 0.8, u + 0.8, low, EAVE, 0.55, WHITE);
    else fbox(out, 'marble', F, u - 0.8, u + 0.8, low, EAVE + 0.1, 0, 0.55, WHITE);
    if (detail < 2) continue;
    bands(out, { P: (a, y, d) => F.P(a, y, d + 0.55) }, u - 0.8, u + 0.8, from, EAVE - 0.6);
    if (detail === 3)
      for (const s of [-1, 1]) {
        const E = { P: (a, y, d) => F.P(u + s * (0.8 + d), y, s > 0 ? 0.55 - a : a) };
        bands(out, E, 0, 0.55, from, EAVE - 0.6);
      }
    if (statues) {
      fbox(out, 'marble', F, u - 0.42, u + 0.42, EAVE + 0.1, EAVE + 0.55, -0.4, 0.45, GREY);
      figure(out, 'marble', F.P(u, EAVE + 0.55, 0.02), 1.9, detail === 3 ? 7 : 4, PALE, 0.17);
    }
  }
}

/** A stretch of aisle wall: bands, sill course, diaper course and cornice, windows centred on `lights`. */
function aisle(out, F, a, b, lights, detail, { low = FLOOR + 1.1, south = true } = {}) {
  const coarse = detail < 2;
  bands(out, F, a, b, low, EAVE - 0.6, coarse ? { pitch: 3.4, thick: 0.75, d: 0.06 } : {});
  if (detail > 0) {
    course(out, 'marble', F, a, b, EAVE - 0.5, EAVE + 0.08, 0.32, PALE, detail);
    if (detail > 1) {
      fbox(out, 'marble', F, a, b, 8.75, 9.02, 0, 0.18, rgb('d9b9a4'), { bottom: true });
      flat(out, 'marble', F, a, b, 13.5, 13.95, 0.08, SHADE);
    }
  }
  for (const u of lights) lancet(out, F, u, 9.4, 0.86, 13.6, detail, { top: south ? 17 : 16.8 });
}

function clerestory(out, s, detail) {
  // u runs along the wall; `s` picks the south (+Z) or the north side.
  const F = facade([0, s * 7.2], [s, 0]);
  const run = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
  const zebra = pick(detail, { pitch: 2.9, thick: 1.2 }, { pitch: 2.1, thick: 0.95, d: 0.06 }, { pitch: 1.25, thick: 0.58 }, { pitch: 0.94, thick: 0.42 });
  const thin = pick(detail, { pitch: 2.8, thick: 0.6 }, { pitch: 2.8, thick: 0.6, d: 0.06 }, {}, {});
  bands(out, F, ...run(-46.6, -9), 18, HIGH - 0.7, zebra);
  bands(out, F, ...run(9.5, 40.2), 20.6, HIGH - 0.7, thin);
  course(out, 'marble', F, ...run(-46.6, 40.4), HIGH - 0.5, HIGH + 0.08, 0.35, PALE, detail);
  for (const x of [-43.2, -35.4, -27.7, -19.8, 20.4, 27.9, 35.5])
    if (detail > 0 || x % 1 !== 0) lancet(out, F, s * x, 20.7, 0.95, 23.4, detail, { rise: 1.7 });
  if (s > 0)
    for (const x of NAVE_PIERS) {
      if (detail < 2) rib(out, 'marble', F, x - 0.62, x + 0.62, 18, HIGH, 0.5, WHITE);
      else fbox(out, 'marble', F, x - 0.62, x + 0.62, 18, HIGH + 0.15, 0, 0.5, WHITE);
      if (detail > 1) {
        bands(out, { P: (a, y, d) => F.P(a, y, d + 0.5) }, x - 0.62, x + 0.62, 18, HIGH - 0.7, zebra);
        figure(out, 'marble', F.P(x, HIGH + 0.15, 0.05), 1.9, detail === 3 ? 7 : 4, PALE, 0.17);
      }
    }
  // Brick buttresses leaning on the clerestory with a hollow curve.
  for (const x of s > 0 ? FINS : [...NAVE_FINS, 17, ...FINS]) {
    const n = pick(detail, 1, 1, 3, 6);
    const curve = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      return [5.1 * (1 - t) * (1 - t * 0.55) + 0.7 * t, 19.6 + (HIGH - 20) * Math.pow(t, 0.92)];
    });
    const E = facade([x, s * 7.2], [0, s]);
    for (const d of [-0.75, 0.75])
      for (let i = 0; i < n; i++) {
        const q = [E.P(0, curve[i][1], d), E.P(curve[i][0], curve[i][1], d), E.P(curve[i + 1][0], curve[i + 1][1], d), E.P(0, curve[i + 1][1], d)];
        quad4(out, 'brick', ...(d > 0 ? q : q.reverse()), FIN);
      }
    for (let i = 0; i < n; i++)
      quad4(out, 'brick', E.P(...curve[i], 0.75), E.P(...curve[i], -0.75), E.P(...curve[i + 1], -0.75), E.P(...curve[i + 1], 0.75), rgb('b59672'));
    quad4(out, 'brick', E.P(curve[n][0], curve[n][1], 0.75), E.P(curve[n][0], curve[n][1], -0.75), E.P(0, curve[n][1], -0.75), E.P(0, curve[n][1], 0.75), FIN);
    quad4(out, 'brick', E.P(curve[0][0], 17.6, 0.75), E.P(curve[0][0], 17.6, -0.75), E.P(...curve[0], -0.75), E.P(...curve[0], 0.75), FIN);
    for (const d of [-0.75, 0.75]) {
      const q = [E.P(0, 17.6, d), E.P(curve[0][0], 17.6, d), E.P(...curve[0], d), E.P(0, curve[0][1], d)];
      quad4(out, 'brick', ...(d > 0 ? q : q.reverse()), FIN);
    }
  }
}

/** Foot of the north transept's walls, under the lowest ground beside them. */
const NORTH_FOOT = -8.6;

function church(out, detail) {
  // Masses: aisles, choir on its deep base, transepts, the campanile's foot.
  mass(out, [-46.6, -14, 14, 14], -1.2, EAVE);
  mass(out, [13.5, -14, 41.6, 14], PIAZZA - 1.6, EAVE);
  mass(out, [-46.6, -7.2, 40.8, 7.2], EAVE, HIGH);
  mass(out, [-7, 13, 19.6, 27.2], -1.2, EAVE);
  // The hill falls away under the north transept: its base goes on down to the street.
  mass(out, [-10.9, -27, 17.2, -13], NORTH_FOOT, EAVE);
  mass(out, [-17.4, 13, -6.5, 21.5], -1.2, EAVE);
  for (const s of [-1, 1]) {
    // Lean-to roofs over the aisles, closed at both ends.
    const z = s * 14.45,
      q = [
        [-46.9, EAVE + 0.05, z],
        [41.9, EAVE + 0.05, z],
        [41.9, LEAN, s * 7.1],
        [-46.9, LEAN, s * 7.1],
      ];
    quad4(out, 'tile', ...(s > 0 ? q : q.slice().reverse()), TILE);
    for (const [x, e] of [
      [-46.9, -1],
      [41.9, 1],
    ]) {
      const p = [
        [x, EAVE - 0.05, s * 7.1],
        [x, EAVE - 0.05, z],
        [x, EAVE + 0.05, z],
        [x, LEAN, s * 7.1],
      ];
      quad4(out, 'brick', ...(e * s > 0 ? p.reverse() : p), BRICK);
    }
    quad4(out, 'tile', ...(s > 0 ? [[-46.9, EAVE - 0.05, z], [-46.9, EAVE - 0.05, s * 13.9], [41.9, EAVE - 0.05, s * 13.9], [41.9, EAVE - 0.05, z]] : [[-46.9, EAVE - 0.05, z], [41.9, EAVE - 0.05, z], [41.9, EAVE - 0.05, s * 13.9], [-46.9, EAVE - 0.05, s * 13.9]]), TILE);
    if (detail > 0) quad4(out, 'tile', ...(s > 0 ? [[-46.9, EAVE - 0.05, z], [41.9, EAVE - 0.05, z], [41.9, EAVE + 0.05, z], [-46.9, EAVE + 0.05, z]] : [[41.9, EAVE - 0.05, z], [-46.9, EAVE - 0.05, z], [-46.9, EAVE + 0.05, z], [41.9, EAVE + 0.05, z]]), TILE);
  }
  gableRoof(out, 'lead', [-46.7, 0], [40.6, 0], 14.4, HIGH, RIDGE, LEAD_ROOF, { overhang: 0.35, endSlot: 'brick', endColor: PLASTER });
  if (detail === 3)
    for (const s of [-1, 1])
      for (let x = -45; x < 40; x += 2.5) {
        if (Math.abs(x) < 11) continue;
        const q = [
          [x, HIGH + 0.02, s * 7.5],
          [x, RIDGE + 0.08, 0],
        ];
        beam(out, 'lead', q[0], q[1], 0.1, 0.12, LEAD_DARK);
      }
  // Transept roofs, hipped toward the ends and dying into the clerestory.
  for (const [x0, x1, z] of [
    [-7.4, 20, 27.6],
    [-11.3, 17.6, -27.4],
  ]) {
    const s = Math.sign(z),
      m = (x0 + x1) / 2,
      top = 21.8,
      hip = z - s * 9;
    const P = (x, y, w) => [x, y, w];
    const face = (...p) => (p.length === 3 ? tri : quad4)(out, 'tile', ...(s > 0 ? p : p.reverse()), TILE);
    face(P(x0, EAVE + 0.06, z), P(x1, EAVE + 0.06, z), P(m, top, hip));
    face(P(x1, EAVE + 0.06, z), P(x1, EAVE + 0.06, s * 7), P(m, top, s * 7), P(m, top, hip));
    face(P(x0, EAVE + 0.06, s * 7), P(x0, EAVE + 0.06, z), P(m, top, hip), P(m, top, s * 7));
    fbox(out, 'marble', s > 0 ? facade([0, z - 0.4], [1, 0]) : facade([0, z + 0.4], [-1, 0]), ...(s > 0 ? [x0 + 0.4, x1 - 0.4] : [-x1 + 0.4, -x0 - 0.4]), EAVE - 0.5, EAVE + 0.06, 0, 0.42, PALE, { bottom: detail > 1 });
    for (const [x, e] of [
      [x0 + 0.4, -1],
      [x1 - 0.4, 1],
    ]) {
      const F = facade([x, 0], [0, -e]);
      const u = [-e * z, -e * s * 13.9].sort((a, b) => a - b);
      fbox(out, 'marble', F, u[0] + (u[0] === -e * z ? 0.4 : 0), u[1] - (u[1] === -e * z ? 0.4 : 0), EAVE - 0.5, EAVE + 0.06, 0, 0.42, PALE, { bottom: true });
    }
  }
  for (const s of [-1, 1]) clerestory(out, s, detail);
  // South and north aisles, choir aisles.
  const S = facade([0, 14], [1, 0]),
    N = facade([0, -14], [-1, 0]);
  aisle(out, S, -46.4, -17.4, [-43.1, -35.4, -27.7, -20.4], detail);
  aisle(out, S, 26.4, 41.6, [28.7, 36.6], detail, { low: PIAZZA + 1 });
  aisle(out, S, 19.6, 26.4, [22.3], detail);
  aisle(out, N, 10.9, 46.4, [43.1, 35.4, 27.7, 19.8, 13.4], detail, { south: false });
  aisle(out, N, -41.6, -17.2, [-22, -28.7, -36.6], detail, { low: PIAZZA + 1, south: false });
  piers(out, S, NAVE_PIERS, -1.2, detail, true);
  piers(out, S, CHOIR_PIERS, PIAZZA - 1.6, detail, true, PIAZZA + 1);
  piers(out, N, NAVE_PIERS.map((x) => -x), -1.2, detail, false);
  piers(out, N, CHOIR_PIERS.map((x) => -x), PIAZZA - 1.6, detail, false, PIAZZA + 1);
  // Transept walls.
  const T = facade([0, 27.2], [1, 0]),
    TN = facade([0, -27], [-1, 0]);
  aisle(out, T, -7, 1, [-3], detail);
  piers(out, T, [-6.2, 0.4], -1.2, detail, true);
  aisle(out, facade([-7, 0], [0, 1]), 21.5, 27.2, [24.3], detail);
  aisle(out, facade([19.6, 0], [0, -1]), -27, -14, [-20.6], detail);
  aisle(out, TN, -17.2, 10.9, [-12, -2, 6.5], detail, { south: false });
  piers(out, TN, [-16.4, -7, 2.2, 10.1], NORTH_FOOT, detail, false);
  aisle(out, facade([-10.9, 0], [0, 1]), -27, -14, [-20], detail, { south: false });
  aisle(out, facade([17.2, 0], [0, -1]), 14, 27, [20], detail, { south: false });
  // The campanile's foot, with the door called del Perdono.
  const C = facade([0, 21.5], [1, 0]),
    CW = facade([-17.4, 0], [0, 1]);
  aisle(out, C, -17.4, -7, [-12.2], detail);
  aisle(out, CW, 14, 21.5, [17.6], detail);
  piers(out, C, [-16.6], -1.2, detail, true);
  if (detail > 0) {
    flat(out, 'door', CW, 17.6 - 1, 17.6 + 1, FLOOR - 0.4, 4.9, 0.12, BRONZE);
    if (detail > 1) {
      fbox(out, 'marble', CW, 16.2, 19, 4.9, 5.4, 0, 0.4, PALE, { bottom: true });
      pane(out, 'marble', CW, arch({ u: 17.6, half: 1.3, low: 5.3, spring: 5.4, round: true }, 4), 0.14, GREY);
      const o = arch({ u: 17.6, half: 1.3, low: 5.3, spring: 5.4, round: true }, 3);
      for (let i = 1; i + 2 < o.length; i++) bar(out, CW, o[i], o[i + 1], 0.16, 0.24, detail);
      for (const e of [-1.15, 1.15]) fbox(out, 'marble', CW, 17.6 + e - 0.15, 17.6 + e + 0.15, FLOOR - 0.4, 4.9, 0, 0.3, PALE);
    }
  }
  // Its low roof.
  quad4(out, 'lead', [-17.8, EAVE + 0.08, 21.9], [-6.9, EAVE + 0.08, 21.9], [-7.2, 19.4, 19], [-15, 19.4, 19], LEAD);
  quad4(out, 'lead', [-17.8, EAVE + 0.08, 13.6], [-17.8, EAVE + 0.08, 21.9], [-15, 19.4, 19], [-15, 19.4, 13.6], LEAD);
}

/** The low block in the angle of choir and transept, over the steps down to Piazza San Giovanni. */
function annex(out, detail) {
  mass(out, [19, 13.5, 26.3, 20.2], PIAZZA, 6.6, 'brick', BRICK);
  const p = [
    [18.9, 6.6, 20.6],
    [26.7, 6.6, 20.6],
    [26.7, 8.2, 13.9],
    [18.9, 8.2, 13.9],
  ];
  quad4(out, 'tile', ...p, TILE);
  tri(out, 'brick', [26.3, 6.55, 20.2], [26.3, 6.55, 13.9], [26.3, 8.15, 13.9], BRICK);
  if (detail > 1) for (const u of [21.4, 24.2]) flat(out, 'glass', facade([0, 20.2], [1, 0]), u - 0.5, u + 0.5, 2.6, 4.4, 0.1, VOID);
}

/** The choir's end: a bare plastered wall with Duccio's round window, never faced. */
function choirEnd(out, detail) {
  const E = facade([41.5, 0], [0, -1]);
  const shape = [
    [-9.4, EAVE - 0.1],
    [9.4, EAVE - 0.1],
    [9.4, 20.6],
    [7.7, HIGH + 0.3],
    [0, RIDGE + 0.5],
    [-7.7, HIGH + 0.3],
    [-9.4, 20.6],
  ];
  fan(out, 'brick', shape.map(([u, y]) => E.P(u, y, 0)), PLASTER);
  fan(out, 'brick', shape.slice().reverse().map(([u, y]) => E.P(u, y, -1)), PLASTER);
  for (let i = 1; i < shape.length; i++) {
    const [a, b] = [shape[i], shape[(i + 1) % shape.length]];
    quad4(out, 'brick', E.P(...a, 0), E.P(...a, -1), E.P(...b, -1), E.P(...b, 0), FIN);
  }
  disc(out, E, 0, 23.3, 2.55, 0.12, pick(detail, 8, 12, 20, 32), GLASS, 'glass');
  if (detail === 0) return;
  ring(out, E, 0, 23.3, 2.5, 2.95, 0.22, pick(detail, 8, 12, 20, 32), PALE, detail === 3 ? 0.22 : 0);
  if (detail > 1)
    for (const o of [-0.9, 0.9]) {
      const c = Math.sqrt(2.5 * 2.5 - 0.81);
      flat(out, 'glass', E, o - 0.07, o + 0.07, 23.3 - c, 23.3 + c, 0.18, VOID);
      flat(out, 'glass', E, -c, c, 23.3 + o - 0.07, 23.3 + o + 0.07, 0.19, VOID);
    }
}

/** The baptistery's front on Piazza San Giovanni. */
function baptistery(out, detail) {
  const E = facade([41.6, 0], [0, -1]);
  const coarse = detail < 2 ? { pitch: 3.4, thick: 0.75, d: 0.06 } : {};
  const doors = [
    [-9.1, 2.55, 1.3, -4.3],
    [0, 2.95, 1.55, -3.9],
    [9.1, 2.55, 1.3, -4.3],
  ];
  const spring = -2.5;
  bands(out, E, -14, 14, 2.9, 7, coarse);
  bands(out, E, -14, 14, 9.6, 16, coarse);
  bands(out, E, -14, 14, PIAZZA + 1, spring - 0.6, {
    ...coarse,
    holes: doors.map(([u, h]) => [u - h, u + h, PIAZZA, 1]),
  });
  for (const [u, half, door, top] of doors) {
    const n = pick(detail, 1, 2, 3, 6),
      orders = pick(detail, 1, 1, 3, 5);
    const outline = (k) => arch({ u, half: half + (door - half) * k, low: PIAZZA, spring, round: true }, n);
    if (detail < 2) {
      pane(out, 'marble', E, outline(0), 0.14, PINK);
      flat(out, 'door', E, u - door, u + door, PIAZZA, top, 0.2, WOOD);
      continue;
    }
    // The splay is carried on a porch of its own, half a meter proud of the wall.
    const D = 1.5;
    pierced(out, 'marble', E, [u - half - 0.35, u + half + 0.35], [PIAZZA, 1.4], outline(0), D, WHITE);
    for (const s of [-1, 1]) {
      const q = [E.P(u + s * (half + 0.35), PIAZZA - 1, 0), E.P(u + s * (half + 0.35), PIAZZA - 1, D), E.P(u + s * (half + 0.35), 1.4, D), E.P(u + s * (half + 0.35), 1.4, 0)];
      quad4(out, 'marble', ...(s > 0 ? q.reverse() : q), WHITE);
    }
    quad4(out, 'marble', E.P(u - half - 0.35, 1.4, D), E.P(u + half + 0.35, 1.4, D), E.P(u + half + 0.35, 1.4, 0), E.P(u - half - 0.35, 1.4, 0), GREY);
    for (let i = 0; i < orders; i++) {
      const a = outline(i / orders),
        m = outline((i + 0.55) / orders),
        b = outline((i + 1) / orders);
      const dA = D - ((D - 0.15) * i) / orders,
        dB = D - ((D - 0.15) * (i + 1)) / orders;
      reveal(out, 'marble', E, a, m, dA, dA - 0.05, i % 2 ? PINK : PALE);
      reveal(out, 'marble', E, m, b, dA - 0.05, dB, i % 2 ? GREY : PINK);
      const h = half + (door - half) * ((i + 0.6) / orders);
      for (const s of [-1, 1]) {
        const [x, , z] = E.P(u + s * h, 0, dA - 0.03);
        column(out, [x, z], 0.14, PIAZZA, spring - 0.7, detail, i % 2 ? PALE : PINK);
      }
    }
    for (const s of [-1, 1]) {
      const p = [E.P(u + s * (half - 0.1), spring - 0.75, D + 0.16), E.P(u + s * (door - 0.1), spring - 0.75, 0.3)];
      const q = p.map(([x, , z]) => [x, spring, z]);
      quad4(out, 'marble', ...(s < 0 ? [p[0], p[1], q[1], q[0]] : [p[1], p[0], q[0], q[1]]), PALE);
    }
    const back = outline(1);
    pane(out, 'glass', E, back.slice(1, -1), 0.2, VOID);
    flat(out, 'marble', E, u - door, u + door, top, spring, 0.16, PALE);
    flat(out, 'door', E, u - door, u + door, PIAZZA, top, 0.18, WOOD);
    fbox(out, 'marble', E, u - door - 0.1, u + door + 0.1, top, top + 0.3, 0.1, 0.44, PALE, { bottom: true });
    // Black and white voussoirs round the lunette.
    if (detail === 3)
      for (let k = 0; k < 9; k++) {
        const P = (r, t) => E.P(u + r * Math.cos(t), spring + r * Math.sin(t), 0.26);
        const a = (Math.PI * k) / 9,
          b = (Math.PI * (k + 1)) / 9;
        quad4(out, 'marble', P(door * 0.72, a), P(door, a), P(door, b), P(door * 0.72, b), k % 2 ? PALE : DARK);
      }
    // String and gable.
    const F2 = { P: (a, y, d) => E.P(a, y, d + D) };
    if (u === 0) {
      gablet(out, F2, 0, half + 0.4, 0.46, 5.9, 0.1, detail, { fill: WHITE });
      const g = E.P(0, 0, D - 0.4);
      for (const s of [-1, 1]) {
        const q = [E.P(s * (half + 0.4), 0.46, D + 0.1), E.P(s * (half + 0.4), 0.46, 0), E.P(0, 5.9, 0), E.P(0, 5.9, D + 0.1)];
        quad4(out, 'marble', ...(s > 0 ? q : q.reverse()), GREY);
      }
      disc(out, F2, 0, 2.7, 0.85, 0.18, 10, PINK);
      figure(out, 'marble', [g[0] + 0.3, 5.8, g[2]], 1.4, detail === 3 ? 7 : 4, PALE, 0.18);
    }
  }
  course(out, 'marble', E, -14, 14, 1.5, 2.2, 0.5, PALE, detail);
  course(out, 'marble', E, -14, 14, 8.6, 9.1, 0.4, PALE, detail);
  // Hanging arcade under the upper storey.
  if (detail > 1) {
    const n = 30;
    for (let i = 0; i < n; i++) {
      const u = -13.5 + (27 * (i + 0.5)) / n;
      if (Math.abs(Math.abs(u) - 5.5) < 0.9 || Math.abs(u) > 12.2) continue;
      gablet(out, E, u, 0.42, 7.4, 8.4, 0.16, 1);
      if (detail === 3) {
        pane(out, 'marble', E, arch({ u, half: 0.3, low: 6.9, spring: 7.2, rise: 0.45 }, 2), 0.2, SHADE);
        fbox(out, 'marble', E, u - 0.5, u - 0.34, 6.6, 7.5, 0, 0.26, PALE, { bottom: true });
      }
    }
  }
  // Piers: two inside, two at the corners.
  for (const [u, w] of [
    [-13.1, 1.15],
    [-5.5, 0.85],
    [5.5, 0.85],
    [13.1, 1.15],
  ]) {
    (detail < 2 ? rib(out, 'marble', E, u - w, u + w, PIAZZA - 1.6, EAVE - 0.02, 1, WHITE) : fbox(out, 'marble', E, u - w, u + w, PIAZZA - 1.6, EAVE - 0.2, 0, 1, WHITE));
    const F2 = { P: (a, y, d) => E.P(a, y, d + 1) };
    bands(out, F2, u - w, u + w, PIAZZA + 1, 16, coarse);
    if (Math.abs(u) > 10) {
      const s = Math.sign(u);
      const side = { P: (a, y, d) => E.P(u + s * (w + d), y, s > 0 ? 1 - a : a) };
      bands(out, side, 0, 1, PIAZZA + 1, 16, coarse);
    }
    if (detail > 1) {
      for (const y of [1.5, 8.6]) fbox(out, 'marble', F2, u - w - 0.12, u + w + 0.12, y, y + 0.5, 0, 0.3, PALE, { bottom: true });
      for (const [y, Y] of [
        [-0.6, 1.2],
        [5.6, 8.2],
        [13, 15.6],
      ])
        for (const e of [-0.5, 0.5]) gablet(out, F2, u + e * w, w * 0.48, y + 0.9, Y, 0.14, detail === 3 ? 2 : 1);
    }
  }
  for (const [u, blind] of [
    [-9.2, false],
    [0, true],
    [9.2, false],
  ])
    lancet(out, E, u, 9.3, 0.95, 13, detail, { top: 16.2, blind });
  // Brick where the marble facing stopped, and the tiled eave.
  if (detail > 0) {
    for (const [a, b] of [
      [-12, -6.4],
      [6.4, 12],
    ])
      flat(out, 'brick', E, a, b, 16.4, EAVE, 0.12, BRICK);
    fbox(out, 'tile', E, -14.5, 14.5, EAVE - 0.05, EAVE + 0.2, -0.3, 1.25, TILE, { bottom: true });
  }
}

/** The dome as it reads from a distance: lit strips on a shadowed drum, the shell, the lantern. */
function domeFar(out, detail) {
  const n = pick(detail, 8, 16),
    at = [0, 0];
  const strip = (slot, rings, sides, color, extra) => lathe(out, slot, at, rings.map(([y, q]) => [y, q, q]), sides, color, extra);
  const open = { capTop: false, capBottom: false };
  strip('marble', [[17.8, 12.2], [20.5, 12.2]], 6, WHITE, { rotation: Math.PI / 6 });
  strip('marble', [[20.4, 10.6], [24.6, 10.6]], n, detail ? SHADE : GREY, open);
  strip('marble', [[24.5, 11.2], [26.7, 11.2]], n, WHITE, { capBottom: true });
  strip('brick', [[26.6, 10.8], [28.8, 10.8]], n, rgb('6b4a39'), open);
  if (detail === 1)
    for (let i = 0; i < n; i++) {
      // Two posts to a facet, laid on its face.
      const p = (k) => [Math.cos((k / n) * 2 * Math.PI), Math.sin((k / n) * 2 * Math.PI)];
      const a = p(i + 1),
        b = p(i);
      for (const [q, y, Y] of [
        [10.6, 20.5, 24.5],
        [10.8, 26.7, 28.7],
      ]) {
        const F = facade([a[0] * q, a[1] * q], [b[0] - a[0], b[1] - a[1]]),
          w = Math.hypot(b[0] - a[0], b[1] - a[1]) * q;
        for (const t of [0.25, 0.75]) flat(out, 'marble', F, w * t - 0.42, w * t + 0.42, y, Y, 0.12, PALE);
      }
    }
  strip('lead', [[28.7, 11.45], [29.3, 10.35], [33.9, 9.1], [37.2, 6.4], [38.8, 3]], n, LEAD, {});
  const m = pick(detail, 5, 8);
  strip('marble', [[38.4, 2.9], [39.4, 2.9]], m, PALE, {});
  strip('marble', [[39.3, 2.2], [42.6, 2.2]], m, WHITE, open);
  if (detail === 1)
    for (let k = 0; k < 8; k++) {
      const a = ((k + 0.5) / 8) * 2 * Math.PI,
        c = Math.cos(a) * 2.03,
        s = Math.sin(a) * 2.03;
      flat(out, 'glass', facade([c, s], [s, -c]), -0.45, 0.45, 39.9, 42.3, 0.1, VOID);
    }
  strip('marble', [[42.5, 3], [43.3, 3]], m, PALE, {});
  strip('lead', [[43.2, 3], [44.8, 1.2], [46.9, 0.3]], m, LEAD_DARK, {});
  strip('gold', [[46.8, 0.35], [47.6, 0.7], [50.2, 0.06]], 4, GOLD, {});
}

/** A ridge laid on a curved roof between two points, open underneath. */
function ridge(out, slot, a, b, side, w, h, up, color) {
  const at = (p, k, t) => [p[0] + side[0] * k + up[0] * t, p[1] + up[1] * t, p[2] + side[2] * k + up[2] * t];
  quad4(out, slot, at(b, -w, 0), at(b, 0, h), at(a, 0, h), at(a, -w, 0), color);
  quad4(out, slot, at(a, w, 0), at(a, 0, h), at(b, 0, h), at(b, w, 0), color);
}

/** The dome: two galleries round a twelve-sided drum, the ribbed lead shell and the marble lantern. */
function dome(out, detail) {
  if (detail < 2) return domeFar(out, detail);
  const n = pick(detail, 12, 24, 20, 48);
  const turn = { rotation: Math.PI / 12 };
  lathe(out, 'marble', [0, 0], [[18, 12.3, 12.3], [20.4, 12.3, 12.3], [20.6, 11.4, 11.4]], 6, WHITE, { rotation: Math.PI / 6 });
  lathe(out, 'marble', [0, 0], [[17.8, 9.9, 9.9], [24.8, 9.9, 9.9]], 12, WHITE, { ...turn, capTop: false });
  if (detail > 1)
    for (let i = 0; i < 12; i++) {
      const p = (k) => {
        const a = Math.PI / 12 + (k / 12) * 2 * Math.PI;
        return [9.9 * Math.cos(a), 9.9 * Math.sin(a)];
      };
      const a = p(i + 1),
        b = p(i);
      const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
        w = Math.hypot(b[0] - a[0], b[1] - a[1]);
      bands(out, F, 0, w, 20.7, 24.6, { pitch: detail === 3 ? 0.95 : 1.9, thick: detail === 3 ? 0.42 : 0.8 });
    }
  // Colonnade below, frieze, gallery above, cornice.
  const post = (r, y, Y, count, thick, off = 0) => {
    for (let i = 0; i < count; i++) {
      const a = ((i + off) / count) * 2 * Math.PI;
      column(out, [r * Math.cos(a), r * Math.sin(a)], thick, y, Y, detail, PALE);
    }
  };
  lathe(out, 'marble', [0, 0], detail === 2 ? [[24.5, 9.9, 9.9], [24.6, 11.1, 11.1], [26.7, 11.3, 11.3], [26.7, 9.5, 9.5]] : [[24.5, 9.9, 9.9], [24.6, 11, 11], [25, 11.15, 11.15], [26.3, 11.15, 11.15], [26.5, 11.35, 11.35], [26.7, 11.35, 11.35], [26.7, 9.5, 9.5]], n, WHITE, { capTop: false });
  if (detail > 0) lathe(out, 'marble', [0, 0], [[25.2, 11.34, 11.34], [26.1, 11.34, 11.34]], n, SHADE, { capTop: false });
  lathe(out, 'brick', [0, 0], [[26.6, 9.6, 9.6], [29, 9.6, 9.6]], pick(detail, 12, 12, 24, 24), rgb('6b4a39'), { capTop: false });
  {
    const count = pick(detail, 0, 0, 20, 48);
    post(10.75, 20.6, 24.6, count, pick(detail, 0, 0, 0.24, 0.17));
    post(10.95, 26.7, 28.5, pick(detail, 0, 0, 20, 42), pick(detail, 0, 0, 0.24, 0.15), 0.5);
  }
  if (detail > 1) {
    // Small arches between the columns.
    const row = (r, y, Y, count, off) => {
      for (let i = 0; i < count; i++) {
        const at = (k) => {
          const a = ((k + off) / count) * 2 * Math.PI;
          return [r * Math.cos(a), r * Math.sin(a)];
        };
        const a = at(i + 1),
          b = at(i);
        const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
          w = Math.hypot(b[0] - a[0], b[1] - a[1]);
        heads(out, F, 0, w, y, Y, 1, { gap: 0.12, steps: 2, rise: (Y - y) * 0.8 }, detail);
      }
    };
    row(10.9, 23.7, 24.6, detail === 3 ? 48 : 20, 0);
    row(11.1, 28.05, 28.8, detail === 3 ? 42 : 20, 0.5);
    if (detail === 3) lathe(out, 'marble', [0, 0], [[26.7, 11.2, 11.2], [27.2, 11.2, 11.2], [27.2, 11, 11]], n, PALE, { capTop: false });
  }
  lathe(out, 'marble', [0, 0], [[28.6, 9.6, 9.6], [28.7, 11.3, 11.3], [29.05, 11.45, 11.45], [29.1, 10.6, 10.6]], n, PALE, { capTop: false });
  const shell = [[29.05, 11.35, 11.35], [29.5, 10.35, 10.35]];
  const m = pick(detail, 4, 4, 5, 10);
  for (let i = 1; i <= m; i++) {
    const t = (i / m) * 1.27;
    shell.push([29.5 + 9.75 * Math.sin(t), 10.05 * Math.cos(t), 10.05 * Math.cos(t)]);
  }
  lathe(out, 'lead', [0, 0], shell, n, LEAD);
  if (detail > 1) {
    const ribs = detail === 3 ? 24 : 12;
    for (let k = 0; k < ribs; k++) {
      const a = ((k + 0.5) / ribs) * 2 * Math.PI;
      const P = ([y, r]) => [(r + 0.04) * Math.cos(a), y + 0.03, (r + 0.04) * Math.sin(a)];
      const w = k % 2 && detail === 3 ? 0.1 : 0.2;
      const hop = detail === 3 ? 1 + (k % 2) : 1;
      for (let i = 1; i + hop < shell.length; i += hop)
        ridge(out, 'lead', P(shell[i]), P(shell[i + hop]), [-Math.sin(a), 0, Math.cos(a)], w * 0.6, w * 0.7, [Math.cos(a) * 0.7, 0.7, Math.sin(a) * 0.7], k % 2 && detail === 3 ? LEAD_DARK : rgb('8c979f'));
    }
  }
  // Lantern.
  const top = shell.at(-1)[0];
  lathe(out, 'marble', [0, 0], [[top - 0.5, 3.1, 3.1], [top + 0.5, 3.1, 3.1], [top + 0.55, 2.8, 2.8]], pick(detail, 8, 8, 12, 24), PALE);
  lathe(out, 'marble', [0, 0], [[top + 0.4, 2, 2], [43, 2, 2]], pick(detail, 8, 8, 12, 16), WHITE, { capTop: false });
  if (detail > 0)
    for (let k = 0; k < 8; k++) {
      const a = ((k + 0.5) / 8) * 2 * Math.PI,
        c = Math.cos(a),
        s = Math.sin(a);
      const F = facade([2.02 * c, 2.02 * s], [s, -c]);
      pane(out, 'glass', F, arch({ half: 0.45, low: top + 0.8, spring: 42, round: true }, pick(detail, 1, 1, 2, 3)), 0.04, VOID);
      if (detail > 1)
        for (const e of [-0.24, 0.24]) {
          const b = (k / 8) * 2 * Math.PI + (detail === 3 ? e * 0.5 : 0);
          if (detail < 3 && e > 0) continue;
          column(out, [2.42 * Math.cos(b), 2.42 * Math.sin(b)], 0.16, top + 0.55, 42.5, detail, PALE);
        }
    }
  lathe(out, 'marble', [0, 0], [[42.4, 2.1, 2.1], [42.5, 2.7, 2.7], [43.1, 3, 3], [43.3, 3.05, 3.05]], pick(detail, 8, 8, 12, 24), PALE);
  lathe(out, 'lead', [0, 0], [[43.3, 3.1, 3.1], [43.7, 2.3, 2.3], [44.8, 1.2, 1.2], [46, 0.5, 0.5], [46.9, 0.3, 0.3]], pick(detail, 6, 8, 12, 24), LEAD_DARK);
  if (detail < 2) lathe(out, 'gold', [0, 0], [[46.8, 0.3, 0.3], [47.6, 0.65, 0.65], [48.4, 0.2, 0.2], [50.2, 0.06, 0.06]], 5, GOLD);
  else {
    sphere(out, 'gold', [0, 47.6, 0], [0.62, 0.68, 0.62], GOLD, detail === 3 ? 14 : 6, detail === 3 ? 8 : 3);
    beam(out, 'gold', [0, 48.1, 0], [0, 50.4, 0], 0.13, 0.13, GOLD);
    beam(out, 'gold', [0, 49.6, -0.55], [0, 49.6, 0.55], 0.13, 0.13, GOLD);
  }
}

// ---------------------------------------------------------------------------------- campanile

const TOWER = [-11.1, 15.3],
  HALF = 3.8,
  CROWN = 54.8;
const STOREYS = [
  // [string below, window foot, window head, width, lights]
  [25.6, 26, 28.5, 1.1, 1],
  [29.75, 30.3, 33.3, 1.5, 2],
  [34.6, 35.1, 38.2, 2.35, 3],
  [39.6, 40, 43.2, 3.1, 4],
  [44.6, 45, 48.5, 3.7, 5],
  [50.2, 50.8, 54, 3.75, 6],
];

function campanile(out, detail) {
  const [cx, cz] = TOWER,
    h = HALF;
  const faces = [
    facade([cx - h, cz], [0, 1]),
    facade([cx + h, cz], [0, -1]),
    facade([cx, cz + h], [1, 0]),
    facade([cx, cz - h], [-1, 0]),
  ];
  const deep = 0.85;
  if (detail < 2) mass(out, [cx - h, cz - h, cx + h, cz + h], 16.8, CROWN);
  else {
    // A core for the openings to look into, and the shell round it.
    mass(out, [cx - h + deep, cz - h + deep, cx + h - deep, cz + h - deep], 25, CROWN - 0.3, 'glass', VOID);
    quad4(out, 'marble', [cx - h, CROWN, cz + h], [cx + h, CROWN, cz + h], [cx + h, CROWN, cz - h], [cx - h, CROWN, cz - h], GREY);
  }
  const zebra = pick(detail, { pitch: 5, thick: 2.2, d: 0.1 }, { pitch: 1.9, thick: 0.85, d: 0.06 }, { pitch: 1.27, thick: 0.6 }, { pitch: 0.95, thick: 0.44 });
  for (const F of faces) {
    const holes = STOREYS.map(([, a, b, w]) => [-w / 2 - 0.02, w / 2 + 0.02, a, b]);
    bands(out, F, -h, h, 19.7, CROWN - 0.5, { ...zebra, holes: detail > 1 ? holes : [] });
    if (detail < 2) {
      for (const [, a, b, w] of STOREYS.slice(detail === 0 ? 3 : 1)) flat(out, 'glass', F, -w / 2, w / 2, a, b, 0.12, VOID);
      if (detail > 0) for (const [y] of STOREYS) flat(out, 'marble', F, -h, h, y - 0.12, y + 0.12, 0.12, PALE);
      continue;
    }
    // Shell, storey by storey.
    let y = 16.8;
    for (const [string, a, b, w, lights] of STOREYS) {
      flat(out, 'marble', F, -h, h, y, a, 0, WHITE);
      flat(out, 'marble', F, -h, -w / 2, a, b, 0, WHITE);
      flat(out, 'marble', F, w / 2, h, a, b, 0, WHITE);
      y = b;
      // Reveals.
      quad4(out, 'marble', F.P(-w / 2, a, 0), F.P(-w / 2, a, -deep), F.P(-w / 2, b, -deep), F.P(-w / 2, b, 0), GREY);
      quad4(out, 'marble', F.P(w / 2, a, -deep), F.P(w / 2, a, 0), F.P(w / 2, b, 0), F.P(w / 2, b, -deep), GREY);
      quad4(out, 'marble', F.P(-w / 2, a, 0), F.P(w / 2, a, 0), F.P(w / 2, a, -deep), F.P(-w / 2, a, -deep), PALE);
      if (detail === 3) quad4(out, 'marble', F.P(-w / 2, b, -deep), F.P(w / 2, b, -deep), F.P(w / 2, b, 0), F.P(-w / 2, b, 0), GREY);
      const step = w / lights,
        rise = Math.min(0.5, step / 2),
        spring = b - rise - 0.06;
      heads(out, F, -w / 2, w / 2, spring, b, lights, { rise: rise + 0.03, d: -0.12 }, detail);
      for (let i = 1; i < lights; i++) {
        const [x, , z] = F.P(-w / 2 + step * i, 0, -0.32);
        column(out, [x, z], detail === 3 ? 0.11 : 0.12, a, spring + 0.05, detail, PALE);
      }
      if (detail === 2) {
        flat(out, 'marble', F, -h - 0.2, h + 0.2, string - 0.12, string + 0.14, 0.2, PALE);
        quad4(out, 'marble', F.P(-h, string - 0.12, 0), F.P(h, string - 0.12, 0), F.P(h + 0.2, string - 0.12, 0.2), F.P(-h - 0.2, string - 0.12, 0.2), GREY);
        quad4(out, 'marble', F.P(-h - 0.2, string + 0.14, 0.2), F.P(h + 0.2, string + 0.14, 0.2), F.P(h, string + 0.14, 0), F.P(-h, string + 0.14, 0), PALE);
        continue;
      }
      fbox(out, 'marble', F, -h - 0.04, h + 0.04, string - 0.1, string + 0.14, 0, 0.2, PALE, { bottom: true });
      for (let k = 0; k < 14; k++) {
          const u = -h + (2 * h * (k + 0.5)) / 14;
          flat(out, 'marble', F, u - 0.13, u + 0.13, string - 0.36, string - 0.1, 0.1, VOID);
        }
    }
    flat(out, 'marble', F, -h, h, y, CROWN, 0, WHITE);
    fbox(out, 'marble', F, -h - 0.1, h + 0.1, CROWN - 0.25, CROWN + 0.1, -0.2, 0.26, DARK, { bottom: true });
  }
  // Crown: four striped pinnacles round an octagonal spire.
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const x = cx + sx * (h - 0.72),
        z = cz + sz * (h - 0.72),
        w = 0.74;
      mass(out, [x - w, z - w, x + w, z + w], CROWN - 0.1, 58.5);
      const rows = pick(detail, 1, 1, 2, 4);
      if (detail > 0)
        for (const F of [facade([x - w, z], [0, 1]), facade([x + w, z], [0, -1]), facade([x, z + w], [1, 0]), facade([x, z - w], [-1, 0])])
          bands(out, F, -w, w, CROWN + 0.35, 58.4, detail > 2 ? { pitch: 0.95, thick: 0.44 } : { pitch: 1.6, thick: 0.75, d: 0.06 });
      // The pyramids are striped too.
      for (let k = 0; k < rows; k++) {
        const y = 58.5 + (3.5 * k) / rows,
          Y = 58.5 + (3.5 * (k + 1)) / rows,
          r = (v) => 1.1 * (1 - (v - 58.5) / 3.55);
        lathe(out, 'marble', [x, z], [[y, r(y), r(y)], [Y, r(Y), r(Y)]], 4, k % 2 ? SHADE : WHITE, { rotation: Math.PI / 4, capTop: k === rows - 1, capBottom: false });
      }
    }
  // A low drum as wide as the shaft carries a spire that fills the space between the pinnacles.
  const sides = pick(detail, 4, 6, 8, 8),
    foot = 56.2,
    neck = 63,
    wide = pick(detail, 4.9, 4.1, 3.9, 3.9);
  lathe(out, 'marble', [cx, cz], detail < 2 ? [[CROWN - 0.1, wide, wide], [foot, wide, wide]] : [[CROWN - 0.1, wide, wide], [foot - 0.2, wide, wide], [foot - 0.18, wide + 0.12, wide + 0.12], [foot, wide + 0.12, wide + 0.12]], sides, WHITE, { rotation: Math.PI / sides });
  const rows = pick(detail, 1, 1, 5, 7);
  for (let k = 0; k < rows; k++) {
    const y = foot + ((neck - foot) * k) / rows,
      Y = foot + ((neck - foot) * (k + 1)) / rows,
      r = (v) => wide - ((wide - 0.55) * (v - foot)) / (neck - foot);
    lathe(out, 'marble', [cx, cz], [[y, r(y), r(y)], [Y, r(Y), r(Y)]], sides, detail > 1 && k % 2 ? SHADE : GREY, { rotation: Math.PI / sides, capTop: k === rows - 1 });
  }
  if (detail > 1)
    for (let k = 0; k < 8; k++) {
      const a = Math.PI / 8 + (k / 8) * 2 * Math.PI;
      ridge(out, 'marble', [cx + (wide - 0.05) * Math.cos(a), foot, cz + (wide - 0.05) * Math.sin(a)], [cx + 0.5 * Math.cos(a), neck, cz + 0.5 * Math.sin(a)], [-Math.sin(a), 0, Math.cos(a)], 0.15, 0.16, [Math.cos(a), 0.4, Math.sin(a)], PALE);
    }
  lathe(out, 'marble', [cx, cz], detail < 2 ? [[62.8, 0.8, 0.8], [65.9, 0.14, 0.14]] : [[62.8, 0.6, 0.6], [63.2, 1, 1], [63.7, 0.95, 0.95], [64.3, 0.42, 0.42], [65.6, 0.3, 0.3], [65.9, 0.14, 0.14]], pick(detail, 4, 4, 6, 8), PALE);
  if (detail > 0) beam(out, 'gold', [cx, 65.7, cz], [cx, 69.6, cz], 0.12, 0.12, VOID);
  if (detail > 1) {
    beam(out, 'gold', [cx, 69, cz - 0.45], [cx, 69, cz + 0.45], 0.1, 0.1, VOID);
    fbox(out, 'gold', facade([cx, cz], [1, 0]), 0.1, 1.5, 67.2, 67.9, -0.06, 0.06, rgb('c9c9c4'), { bottom: true });
  }
}

// ---------------------------------------------------------------------------------- Duomo Nuovo

const M = facade([1.3, 27.2], [4, 54.6]); // the new nave's north arcade, seen from its unbuilt nave

function newCathedral(out, detail) {
  const A = 24.6,
    B = 57.4,
    top = 20;
  const box = (u0, u1, d0, d1, y, Y, slot, color) => fbox(out, slot, M, u0, u1, y, Y, d0, d1, color);
  const spring = 12.7,
    half = 4.5,
    axes = [5.6, 16.3, 27.1, 38, 48.9];
  const n = pick(detail, 1, 2, 4, 8);
  // The museum fills the last three bays; the first two are an open porch.
  box(21.9, B, -12, -0.9, -1.2, top, 'brick', BRICK);
  box(21.9, A, -17.6, -11.9, -1.2, top, 'brick', BRICK);
  if (detail === 0) {
    box(-0.4, 22, -17.6, 0, -1.2, top, 'brick', BRICK);
    flat(out, 'marble', M, -0.4, 22, -1.2, top, 0.12, FAR);
  } else {
    box(-0.4, 22, -17.6, -16.7, -1.2, top, 'brick', BRICK);
    box(-0.4, 0.3, -17.6, -0.5, -1.2, top, 'marble', WHITE);
    const inner = facade(M.P(0, 0, -16.7).filter((_, i) => i !== 1), M.along);
    bands(out, inner, 0.3, 21.9, 2.4, 18, detail === 1 ? { pitch: 2.8, thick: 0.6, d: 0.06 } : {});
    // The way through to Via di Monna Agnese.
    const back = facade(M.P(0, 0, -17.6).filter((_, i) => i !== 1), [-M.along[0], -M.along[1]]);
    const gate = (u) => arch({ u, half: 1.5, low: 0.3, spring: 3.4, round: true }, n);
    pane(out, 'glass', inner, gate(3.8), 0.14, VOID);
    pane(out, 'glass', back, gate(-3.8), 0.14, VOID);
    // Vault seen through the arches.
    quad4(out, 'marble', M.P(-0.4, 18.6, -0.9), M.P(22, 18.6, -0.9), M.P(22, 18.6, -17), M.P(-0.4, 18.6, -17), GREY);
    quad4(out, 'marble', M.P(-0.4, 0.32, -0.2), M.P(22, 0.32, -0.2), M.P(22, 0.32, -17), M.P(-0.4, 0.32, -17), GREY);
    // The porch floor's edge, down into the square.
    flat(out, 'marble', M, -0.4, 22, -1.2, 0.32, -0.2, GREY);
    if (detail > 1) {
      const R = facade(M.P(21.9, 0, 0).filter((_, i) => i !== 1), [M.normal[0], M.normal[1]]);
      // The museum's door in the porch's end wall, seen facing back to the cathedral.
      flat(out, 'door', R, -8.2, -6.4, 0.3, 4, 0.1, WOOD);
      fbox(out, 'marble', R, -8.6, -6, 4, 4.6, 0, 0.4, PALE, { bottom: true });
    }
  }
  for (const [i, u] of axes.entries()) {
    const hole = arch({ u, half, low: detail === 0 ? 0 : -1.2, spring, round: true }, n);
    const a = i === 0 ? -0.4 : (axes[i - 1] + u) / 2,
      b = i === 4 ? 54.4 : (axes[i + 1] + u) / 2;
    if (detail === 0) {
      if (i < 2) pane(out, 'glass', M, hole, 0.24, SHADE);
      else pane(out, 'brick', M, hole, 0.12, BRICK);
      continue;
    }
    pierced(out, 'marble', M, [a, b], [-1.2, top], hole, 0, WHITE);
    reveal(out, 'marble', M, hole, hole, 0, -0.95, GREY);
    if (i > 1) {
      pane(out, 'brick', M, hole, -0.5, BRICK);
      const F = { P: (p, y, d) => M.P(p, y, d - 0.5) };
      if (detail > 1)
        for (const [y, h] of [
          [3.6, 1.5],
          [8, 1.6],
        ])
          for (const e of [-2.8, 0, 2.8]) {
            const H = e === 0 && y > 5 ? h + 1 : h;
            flat(out, 'glass', F, u + e - 0.42, u + e + 0.42, y, y + H, 0.1, VOID);
          }
      flat(out, 'glass', F, u - 0.45, u + 0.45, 13.6, 15.8, 0.1, VOID);
    } else {
      // Back of the open arches.
      const K = facade(M.P(0, 0, -0.95).filter((_, k) => k !== 1), [-M.along[0], -M.along[1]]);
      pierced(out, 'marble', K, [-b, -a], [-1.2, 18.8], hole.map(([p, q]) => [-p, q]).reverse(), 0, WHITE);
    }
    // Rolls round the arch.
    if (detail > 1)
      for (let k = 1; k + 2 < hole.length; k++) {
        const g = 1.07,
          s = ([p, q]) => [u + (p - u) * g, spring + (q - spring) * g];
        bar(out, M, s(hole[k]), s(hole[k + 1]), 0.1, 0.34, detail, 'marble', PALE);
      }
    // Banding, kept clear of the arch.
    if (detail === 1) continue;
    const o = detail === 2 ? { pitch: 2.8, thick: 0.6 } : {};
    bands(out, M, a, u - half, 1.4, spring - 1.2, o);
    bands(out, M, u + half, b, 1.4, spring - 1.2, o);
  }
  // Half columns between the bays, and the shafts above them.
  if (detail > 0)
    for (const u of [0.4, 10.95, 21.7, 32.55, 43.45, 53.9]) {
      const [x, , z] = M.P(u, 0, 0.1);
      const s = pick(detail, 4, 4, 5, 10);
      if (detail === 1) lathe(out, 'marble', [x, z], [[-1.2, 0.9, 0.9], [12.9, 0.95, 0.95]], 4, PALE);
      else if (detail === 2) lathe(out, 'marble', [x, z], [[-1.2, 0.95, 0.95], [11.6, 0.8, 0.8], [12.9, 1.05, 1.05]], s, PALE);
      else lathe(out, 'marble', [x, z], [[-1.2, 1, 1], [0.6, 1, 1], [0.8, 0.78, 0.78], [11.6, 0.78, 0.78], [12.7, 1.05, 1.05], [12.9, 1.05, 1.05]], s, PALE);
      if (detail > 1) for (let y = 1.8; y < 11; y += detail === 3 ? 1.45 : 2.9) lathe(out, 'marble', [x, z], [[y, detail === 3 ? 0.84 : 0.98, detail === 3 ? 0.84 : 0.98], [y + (detail === 3 ? 0.34 : 0.7), detail === 3 ? 0.84 : 0.98, detail === 3 ? 0.84 : 0.98]], s, DARK, { capTop: false, capBottom: false });
      rib(out, 'marble', M, u - 0.5, u + 0.5, 12.8, top - 0.02, 0.45, PALE);
      if (detail > 2) fbox(out, 'marble', M, u - 0.75, u + 0.75, 16.6, 17.1, 0, 0.62, PALE, { bottom: true });
    }
  fbox(out, 'marble', M, -0.5, 54.4, top - 0.45, top, 0, 0.35, PALE, { bottom: true });
  // Tiled roofs.
  const roof = (u0, u1, d0, d1, y, Y) => {
    const m = (d0 + d1) / 2,
      p = (u, v, d) => M.P(u, v, d);
    quad4(out, 'tile', p(u0, y, d1), p(u1, y, d1), p(u1, Y, m), p(u0, Y, m), TILE);
    quad4(out, 'tile', p(u1, y, d0), p(u0, y, d0), p(u0, Y, m), p(u1, Y, m), TILE);
    quad4(out, 'tile', p(u0, y, d0), p(u1, y, d0), p(u1, y, d1), p(u0, y, d1), TILE);
    tri(out, 'brick', p(u0, y, d0), p(u0, y, d1), p(u0, Y, m), BRICK);
    tri(out, 'brick', p(u1, y, d1), p(u1, y, d0), p(u1, Y, m), BRICK);
  };
  roof(-0.5, A + 0.5, -18.1, 0.7, top + 0.02, 23.4);
  roof(A + 0.4, B + 0.3, -12.5, 0.7, top + 0.02, 22.4);
  if (detail === 1) return facciatone(out, detail);
  if (detail > 1) {
    // Windows on the back of the museum.
    const K = facade(M.P(0, 0, -12).filter((_, k) => k !== 1), [-M.along[0], -M.along[1]]);
    for (let u = 28; u < 56; u += 4.4) for (const y of [4, 9.5, 15]) flat(out, 'glass', K, -u - 0.5, -u + 0.5, y, y + 1.9, 0.1, VOID);
  }
  facciatone(out, detail);
}

/** The west... in truth the south front of the new cathedral: one wall, two great openings, a stair to the top. */
function facciatone(out, detail) {
  const F = facade([5.6, 81.4], [-1, 0]), // faces the old cathedral
    R = facade([-15.8, 85.2], [1, 0]); // and the street
  const n = pick(detail, 1, 2, 4, 8),
    w = 21.4,
    [a, b] = [5.6, 12.8],
    m = (a + b) / 2,
    h = (b - a) / 2,
    top = 34.6,
    deep = 3.8;
  const lower = [a, b, 13.6, 21.4],
    hole = arch({ u: m, half: h, low: 22.9, spring: 28.6, rise: h * 1.15 }, n);
  // Via del Castoro runs through the wall under an arch of its own.
  const street = arch({ u: 17.9, half: 1.9, low: -1.2, spring: 4.2, round: true }, n);
  const flip = (o) => o.map(([u, y]) => [w - u, y]).reverse();
  for (const [K, o, color] of [
    [F, hole, WHITE],
    [R, flip(hole), WHITE],
  ]) {
    const [l, r] = K === F ? [a, b] : [w - b, w - a];
    if (detail === 0) {
      flat(out, 'marble', K, 0, l, -1.2, lower[3], 0, color);
      flat(out, 'marble', K, r, w, -1.2, lower[3], 0, color);
    } else {
      const [gate, blind] = K === F ? [[r, w], [0, l]] : [[0, l], [r, w]];
      pierced(out, 'marble', K, gate, [-1.2, lower[3]], K === F ? street : flip(street), 0, color);
      flat(out, 'marble', K, ...blind, -1.2, lower[3], 0, color);
      if (detail > 1) {
        const g = K === F ? street : flip(street);
        for (let k = 1; k + 2 < g.length; k++) bar(out, K, g[k], g[k + 1], 0.08, 0.3, 2);
      }
    }
    flat(out, 'marble', K, l, r, -1.2, lower[2], 0, color);
    pierced(out, 'marble', K, [0, w], [lower[3], top], o, 0, color);
    const gate = K === F ? 17.9 : w - 17.9;
    const holes = [
      [l, r, lower[2], 40],
      [gate - 1.95, gate + 1.95, -2, 6.2],
    ];
    if (detail > 0) bands(out, K, 0, w, 1.6, 27.6, detail < 2 ? { pitch: 4.2, thick: 1, d: 0.06, holes } : { holes });
    if (detail > 1) {
      // Bare brick where the facing was never laid.
      flat(out, 'brick', K, K === F ? 0 : w - 3.4, K === F ? 3.4 : w, 21.5, top, 0.1, BRICK);
      flat(out, 'brick', K, 0, w, 33.4, top, 0.12, BRICK);
      fbox(out, 'marble', K, l - 0.8, r + 0.8, 12.9, 13.6, 0, 0.9, PALE, { bottom: true });
      fbox(out, 'marble', K, l - 0.5, r + 0.5, 22.3, 22.7, 0, 0.3, PALE, { bottom: true });
      if (detail === 3)
        for (let k = 1; k + 2 < o.length; k++) bar(out, K, o[k], o[k + 1], 0.1, 0.4, detail);
    }
  }
  reveal(out, 'marble', F, hole, hole, 0, -deep, GREY);
  if (detail > 0) reveal(out, 'marble', F, street, street, 0, -deep, GREY);
  quad4(out, 'marble', F.P(a, 22.9, 0), F.P(b, 22.9, 0), F.P(b, 22.9, -deep), F.P(a, 22.9, -deep), PALE);
  quad4(out, 'marble', F.P(a, 13.6, 0), F.P(b, 13.6, 0), F.P(b, 13.6, -deep), F.P(a, 13.6, -deep), PALE);
  quad4(out, 'marble', F.P(a, 13.6, 0), F.P(a, 13.6, -deep), F.P(a, 21.4, -deep), F.P(a, 21.4, 0), GREY);
  quad4(out, 'marble', F.P(b, 13.6, -deep), F.P(b, 13.6, 0), F.P(b, 21.4, 0), F.P(b, 21.4, -deep), GREY);
  quad4(out, 'marble', F.P(a, 21.4, -deep), F.P(b, 21.4, -deep), F.P(b, 21.4, 0), F.P(a, 21.4, 0), GREY);
  for (const [u, s] of [
    [0, 1],
    [w, -1],
  ]) {
    const q = [F.P(u, -1.2, -deep), F.P(u, -1.2, 0), F.P(u, top, 0), F.P(u, top, -deep)];
    quad4(out, 'brick', ...(s > 0 ? q : q.reverse()), BRICK);
  }
  quad4(out, 'brick', F.P(0, top, 0), F.P(w, top, 0), F.P(w, top, -deep), F.P(0, top, -deep), BRICK);
  if (detail < 2) return;
  // Slender shafts in the openings, the balustrade between them, a rail along the top.
  for (const u of [m - h / 3, m + h / 3]) {
    const [x, , z] = F.P(u, 0, -1);
    column(out, [x, z], 0.2, 13.6, 21.4, detail, PALE);
  }
  for (const d of [-0.3, -deep + 0.3]) {
    fbox(out, 'marble', F, a, b, 23.8, 24, d - 0.12, d + 0.12, PALE, { bottom: true });
    for (let k = 0; k < 9; k++) {
      const [x, , z] = F.P(a + ((b - a) * (k + 0.5)) / 9, 0, d);
      column(out, [x, z], 0.09, 22.9, 23.8, 2, PALE);
    }
  }
  for (const d of [-0.2, -deep + 0.2]) fbox(out, 'brick', F, 0, w, top, top + 0.95, d - 0.2, d + 0.2, BRICK);
}

// ---------------------------------------------------------------------------------- levels

/** The skyline level on its own: striped tower, dome, long roof, gabled front, the wall beyond. */
function skyline(out) {
  const M0 = 'marble';
  mass(out, [-60, -18, -18, 25], STEPS_FOOT, 1.3, M0, GREY);
  mass(out, [-46.6, -14, 41.6, 14], -10.8, EAVE, M0, FAR);
  mass(out, [-46.6, -7.2, 41, 7.2], EAVE, HIGH, M0, FARTHER);
  mass(out, [-9.5, -27, 18.5, 27.2], NORTH_FOOT, EAVE, M0, FAR);
  mass(out, [-17.4, 13, -7, 21.5], -1.2, EAVE, M0, FAR);
  for (const s of [-1, 1]) {
    const q = [[-46.6, EAVE, s * 14.3], [41.6, EAVE, s * 14.3], [41.6, LEAN, s * 7.2], [-46.6, LEAN, s * 7.2]];
    quad4(out, 'tile', ...(s > 0 ? q : q.slice().reverse()), TILE);
    const F = facade([0, s * 14], [s, 0]),
      H = facade([0, s * 7.2], [s, 0]);
    for (const x of [-43, -35.4, -27.7, -20.4, 24, 36.6]) flat(out, 'glass', F, s * x - 0.95, s * x + 0.95, 9.4, 15, 0.12, GLASS);
    for (const x of [-43, -35.4, -27.7, 20.4, 28]) flat(out, 'glass', H, s * x - 0.95, s * x + 0.95, 20.9, 24.8, 0.12, GLASS);
    // Hipped transept roofs.
    const z = s * 27.4,
      m = 4.5,
      f = (...p) => (p.length === 3 ? tri : quad4)(out, 'tile', ...(s > 0 ? p : p.reverse()), TILE);
    f([-9.8, EAVE, z], [18.8, EAVE, z], [m, 21.8, s * 18]);
    f([18.8, EAVE, z], [18.8, EAVE, s * 7], [m, 21.8, s * 7], [m, 21.8, s * 18]);
    f([-9.8, EAVE, s * 7], [-9.8, EAVE, z], [m, 21.8, s * 18], [m, 21.8, s * 7]);
    for (const x of FINS.slice(2)) {
      const E = facade([x, s * 7.2], [0, s]);
      for (const d of [-0.7, 0.7]) {
        const p = [E.P(0, 17.6, d), E.P(5, 18.4, d), E.P(0.6, HIGH, d), E.P(0, HIGH, d)];
        quad4(out, 'brick', ...(d > 0 ? p : p.reverse()), FIN);
      }
      quad4(out, 'brick', E.P(5, 18.4, 0.7), E.P(5, 18.4, -0.7), E.P(0.6, HIGH, -0.7), E.P(0.6, HIGH, 0.7), FIN);
    }
  }
  gableRoof(out, 'lead', [-46.6, 0], [41, 0], 14.4, HIGH, RIDGE, LEAD_ROOF, { overhang: 0.3, endSlot: 'brick', endColor: PLASTER });
  const E = facade([41, 0], [0, -1]);
  flat(out, 'brick', E, -7.2, 7.2, 19, HIGH, 0.1, PLASTER);
  disc(out, E, 0, 23.3, 2.6, 0.2, 8, GLASS, 'glass');
  const B = facade([41.6, 0], [0, -1]);
  for (const u of [-9.1, 0, 9.1]) pane(out, 'door', B, arch({ u, half: 2.2, low: -9.5, spring: -2.5, round: true }, 1), 0.14, SHADE);
  for (const u of [-9.1, 9.1]) flat(out, 'glass', B, u - 0.9, u + 0.9, 9.4, 14.4, 0.14, GLASS);
  // West front.
  mass(out, [-50, -14, -46, 14], -1.2, 17.2);
  mass(out, [-48.6, -6.8, -46.6, 6.8], 17.2, 29.4);
  mass(out, [-48.3, -10.8, -46.8, 10.8], 17.2, 22.8);
  for (const [u, h, top] of [[-7, 2.9, 12.3], [0, 3.2, 12.6], [7, 2.9, 12.3]]) {
    pane(out, M0, W, arch({ u, half: h, low: 1.4, spring: top - h, round: true }, 1), 0.12, SHADE);
    tri(out, M0, W.P(u - 3.4, 12.2, 0.2), W.P(u + 3.4, 12.2, 0.2), W.P(u, 17.6, 0.2), PALE);
  }
  mosaicGable(out, 0, 5.3, 29.4, 38.4, 0, true);
  for (const s of [-1, 1]) tri(out, 'gold', G.P(s * 8.7 - 2, 22.8, 0.9), G.P(s * 8.7 + 2, 22.8, 0.9), G.P(s * 8.7, 26.6, 0.9), GOLD);
  disc(out, facade([-48.6, 0], [0, 1]), 0, 23.1, 3.2, 0.12, 10, ROSE, 'glass');
  for (const s of [-1, 1]) {
    mass(out, [-50, s * 12.2 - 1.7, -46.6, s * 12.2 + 1.7], 17.2, 25.6, M0, PALE);
    lathe(out, M0, [-48.3, s * 12.2], [[25.6, 1.9, 1.9], [29.5, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
    lathe(out, M0, [-47.8, s * 6.05], [[29, 1.1, 1.1], [33.6, 1.1, 1.1], [38.2, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
  }
  lathe(out, M0, [-47.6, 0], [[38, 0.5, 0.5], [42.6, 0.2, 0.2]], 4, PALE);
  campanile(out, 0);
  dome(out, 0);
  newCathedral(out, 0);
}

function build(out, detail) {
  steps(out, detail);
  church(out, detail);
  annex(out, detail);
  choirEnd(out, detail);
  baptistery(out, detail);
  lowerFront(out, detail);
  for (const s of [-1, 1]) cornerTower(out, s, detail);
  upperFront(out, detail);
  dome(out, detail);
  campanile(out, detail);
  newCathedral(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), {
    over: ['marble', 'brick', 'tile', 'lead', 'gold', 'door', 'glass'],
  });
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
