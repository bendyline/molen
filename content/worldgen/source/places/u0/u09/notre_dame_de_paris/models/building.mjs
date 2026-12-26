/**
 * Notre-Dame de Paris as reopened in December 2024: the west front with its three portals, gallery
 * of kings, rose, open arcade and two flat-topped towers; the double-aisled nave and choir stepping up
 * to a steep lead roof between flying buttresses; both transept fronts with their great roses; the
 * rounded chevet; Viollet-le-Duc's spire with the copper statues on its valleys; and the sacristy on
 * the river side.
 *
 * Frame (footprint.json): the spire stands at the origin, +X runs to the chevet and +Z to the Seine,
 * so the west front faces -X at x = -70.3. Plan and part heights are the mapped ones; storey heights
 * of the fronts are read from the photographs listed in reference-observations.json, scaled between the
 * mapped levels. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72, metallic: 0.1 },
  spire: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
};

const STONE = rgb('cdbf9f'),
  WARM = rgb('c2b08a'),
  PALE = rgb('dbcfb2'),
  SHADE = rgb('8d8067'),
  DEEP = rgb('4a4336');
const LEAD = rgb('8b949b'),
  LEAD_DARK = rgb('6d767c'),
  SPIRE = rgb('6f777b'),
  COPPER = rgb('6b5b47');
const GLASS = rgb('39424b'),
  LOUVRE = rgb('3b3a38'),
  DOOR = rgb('5a3f2a');
const STAINED = ['45586f', '5c4a5e', '4d5a58', '6a4a45'].map(rgb);

const WEST_X = -70.3;
const W = facade([WEST_X, 0], [0, 1]); // u is z, d runs out to the parvis
const TOWERS = [-13.55, 13.35]; // north, south
const APSE = 42; // centre of the chevet's turn
const NAVE_BAYS = [-49.1, -43, -37, -31.3, -25.6, -20.1, -14.5];
const CHOIR_BAYS = [13.3, 18.1, 24.2, 29.7, 35.4];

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
  flat(out, slot, F, u0, left, y0, y1, d, color);
  flat(out, slot, F, right, u1, y0, y1, d, color);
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
    quad4(
      out,
      slot,
      F.P(...a[i], dA),
      F.P(...b[i], dB),
      F.P(...b[i + 1], dB),
      F.P(...a[i + 1], dA),
      color,
    );
}

/** The outline filled in: glass, a door's darkness, a louvred bay. */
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

/** A window on a wall: a pane, and nearer by its frame, one mullion and an oculus over two lights. */
function light(out, F, u, low, half, spring, detail, { rise = half * 1.3, twin = false } = {}) {
  const steps = pick(detail, 1, 1, 2, 4);
  const o = arch({ u, half, low, spring, rise }, steps);
  pane(out, 'glass', F, o, 0.05, GLASS);
  if (detail < 2) return;
  const wide = arch(
    { u, half: half + 0.28, low: low - 0.1, spring, rise: rise + 0.36 },
    steps,
  );
  for (let i = 0; i + 1 < o.length; i++) {
    quad4(out, 'trim', F.P(...wide[i], 0.2), F.P(...o[i], 0.2), F.P(...o[i + 1], 0.2), F.P(...wide[i + 1], 0.2), PALE);
    if (detail === 3)
      quad4(out, 'trim', F.P(...wide[i], 0), F.P(...wide[i], 0.2), F.P(...wide[i + 1], 0.2), F.P(...wide[i + 1], 0), PALE);
  }
  if (!twin) return;
  if (detail < 3) return flat(out, 'trim', F, u - 0.11, u + 0.11, low, spring - 0.2, 0.15, PALE);
  fbox(out, 'trim', F, u - 0.11, u + 0.11, low, spring - 0.2, 0.05, 0.17, PALE);
  for (const s of [-1, 1]) {
    const p = pointedArch(half * 0.46, half * 0.62, 2).map(([a, y]) => [u + (s * half) / 2 + a, spring - half * 0.75 + y]);
    for (let i = 0; i + 1 < p.length; i++)
      beam(out, 'trim', F.P(...p[i], 0.11), F.P(...p[i + 1], 0.11), 0.16, 0.12, PALE);
  }
  ringOf(out, F, u, spring + half * 0.28, half * 0.4, 0.11, 8, 0.15);
}

/** A bar lying on a wall, drawn as a moulding up close and as a strip from farther off. */
function bar(out, F, a, b, d, width, detail, slot = 'trim', color = PALE) {
  if (detail === 3) {
    beam(out, slot, F.P(...a, d), F.P(...b, d), width, width, color);
    return;
  }
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / length) * (width / 2),
    y = ((b[0] - a[0]) / length) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

function ringOf(out, F, u, y, r, d, n, width, color = PALE) {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, 'trim', at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A rose: glass, its rim, twelve inner and twenty-four outer petals. */
function rose(out, F, u, y, r, d, detail, { inner = 12 } = {}) {
  const n = pick(detail, 8, 12, 24, 48);
  const on = (a, rad) => [u + rad * Math.cos(a), y + rad * Math.sin(a)];
  const at = (a, rad, h) => F.P(...on(a, rad), d + h);
  const turn = (i, of) => (i / of) * 2 * Math.PI + Math.PI / 2;
  fan(out, 'glass', Array.from({ length: n }, (_, i) => at(turn(i, n), r, 0)), GLASS);
  if (detail === 0) return;
  for (let i = 0; i < n; i++) {
    const a = turn(i, n),
      b = turn(i + 1, n);
    quad4(out, 'trim', at(a, r * 0.95, 0.18), at(a, r * 1.08, 0.18), at(b, r * 1.08, 0.18), at(b, r * 0.95, 0.18), PALE);
  }
  const petals = detail === 1 ? inner / 2 : inner;
  const thick = Math.max(0.15, r * 0.03);
  for (let i = 0; i < petals; i++) {
    const a = turn(i, petals),
      step = (2 * Math.PI) / petals;
    if (detail > 1) {
      const c = STAINED[i % STAINED.length];
      for (const [p, q, x, X] of [
        [0.1, 0.9, 0.26, 0.5],
        [0.06, 0.44, 0.62, 0.86],
        [0.56, 0.94, 0.62, 0.86],
      ])
        quad4(out, 'glass', at(a + step * p, r * x, 0.04), at(a + step * p, r * X, 0.04), at(a + step * q, r * X, 0.04), at(a + step * q, r * x, 0.04), p > 0.5 ? STAINED[(i + 1) % 4] : c);
    }
    bar(out, F, on(a, r * 0.17), on(a, r * 0.96), d + 0.12, thick, detail);
    if (detail > 1) {
      bar(out, F, on(a + step / 2, r * 0.6), on(a + step / 2, r * 0.96), d + 0.12, thick, detail);
      bar(out, F, on(a, r * 0.52), on(a + step / 2, r * 0.6), d + 0.12, thick, detail);
      bar(out, F, on(a + step / 2, r * 0.6), on(a + step, r * 0.52), d + 0.12, thick, detail);
    }
  }
  if (detail > 1) ringOf(out, F, u, y, r * 0.17, d + 0.16, 12, thick * 1.3);
}

/** A standing figure, a few facets: head, shoulders, robe. */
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
          [y + h * 0.45, r * 0.85, r * 0.85],
          [y + h * 0.78, r, r],
          [y + h * 0.84, r * 0.38, r * 0.38],
          [y + h * 0.92, r * 0.48, r * 0.48],
          [y + h, r * 0.2, r * 0.2],
        ],
    sides,
    color,
  );
}

/** A tapered stone finial on a square or octagonal shaft. */
function pinnacle(out, [x, z], r, y0, y1, top, sides, color = PALE, slot = 'trim') {
  lathe(
    out,
    slot,
    [x, z],
    [
      [y0, r, r],
      [y1, r, r],
      [y1 + 0.02, r * 1.2, r * 1.2],
      [top, 0.09, 0.09],
    ],
    sides,
    color,
    { rotation: Math.PI / sides },
  );
}

/** A pinnacle that shrinks to a bare pyramid at the district level. */
function cone(out, at, r, y, top, detail) {
  if (detail > 1) pinnacle(out, at, r * 0.8, y, y + 1, top, detail === 3 ? 6 : 4);
  else lathe(out, 'trim', at, [[y, r, r], [top, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
}

/** A parapet along a facade: solid from afar, rail and posts from nearby. */
function parapet(out, F, a, b, y, Y, d, detail, color = PALE) {
  if (detail < 2) {
    fbox(out, 'trim', F, a, b, y, Y, d - 0.3, d, color);
    return;
  }
  const back = detail === 3;
  fbox(out, 'trim', F, a, b, y, y + 0.24, d - 0.34, d + 0.04, color);
  fbox(out, 'trim', F, a, b, Y - 0.22, Y, d - 0.34, d + 0.04, color);
  const n = Math.max(1, Math.round((b - a) / (detail === 3 ? 0.72 : 3)));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.1 + ((b - a - 0.2) * i) / n;
    flat(out, 'trim', F, u - 0.12, u + 0.12, y + 0.24, Y - 0.22, d - 0.04, color);
    if (back)
      quad4(out, 'trim', F.P(u + 0.12, y + 0.24, d - 0.26), F.P(u - 0.12, y + 0.24, d - 0.26), F.P(u - 0.12, Y - 0.22, d - 0.26), F.P(u + 0.12, Y - 0.22, d - 0.26), color);
  }
}

// ---------------------------------------------------------------------------------- west front

function portal(out, [u0, u1], u, half, apex, door, detail) {
  const low = 0.45,
    spring = 5.9,
    top = 16.3,
    steps = pick(detail, 1, 2, 4, 6),
    depth = 3.1;
  const outline = (k) => {
    const h = half + (door - half) * k;
    return arch({ u, half: h, low, spring, rise: (apex - spring) * (h / half) }, steps);
  };
  pierced(out, 'stone', W, [u0, u1], [0, top], outline(0), 0, STONE);
  const orders = pick(detail, 1, 1, 3, 5);
  for (let i = 0; i < orders; i++) {
    const a = outline(i / orders),
      m = outline((i + 0.62) / orders),
      b = outline((i + 1) / orders);
    const dA = (-depth * i) / orders,
      dB = (-depth * (i + 1)) / orders;
    if (detail < 2) reveal(out, 'trim', W, a, b, dA, dB, WARM);
    else {
      reveal(out, 'trim', W, a, m, dA, dA - 0.12, i % 2 ? WARM : PALE);
      reveal(out, 'trim', W, m, b, dA - 0.12, dB, SHADE);
    }
    if (detail < 2) continue;
    // The apostles, saints and kings of the jambs.
    const h = half + (door - half) * ((i + 0.5) / orders);
    for (const s of [-1, 1]) {
      const p = W.P(u + s * h, 2.5, dA - depth / orders / 2 + 0.12);
      figure(out, 'trim', p, 2.9, detail === 3 ? 6 : 4, PALE, 0.13);
      if (detail === 3) {
        const q = W.P(u + s * h, 5.45, dA - depth / orders / 2 + 0.12);
        abox(out, 'trim', [q[0] - 0.36, 5.45, q[2] - 0.36], [q[0] + 0.36, 5.85, q[2] + 0.36], WARM);
      }
    }
  }
  const back = outline(1);
  pane(out, 'trim', W, [[u - door, spring - 0.3], ...back.slice(1, -1), [u + door, spring - 0.3]], -depth, WARM);
  flat(out, 'door', W, u - door, u + door, low, spring - 0.3, -depth, DOOR);
  if (detail < 2) return;
  fbox(out, 'trim', W, u - 0.36, u + 0.36, low, spring - 0.3, -depth, -depth + 0.5, PALE);
  fbox(out, 'trim', W, u - door, u + door, spring - 0.4, spring - 0.1, -depth, -depth + 0.34, PALE);
  fbox(out, 'trim', W, u - door * 0.92, u + door * 0.92, spring + 1.05, spring + 1.28, -depth, -depth + 0.3, PALE);
  if (detail < 3) return;
  figure(out, 'trim', W.P(u, 2.2, -depth + 0.72), 2.9, 6, PALE, 0.13);
  const crowd = Math.round(door * 3.2);
  for (let i = 0; i < crowd; i++)
    figure(out, 'trim', W.P(u + door * 0.86 * ((2 * i + 1) / crowd - 1), spring - 0.1, -depth + 0.18), 1.1, 4, STONE, 0.2);
  for (const [du, h] of [
    [-1.15, 1.9],
    [0, 2.6],
    [1.15, 1.9],
  ])
    figure(out, 'trim', W.P(u + (du * door) / 2.4, spring + 1.28, -depth + 0.2), h, 6, STONE, 0.22);
}

function kings(out, detail) {
  const y = 16.3,
    Y = 20.9,
    a = -21.5,
    b = 20.9;
  fbox(out, 'trim', W, a - 0.3, b + 0.3, y - 0.4, y, -1.2, 0.75, PALE);
  fbox(out, 'trim', W, a - 0.3, b + 0.3, Y - 0.5, Y, -1.2, 0.8, PALE);
  flat(out, 'stone', W, a, b, y, Y - 0.5, -0.55, DEEP);
  const n = detail === 1 ? 10 : 28;
  const step = (b - a) / n;
  if (detail === 1) {
    for (let i = 0; i < n; i++)
      flat(out, 'trim', W, a + step * (i + 0.2), a + step * (i + 0.8), y, Y - 0.9, 0.1, STONE);
    return;
  }
  for (let i = 0; i <= n; i++) {
    const u = a + step * i;
    if (detail === 3) fbox(out, 'trim', W, u - 0.13, u + 0.13, y, Y - 0.5, 0.3, 0.56, PALE);
    else flat(out, 'trim', W, u - 0.13, u + 0.13, y, Y - 0.5, 0.5, PALE);
    if (i === n) break;
    const p = W.P(u + step / 2, y + 0.1, 0.02);
    figure(out, 'trim', p, 3.45, detail === 3 ? 7 : 4, STONE, 0.14);
    if (detail === 3)
      pierced(
        out,
        'trim',
        W,
        [u + 0.13, u + step - 0.13],
        [Y - 1.25, Y - 0.5],
        arch({ u: u + step / 2, half: step / 2 - 0.2, low: Y - 1.25, spring: Y - 1.25, rise: 0.55 }, 2),
        0.45,
        PALE,
      );
  }
}

function roseStorey(out, detail) {
  const y = 20.9,
    Y = 34.7,
    d = -0.9,
    steps = pick(detail, 2, 3, 5, 8);
  // Centre bay: the rose under a round relieving arch.
  const big = arch({ u: -0.25, half: 5.75, low: 22.4, spring: 27, round: true }, steps);
  const small = arch({ u: -0.25, half: 5.2, low: 22.4, spring: 27, round: true }, steps);
  pierced(out, 'stone', W, [-7.9, 7.9], [y, Y], big, d, STONE);
  reveal(out, 'trim', W, big, small, d, d - 1, WARM);
  pane(out, 'stone', W, small, d - 1, STONE);
  rose(out, W, -0.25, 27, 4.8, d - 0.92, detail);
  if (detail > 1) {
    // The Virgin between two angels, standing against the rose; Adam and Eve at the side bays.
    for (const [u, h] of [
      [-0.25, 3.3],
      [-1.7, 2.7],
      [1.2, 2.7],
    ])
      figure(out, 'trim', W.P(u, 22.3, 0.1), h, detail === 3 ? 7 : 4, PALE);
  }
  for (const c of TOWERS) {
    const inner = c < 0 ? [-21.5, -7.9] : [7.9, 20.9];
    const outer = arch({ u: c, half: 4.75, low: 22.4, spring: 27.4, rise: 5.6 }, steps);
    const back = arch({ u: c, half: 4.4, low: 22.4, spring: 27.4, rise: 5.2 }, steps);
    pierced(out, 'stone', W, inner, [y, Y], outer, d, STONE);
    reveal(out, 'trim', W, outer, back, d, d - 0.7, WARM);
    pane(out, 'stone', W, back, d - 0.7, STONE);
    const G = facade([WEST_X - d + 0.7, 0], [0, 1]);
    for (const s of [-1, 1]) {
      light(out, G, c + s * 2.15, 22.4, 1.1, 26.4, detail, { rise: 1.2 });
      if (detail > 1) {
        const a = arch({ u: c + s * 2.15, half: 1.95, low: 22.4, spring: 26.4, rise: 2.1 }, steps),
          b = arch({ u: c + s * 2.15, half: 1.6, low: 22.4, spring: 26.4, rise: 1.75 }, steps);
        reveal(out, 'trim', G, a, b, 0.42, 0.3, PALE);
      }
    }
    rose(out, G, c, 30, 1.5, 0.06, detail === 1 ? 0 : Math.min(detail, 2), { inner: 6 });
  }
  parapet(out, W, -21.5, 20.9, y, 22.3, 0.55, detail);
}

function arcade(out, detail) {
  const y = 35.1,
    Y = 42.6;
  fbox(out, 'trim', W, -22, 21.4, 34.5, y, -2.6, 0.35, PALE, { bottom: true });
  fbox(out, 'trim', W, -22, 21.4, Y, 43.5, -2.6, 0.45, PALE, { bottom: true });
  parapet(out, W, -22, 21.4, 43.5, 44.9, 0.35, detail);
  // The four buttresses close the bays; the open screen runs between them.
  const bays = [
    [-19.3, -8.5],
    [-6.1, 5.9],
    [8.3, 18.9],
  ];
  if (detail === 1) {
    for (const [a, b] of bays)
      for (let k = 1; k < 4; k++) {
        const u = a + ((b - a) * k) / 4;
        flat(out, 'trim', W, u - 0.3, u + 0.3, y, Y, -0.1, PALE);
      }
    return;
  }
  for (const [a, b] of bays) {
    const n = 8,
      step = (b - a) / n;
    for (let k = 0; k <= n; k++) {
      const u = a + step * k;
      for (const d of detail === 3 ? [-0.35, -1.6] : [-0.35]) {
        const [x, , z] = W.P(u, 0, d);
        const r = detail === 1 ? 0.24 : 0.17;
        lathe(
          out,
          'trim',
          [x, z],
          detail === 3
            ? [
                [y, r * 1.5, r * 1.5],
                [y + 0.4, r, r],
                [Y - 2.2, r, r],
                [Y - 1.8, r * 1.6, r * 1.6],
              ]
            : [
                [y, r, r],
                [Y - 1.8, r, r],
              ],
          detail === 3 ? 6 : 4,
          PALE,
          
        );
      }
      if (k === n) break;
      const hole = arch(
        { u: u + step / 2, half: step / 2 - 0.1, low: Y - 1.8, spring: Y - 1.8, rise: 1.15 },
        pick(detail, 1, 1, 2, 3),
      );
      pierced(out, 'trim', W, [u, u + step], [Y - 1.8, Y], hole, -0.2, PALE);
      if (detail < 2) continue;
      const B = facade([WEST_X + 0.55, 0], [0, -1]);
      pierced(
        out,
        'trim',
        B,
        [-u - step, -u],
        [Y - 1.8, Y],
        hole.map(([p, q]) => [-p, q]).reverse(),
        0,
        PALE,
      );
    }
  }
}

function westBlock(out, detail) {
  // Body behind the portals; between the towers it stops at a terrace behind the open arcade.
  const x0 = WEST_X + 3.15;
  abox(out, 'stone', [x0, -1.2, -21.4], [-54, 34.6, 20.9], STONE, { bottom: false });
  for (const c of TOWERS)
    abox(out, 'stone', [-67.2, 34.6, c - 7.2], [-54, 44.9, c + 7.2], STONE, { bottom: false });
  fbox(out, 'stone', W, -21.4, 20.9, -1.2, 0, -3.2, 0, STONE);
  portal(out, [-21.4, -7.4], -13.7, 4.8, 13.6, 2.6, detail);
  portal(out, [-7.4, 7], -0.2, 6.1, 15.4, 2.6, detail);
  portal(out, [7, 20.9], 13.3, 4.75, 14.2, 2.6, detail);
  if (detail > 1) {
    // The Virgin's portal, the northern one, has a gable over its arch.
    for (const s of [-1, 1])
      bar(out, W, [-13.7 + s * 5.6, 9.4], [-13.7, 15.6], 0.14, 0.36, detail);
  }
  kings(out, detail);
  // Ends of the front, and the ledge the set-back storey stands on.
  for (const [u, s] of [
    [-21.4, -1],
    [20.9, 1],
  ]) {
    const A = W.P(u, 0, 0),
      B = W.P(u, 0, -3.2);
    const [p, q] = s < 0 ? [B, A] : [A, B];
    for (const [y, Y, set] of [
      [0, 16.3, 0],
      [16.3, 34.6, 0.9],
    ])
      quad4(out, 'stone', [p[0] + (s > 0 ? set : 0), y, p[2]], [q[0] + (s < 0 ? set : 0), y, q[2]], [q[0] + (s < 0 ? set : 0), Y, q[2]], [p[0] + (s > 0 ? set : 0), Y, p[2]], STONE);
  }
  roseStorey(out, detail);
  arcade(out, detail);
  // Four stepped buttresses.
  for (const [a, b] of [
    [-22.1, -19.3],
    [-8.5, -6.1],
    [5.9, 8.3],
    [18.9, 21.6],
  ]) {
    fbox(out, 'stone', W, a, b, -1.2, 28.8, -1, 0.95, STONE);
    fbox(out, 'stone', W, a + 0.08, b - 0.08, 28.8, 43.5, -2.6, 0.4, STONE, { bottom: true });
    if (detail < 2) continue;
    const m = (a + b) / 2;
    tri(out, 'trim', W.P(a, 28.8, 1), W.P(b, 28.8, 1), W.P(m, 31.4, 0.5), PALE);
    tri(out, 'trim', W.P(b, 28.8, 1), W.P(b, 28.8, 0.4), W.P(m, 31.4, 0.5), PALE);
    tri(out, 'trim', W.P(a, 28.8, 0.4), W.P(a, 28.8, 1), W.P(m, 31.4, 0.5), PALE);
    // Saint Stephen, the Church, the Synagogue and Saint Denis in their niches.
    fbox(out, 'trim', W, a + 0.4, b - 0.4, 5.9, 6.2, 0.95, 1.6, PALE);
    fbox(out, 'trim', W, a + 0.3, b - 0.3, 9.3, 9.9, 0.95, 1.7, PALE);
    figure(out, 'trim', W.P(m, 6.2, 1.3), 2.9, detail === 3 ? 7 : 4, STONE, 0.16);
    if (detail === 3)
      for (const u of [a + 0.35, m, b - 0.35])
        fbox(out, 'trim', W, u - 0.12, u + 0.12, 35.2, 42.4, 0.4, 0.62, PALE);
  }
  // Flank buttresses and the stair turrets between them.
  for (const s of [-1, 1]) {
    const wall = s < 0 ? -21.4 : 20.9;
    for (const [a, b] of [
      [-66.6, -64.9],
      [-56.4, -54.1],
    ]) {
      const z = wall + s * 3.4;
      abox(out, 'stone', [a, -1.2, Math.min(wall, z)], [b, 27, Math.max(wall, z)], STONE, { bottom: false });
      const z2 = wall + s * 1.9;
      abox(out, 'stone', [a + 0.1, 27, Math.min(wall, z2)], [b - 0.1, 41.5, Math.max(wall, z2)], STONE, { bottom: false });
      if (detail > 0) quad4(out, 'trim', ...(s > 0 ? [[a, 27, z], [b, 27, z], [b, 30, z2], [a, 30, z2]] : [[b, 27, z], [a, 27, z], [a, 30, z2], [b, 30, z2]]), PALE);
    }
    if (detail > 0)
      extrude(
        out,
        'stone',
        [
          [-63.3, wall - s * 0.5],
          [-61.6, wall + s * 2.6],
          [-59.4, wall + s * 2.6],
          [-57.8, wall - s * 0.5],
        ],
        -1.2,
        33,
        STONE,
      );
    const side = facade([0, wall], [s, 0]);
    if (detail > 1)
      for (const x of [-60.5])
        for (const [low, spring, h] of [[36, 39.5, 1.1]])
          light(out, side, x * s, low, h, spring, detail);
  }
}

function towers(out, detail) {
  const steps = pick(detail, 1, 1, 3, 5);
  for (const [t, c] of TOWERS.entries()) {
    const x0 = -66.9,
      x1 = -54.1,
      half = 6.4,
      mid = (x0 + x1) / 2;
    const faces = [
      facade([x0, c], [0, 1]),
      facade([x1, c], [0, -1]),
      facade([mid, c + half], [1, 0]),
      facade([mid, c - half], [-1, 0]),
    ];
    for (const F of faces) {
      for (const s of [-1, 1]) {
        const span = s < 0 ? [-half, 0] : [0, half];
        const front = arch({ u: s * 2.35, half: 1.95, low: 45, spring: 57.6, rise: 3.7 }, steps);
        const back = arch({ u: s * 2.35, half: 1.15, low: 45, spring: 57.6, rise: 2.5 }, steps);
        pierced(out, 'stone', F, span, [44.9, 66], front, 0, STONE);
        if (detail === 1) reveal(out, 'trim', F, front, back, 0, -1.3, WARM);
        else {
          const m = arch({ u: s * 2.35, half: 1.55, low: 45, spring: 57.6, rise: 3.1 }, steps);
          reveal(out, 'trim', F, front, m, 0, -0.45, PALE);
          reveal(out, 'trim', F, m, back, -0.45, -1.3, WARM);
        }
        pane(out, 'glass', F, back, -1.3, LOUVRE);
        if (detail > 1) {
          // Sloping louvre boards.
          const n = detail === 3 ? 6 : 3;
          for (let i = 0; i < n; i++) {
            const y = 46.4 + (i * 11.4) / n;
            quad4(out, 'glass', F.P(s * 2.35 - 1.12, y, -0.55), F.P(s * 2.35 + 1.12, y, -0.55), F.P(s * 2.35 + 1.12, y + 1.2, -1.25), F.P(s * 2.35 - 1.12, y + 1.2, -1.25), rgb('55534e'));
          }
          if (detail === 3)
            for (const e of [-2.15, 2.15])
              fbox(out, 'trim', F, s * 2.35 + e - 0.12, s * 2.35 + e + 0.12, 45, 57.6, 0, 0.24, PALE);
        }
      }
      if (detail === 1) {
        fbox(out, 'trim', F, -half - 0.5, half + 0.5, 66, 69, -0.5, 0.5, PALE);
        continue;
      }
      fbox(out, 'trim', F, -half - 0.5, half + 0.5, 66, 67.4, -0.5, 0.55, PALE);
      parapet(out, F, -half - 0.4, half + 0.4, 67.4, 69, 0.5, detail);
      if (detail === 3)
        for (let i = 0; i < 11; i++) {
          const u = -half + (2 * half * (i + 0.5)) / 11;
          fbox(out, 'trim', F, u - 0.2, u + 0.2, 65, 66, 0, 0.45, PALE);
        }
    }
    // Clustered corner buttresses, shedding their mass near the top.
    for (const [x, sx] of [
      [x0, -1],
      [x1, 1],
    ])
      for (const s of [-1, 1]) {
        const z = c + s * half;
        const lo = [Math.min(x - sx * 1.1, x + sx * 0.9), 44.9, Math.min(z - s * 1.1, z + s * 0.9)];
        const hi = [Math.max(x - sx * 1.1, x + sx * 0.9), 61.8, Math.max(z - s * 1.1, z + s * 0.9)];
        abox(out, 'stone', lo, hi, STONE);
        cone(out, [x + sx * 0.35, z + s * 0.35], 0.95, 61.8, 66, detail);
        if (detail === 3) {
          for (const [px, pz] of [
            [x + sx * 0.98, z - s * 0.7],
            [x + sx * 0.98, z + s * 0.6],
            [x - sx * 0.7, z + s * 0.98],
            [x + sx * 0.6, z + s * 0.98],
          ])
            lathe(out, 'trim', [px, pz], [[44.9, 0.2, 0.2], [61.4, 0.2, 0.2], [62.3, 0.05, 0.05]], 5, PALE);
        }
      }
    // Low lead roof and the stair turret.
    lathe(out, 'lead', [mid, c], [[67.3, 8.6, 8.6], [68.9, 0.3, 0.3]], 4, LEAD, { rotation: Math.PI / 4 });
    {
      const q = [x0 + 1.4, c + (t === 0 ? -1 : 1) * 3.6];
      pinnacle(out, q, 1.15, 67.4, 69.7, 72.6, pick(detail, 4, 4, 6, 8), PALE);
    }
  }
}

// ---------------------------------------------------------------------------------- nave and choir

/** The choir's plan: straight walls that turn round the chevet. */
function chevet(x0, half, reach, n) {
  const ring = [[x0, -half]];
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / n;
    ring.push([APSE + reach * Math.cos(a), half * Math.sin(a)]);
  }
  ring.push([x0, half]);
  return ring;
}

/** Walls along an open run of points, facing out (the run goes round the east from north to south). */
function runWall(out, slot, points, y, Y, color) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i + 1], points[i]];
    quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
  }
}

/** The pierced lead crest along a ridge: a low rail with a row of pointed leaves. */
function crest(out, a, b, y, detail) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
    F = facade([a[0] - u[1] * 0.1, a[1] + u[0] * 0.1], u);
  const leaves = detail > 2 ? Math.round(l / 1.1) : 0;
  fbox(out, 'spire', F, 0, l, y - 0.15, y + (leaves ? 0.32 : 0.7), -0.2, 0, SPIRE);
  for (let i = 0; i < leaves; i++) {
    const m = ((i + 0.5) * l) / leaves,
      P = (e, h) => F.P(m + e, y + h, -0.1);
    const q = [P(0, 0.3), P(0.34, 0.62), P(0, 1.12), P(-0.34, 0.62)];
    quad4(out, 'spire', ...q, SPIRE);
    quad4(out, 'spire', ...q.slice().reverse(), SPIRE);
  }
}

/** A roof strip between a low outer run and a high inner run of the same count. */
function runRoof(out, outer, y, inner, Y, color = LEAD) {
  for (let i = 0; i + 1 < outer.length; i++) {
    const [a, b] = [outer[i + 1], outer[i]],
      [c, d] = [inner[i], inner[i + 1]];
    quad4(out, 'lead', [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [d[0], Y, d[1]], color);
  }
}

function runParapet(out, points, y, Y, detail) {
  for (let i = 0; i + 1 < points.length; i++) {
    const a = points[i + 1],
      b = points[i];
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
    parapet(out, F, 0, Math.hypot(b[0] - a[0], b[1] - a[1]), y, Y, 0.35, detail);
  }
}

const LEVELS = { chapels: 10.5, aisle: 12.3, tribune: 19.6, lean: 22.4, eave: 33.2, ridge: 44.6 };

function vessels(out, detail) {
  const n = pick(detail, 4, 6, 10, 10);
  const L = LEVELS;
  // Choir, all the way round.
  const outer = chevet(7, 24, 21.6, n),
    tribune = chevet(7, 14.3, 11.5, n),
    high = chevet(7, 8, 6.4, n);
  runWall(out, 'stone', outer, -1.2, L.chapels, STONE);
  runRoof(out, outer, L.chapels, tribune, L.aisle);
  runWall(out, 'stone', tribune, L.aisle, L.tribune, STONE);
  runRoof(out, tribune, L.tribune, high, L.lean);
  runWall(out, 'stone', high, L.lean, L.eave, STONE);
  // Nave.
  for (const s of [-1, 1]) {
    const run = (z) => (s < 0 ? [[-54.6, -z], [-8, -z]] : [[-8, z], [-54.6, z]]);
    runWall(out, 'stone', run(24), -1.2, L.chapels, STONE);
    runRoof(out, run(24), L.chapels, run(14.3), L.aisle);
    runWall(out, 'stone', run(14.3), L.aisle, L.tribune, STONE);
    runRoof(out, run(14.3), L.tribune, run(8), L.lean);
    runWall(out, 'stone', run(8), L.lean, L.eave, STONE);
    if (detail > 0) {
      runParapet(out, run(8), L.eave, L.eave + 1.1, detail);
      if (detail > 1) runParapet(out, run(24), L.chapels, L.chapels + 1, detail === 2 ? 1 : detail);
    }
  }
  if (detail > 0) {
    runParapet(out, high.slice(1), L.eave, L.eave + 1.1, detail);
    if (detail > 1) runParapet(out, outer, L.chapels, L.chapels + 1, detail === 2 ? 1 : detail);
  }
  // The high roof, hipped round the chevet, with the west gable behind the open arcade.
  const w = 8;
  const ridge = [
    [-53.6, L.ridge, 0],
    [APSE - 0.4, L.ridge, 0],
  ];
  quad4(out, 'lead', [-53.6, L.eave, w], [APSE, L.eave, w], ridge[1], ridge[0], LEAD);
  quad4(out, 'lead', [APSE, L.eave, -w], [-53.6, L.eave, -w], ridge[0], ridge[1], LEAD);
  const hip = chevet(APSE, w, 6.4, n).slice(1, -1);
  for (let i = 0; i + 1 < hip.length; i++)
    tri(out, 'lead', [hip[i + 1][0], L.eave, hip[i + 1][1]], [hip[i][0], L.eave, hip[i][1]], ridge[1], i % 2 ? LEAD : LEAD_DARK);
  tri(out, 'stone', [-53.6, L.eave, -8], [-53.6, L.eave, 8], [-53.6, L.ridge + 0.6, 0], STONE);
  quad4(out, 'stone', [-53.6, 33, -8], [-53.6, 33, 8], [-53.6, L.eave, 8], [-53.6, L.eave, -8], STONE);
  if (detail > 1) {
    // Ridge cresting, and the cross over the chevet.
    crest(out, [-53.4, 0], [-4, 0], L.ridge, detail);
    crest(out, [3.6, 0], [APSE - 0.6, 0], L.ridge, detail);
    for (const s of [-1, 1]) crest(out, [-0.3, 3.8 * s], [-0.3, 22.6 * s], L.ridge, detail);
    fbox(out, 'spire', facade([APSE - 0.6, 0.1], [1, 0]), 0, 0.3, L.ridge, L.ridge + 5, -0.24, 0, SPIRE);
    beam(out, 'spire', [APSE - 0.45, L.ridge + 4, -0.9], [APSE - 0.45, L.ridge + 4, 0.9], 0.22, 0.22, SPIRE);
  }
  // Windows of the three storeys, bay by bay.
  const bays = (edges) => edges.slice(1).map((b, i) => [(edges[i] + b) / 2, b - edges[i]]);
  const straight = [
    ...bays([-54, ...NAVE_BAYS, -8.3]),
    ...bays([9.4, ...CHOIR_BAYS, 41]),
  ];
  for (const s of [-1, 1]) {
    const F = (z) => facade([0, s * z], [s, 0]);
    for (const [x, width] of straight) {
      const u = x * s,
        half = Math.min(1.75, width * 0.33);
      light(out, F(8), u, 23.4, half, 29.4, detail, { twin: true });
      if (detail > 0) light(out, F(14.3), u, 14.2, half * 0.8, 16.6, detail, { twin: detail === 3 });
      if (detail > 0) light(out, F(24), u, 2.6, half * 1.05, 6.6, detail, { twin: true });
      if (detail > 1) {
        // The little gables Viollet-le-Duc gave the chapels.
        const G = F(24);
        for (const e of [-1, 1])
          bar(out, G, [u + e * half * 1.45, 7.4], [u, 11.7], 0.24, 0.26, detail);
      }
    }
  }
  for (const [points, low, half, spring, twin] of [
    [high.slice(1, -1), 23.4, 1.15, 29.4, true],
    [tribune.slice(1, -1), 14.2, 0.95, 16.6, false],
    [outer.slice(1, -1), 2.6, 1.6, 6.6, true],
  ])
    for (let i = 0; i + 1 < points.length; i++) {
      const a = points[i + 1],
        b = points[i];
      const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
        length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (detail === 0 && low < 20) continue;
      light(out, F, length / 2, low, Math.min(half, length * 0.33), spring, detail, { twin });
    }
}

/** One flying buttress: its pier with a gabled or pinnacled head, and the long single arch. */
function flyer(out, [x, z], [dx, dz], inner, pier, reach, choir, detail) {
  const length = Math.hypot(dx, dz);
  const ax = dx / length,
    az = dz / length;
  const F = facade([x, z], [ax, az]); // u runs out from the wall, d across the arch
  const head = choir ? 24.2 : 23.4,
    wide = choir ? 0.8 : 0.95;
  fbox(out, 'stone', F, pier, reach, -1.2, head, -wide, wide, STONE);
  const mid = (pier + reach) / 2;
  if (choir) {
    const [px, , pz] = F.P(mid, 0, 0);
    if (detail < 2) cone(out, [px, pz], 1.1, head, 30, detail);
    else pinnacle(out, [px, pz], 0.75, head, head + 2.2, 30, detail === 3 ? 8 : 4);
    if (detail === 3)
      for (const s of [-1, 1]) {
        const [qx, , qz] = F.P(mid + s * 0.9, 0, 0);
        pinnacle(out, [qx, qz], 0.3, head, head + 1, 27, 4);
      }
  } else {
    const A = (u, y, d) => F.P(u, y, d);
    quad4(out, 'trim', A(pier - 0.2, head, wide + 0.2), A(reach + 0.2, head, wide + 0.2), A(reach + 0.2, 26, 0), A(pier - 0.2, 26, 0), PALE);
    quad4(out, 'trim', A(reach + 0.2, head, -wide - 0.2), A(pier - 0.2, head, -wide - 0.2), A(pier - 0.2, 26, 0), A(reach + 0.2, 26, 0), PALE);
    tri(out, 'trim', A(reach + 0.2, head, wide + 0.2), A(reach + 0.2, head, -wide - 0.2), A(reach + 0.2, 26, 0), PALE);
    tri(out, 'trim', A(pier - 0.2, head, -wide - 0.2), A(pier - 0.2, head, wide + 0.2), A(pier - 0.2, 26, 0), PALE);
  }
  if (detail > 1)
    fbox(out, 'trim', F, pier - 0.15, reach + 0.25, 12.4, 12.8, -wide - 0.15, wide + 0.15, PALE);
  const n = pick(detail, 1, 1, 3, 10),
    t = choir ? 0.33 : 0.4,
    high = choir ? 31 : 30.2,
    foot = choir ? 21.8 : 22.6;
  const top = (k) => high + (foot - high) * k;
  const under = (k) => top(k) - 0.75 - 2.9 * k * k * k - 0.9 * (1 - k) * (1 - k) * (1 - k);
  const at = (k) => inner + (pier - inner) * k;
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    const p = [at(a), at(b)];
    quad4(out, 'trim', F.P(p[0], under(a), t), F.P(p[1], under(b), t), F.P(p[1], top(b), t), F.P(p[0], top(a), t), STONE);
    quad4(out, 'trim', F.P(p[1], under(b), -t), F.P(p[0], under(a), -t), F.P(p[0], top(a), -t), F.P(p[1], top(b), -t), STONE);
    if (detail > 1)
      quad4(out, 'trim', F.P(p[0], under(a), -t), F.P(p[1], under(b), -t), F.P(p[1], under(b), t), F.P(p[0], under(a), t), WARM);
  }
  const lip = t + (detail > 1 ? 0.14 : 0);
  quad4(out, 'trim', F.P(at(0), top(0) + 0.05, lip), F.P(at(1), top(1) + 0.05, lip), F.P(at(1), top(1) + 0.05, -lip), F.P(at(0), top(0) + 0.05, -lip), PALE);
}

function buttresses(out, detail) {
  for (const s of [-1, 1]) {
    for (const x of NAVE_BAYS) flyer(out, [x, s * 8], [0, s], 0, 13.3, 16.8, false, detail);
    for (const x of CHOIR_BAYS) flyer(out, [x, s * 8], [0, s], 0, 14.3, 16.4, true, detail);
  }
  for (const [a, b] of [
    [[42.7, -8], [48.8, -21.9]],
    [[47.1, -4.3], [60.4, -10.7]],
    [[47.9, 2.3], [61.7, 6.9]],
    [[43.8, 6.9], [50.6, 19.6]],
  ]) {
    const d = [b[0] - a[0], b[1] - a[1]],
      reach = Math.hypot(...d);
    flyer(out, a, d, 0, reach - 0.9, reach + 1.2, true, detail);
  }
}

// ---------------------------------------------------------------------------------- transept

function transept(out, detail) {
  const x0 = -8.2,
    x1 = 7.6,
    mid = -0.3,
    half = 7.9;
  abox(out, 'stone', [x0, -1.2, -25], [x1, 33.2, 24.8], STONE, { bottom: false });
  gableRoof(out, 'lead', [mid, -23.6], [mid, 23.4], 15, 33.2, LEVELS.ridge, LEAD, { overhang: 0.2 });
  for (const s of [-1, 1]) {
    const z = s < 0 ? -25 : 24.8;
    const F = facade([mid, z], [s, 0]);
    // Portal with its gable.
    const steps = pick(detail, 1, 1, 3, 6);
    const front = arch({ half: 3.4, low: 0.4, spring: 4.6, rise: 5 }, steps),
      back = arch({ half: 1.9, low: 0.4, spring: 4.6, rise: 3 }, steps);
    if (detail > 0) {
      const G = facade([mid, z + s * 1.5], [s, 0]);
      pierced(out, 'stone', G, [-4.6, 4.6], [-1.2, 10.2], front, 0, STONE);
      reveal(out, 'trim', G, front, back, 0, -1.4, WARM);
      flat(out, 'door', G, -1.9, 1.9, 0.4, 4.6, -1.4, DOOR);
      pane(out, 'trim', G, back.slice(1, -1), -1.4, WARM);
      for (const e of [-4.6, 4.6])
        fbox(out, 'stone', F, Math.min(e, e - Math.sign(e) * 0.1), Math.max(e, e - Math.sign(e) * 0.1), -1.2, 10.2, 0, 1.5, STONE);
      fbox(out, 'trim', F, -4.8, 4.8, 10.2, 10.6, 0, 1.7, PALE);
      tri(out, 'trim', G.P(-4.4, 9.2, 0.25), G.P(4.4, 9.2, 0.25), G.P(0, 14.6, 0.25), PALE);
      tri(out, 'trim', G.P(4.4, 9.2, -0.1), G.P(-4.4, 9.2, -0.1), G.P(0, 14.6, -0.1), WARM);
      for (const e of detail > 1 ? [-1, 1] : []) {
        const [px, , pz] = G.P(e * 5, 0, -0.3);
        pinnacle(out, [px, pz], 0.45, -1.2, 11, 14.8, 4);
      }
    }
    // Glazed arcade, the great rose, the balustrade and the gable with a second rose.
    if (detail > 0) {
      flat(out, 'glass', F, -6.4, 6.4, 14.4, 18.4, 0.05, GLASS);
      const n = detail === 1 ? 4 : 16;
      for (let i = 0; i <= n; i++) {
        const u = -6.4 + (12.8 * i) / n;
        if (detail === 3) fbox(out, 'trim', F, u - 0.12, u + 0.12, 14.4, 18.6, 0, 0.3, PALE);
        else flat(out, 'trim', F, u - 0.14, u + 0.14, 14.4, 18.6, 0.2, PALE);
      }
      fbox(out, 'trim', F, -7.2, 7.2, 13.7, 14.3, 0, 0.6, PALE);
      fbox(out, 'trim', F, -7.2, 7.2, 18.5, 18.9, 0, 0.5, PALE);
    }
    rose(out, F, 0, 25.7, 6.35, 0.1, detail);
    fbox(out, 'trim', F, -half, half, 32.7, 33.2, 0, 0.55, PALE);
    const T = facade([mid, z - s * 0.9], [s, 0]);
    tri(out, 'stone', T.P(-6.4, 33.2, 0), T.P(6.4, 33.2, 0), T.P(0, 45.4, 0), STONE);
    tri(out, 'stone', T.P(6.4, 33.2, -0.7), T.P(-6.4, 33.2, -0.7), T.P(0, 45.4, -0.7), STONE);
    for (const e of [-1, 1])
      beam(out, 'trim', T.P(e * 6.5, 33.1, -0.3), T.P(0, 45.5, -0.3), 1, 0.5, PALE);
    if (detail > 0) {
      parapet(out, F, -6.7, 6.7, 33.2, 34.4, 0.5, detail);
      rose(out, T, 0, 37.2, 2.3, 0.06, detail === 1 ? 0 : Math.min(detail, 2));
      figure(out, 'trim', T.P(0, 45.4, -0.3), 3.2, detail === 3 ? 7 : 4, PALE);
    }
    // Turrets either side.
    for (const e of [-1, 1]) {
      const [px, , pz] = F.P(e * 7.1, 0, -0.5);
      const r = 1.35,
        sides = pick(detail, 4, 4, 6, 8);
      lathe(out, 'stone', [px, pz], [[-1.2, r + 0.3, r + 0.3], [33.4, r + 0.3, r + 0.3]], sides, STONE);
      if (detail > 1) {
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2 + Math.PI / 4;
          fbox(out, 'trim', facade([px + Math.cos(a) * 0.95, pz + Math.sin(a) * 0.95], [1, 0]), -0.2, 0.2, 33.4, 37.6, -0.2, 0.2, PALE);
        }
        if (detail === 3) figure(out, 'trim', [px, 33.5, pz], 3, 5, STONE, 0.16);
      }
      if (detail > 1) pinnacle(out, [px, pz], 1.3, 37.5, 38.2, 46, sides);
      else lathe(out, 'trim', [px, pz], [[33.4, 1.2, 1.2], [38, 1.2, 1.2], [46, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
    }
  }
}

// ---------------------------------------------------------------------------------- spire

function spire(out, detail) {
  const c = [-0.2, -0.25];
  const sides = 8;
  const R = Math.PI / 8;
  const ring = (r, y) => [y, r, r];
  const at = (r, i, half = 0) => {
    const a = R + ((i + half) * 2 * Math.PI) / sides;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  };
  const go = (list, color = SPIRE) =>
    lathe(out, 'spire', c, list, sides, color, { rotation: R });
  go([ring(3.5, 38), ring(3.3, 46.6), ring(3.6, 46.8), ring(3.6, 47.4)]);
  if (detail < 2) {
    go([ring(2.5, 47.4), ring(2.4, 55.4), ring(3, 55.6), ring(3, 56.4)], LEAD_DARK);
    go([ring(2, 56.4), ring(1.95, 64), ring(2.4, 64.2), ring(1.7, 66.5), ring(0.14, 92.5)]);
  } else {
    // Two open stages of eight posts under little gables.
    for (const [y, Y, r, core] of [
      [47.4, 55.4, 2.75, 1.1],
      [56.4, 64, 2.3, 0.9],
    ]) {
      go([ring(core, y), ring(core, Y)], DEEP);
      for (let i = 0; i < sides; i++) {
        const [x, z] = at(r, i),
          [X, Z] = at(r, i + 1);
        lathe(out, 'spire', [x, z], [[y, 0.3, 0.3], [Y + 0.6, 0.24, 0.24], [Y + 3.4, 0.06, 0.06]], detail === 3 ? 5 : 4, SPIRE);
        const F = facade([X, Z], [x - X, z - Z]);
        const w = Math.hypot(x - X, z - Z);
        const hole = arch({ u: w / 2, half: w / 2 - 0.22, low: Y - 1.9, spring: Y - 1.9, rise: 1.4 }, detail === 3 ? 3 : 2);
        pierced(out, 'spire', F, [0, w], [Y - 1.9, Y], hole, 0.1, SPIRE);
        tri(out, 'spire', F.P(0, Y, 0.18), F.P(w, Y, 0.18), F.P(w / 2, Y + 2.2, 0.05), SPIRE);
        fbox(out, 'spire', F, 0.1, w - 0.1, y + 0.9, y + 1.15, 0, 0.18, SPIRE);
      }
      go([ring(r + 0.3, Y - 0.1), ring(r + 0.35, Y + 0.5)]);
    }
    go([ring(1.95, 64.4), ring(1.5, 69), ring(0.16, 92.5)]);
    // Crockets climbing the ribs.
    const rows = detail === 3 ? 16 : 0;
    for (let k = 0; k < rows; k++) {
      const y = 66.5 + (24.5 * k) / rows,
        r = y < 69 ? 1.95 - ((y - 64.4) / 4.6) * 0.45 : 1.5 - ((y - 69) / 23.5) * 1.34;
      for (let i = 0; i < sides; i += detail === 3 ? 1 : 2) {
        const [x, z] = at(r + 0.12, i);
        lathe(out, 'spire', [x, z], [[y, 0.05, 0.05], [y + 0.28, 0.2, 0.2], [y + 0.5, 0.05, 0.05]], 3, SPIRE);
      }
    }
  }
  // Gilded crown, dark iron cross with gilded ends and the new golden rooster.
  const iron = rgb('3d4246'),
    gilt = rgb('d9a441');
  beam(out, 'spire', [c[0], 92, c[1]], [c[0], 95.2, c[1]], 0.18, 0.18, detail > 0 ? iron : gilt);
  if (detail > 0) beam(out, 'spire', [c[0], 93.6, c[1] - 0.8], [c[0], 93.6, c[1] + 0.8], 0.18, 0.18, iron);
  if (detail === 1) fbox(out, 'spire', facade([c[0], c[1] + 0.09], [1, 0]), -0.55, 0.5, 95.2, 96, -0.18, 0, gilt);
  if (detail > 1) {
    const n = detail === 3 ? 8 : 5;
    lathe(out, 'spire', c, [[88.9, 0.3, 0.3], [89.5, 0.62, 0.62], [89.62, 0.66, 0.66]], n, SPIRE, { rotation: R });
    lathe(out, 'spire', c, [[89.62, 0.68, 0.68], [90.02, 0.74, 0.74], [90.06, 0.3, 0.3]], n, gilt, { rotation: R, capBottom: true });
    for (const e of [-0.82, 0, 0.82]) abox(out, 'spire', [c[0] - 0.13, 93.47, c[1] + e - 0.13], [c[0] + 0.13, 93.73, c[1] + e + 0.13], gilt, { bottom: true });
    // The bird looks along the nave: breast, neck and head, beak, and wings and tail swept up like flames.
    lathe(out, 'spire', [c[0] - 0.08, c[1]], [[94.92, 0.05, 0.05], [95.1, 0.24, 0.13], [95.32, 0.31, 0.17], [95.52, 0.2, 0.12], [95.6, 0.08, 0.06]], n, gilt, { capBottom: true });
    beam(out, 'spire', [c[0] - 0.24, 95.3, c[1]], [c[0] - 0.42, 95.78, c[1]], 0.2, 0.2, gilt);
    beam(out, 'spire', [c[0] - 0.36, 95.74, c[1]], [c[0] - 0.62, 95.7, c[1]], 0.1, 0.1, gilt);
    for (const [x, y, z] of [[0.55, 95.97, 0], [0.62, 95.66, 0], [0.24, 95.94, 0.2], [0.24, 95.94, -0.2]])
      beam(out, 'spire', [c[0] + 0.02, 95.24, c[1] + z / 2], [c[0] + x, y, c[1] + z], 0.15, 0.08, gilt);
  }
  if (detail === 0) return;
  // Apostles and evangelists stepping down the four valleys.
  const per = detail === 1 ? 1 : 4;
  for (const [sx, sz] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ])
    for (let i = 0; i < per; i++) {
      const t = 0.4 + (0.5 * i) / Math.max(1, per - 1);
      const x = c[0] + sx * 7.4 * t,
        z = c[1] + sz * 7.4 * t,
        y = LEVELS.ridge - (LEVELS.ridge - LEVELS.eave) * t;
      if (detail > 1)
        abox(out, 'spire', [x - 0.6, y - 1.2, z - 0.6], [x + 0.6, y + 1.3, z + 0.6], LEAD_DARK, { bottom: false });
      figure(out, 'spire', [x, y + 1.3, z], 3.4, detail === 3 ? 8 : 4, COPPER, 0.16);
    }
}

// ---------------------------------------------------------------------------------- sacristy

function sacristy(out, detail) {
  const block = (x0, z0, x1, z1, Y) =>
    abox(out, 'stone', [x0, -1.2, z0], [x1, Y, z1], STONE, { bottom: false });
  if (detail > 0) {
    block(10.5, 23.8, 15.8, 44.7, 6);
    block(30.2, 23.8, 34.5, 36.5, 6);
    block(15.8, 37.5, 25.5, 44.7, 6);
    for (const [a, b, c, d] of [
      [10.3, 23.9, 16, 44.9],
      [30, 23.9, 34.7, 34.6],
      [16, 37.3, 19.6, 44.9],
    ])
      abox(out, 'lead', [a, 6, b], [c, 6.5, d], LEAD);
  }
  block(19.6, 34.4, 39.9, 44.8, 9.4);
  gableRoof(out, 'lead', [19.6, 39.6], [39.9, 39.6], 10.4, 9.4, 14.2, LEAD, { overhang: 0.3, endSlot: 'stone', endColor: STONE });
  block(25, 34.8, 35, 52, 11.2);
  gableRoof(out, 'lead', [30, 34.8], [30, 52], 10, 11.2, 18.2, LEAD, { overhang: 0.3, endSlot: 'stone', endColor: STONE });
  if (detail === 0) return;
  const S = facade([30, 52], [1, 0]);
  light(out, S, 0, 3, 2.3, 7, detail, { twin: true, rise: 3.4 });
  for (const [x, z] of [
    [25, 52],
    [35, 52],
    [39.9, 34.6],
    [39.9, 44.6],
    [10.5, 44.7],
  ]) {
    abox(out, 'stone', [x - 0.8, -1.2, z - 0.7], [x + 0.8, x < 12 ? 6.5 : 10.2, z + 0.8], STONE, { bottom: false });
    if (x > 12 && detail > 1) pinnacle(out, [x, z], 0.5, 10.2, 11.4, 14.6, 4);
  }
  if (detail < 2) return;
  const E = facade([39.9, 39.6], [0, -1]);
  light(out, E, 0, 3, 1.7, 6.2, detail, { twin: true });
  for (const x of [22.3, 37.4]) light(out, facade([x, 44.8], [1, 0]), 0, 3, 1, 6, detail);
  const Q = facade([10.5, 34], [0, 1]);
  for (const u of [-7.5, -4, -0.5, 3, 6.5]) light(out, Q, u, 2.2, 0.95, 3.7, detail);
}

/**
 * The skyline level, drawn on its own: what still reads from kilometers away is the pair of towers
 * with their dark lancets, the spire, the long lead roof with its cross arm and the fringe of flyers.
 */
function skyline(out) {
  const box = (lo, hi, slot = 'stone', color = STONE) => abox(out, slot, lo, hi, color, { bottom: false });
  const dark = (F, u, half, low, spring, rise, d = 0.12) =>
    pane(out, 'glass', F, arch({ u, half, low, spring, rise }, 1), d, LOUVRE);
  box([-70.3, -1.2, -21.4], [-54, 44.9, 20.9]);
  for (const [a, b] of [[-22.1, -19.3], [-8.5, -6.1], [5.9, 8.3], [18.9, 21.6]])
    fbox(out, 'stone', W, a, b, -1.2, 36, -1, 0.9, STONE);
  flat(out, 'trim', W, -19.3, 18.9, 16.6, 20.4, 0.12, SHADE);
  for (const [u, h, top] of [[-13.7, 3.6, 11.5], [-0.2, 4.6, 13], [13.3, 3.6, 11.5]])
    pane(out, 'trim', W, arch({ u, half: h, low: 0, spring: 6, rise: top - 6 }, 1), 0.12, SHADE);
  rose(out, W, -0.25, 27, 4.8, 0.12, 0);
  for (const c of TOWERS) {
    for (const s of [-1, 1]) dark(W, c + s * 2.15, 1.2, 22.4, 26.4, 1.4);
    flat(out, 'glass', W, c - 5, c + 5, 35.4, 41.6, 0.12, LOUVRE);
    box([-67.6, 44.9, c - 7], [-53.4, 66, c + 7]);
    box([-68, 66, c - 7.4], [-53, 69, c + 7.4], 'trim', PALE);
    for (const F of [facade([-67.6, c], [0, 1]), facade([-53.4, c], [0, -1]), facade([-60.5, c + 7], [1, 0]), facade([-60.5, c - 7], [-1, 0])])
      for (const s of [-1, 1]) dark(F, s * 2.35, 1.35, 45.6, 57.6, 3);
  }
  flat(out, 'glass', W, -5.8, 5.6, 35.4, 41.6, 0.12, rgb('9fb0bd'));
  vessels(out, 0);
  for (const s of [-1, 1]) {
    const thin = (x, high, pier, reach, head, top) => {
      const F = facade([x, s * 8], [0, s]);
      const t = 0.5;
      fbox(out, 'stone', F, pier, reach, -1.2, head, -0.8, 0.8, STONE);
      lathe(out, 'trim', [x, s * (8 + (pier + reach) / 2)], [[head, 1.2, 1.2], [top, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
      for (const d of [-t, t]) {
        const p = [F.P(0, high - 1.6, d), F.P(pier, 19.5, d), F.P(pier, 22, d), F.P(0, high, d)];
        quad4(out, 'trim', ...(d > 0 ? p : p.reverse()), STONE);
      }
      quad4(out, 'trim', F.P(0, high, t), F.P(pier, 22, t), F.P(pier, 22, -t), F.P(0, high, -t), PALE);
    };
    for (const x of [-46, -34, -22]) thin(x, 30, 13.3, 16.8, 23.4, 26);
    for (const x of [15.7, 26, 35.4]) thin(x, 31, 14.3, 16.4, 24.2, 30);
  }
  for (const [a, b] of [[[42.7, -8], [48.8, -21.9]], [[47.1, -4.3], [60.4, -10.7]], [[47.9, 2.3], [61.7, 6.9]], [[43.8, 6.9], [50.6, 19.6]]]) {
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
      n = Math.hypot(b[0] - a[0], b[1] - a[1]);
    fbox(out, 'stone', F, n - 0.9, n + 1.2, -1.2, 25, -0.8, 0.8, STONE);
    lathe(out, 'trim', b, [[25, 1.1, 1.1], [30, 0, 0]], 4, PALE);
    quad4(out, 'trim', F.P(0, 31, 0.5), F.P(n, 22, 0.5), F.P(n, 22, -0.5), F.P(0, 31, -0.5), PALE);
    quad4(out, 'trim', F.P(0, 29.4, 0.4), F.P(n, 19.5, 0.4), F.P(n, 22, 0.4), F.P(0, 31, 0.4), STONE);
    quad4(out, 'trim', F.P(n, 19.5, -0.4), F.P(0, 29.4, -0.4), F.P(0, 31, -0.4), F.P(n, 22, -0.4), STONE);
  }
  box([-8.2, -1.2, -25], [7.6, 33.2, 24.8]);
  gableRoof(out, 'lead', [-0.3, -24.6], [-0.3, 24.4], 15, 33.2, LEVELS.ridge, LEAD, { overhang: 0.2, endSlot: 'stone', endColor: STONE });
  for (const s of [-1, 1]) {
    rose(out, facade([-0.3, s < 0 ? -25 : 24.8], [s, 0]), 0, 25.7, 6.2, 0.12, 0);
    for (const x of [-7.4, 6.8])
      lathe(out, 'trim', [x, s * 24.6], [[33, 1.5, 1.5], [46, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
  }
  lathe(out, 'spire', [-0.2, -0.25], [[42, 3.4, 3.4], [47.4, 3.2, 3.2], [47.5, 2.6, 2.6], [64, 2.1, 2.1], [66.5, 1.8, 1.8], [96, 0, 0]], 6, SPIRE);
  sacristy(out, 0);
}

function build(out, detail) {
  // A low step all round, so the walls stand in the paving.
  abox(out, 'stone', [-71.6, -1.2, -22.6], [-53, 0.4, 22.1], WARM, { bottom: false });
  fbox(out, 'stone', W, -21, 20.4, -1.2, 0.42, -3.2, 0.5, WARM);
  westBlock(out, detail);
  towers(out, detail);
  vessels(out, detail);
  buttresses(out, detail);
  transept(out, detail);
  spire(out, detail);
  sacristy(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), {
    over: ['stone', 'lead', 'spire', 'trim', 'door', 'glass'],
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
