import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import controls from './site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.93 },
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.91 },
  ashlar: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.84 },
  blocks: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.84 },
  lime: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.79 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.79 },
  glazing: { slot: 'window', graph: 'window_grid', roughness: 0.64 },
};
const tint = Object.fromEntries(
  Object.entries({
    wall: 'b4483f',
    shaded: '9c3f38',
    stone: 'bfae98',
    pale: 'cdbda7',
    carved: 'b09d86',
    underside: '9b8b78',
    rubble: '9a876c',
    lime: 'e2d5c0',
    soffit: 'd8cab6',
    ochre: 'c0965a',
    wood: '7a4a2c',
    iron: '4b413b',
    roof: '9c6650',
    ridge: '8f5b48',
    fountain: 'd9cdb4',
    water: '8d9a99',
  }).map(([key, value]) => [key, rgb(value)]),
);

const { shell, court, courtCenter, footing, grade } = controls;
const up = [0, 1, 0];
const down = [0, -1, 0];
// Levels in model metres. The first photograph sets the loggia against the lower wall, the second one the three
// portal tiers; the total height is an estimate from the door and the storeys.
const SILL = 6;
const EAVE = 11.1;
const RIM = 11.26;
const RIDGE = 13.9;
const OVERHANG = 0.8;
const GALLERY = 1.9;
const PORCH = 2.7;
const PIER = 0.9;
const LOGGIA = 16.3;
const PORTAL = 20.8;
const GABLE = 2.9;

const lerp = (a, b, t) => a + (b - a) * t;
const mid = (a, b, t = 0.5) => a.map((v, i) => lerp(v, b[i], t));
const lift = ([x, z], y) => [x, y, z];

function face(out, mat, vertices, color, facing) {
  const n = normalFor(vertices[0], vertices[1], vertices[2]);
  const along = n.reduce((sum, v, i) => sum + v * facing[i], 0) >= 0;
  quad(out, mat, vertices, along ? n : n.map((v) => -v), color);
}
function tri(out, mat, vertices, color, facing) {
  const n = normalFor(vertices[0], vertices[1], vertices[2]);
  const along = n.reduce((sum, v, i) => sum + v * facing[i], 0) >= 0;
  out.addTriangle(
    mat,
    'repeating-stone-or-tile',
    vertices,
    along ? n : n.map((v) => -v),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    color,
  );
}

/** A street wall. `s` runs in metres from the street corner, `d` outward from the mapped wall line. */
function street(corner, end) {
  const length = Math.hypot(end[0] - corner[0], end[1] - corner[1]);
  const u = [(end[0] - corner[0]) / length, (end[1] - corner[1]) / length];
  const inward = [courtCenter[0] - corner[0], courtCenter[1] - corner[1]];
  let n = [-u[1], u[0]];
  if (n[0] * inward[0] + n[1] * inward[1] > 0) n = n.map((v) => -v);
  return {
    length,
    u,
    n: [n[0], 0, n[1]],
    back: [-n[0], 0, -n[1]],
    ahead: [u[0], 0, u[1]],
    behind: [-u[0], 0, -u[1]],
    at: (s, y, d = 0) => [corner[0] + u[0] * s + n[0] * d, y, corner[1] + u[1] * s + n[1] * d],
  };
}
const corner = shell[5];
const socabaya = street(corner, shell[6]);
const comercio = street(corner, shell[4]);
const cosine = socabaya.u[0] * comercio.u[0] + socabaya.u[1] * comercio.u[1];
/** The point `d` metres outside (or, negative, inside) both street walls. */
const cornerPoint = (d, y) => {
  const reach = -d / Math.sqrt(1 - cosine * cosine);
  return [
    corner[0] + (socabaya.u[0] + comercio.u[0]) * reach,
    y,
    corner[1] + (socabaya.u[1] + comercio.u[1]) * reach,
  ];
};
const groundAt = (samples, s) => {
  const i = Math.max(
    1,
    samples.findIndex(([at]) => at >= s),
  );
  const [a, b] = [samples[i - 1], samples[i]];
  return lerp(a[1], b[1], (s - a[0]) / (b[0] - a[0]));
};

function pane(out, f, mat, s0, s1, y0, y1, d, color) {
  face(out, mat, [f.at(s0, y0, d), f.at(s1, y0, d), f.at(s1, y1, d), f.at(s0, y1, d)], color, f.n);
}
/** A block standing on the wall: front, ends, top and underside. */
function block(out, f, mat, s0, s1, y0, y1, d, color, from = 0) {
  pane(out, f, mat, s0, s1, y0, y1, d, color);
  for (const [s, facing] of [
    [s0, f.behind],
    [s1, f.ahead],
  ])
    face(out, mat, [f.at(s, y0, from), f.at(s, y0, d), f.at(s, y1, d), f.at(s, y1, from)], color, facing);
  for (const [y, facing] of [
    [y0, down],
    [y1, up],
  ])
    face(out, mat, [f.at(s0, y, from), f.at(s1, y, from), f.at(s1, y, d), f.at(s0, y, d)], color, facing);
}
/** Outline of an arched opening from its left foot over the crown to its right foot. */
function archLine(center, width, spring, rise, n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / n);
    return [center + (width / 2) * Math.cos(a), spring + rise * Math.sin(a)];
  });
}
/** A wall panel with one arched opening and its reveal. */
function archedPanel(out, f, mat, s0, s1, y0, y1, d, color, opening, n, reveal) {
  const { center, width, spring, rise } = opening;
  const [a, b] = [center - width / 2, center + width / 2];
  if (a - s0 > 0.01) pane(out, f, mat, s0, a, y0, y1, d, color);
  if (s1 - b > 0.01) pane(out, f, mat, b, s1, y0, y1, d, color);
  const line = archLine(center, width, spring, rise, n);
  for (let i = 0; i < n; i++) {
    const [[p, py], [q, qy]] = [line[i], line[i + 1]];
    face(out, mat, [f.at(p, py, d), f.at(q, qy, d), f.at(q, y1, d), f.at(p, y1, d)], color, f.n);
    if (reveal)
      face(
        out,
        mat,
        [f.at(p, py, d - reveal), f.at(q, qy, d - reveal), f.at(q, qy, d), f.at(p, py, d)],
        tint.underside,
        [-f.u[0] * (p + q - 2 * center), -1, -f.u[1] * (p + q - 2 * center)],
      );
  }
  if (reveal)
    for (const [s, facing] of [
      [a, f.ahead],
      [b, f.behind],
    ])
      face(
        out,
        mat,
        [f.at(s, y0, d - reveal), f.at(s, y0, d), f.at(s, spring, d), f.at(s, spring, d - reveal)],
        tint.underside,
        facing,
      );
}
/** The leaf or glass inside an arched opening. */
function archedLeaf(out, f, mat, opening, y0, d, color, n) {
  const { center, width, spring, rise } = opening;
  pane(out, f, mat, center - width / 2, center + width / 2, y0, spring, d, color);
  const line = archLine(center, width, spring, rise, n);
  for (let i = 0; i < n; i++)
    tri(out, mat, [f.at(center, spring, d), f.at(...line[i], d), f.at(...line[i + 1], d)], color, f.n);
}

/** White-framed window of the red walls: grille, curved hood, sill and its small bracket. */
function hoodedWindow(out, f, tier, center, y0, width, height) {
  const opening = { center, width, spring: y0 + height, rise: width * 0.2 };
  const n = [2, 3, 4, 6][tier];
  archedLeaf(out, f, 'glazing', opening, y0, 0.05, tint.iron, n);
  const [lo, hi] = [center - width / 2 - 0.16, center + width / 2 + 0.16];
  if (tier < 2) {
    pane(out, f, 'lime', lo, hi, y0 + height + width * 0.14, y0 + height + width * 0.38, 0.12, tint.lime);
  } else {
    const inner = archLine(center, width + 0.32, y0 + height, width * 0.22, n);
    for (let i = 0; i < n; i++) {
      const [[p, py], [q, qy]] = [inner[i], inner[i + 1]];
      const quadAt = (d0, d1, y0, y1) => [f.at(p, py + y0, d0), f.at(q, qy + y0, d0), f.at(q, qy + y1, d1), f.at(p, py + y1, d1)];
      face(out, 'lime', quadAt(0.14, 0.14, 0, 0.24), tint.lime, f.n);
      face(out, 'lime', quadAt(0, 0.14, 0, 0), tint.lime, down);
      face(out, 'lime', quadAt(0, 0.14, 0.24, 0.24), tint.lime, up);
    }
  }
  if (tier === 0) return;
  block(out, f, 'lime', lo, hi, y0 - 0.12, y0, 0.14, tint.lime);
  tri(
    out,
    'lime',
    [f.at(center - 0.32, y0 - 0.12, 0.07), f.at(center + 0.32, y0 - 0.12, 0.07), f.at(center, y0 - 0.55, 0.07)],
    tint.lime,
    f.n,
  );
}

function redWall(out, f, samples, s0, s1, top) {
  const plinth = Math.max(groundAt(samples, s0), groundAt(samples, s1)) + 0.95;
  pane(out, f, 'rubble', s0, s1, footing, plinth, 0, tint.rubble);
  pane(out, f, 'plaster', s0, s1, plinth, top, 0, tint.wall);
}

/** The open porch cut into the street corner behind one square stone pier. */
function porch(out, tier) {
  const [floor, head] = [0.1, 3.7];
  const inner = (y) => {
    const [a, b] = [socabaya.at(PORCH, y), comercio.at(PORCH, y)];
    return [a[0] + b[0] - corner[0], y, a[2] + b[2] - corner[1]];
  };
  const other = new Map([
    [socabaya, comercio],
    [comercio, socabaya],
  ]);
  for (const f of [socabaya, comercio]) {
    const g = other.get(f);
    pane(out, f, 'rubble', 0, PORCH, footing, floor, 0, tint.rubble);
    pane(out, f, 'blocks', 0, PIER, floor, head, 0, tint.stone);
    const back = (s, y) => {
      const p = f.at(s, y);
      return [p[0] + g.u[0] * PIER, y, p[2] + g.u[1] * PIER];
    };
    face(out, 'blocks', [f.at(PIER, floor), back(PIER, floor), back(PIER, head), f.at(PIER, head)], tint.stone, f.ahead);
    face(
      out,
      'plaster',
      [f.at(PORCH, floor), inner(floor), inner(head), f.at(PORCH, head)],
      tint.shaded,
      f.behind,
    );
    block(out, f, 'blocks', 0, PORCH + 0.4, head, 4.35, 0.14, tint.pale);
    pane(out, f, 'blocks', 0, PIER, 4.35, SILL - 0.45, 0, tint.stone);
    pane(out, f, 'plaster', PIER, PORCH, 4.35, SILL - 0.45, 0, tint.wall);
    if (tier > 0) block(out, f, 'blocks', PORCH, PORCH + 0.4, floor, head, 0.06, tint.stone);
  }
  const lid = (y) => [lift(corner, y), socabaya.at(PORCH, y), inner(y), comercio.at(PORCH, y)];
  face(out, 'rubble', lid(floor), tint.rubble, up);
  face(out, 'blocks', lid(head), tint.underside, down);
}

const cells = [
  ...[0, 1, 2].map((i) => 0.7 + 1.95 * i),
  7.3,
  ...[0, 1, 2].map((i) => 9.75 + 1.95 * i),
].map((from, i) => ({ from, to: from + (i === 3 ? 1.7 : 1.95) }));

/** Upper loggia: three arches, one between two piers, and three more, on both streets. */
function loggia(out, tier) {
  const [spring, top] = [SILL + 1.85, SILL + 2.95];
  const n = [3, 5, 8, 12][tier];
  const thick = 0.4;
  for (const f of [socabaya, comercio]) {
    let last = 0;
    for (const { from, to } of cells) {
      const center = (from + to) / 2;
      const width = to - from - 0.4;
      const opening = { center, width, spring, rise: width / 2 };
      if (from - last > 0.01) pane(out, f, 'ashlar', last, from, SILL, top, 0, tint.pale);
      archedPanel(out, f, 'ashlar', from, to, SILL, top, 0, tint.pale, opening, n, tier > 0 ? thick : 0);
      if (tier > 1) {
        // The inner face shows through the arches of the other street.
        const inside = { ...f, n: f.back };
        archedPanel(out, inside, 'ashlar', from, to, SILL, top, -thick, tint.carved, opening, n, 0);
      }
      last = to;
    }
    pane(out, f, 'ashlar', last, LOGGIA, SILL, top, 0, tint.pale);
    pane(out, f, 'ashlar', 0, LOGGIA, top, EAVE, 0, tint.stone);
    block(out, f, 'ashlar', 0, LOGGIA + 0.15, SILL - 0.45, SILL, 0.16, tint.pale);
    if (tier > 0) {
      pane(out, f, 'ashlar', 0, LOGGIA, top + 0.25, top + 1.05, 0.05, tint.carved);
      block(out, f, 'ashlar', 0, LOGGIA + 0.1, top + 1.05, top + 1.3, 0.18, tint.pale);
    }
    if (tier > 1)
      for (const [s, w] of [
        [0.05, 0.6],
        [6.6, 0.65],
        [9.05, 0.65],
        [15.65, 0.6],
      ]) {
        block(out, f, 'ashlar', s, s + w, SILL, spring + 0.1, 0.14, tint.stone);
        block(out, f, 'ashlar', s - 0.05, s + w + 0.05, spring + 0.1, spring + 0.32, 0.2, tint.pale);
      }
    const inner = cornerPoint(-GALLERY, SILL);
    const innerTop = [inner[0], top, inner[2]];
    face(
      out,
      'plaster',
      [inner, f.at(LOGGIA, SILL, -GALLERY), f.at(LOGGIA, top, -GALLERY), innerTop],
      tint.shaded,
      f.n,
    );
    face(
      out,
      'plaster',
      [f.at(LOGGIA, SILL, -GALLERY), f.at(LOGGIA, SILL), f.at(LOGGIA, top), f.at(LOGGIA, top, -GALLERY)],
      tint.shaded,
      f.behind,
    );
    face(out, 'ashlar', [lift(corner, SILL), f.at(LOGGIA, SILL), f.at(LOGGIA, SILL, -GALLERY), inner], tint.stone, up);
    face(out, 'lime', [lift(corner, top), f.at(LOGGIA, top), f.at(LOGGIA, top, -GALLERY), innerTop], tint.soffit, down);
  }
}

/** The carved portal of Calle Socabaya: three diminishing tiers that end in a curved crest. */
function greatPortal(out, tier) {
  const f = socabaya;
  const n = [4, 6, 10, 16][tier];
  const c = PORTAL;
  const base = 0.45;
  const door = { center: c, width: 2.5, spring: 3.35, rise: 1.25 };
  const middle = { center: c, width: 1.2, spring: 7.45, rise: 0.35 };
  const upper = { center: c, width: 1.15, spring: 9.75, rise: 0.3 };
  pane(out, f, 'ashlar', c - 2.4, c + 2.4, footing, base, 0.34, tint.stone);
  for (const [s, facing] of [
    [c - 2.4, f.behind],
    [c + 2.4, f.ahead],
  ])
    face(out, 'ashlar', [f.at(s, footing), f.at(s, footing, 0.34), f.at(s, 5, 0.34), f.at(s, 5)], tint.stone, facing);
  archedPanel(out, f, 'ashlar', c - 2.4, c + 2.4, base, 5, 0.34, tint.pale, door, n, 0.28);
  face(out, 'rubble', [f.at(c - 1.25, base, 0.06), f.at(c + 1.25, base, 0.06), f.at(c + 1.25, base, 0.34), f.at(c - 1.25, base, 0.34)], tint.stone, up);
  archedLeaf(out, f, 'wood', door, base, 0.06, tint.wood, n);
  block(out, f, 'ashlar', c - 2.55, c + 2.55, 5, 5.35, 0.6, tint.pale);
  for (const [half, y0, y1, opening, sill] of [
    [2.1, 5.35, 8.1, middle, 5.95],
    [1.65, 8.4, 10.55, upper, 8.8],
  ]) {
    for (const [s, facing] of [
      [c - half, f.behind],
      [c + half, f.ahead],
    ])
      face(out, 'ashlar', [f.at(s, y0), f.at(s, y0, 0.28), f.at(s, y1, 0.28), f.at(s, y1)], tint.stone, facing);
    pane(out, f, 'ashlar', c - half, c + half, y0, sill, 0.28, tint.pale);
    archedPanel(out, f, 'ashlar', c - half, c + half, sill, y1, 0.28, tint.pale, opening, Math.min(n, 8), 0.22);
    archedLeaf(out, f, 'glazing', opening, sill, 0.06, tint.iron, Math.min(n, 8));
    const [lo, hi] = [c - opening.width / 2, c + opening.width / 2];
    face(out, 'ashlar', [f.at(lo, sill, 0.06), f.at(hi, sill, 0.06), f.at(hi, sill, 0.28), f.at(lo, sill, 0.28)], tint.stone, up);
  }
  block(out, f, 'ashlar', c - 2.3, c + 2.3, 8.1, 8.4, 0.5, tint.pale);
  block(out, f, 'ashlar', c - 1.75, c + 1.75, 10.55, 10.8, 0.44, tint.pale);
  if (tier > 0)
    for (const side of [-1, 1])
      for (const [at, w, y0, y1, d] of [
        [1.95, 0.5, 1.75, 5, 0.56],
        [1.7, 0.4, 5.75, 8.1, 0.46],
        [1.32, 0.34, 8.7, 10.55, 0.4],
      ]) {
        const s = c + side * at;
        const front = at === 1.95 ? 0.34 : 0.28;
        block(out, f, 'ashlar', s - w / 2, s + w / 2, y0, y1 - 0.26, d, tint.carved, front);
        block(out, f, 'ashlar', s - w / 2 - 0.09, s + w / 2 + 0.09, y1 - 0.26, y1, d + 0.06, tint.pale, front);
        const foot = at === 1.95 ? base : y0 - 0.4;
        block(out, f, 'ashlar', s - w / 2 - 0.12, s + w / 2 + 0.12, foot, y0, d + 0.09, tint.stone, front);
      }
  // Crest under the raised eave.
  const crest = archLine(c, 2.3, 10.8, 1.2, Math.max(4, Math.min(n, 10)));
  for (let i = 0; i + 1 < crest.length; i++) {
    tri(out, 'ashlar', [f.at(c, 10.8, 0.28), f.at(...crest[i], 0.28), f.at(...crest[i + 1], 0.28)], tint.pale, f.n);
    const [p, q] = [crest[i], crest[i + 1]];
    face(out, 'ashlar', [f.at(...p, 0), f.at(...q, 0), f.at(...q, 0.28), f.at(...p, 0.28)], tint.stone, [
      f.u[0] * (p[0] + q[0] - 2 * c),
      1,
      f.u[1] * (p[0] + q[0] - 2 * c),
    ]);
  }
  tri(
    out,
    'plaster',
    [f.at(c - GABLE, EAVE), f.at(c + GABLE, EAVE), f.at(c, EAVE + 1.4)],
    tint.wall,
    f.n,
  );
}

/** Museum entrance on Calle Comercio: an arched door in an ochre reveal between two columns. */
function museumDoor(out, tier) {
  const f = comercio;
  const c = 9.4;
  const base = groundAt(grade.comercio, c) + 0.1;
  const door = { center: c, width: 1.45, spring: base + 2.1, rise: 0.72 };
  const n = [3, 5, 8, 12][tier];
  archedPanel(out, f, 'lime', c - 0.95, c + 0.95, base, base + 3.35, 0.16, tint.ochre, door, n, 0.11);
  archedLeaf(out, f, 'wood', door, base, 0.05, tint.wood, n);
  for (const side of [-1, 1]) {
    const s = c + side * 1.2;
    block(out, f, 'ashlar', s - 0.25, s + 0.25, base, base + 3.35, 0.3, tint.carved);
    if (tier > 1) block(out, f, 'ashlar', s - 0.33, s + 0.33, base, base + 0.75, 0.38, tint.stone);
  }
  block(out, f, 'ashlar', c - 1.6, c + 1.6, base + 3.35, base + 3.85, 0.38, tint.pale);
}

function walls(out, tier) {
  redWall(out, socabaya, grade.socabaya, PORCH, 10, SILL - 0.45);
  redWall(out, socabaya, grade.socabaya, 10, LOGGIA, SILL - 0.45);
  redWall(out, socabaya, grade.socabaya, LOGGIA, 23.4, EAVE);
  redWall(out, socabaya, grade.socabaya, 23.4, socabaya.length, EAVE);
  redWall(out, comercio, grade.comercio, PORCH, 12, SILL - 0.45);
  redWall(out, comercio, grade.comercio, 12, LOGGIA, SILL - 0.45);
  redWall(out, comercio, grade.comercio, LOGGIA, comercio.length, EAVE);
  for (const s of [8.15, 12.7]) hoodedWindow(out, socabaya, tier, s, 2.5, 1.05, 1.55);
  for (const s of [27.2, 30.9]) {
    hoodedWindow(out, socabaya, tier, s, 5.95, 1.15, 1.6);
    hoodedWindow(out, socabaya, tier, s, 8.85, 1.1, 1.2);
  }
  // The back of the Comercio front is not in the open photographs: the same windows by rule.
  for (const s of [19, 23.2]) {
    hoodedWindow(out, comercio, tier, s, 2.5, 1.05, 1.55);
    hoodedWindow(out, comercio, tier, s, 6.9, 1.05, 1.5);
  }
  if (tier > 0) {
    pane(out, socabaya, 'wood', 16.4, 17.75, 3.9, 5.4, 0.05, tint.iron);
    pane(out, socabaya, 'wood', 16.65, 17.65, 1.75, 2.85, 0.05, tint.iron);
    const base = groundAt(grade.socabaya, 26) + 0.1;
    block(out, socabaya, 'ashlar', 24.9, 25.25, base, base + 2.45, 0.1, tint.stone);
    block(out, socabaya, 'ashlar', 26.75, 27.1, base, base + 2.45, 0.1, tint.stone);
    pane(out, socabaya, 'wood', 25.25, 26.75, base, base + 2.45, 0.05, tint.iron);
  }
  // Party walls towards the neighbours stay plain.
  const plain = [shell[6], shell[0], shell[1], shell[2], shell[3], shell[4]];
  const center = [courtCenter[0], courtCenter[1]];
  for (let i = 0; i + 1 < plain.length; i++) {
    const [a, b] = [plain[i], plain[i + 1]];
    const facing = [(a[0] + b[0]) / 2 - center[0], 0, (a[1] + b[1]) / 2 - center[1]];
    if (i === 1) facing.splice(0, 3, 0, 0, -1);
    face(out, 'rubble', [lift(a, footing), lift(b, footing), lift(b, 0.4), lift(a, 0.4)], tint.rubble, facing);
    face(out, 'plaster', [lift(a, 0.4), lift(b, 0.4), lift(b, RIM), lift(a, RIM)], tint.shaded, facing);
  }
}

/** Tiled roof: outer slopes to a ridge around the patio, the inner ones down to the open court. */
function tiledRoof(out) {
  const outerCorner = cornerPoint(OVERHANG, RIM);
  const socabayaEnd = socabaya.at(socabaya.length, RIM, OVERHANG);
  const comercioEnd = comercio.at(comercio.length, RIM, OVERHANG);
  // The court ring starts at its back left corner: [back left, back right, front right, front left].
  const ridge = [
    mid(shell[2], court[0]),
    mid(shell[4], court[1]),
    mid(corner, court[2]),
    mid(shell[6], court[3]),
  ].map((p) => lift(p, RIDGE));
  const [backLeft, backRight, frontRight, frontLeft] = ridge;
  const slope = (color, ...triangles) => {
    for (const t of triangles) tri(out, 'tile', t, color, up);
  };
  const eave = (s) => socabaya.at(s, RIM, OVERHANG);
  const peak = socabaya.at(PORTAL, RIM + 1.4, OVERHANG);
  const valley = socabaya.at(PORTAL, RIM + 1.4, OVERHANG - 3.42);
  const [v0, v1] = [eave(PORTAL - GABLE), eave(PORTAL + GABLE)];
  slope(
    tint.roof,
    [outerCorner, v0, frontRight],
    [v0, valley, frontRight],
    [valley, frontLeft, frontRight],
    [valley, v1, frontLeft],
    [v1, socabayaEnd, frontLeft],
    [comercioEnd, outerCorner, frontRight],
    [comercioEnd, frontRight, backRight],
  );
  slope(tint.ridge, [v0, peak, valley], [peak, v1, valley]);
  const [p, q, r, t] = [shell[0], shell[1], shell[2], shell[3]].map((v) => lift(v, RIM));
  slope(
    tint.roof,
    [socabayaEnd, p, frontLeft],
    [p, backLeft, frontLeft],
    [q, r, backLeft],
    [r, t, backLeft],
    [t, backRight, backLeft],
    [t, comercioEnd, backRight],
  );
  // Step in the back wall: the longer slope ends in a narrow face above the shorter one.
  tri(out, 'tile', [p, q, backLeft], tint.ridge, [0, 0, -1]);
  const inner = court.map((v) => lift(v, EAVE));
  for (let i = 0; i < 4; i++)
    face(out, 'tile', [ridge[i], ridge[(i + 1) % 4], inner[(i + 1) % 4], inner[i]], tint.ridge, up);

  // Pale boarded underside and edge of the street eaves, lifted over the great portal.
  const under = (f, s0, s1, y0 = EAVE, y1 = EAVE, outer0 = f.at(s0, y0, OVERHANG)) => {
    face(out, 'lime', [f.at(s0, y0), f.at(s1, y1), f.at(s1, y1, OVERHANG), outer0], tint.soffit, down);
    const outer1 = f.at(s1, y1, OVERHANG);
    const rise = ([x, y, z]) => [x, y + RIM - EAVE, z];
    face(out, 'lime', [outer0, outer1, rise(outer1), rise(outer0)], tint.soffit, f.n);
  };
  const joint = cornerPoint(OVERHANG, EAVE);
  under(socabaya, 0, PORTAL - GABLE, EAVE, EAVE, joint);
  under(socabaya, PORTAL - GABLE, PORTAL, EAVE, EAVE + 1.4);
  under(socabaya, PORTAL, PORTAL + GABLE, EAVE + 1.4, EAVE);
  under(socabaya, PORTAL + GABLE, socabaya.length);
  under(comercio, 0, comercio.length, EAVE, EAVE, joint);
  for (const f of [socabaya, comercio])
    face(
      out,
      'lime',
      [f.at(f.length, EAVE), f.at(f.length, EAVE, OVERHANG), f.at(f.length, RIM, OVERHANG), f.at(f.length, RIM)],
      tint.soffit,
      f.ahead,
    );
}

/** Three tiers of stone arches around the open court. */
function courtArcades(out, tier) {
  const levels = [-0.1, 3.6, 7.4, EAVE];
  for (let i = 0; i < court.length; i++) {
    const [a, b] = [court[i], court[(i + 1) % court.length]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    let n = [-u[1], u[0]];
    if (n[0] * (courtCenter[0] - a[0]) + n[1] * (courtCenter[1] - a[1]) < 0) n = n.map((v) => -v);
    const f = {
      u,
      n: [n[0], 0, n[1]],
      ahead: [u[0], 0, u[1]],
      behind: [-u[0], 0, -u[1]],
      at: (s, y, d = 0) => [a[0] + u[0] * s + n[0] * d, y, a[1] + u[1] * s + n[1] * d],
    };
    const bays = tier === 0 ? 2 : length > 8 ? 4 : 3;
    pane(out, f, 'rubble', 0, length, footing, levels[0], 0, tint.rubble);
    for (let level = 0; level < 3; level++) {
      const [y0, y1] = [levels[level], levels[level + 1]];
      for (let k = 0; k < bays; k++) {
        const [s0, s1] = [(length * k) / bays, (length * (k + 1)) / bays];
        const width = (s1 - s0) * 0.7;
        const opening = { center: (s0 + s1) / 2, width, spring: y0 + (y1 - y0) * 0.5, rise: (y1 - y0) * 0.25 };
        archedPanel(out, f, 'ashlar', s0, s1, y0, y1, 0, tint.carved, opening, [3, 4, 6, 9][tier], tier > 0 ? 0.3 : 0);
        archedLeaf(out, f, 'plaster', { ...opening, width: width + 0.04 }, y0, -0.3, tint.shaded, [3, 4, 6, 9][tier]);
      }
      if (tier > 0 && level > 0) block(out, f, 'ashlar', 0, length, y0 - 0.12, y0 + 0.12, 0.1, tint.stone);
    }
  }
}

function fountain(out, tier) {
  if (tier < 1) return;
  const [x, z] = courtCenter;
  const n = tier === 3 ? 16 : 10;
  const profile = [
    [0.95, -0.6],
    [0.95, 0.15],
    [0.3, 0.2],
    [0.26, 1.35],
    [0.85, 1.55],
    [0.9, 1.9],
    [0.72, 1.9],
    [0.62, 1.76],
  ];
  const at = (angle, [r, y]) => [x + r * Math.cos(angle), y, z + r * Math.sin(angle)];
  for (let w = 0; w < n; w++) {
    const [a, b] = [(w * Math.PI * 2) / n, ((w + 1) * Math.PI * 2) / n];
    const radial = [Math.cos((a + b) / 2), Math.sin((a + b) / 2)];
    for (let i = 0; i + 1 < profile.length; i++) {
      const [p, q] = [profile[i], profile[i + 1]];
      const out2 = q[1] - p[1];
      const rise = p[0] - q[0];
      const facing = [radial[0] * out2, rise, radial[1] * out2];
      face(out, 'ashlar', [at(a, p), at(b, p), at(b, q), at(a, q)], tint.fountain, facing);
    }
    tri(out, 'lime', [at(a, [0.62, 1.76]), at(b, [0.62, 1.76]), [x, 1.76, z]], tint.water, up);
  }
}

function build(out, tier) {
  walls(out, tier);
  porch(out, tier);
  loggia(out, tier);
  greatPortal(out, tier);
  museumDoor(out, tier);
  tiledRoof(out);
  courtArcades(out, tier);
  fountain(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
