/** A black tower with a thinner slab hung on each broad side, across a long black glass podium with two sunken courts. */
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  structure: { slot: 'wall', graph: 'concrete_panel', roughness: 0.81, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.16 },
  plaza: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28, metallic: 0.19 },
  planting: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 1, metallic: 0 },
};

const black = rgb('23262b');
const rib = rgb('3a3f46');
const floorLine = rgb('16191d');
const louver = rgb('30343a');
const coping = rgb('3f4348');
const stone = rgb('b9b4a6');
const paving = rgb('a5a294');
const roofGray = rgb('4a4d50');
const gold = rgb('b08443');
const goldShade = rgb('7d5a2a');
const timber = rgb('a9835a');
const lawn = rgb('6d7a4c');
const shrub = rgb('55643d');
const railGlass = rgb('a9bcc0');
const slit = rgb('66758a');
const sign = rgb('e8eaec');
const mark = rgb('9aa1a8');
const panel = rgb('aab1b5');
const mirror = ['c3cbd0', '39424a'].map(rgb);
const panes = ['2a323d', '2d3641', '28303b', '2f3844', '2b343f'].map(rgb);
const lobby = ['55636c', '4b5963', '5d6b73'].map(rgb);
const podiumPanes = ['25292e', '282d32', '23272c', '2b3035'].map(rgb);
const shop = ['4b4b45', '57503f', '3f4446'].map(rgb);

// Plan from OpenStreetMap: tower, side slabs, podium and the two lower courts (+X along the tower, +Z south).
const TOWER = { x: 34.6, north: -2.85, south: 14.1 };
const SLAB = { x: 26.1, neck: 24.8, gap: 1.15, north: -8.05, south: 19.05, foot: 38.5, head: 135 };
const PODIUM = { west: -34.7, east: 34.5, north: -128.7, south: 127.7, deck: 20 };
const COURTS = [
  { west: -12, east: 10.5, north: -109.9, south: -39.4 },
  { west: -12.3, east: 10.2, north: 17.7, south: 88.2 },
];
const COURT_FLOOR = 15;
const TOP = 181;
const FOOT = -3;

const levels = {
  skyline: { floors: 3, cols: 4, ribs: 0, podium: 5, detail: 0 },
  district: { floors: 12, cols: 13, ribs: 4, podium: 14, detail: 1 },
  street: { floors: 24, cols: 26, ribs: 5, podium: 30, detail: 2 },
  closeup: { floors: 24, cols: 37, ribs: 5, podium: 60, detail: 3 },
};

/** Glass panes in rows and columns on one wall; `tone` picks the pane color. */
function panesOn(out, F, u0, u1, y0, y1, cols, rows, colors, slot = 'glass', d = 0) {
  for (let r = 0; r < rows; r++) {
    const a = y0 + ((y1 - y0) * r) / rows;
    const b = y0 + ((y1 - y0) * (r + 1)) / rows;
    for (let c = 0; c < cols; c++) {
      const l = u0 + ((u1 - u0) * c) / cols;
      const m = u0 + ((u1 - u0) * (c + 1)) / cols;
      const color = colors[(7 * r + 3 * c + ((r * c) % 5)) % colors.length];
      quad4(out, slot, F.P(l, a, d), F.P(m, a, d), F.P(m, b, d), F.P(l, b, d), color);
    }
  }
}

/** Upright fins from u0 to u1, both ends included. */
function fins(out, F, u0, u1, y0, y1, count, width, depth, color) {
  for (let i = 0; i <= count; i++) {
    const u = u0 + width / 2 + ((u1 - u0 - width) * i) / count;
    fbox(out, 'trim', F, u - width / 2, u + width / 2, y0, y1, 0, depth, color);
  }
}

function lines(out, F, u0, u1, y0, y1, count, height, depth, color) {
  for (let i = 1; i < count; i++) {
    const y = y0 + ((y1 - y0) * i) / count;
    fbox(out, 'trim', F, u0, u1, y - height / 2, y + height / 2, 0, depth, color);
  }
}

/** One broad side of the tower: ribbed solid ends, glass behind and above the slab, lobby below it. */
function broadSide(out, F, options) {
  const { detail, cols, ribs } = options;
  const width = 2 * TOWER.x;
  const inset = TOWER.x - SLAB.x;
  const { deck } = PODIUM;
  const L = [0, inset];
  const R = [width - inset, width];
  for (const [a, b] of [L, R]) {
    quad4(out, 'trim', F.P(a, deck), F.P(b, deck), F.P(b, TOP), F.P(a, TOP), black);
    if (ribs) fins(out, F, a, b, deck, TOP, ribs, 0.22, 0.34, rib);
  }
  const [m0, m1] = [inset, width - inset];
  // Behind the slab nothing is seen but the neck that carries it.
  quad4(out, 'trim', F.P(m0, SLAB.foot), F.P(m1, SLAB.foot), F.P(m1, SLAB.head), F.P(m0, SLAB.head), black);
  // Above it the wall is one screen of close upright fins up to the roof.
  quad4(
    out,
    'trim',
    F.P(m0, SLAB.head),
    F.P(m1, SLAB.head),
    F.P(m1, TOP),
    F.P(m0, TOP),
    detail ? louver : black,
  );
  // Lobby: a tall glass front in the middle, ribbed black cladding beside it.
  const [g0, g1] = [TOWER.x - 14, TOWER.x + 14];
  for (const [a, b] of [
    [m0, g0],
    [g1, m1],
  ]) {
    quad4(out, 'trim', F.P(a, deck), F.P(b, deck), F.P(b, SLAB.foot), F.P(a, SLAB.foot), black);
    if (detail > 1) fins(out, F, a + 1.6, b - 1.6, deck, SLAB.foot, 4, 0.18, 0.26, rib);
  }
  panesOn(out, F, g0, g1, deck, 33.2, detail > 1 ? 14 : detail ? 7 : 1, detail > 1 ? 3 : 1, lobby);
  quad4(out, 'trim', F.P(g0, 33.2), F.P(g1, 33.2), F.P(g1, SLAB.foot), F.P(g0, SLAB.foot), louver);
  if (detail === 1) fins(out, F, m0, m1, SLAB.head, TOP, 12, 0.4, 0.34, rib);
  if (detail < 2) return;
  fins(out, F, m0, m1, SLAB.head, TOP, detail > 2 ? 52 : 30, 0.26, 0.34, rib);
  fins(out, F, g0, g1, deck, 33.2, 14, 0.14, 0.18, floorLine);
  lines(out, F, g0, g1, deck, 33.2, 3, 0.16, 0.11, floorLine);
  fins(out, F, g0, g1, 33.2, SLAB.foot, detail > 2 ? 42 : 21, 0.18, 0.2, floorLine);
}

/** The hung slab of offices on one broad side; `F` is the tower wall it hangs on. */
function slab(out, F, depth, options) {
  const { detail, cols, floors } = options;
  const mid = TOWER.x;
  const { x, neck, gap, foot, head } = SLAB;
  if (detail) {
    const sides = [
      [F.P(mid - neck, 0, 0), F.P(mid - neck, 0, gap)],
      [F.P(mid + neck, 0, gap), F.P(mid + neck, 0, 0)],
    ];
    for (const [a, b] of sides) {
      const at = (p, y) => [p[0], y, p[2]];
      quad4(out, 'trim', at(a, foot), at(b, foot), at(b, head), at(a, head), black);
    }
  }
  const near = detail ? gap : 0;
  const p = (u, y, d) => F.P(mid + u, y, d);
  // Front, two ends, back, roof and soffit.
  const front = facade([p(-x, 0, depth)[0], p(-x, 0, depth)[2]], F.along);
  panesOn(out, front, 0, 2 * x, foot, head, cols, floors, panes);
  const away = F.normal;
  const left = facade([p(-x, 0, near)[0], p(-x, 0, near)[2]], away);
  const right = facade([p(x, 0, depth)[0], p(x, 0, depth)[2]], [-away[0], -away[1]]);
  for (const end of [left, right]) {
    panesOn(out, end, 0, depth - near, foot, head, detail > 1 ? 2 : 1, floors, panes);
    if (detail > 1) lines(out, end, 0, depth - near, foot, head, floors, 0.14, 0.09, floorLine);
  }
  if (detail) {
    const back = p(-x, 0, near);
    const B = facade([p(x, 0, near)[0], p(x, 0, near)[2]], [-F.along[0], -F.along[1]]);
    quad4(out, 'trim', B.P(0, foot), B.P(2 * x, foot), [back[0], head, back[2]], B.P(0, head), black);
  }
  quad4(out, 'trim', p(-x, head, depth), p(x, head, depth), p(x, head, 0), p(-x, head, 0), roofGray);
  quad4(out, 'trim', p(-x, foot, 0), p(x, foot, 0), p(x, foot, depth), p(-x, foot, depth), black);
  if (detail < 2) return;
  fins(out, front, 0, 2 * x, foot, head, cols, 0.1, 0.13, floorLine);
  lines(out, front, 0, 2 * x, foot, head, floors, 0.16, 0.09, floorLine);
  fbox(out, 'trim', front, -0.35, 2 * x + 0.35, foot - 0.7, foot + 0.1, -depth + near, 0.45, floorLine, {
    bottom: true,
  });
  fbox(out, 'trim', front, 0, 2 * x, head, head + 0.9, -0.3, 0.16, coping);
}

/** One narrow end: close upright ribs between which two columns of single windows climb the wall. */
function narrowEnd(out, F, options) {
  const { detail } = options;
  const width = TOWER.south - TOWER.north;
  const { deck } = PODIUM;
  quad4(out, 'trim', F.P(0, deck), F.P(width, deck), F.P(width, TOP), F.P(0, TOP), black);
  if (detail) fins(out, F, 0, width, deck, TOP, detail > 1 ? 13 : 7, 0.2, 0.32, rib);
  if (detail < 2) return;
  const bay = width / 13;
  for (let i = 0; i < 34; i++) {
    const y = deck + 15.5 + i * 4.1;
    if (y > 172) break;
    for (const [column, skip] of [
      [4, 3],
      [8, 4],
    ]) {
      if (i % skip === 1) continue;
      const u = column * bay + 0.24;
      fbox(out, 'glass', F, u, u + bay - 0.44, y, y + 2, 0, 0.08, slit);
    }
  }
}

/** A straight stroke of a letter, `half` wide to each side, standing proud of the wall. */
function stroke(out, F, a, b, half, d0, d1, color = sign) {
  const [du, dy] = [b[0] - a[0], b[1] - a[1]];
  const length = Math.hypot(du, dy);
  const [nu, ny] = [(-dy / length) * half, (du / length) * half];
  const ring = [
    [a[0] - nu, a[1] - ny],
    [b[0] - nu, b[1] - ny],
    [b[0] + nu, b[1] + ny],
    [a[0] + nu, a[1] + ny],
  ];
  const at = ([u, y], d) => F.P(u, y, d);
  quad4(out, 'trim', at(ring[0], d1), at(ring[1], d1), at(ring[2], d1), at(ring[3], d1), color);
  ring.forEach((p, k) => {
    const q = ring[(k + 1) % 4];
    quad4(out, 'trim', at(p, d0), at(q, d0), at(q, d1), at(p, d1), color);
  });
}

const arc = (from, to, steps, cx, cy, rx, ry) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const angle = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return [cx + rx * Math.cos(angle), cy + ry * Math.sin(angle)];
  });
// Letters as open lines in a square of side one.
const LETTERS = {
  C: [arc(45, 315, 7, 0.5, 0.5, 0.5, 0.5)],
  A: [
    [
      [0, 0],
      [0.5, 1],
      [1, 0],
    ],
    [
      [0.2, 0.34],
      [0.8, 0.34],
    ],
  ],
  L: [
    [
      [0.1, 1],
      [0.1, 0],
      [0.8, 0],
    ],
  ],
  E: [
    [
      [0.85, 1],
      [0.1, 1],
      [0.1, 0],
      [0.85, 0],
    ],
    [
      [0.1, 0.5],
      [0.75, 0.5],
    ],
  ],
  I: [
    [
      [0.5, 0],
      [0.5, 1],
    ],
  ],
  D: [[[0.1, 0], [0.1, 1], ...arc(90, -90, 6, 0.45, 0.5, 0.5, 0.5), [0.1, 0]]],
  O: [arc(0, 360, 10, 0.5, 0.5, 0.52, 0.5)],
};

function lettering(out, F, text, u0, y, pitch, size) {
  [...text].forEach((letter, i) => {
    for (const line of LETTERS[letter])
      for (let k = 0; k + 1 < line.length; k++) {
        const at = ([u, v]) => [u0 + i * pitch + u * size, y + v * size];
        stroke(out, F, at(line[k]), at(line[k + 1]), 0.17, 0.36, 0.62);
      }
  });
}

/** The mirrored globe on its post in the south court. */
function globe(out, options) {
  const [x, y, z, r] = [-2, COURT_FLOOR + 2.9, 50, 2.2];
  const [rows, cols] = options.detail > 2 ? [8, 14] : [5, 9];
  const at = (i, j) => {
    const a = Math.PI * (i / rows - 0.5);
    const b = (2 * Math.PI * j) / cols;
    return [x + r * Math.cos(a) * Math.cos(b), y + r * Math.sin(a), z - r * Math.cos(a) * Math.sin(b)];
  };
  abox(out, 'trim', [x - 0.15, COURT_FLOOR, z - 0.15], [x + 0.15, y - r + 0.2, z + 0.15], black);
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const color = mirror[(i + j) % 2];
      if (i === 0) tri(out, 'glass', at(0, j), at(1, j + 1), at(1, j), color);
      else if (i === rows - 1) tri(out, 'glass', at(i, j), at(i, j + 1), at(rows, j), color);
      else quad4(out, 'glass', at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), color);
    }
}

function tower(out, options) {
  const { x, north, south } = TOWER;
  const S = facade([-x, south], [1, 0]);
  const N = facade([x, north], [-1, 0]);
  broadSide(out, S, options);
  broadSide(out, N, options);
  slab(out, S, SLAB.south - south, options);
  slab(out, N, north - SLAB.north, options);
  if (options.detail > 1)
    for (const F of [S, N]) {
      // The school's two letters near the roof.
      const at = (u, v) => [4.2 + u * 3.6, 169.5 + v * 3.6];
      stroke(out, F, at(0, 0), at(0, 0.92), 0.3, 0.38, 0.62, mark);
      stroke(out, F, at(0, 1.15), at(0, 1.4), 0.3, 0.38, 0.62, mark);
      const e = [[0.4, 0.5], ...arc(0, 315, 9, 0.9, 0.5, 0.5, 0.5)];
      for (let k = 0; k + 1 < e.length; k++)
        stroke(out, F, at(...e[k]), at(...e[k + 1]), 0.3, 0.38, 0.62, mark);
    }
  const castellana = facade([x, south], [0, -1]);
  narrowEnd(out, castellana, options);
  narrowEnd(out, facade([-x, north], [0, 1]), options);
  if (options.detail > 1) {
    lettering(out, castellana, 'CALEIDO', 0.75, 55.4, 2.28, 1.9);
    // Pale panelled landings beside the lobby, under the north slab.
    for (let i = 0; i < 4; i++) {
      const y = PODIUM.deck + 0.3 + i * 4.3;
      abox(out, 'trim', [21.5, y, -6.2], [30.5, y + 3.7, north], panel);
    }
    flat(out, 'plaza', -x + 0.5, x - 0.5, north + 0.5, south - 0.5, TOP - 2, roofGray);
    const rim = [
      [S, 2 * x],
      [N, 2 * x],
      [facade([x, south], [0, -1]), south - north],
      [facade([-x, north], [0, 1]), south - north],
    ];
    for (const [F, run] of rim) {
      const inner = facade([F.P(run, 0, -0.5)[0], F.P(run, 0, -0.5)[2]], [-F.along[0], -F.along[1]]);
      quad4(out, 'trim', inner.P(0, TOP - 2), inner.P(run, TOP - 2), inner.P(run, TOP), inner.P(0, TOP), louver);
      quad4(out, 'trim', F.P(0, TOP, 0), F.P(run, TOP, 0), F.P(run, TOP, -0.5), F.P(0, TOP, -0.5), coping);
    }
    abox(out, 'structure', [-22, TOP - 2, 1.2], [18, TOP - 0.35, 10.2], roofGray, { bottom: false });
  } else {
    const at = (px, pz) => [px, TOP, pz];
    quad4(out, 'plaza', at(-x, south), at(x, south), at(x, north), at(-x, north), roofGray);
  }
}

/** Flat paving between two corners at height y. */
function flat(out, slot, x0, x1, z0, z1, y, color) {
  quad4(out, slot, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);
}

function podiumWall(out, F, run, options) {
  const { detail, podium } = options;
  const { deck } = PODIUM;
  const bays = Math.max(1, Math.round((podium * run) / 256));
  quad4(out, 'plaza', F.P(0, FOOT), F.P(run, FOOT), F.P(run, 0.5), F.P(0, 0.5), coping);
  panesOn(out, F, 0, run, 0.5, 16.4, bays, 1, podiumPanes);
  panesOn(out, F, 0, run, 16.4, deck, bays, 1, podiumPanes.slice(1));
  if (detail) fbox(out, 'trim', F, 0, run, deck, deck + 0.35, -0.6, 0.14, coping);
  if (detail < 2) return;
  fins(out, F, 0, run, 0.5, deck, bays, 0.2, 0.24, louver);
  fbox(out, 'trim', F, 0, run, 16.3, 16.5, 0, 0.12, louver);
}

/** A sunken court: pale floor, shop fronts under a slatted gold canopy band, glass rail above. */
function court(out, hole, options) {
  const { detail } = options;
  const { west, east, north, south } = hole;
  const { deck } = PODIUM;
  flat(out, 'plaza', west, east, north, south, COURT_FLOOR, stone);
  const walls = [
    [facade([west, south], [0, -1]), south - north],
    [facade([east, north], [0, 1]), south - north],
    [facade([west, north], [1, 0]), east - west],
    [facade([east, south], [-1, 0]), east - west],
  ];
  for (const [F, run] of walls) {
    const bays = detail > 1 ? Math.round(run / 5) : detail ? Math.round(run / 11) : 1;
    panesOn(out, F, 0, run, COURT_FLOOR, 18.1, bays, 1, shop);
    quad4(out, 'trim', F.P(0, 18.1), F.P(run, 18.1), F.P(run, deck), F.P(0, deck), goldShade);
    if (!detail) continue;
    const trim = detail > 1 ? 1.1 : 0;
    if (detail < 2) {
      fbox(out, 'trim', F, trim, run - trim, 18.1, deck, 0, 0.9, gold, { bottom: true });
      continue;
    }
    // Slats step outward as they rise.
    const slats = detail > 2 ? 7 : 4;
    for (let i = 0; i < slats; i++) {
      const y = 18.1 + (i * (deck - 18.1)) / slats;
      const reach = 0.35 + (0.9 * i) / slats;
      const high = (deck - 18.1) / slats - 0.09;
      fbox(out, 'trim', F, trim, run - trim, y, y + high, 0, reach, gold, { bottom: true });
    }
    fins(out, F, 0, run, COURT_FLOOR, 18.1, bays, 0.3, 0.16, timber);
    fbox(out, 'glass', F, 0, run, deck + 0.05, deck + 1.15, -0.5, -0.42, railGlass);
  }
  if (!detail) return;
  const beds = detail > 1 ? 4 : 2;
  for (let i = 0; i < beds; i++) {
    const z = north + 9 + ((south - north - 18) * i) / beds;
    const side = i % 2 ? [east - 6.4, east - 2.9] : [west + 2.9, west + 6.4];
    abox(out, 'planting', [side[0], COURT_FLOOR, z], [side[1], COURT_FLOOR + 0.5, z + 9], lawn, {
      bottom: false,
    });
    if (detail < 2) continue;
    for (let k = 0; k < 3; k++) {
      const at = z + 0.8 + k * 2.8;
      abox(
        out,
        'planting',
        [side[0] + 0.5, COURT_FLOOR + 0.5, at],
        [side[1] - 0.5, COURT_FLOOR + 1.1 + 0.2 * k, at + 1.9],
        shrub,
        { bottom: false },
      );
    }
  }
}

function base(out, options) {
  const { detail } = options;
  const { west, east, north, south, deck } = PODIUM;
  podiumWall(out, facade([west, south], [1, 0]), east - west, options);
  podiumWall(out, facade([east, north], [-1, 0]), east - west, options);
  podiumWall(out, facade([east, south], [0, -1]), south - north, options);
  podiumWall(out, facade([west, north], [0, 1]), south - north, options);
  // Roof deck in strips round the two courts.
  const [n, s] = COURTS;
  const strips = [
    [west, east, north, n.north],
    [west, n.west, n.north, n.south],
    [n.east, east, n.north, n.south],
    [west, east, n.south, s.north],
    [west, s.west, s.north, s.south],
    [s.east, east, s.north, s.south],
    [west, east, s.south, south],
  ];
  for (const [x0, x1, z0, z1] of strips) flat(out, 'plaza', x0, x1, z0, z1, deck, paving);
  for (const hole of COURTS) court(out, hole, options);
  if (detail > 1) globe(out, options);
  if (!detail) return;
  // Planted roof strips along the courts and at both ends.
  const gardens = [
    [-30.5, -17, -106, -44],
    [16, 30.5, -106, -44],
    [-30.5, -17, 26, 86],
    [16, 30.5, 26, 86],
    [-29, 29, -123.5, -114.5],
    [-29, 29, 93.5, 122],
  ];
  gardens.forEach(([x0, x1, z0, z1], index) => {
    const parts = detail > 1 ? 4 : 1;
    const long = z1 - z0 > x1 - x0;
    for (let i = 0; i < parts; i++) {
      const cut = (a, b) => [a + ((b - a) * i) / parts + 1, a + ((b - a) * (i + 1)) / parts - 1];
      const [bx0, bx1] = long ? [x0, x1] : cut(x0, x1);
      const [bz0, bz1] = long ? cut(z0, z1) : [z0, z1];
      abox(out, 'planting', [bx0, deck, bz0], [bx1, deck + 0.45, bz1], lawn, { bottom: false });
      if (detail < 2) continue;
      // Low hedge rows of different lengths across each bed.
      const rows = detail > 2 ? 3 : 2;
      for (let k = 0; k < rows; k++) {
        const pz = bz0 + ((bz1 - bz0) * (k + 0.5)) / rows - 0.6;
        const cutShort = 1 + 1.7 * ((k + i + index) % 3);
        const high = deck + 0.85 + 0.2 * ((k + 2 * i) % 3);
        const from = bx0 + (k % 2 ? 0.8 : cutShort);
        const to = bx1 - (k % 2 ? cutShort : 0.8);
        abox(out, 'planting', [from, deck + 0.45, pz], [to, high, pz + 1.2], shrub, {
          bottom: false,
        });
      }
    }
  });
}

function build(out, options) {
  base(out, options);
  tower(out, options);
}

export const buildSkyline = (out) => build(out, levels.skyline);
export const buildDistrict = (out) => build(out, levels.district);
export const buildStreet = (out) => build(out, levels.street);
export const buildCloseup = (out) => build(out, levels.closeup);
