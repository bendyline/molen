/**
 * Blackpool Tower (Maxwell and Tuke, 1894) on the seafront: four lattice legs that draw together into one slim shaft, the
 * glazed Tower Top with its open decks, corner turrets, ogee crown and flagpole, and the red-brick Tower Buildings from
 * whose roof the legs rise: the arched ground floor, the two glazed galleries of the promenade front, the pavilions with
 * their great lunettes, the ballroom's slate roof behind its red arched gable. The cream former Woolworths building of
 * 1938, with its clock tower, stands against it to the south and closes the front. Across the road lies the Comedy Carpet
 * (Gordon Young, 2011), its panels lettered in granite, and beyond it the tall bent masts over the sea steps.
 *
 * Frame (footprint.json): the tower's axis is the origin, -X faces the sea, +Z runs south along the promenade, Y = 0 is
 * the pavement. Legs: `HALF` is half the width over the four legs at a height, `LEG` the width of one leg; both were read
 * through cameras fitted to photographs from the promenade and the beach and close on the published 100 ft square at the
 * ground, 380 ft deck and 158.1 m top. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  steel: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.62, metallic: 0.1 },
  brick: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.92 },
  slate: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.1 },
};

const RED = rgb('65241f'),
  RED_DARK = rgb('4c1a18'),
  RED_LIT = rgb('702a24'),
  PLATE = rgb('6c2822'),
  LIFT = rgb('461c1a'),
  BRICK = ['7d4134', '783c30', '824638'].map(rgb),
  TERRA = rgb('8a4c3a'),
  TERRA_DARK = rgb('6b352a'),
  WHITE = rgb('e6e2d8'),
  SLATE = ['5d5c60', '555458'].map(rgb),
  LEAD = rgb('84868a'),
  PANE = ['3a4248', '434c52', '333a40'].map(rgb),
  PALE_PANE = ['a9b4b8', '9aa6ab', 'b4bec1'].map(rgb),
  DARK = rgb('1d1c1e'),
  FLAT = rgb('77726b'),
  CREAM = ['d9cba6', 'd2c49e'].map(rgb),
  CREAM_DARK = rgb('b7a87f'),
  SPANDREL = rgb('6e4b38'),
  FLAG = ['24357c', 'c3262d', 'eceaea'].map(rgb);

const GRANITE = ['cbc8c2', 'c5c2bc', 'd2cfc9', 'bfbcb5'].map(rgb),
  INK = ['2f3138', '3a3c43', '4d5058'].map(rgb),
  INK_RED = rgb('8a4640'),
  INK_BLUE = rgb('4a6294'),
  BORDER = rgb('a9a69e'),
  PLAQUE = rgb('7d6459'),
  MAST = rgb('8d8b86');

const FOOT = -1.4;
const pick = (detail, ...values) => values[detail];
const mix = (a, b, f) => a + (b - a) * f;
const blend = (a, b, f) => a.map((v, i) => mix(v, b[i], f));
const minus = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a) => {
  const d = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
  return a.map((v) => v / d);
};
const table = (rows, y) => {
  for (let i = 0; i + 1 < rows.length; i++) if (y <= rows[i + 1][0]) return mix(rows[i][1], rows[i + 1][1], (y - rows[i][0]) / (rows[i + 1][0] - rows[i][0]));
  return rows.at(-1)[1];
};
/** Half the width over the four legs, and the width of one leg, by height. */
const HALF = [[0, 15.24], [23, 11.5], [27, 10.95], [38, 9.45], [48.7, 8.25], [60, 7.25], [78, 6.1], [90, 5.6], [106, 5.25], [114, 5.2]];
const LEG = [[0, 6.6], [23, 4.95], [27, 4.75], [38, 4.05], [48.7, 3.5], [60, 3.05], [78, 2.65], [90, 2.45], [114, 2.3]];
const ROOF = 22.6;
const TOP = 113.4;

/** A bar from a to b in the plane whose normal is n: `wide` in the plane, `deep` along n; four sides, no ends. */
function bar(out, a, b, n, wide, deep, color, slot = 'steel') {
  const axis = unit(minus(b, a));
  const side = unit(cross(n, axis));
  const up = cross(axis, side);
  const P = (p, s, d) => p.map((v, i) => v + (side[i] * s * wide) / 2 + (up[i] * d * deep) / 2);
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let i = 0; i < 4; i++) {
    const [p, q] = [corners[i], corners[(i + 1) % 4]];
    quad4(out, slot, P(a, ...p), P(a, ...q), P(b, ...q), P(b, ...p), color);
  }
}
/** The same bar as a strip seen from both sides, for farther off. */
function strip(out, a, b, n, wide, color, slot = 'steel') {
  const axis = unit(minus(b, a)),
    side = unit(cross(n, axis));
  const P = (p, s) => p.map((v, i) => v + (side[i] * s * wide) / 2);
  quad4(out, slot, P(a, -1), P(a, 1), P(b, 1), P(b, -1), color);
  quad4(out, slot, P(b, -1), P(b, 1), P(a, 1), P(a, -1), color);
}
const member = (out, a, b, n, wide, deep, color, detail) => (detail === 3 ? bar(out, a, b, n, wide, deep, color) : strip(out, a, b, n, wide, color));

/** Heights of the leg's lattice panels: each about as tall as the leg is wide. */
function panels(detail) {
  const ys = [ROOF];
  const k = pick(detail, 7, 2.6, 1.36, 0.98);
  while (ys.at(-1) < TOP) ys.push(ys.at(-1) + table(LEG, ys.at(-1)) * k);
  const scale = (TOP - ROOF) / (ys.at(-1) - ROOF);
  return ys.map((y) => ROOF + (y - ROOF) * scale);
}

function legs(out, detail) {
  const ys = panels(detail);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      /** A corner of the leg: i, j are 0 on the outer line, 1 on the inner one. */
      const at = (i, j, y) => {
        const [a, b] = [table(HALF, y), table(LEG, y)];
        return [sx * (a - i * b), y, sz * (a - j * b)];
      };
      const color = RED;
      if (detail === 0) {
        // Seen from kilometers away a leg is a slim solid.
        for (let k = 0; k + 1 < ys.length; k += 1) {
          const [y0, y1] = [ys[k], ys[k + 1]];
          const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => [0.12 + i * 0.76, 0.12 + j * 0.76]);
          const ring = sx * sz > 0 ? q : q.slice().reverse();
          for (let c = 0; c < 4; c++) {
            const [p, r] = [ring[c], ring[(c + 1) % 4]];
            quad4(out, 'steel', at(...r, y0), at(...p, y0), at(...p, y1), at(...r, y1), RED_DARK);
          }
        }
        continue;
      }
      // Corner posts.
      const post = pick(detail, 0, 0.62, 0.52, 0.5);
      const runs = pick(detail, 0, 5, 9, 16);
      for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]])
        for (let k = 0; k < runs; k++) {
          const [y0, y1] = [mix(ROOF - 1.4, TOP, k / runs), mix(ROOF - 1.4, TOP, (k + 1) / runs)];
          const w = post * mix(1.12, 0.78, k / runs);
          if (detail >= 2) bar(out, at(i, j, y0), at(i, j, y1), [1, 0, 0], w, w, color);
          else strip(out, at(i, j, y0), at(i, j, y1), [sx * 0.7, 0, sz * 0.7], w * 1.3, color);
        }
      // Lattice on the four sides.
      const sides = [
        { p: [0, 0], q: [1, 0], n: [0, 0, sz] },
        { p: [0, 0], q: [0, 1], n: [sx, 0, 0] },
        { p: [0, 1], q: [1, 1], n: [0, 0, -sz] },
        { p: [1, 0], q: [1, 1], n: [-sx, 0, 0] },
      ];
      for (const [s, { p, q, n }] of (detail === 1 ? sides.slice(0, 2) : sides).entries())
        for (let k = 0; k + 1 < ys.length; k++) {
          const [y0, y1] = [ys[k], ys[k + 1]];
          const w = pick(detail, 0, 0.52, 0.34, 0.24) * mix(1.15, 0.85, (y0 - ROOF) / (TOP - ROOF));
          const tint = s < 2 ? RED : RED_DARK;
          member(out, at(...p, y0), at(...q, y1), n, w, 0.12, tint, detail);
          member(out, at(...q, y0), at(...p, y1), n, w, 0.1, s < 2 ? RED_LIT : RED_DARK, detail);
          if (detail === 3 && k % 2 === 0) member(out, at(...p, y0), at(...q, y0), n, w, 0.12, tint, detail);
        }
    }
}

/** Trussed girders that tie the legs together, with thin crossed stays between them. */
const GIRDERS = [32.6, 43, 54, 64.2, 73.8, 82.2, 90.4, 97.4, 103.6, 109.6];
function girders(out, detail) {
  const list = pick(detail, [43, 64, 90], [43, 54, 64.2, 73.8, 90.4, 103.6], GIRDERS, GIRDERS);
  const planes = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [i, y] of list.entries()) {
    const deep = pick(detail, 1.8, 1.8, 1.5, 1.5) * (y < 60 ? 1.15 : 0.9);
    for (const [nx, nz] of planes) {
      const P = (t, h, inset) => {
        const [a, b] = [table(HALF, h), table(LEG, h)];
        const u = t * (a - b);
        const d = a - inset * b;
        return nx ? [nx * d, h, u] : [u, h, nz * d];
      };
      const n = [nx, 0, nz];
      if (detail === 0) {
        strip(out, P(-1, y, 0), P(1, y, 0), n, deep * 0.7, RED_DARK);
        continue;
      }
      const w = pick(detail, 0, 0.5, 0.32, 0.26);
      for (const inset of detail < 3 ? [0] : [0, 1]) {
        member(out, P(-1.05, y, inset), P(1.05, y, inset), n, w, 0.24, RED, detail);
        member(out, P(-1.05, y + deep, inset), P(1.05, y + deep, inset), n, w, 0.24, RED, detail);
        const cells = pick(detail, 0, 0, 3, 5);
        if (inset === 0 || detail < 3)
          for (let c = 0; c < cells; c++) {
            const [t0, t1] = [mix(-1, 1, c / cells), mix(-1, 1, (c + 1) / cells)];
            member(out, P(t0, y, inset), P(t1, y + deep, inset), n, w * 0.6, 0.1, RED_DARK, detail);
            member(out, P(t1, y, inset), P(t0, y + deep, inset), n, w * 0.6, 0.1, RED_DARK, detail);
          }
      }
      // Stays to the next girder.
      const next = list[i + 1];
      if (detail >= 2 && next) {
        const s = pick(detail, 0, 0, 0.16, 0.13);
        strip(out, P(-1, y + deep, 0.5), P(1, next, 0.5), n, s, RED_DARK);
        strip(out, P(1, y + deep, 0.5), P(-1, next, 0.5), n, s, RED_DARK);
      }
    }
  }
  // The lowest stays, from the roof.
  if (detail >= 2)
    for (const [nx, nz] of planes) {
      const P = (t, h) => {
        const [a, b] = [table(HALF, h), table(LEG, h)];
        const u = t * (a - b),
          d = a - 0.5 * b;
        return nx ? [nx * d, h, u] : [u, h, nz * d];
      };
      for (const s of [-1, 1]) strip(out, P(-s, ROOF), P(s, GIRDERS[0]), [nx, 0, nz], 0.2, RED_DARK);
    }
}

/** The twin lift shaft up the middle. */
function lifts(out, detail) {
  if (detail === 0) {
    abox(out, 'steel', [-0.9, ROOF - 0.5, -1.5], [0.9, TOP, 1.5], LIFT, { bottom: false });
    return;
  }
  const [hx, hz] = [1.35, 2.7];
  if (detail === 1) {
    for (const n of [[1, 0, 0], [0, 0, 1]]) strip(out, [0, ROOF, 0], [0, TOP, 0], n, 1.5, LIFT);
    return;
  }
  const w = pick(detail, 0, 0, 0.3, 0.26);
  const posts = [];
  for (const x of [-hx, hx]) for (const z of [-hz, 0, hz]) posts.push([x, z]);
  for (const [x, z] of posts) bar(out, [x, ROOF - 0.5, z], [x, TOP, z], [1, 0, 0], w, w, LIFT);
  const n = pick(detail, 0, 0, 14, 26);
  for (let i = 0; i < n; i++) {
    const [y0, y1] = [mix(ROOF, TOP, i / n), mix(ROOF, TOP, (i + 1) / n)];
    for (const x of [-hx, hx]) {
      strip(out, [x, y0, -hz], [x, y0, hz], [1, 0, 0], 0.22, LIFT);
      strip(out, [x, y0, i % 2 ? -hz : 0], [x, y1, i % 2 ? 0 : -hz], [1, 0, 0], 0.13, LIFT);
      strip(out, [x, y0, i % 2 ? hz : 0], [x, y1, i % 2 ? 0 : hz], [1, 0, 0], 0.13, LIFT);
    }
    for (const z of [-hz, hz]) strip(out, [-hx, y0, z], [hx, y0, z], [0, 0, 1], 0.22, LIFT);
  }
  // Two cages at different heights.
  if (detail === 3)
    for (const [z, y] of [[-hz / 2, 61], [hz / 2, 38]]) abox(out, 'steel', [-hx * 0.8, y, z - 1.1], [hx * 0.8, y + 3, z + 1.1], RED_LIT);
}

/** An eight-sided ring: a square of half size s with corners cut back by c, counterclockwise from above. */
const octagon = (s, c) => [[-s, -s + c], [-s, s - c], [-s + c, s], [s - c, s], [s, s - c], [s, -s + c], [s - c, -s], [-s + c, -s]];
const square = (s) => [[-s, -s], [-s, s], [s, s], [s, -s]];
/** Wall band between two rings of the same count at two heights, and an optional lid. */
function band(out, slot, low, high, y0, y1, color, tones) {
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length;
    quad4(out, slot, [low[i][0], y0, low[i][1]], [low[j][0], y0, low[j][1]], [high[j][0], y1, high[j][1]], [high[i][0], y1, high[i][1]], tones ? tones[i % tones.length] : color);
  }
}
const lid = (out, slot, ring, y, color, up = true) => {
  const p = ring.map(([x, z]) => [x, y, z]);
  fan(out, slot, up ? p : p.reverse(), color);
};
/** An open railing round a ring: rails and posts, the ring leaning out by `lean` at its waist. */
function railing(out, ring, y, h, detail, color = RED_DARK) {
  if (detail < 2) return;
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % n]];
    const L = Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2);
    const normal = [-(b[1] - a[1]) / L, 0, (b[0] - a[0]) / L];
    for (const f of detail === 3 ? [0.08, 0.55, 1] : [1]) strip(out, [a[0], y + h * f, a[1]], [b[0], y + h * f, b[1]], normal, f === 1 ? 0.12 : 0.08, color);
    const posts = Math.max(1, Math.round(L / pick(detail, 9, 9, 2.6, 0.85)));
    for (let k = 0; k < posts; k++) {
      const [x, z] = [mix(a[0], b[0], k / posts), mix(a[1], b[1], k / posts)];
      strip(out, [x, y, z], [x, y + h, z], normal, k % 4 ? 0.05 : 0.12, color);
    }
  }
}
/** Crossed lattice filling a square stage between two heights. */
function lattice(out, s0, s1, y0, y1, cells, detail, color = RED) {
  const w = pick(detail, 0, 0.3, 0.2, 0.16);
  for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const P = (t, f) => {
      const s = mix(s0, s1, f),
        y = mix(y0, y1, f);
      return nx ? [nx * s, y, t * s] : [t * s, y, nz * s];
    };
    const n = [nx, 0, nz];
    for (let c = 0; c < cells; c++) {
      const [a, b] = [mix(-1, 1, c / cells), mix(-1, 1, (c + 1) / cells)];
      member(out, P(a, 0), P(b, 1), n, w, 0.08, color, detail);
      member(out, P(b, 0), P(a, 1), n, w, 0.08, color, detail);
      if (detail >= 2 && c) member(out, P(a, 0), P(a, 1), n, w * 1.2, 0.12, color, detail);
    }
    for (const f of [0, 1]) member(out, P(-1, f), P(1, f), n, w * 1.8, 0.2, color, detail);
  }
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const [a, b] = [[x * s0, y0, z * s0], [x * s1, y1, z * s1]];
      if (detail >= 2) bar(out, a, b, [1, 0, 0], w * 2.4, w * 2.4, color);
      else for (const n of [[1, 0, 0], [0, 0, 1]]) strip(out, a, b, n, 0.5, color);
    }
}
/** An openwork dome: ribs over a profile of [y, radius], with hoops. */
function cage(out, [cx, cz], rows, ribs, detail, color, turn = 0) {
  const P = (row, i) => {
    const a = turn + (i / ribs) * 2 * Math.PI;
    return [cx + row[1] * Math.cos(a), row[0], cz + row[1] * Math.sin(a)];
  };
  const w = pick(detail, 0.4, 0.3, 0.16, 0.12);
  for (let i = 0; i < ribs; i++) {
    const a = turn + (i / ribs) * 2 * Math.PI;
    const n = [Math.cos(a), 0.2, Math.sin(a)];
    for (let k = 0; k + 1 < rows.length; k++) {
      if (detail === 3) bar(out, P(rows[k], i), P(rows[k + 1], i), n, w, w, color);
      else strip(out, P(rows[k], i), P(rows[k + 1], i), n, w * 1.4, color);
    }
    if (detail < 2) continue;
    for (let k = 1; k + 1 < rows.length; k++) if (rows[k][1] > 0.4) strip(out, P(rows[k], i), P(rows[k], i + 1), n, w * 0.8, color);
  }
}
/** A closed profile of revolution, for the far levels and for small knobs. */
function turned(out, slot, [cx, cz], rows, sides, color) {
  const P = (row, i) => {
    const a = (i / sides) * 2 * Math.PI;
    return [cx + row[1] * Math.cos(a), row[0], cz + row[1] * Math.sin(a)];
  };
  for (let k = 0; k + 1 < rows.length; k++)
    for (let i = 0; i < sides; i++) {
      const [a, b, c, d] = [P(rows[k], i), P(rows[k], i + 1), P(rows[k + 1], i + 1), P(rows[k + 1], i)];
      if (rows[k][1] < 1e-6) tri(out, slot, a, d, c, color);
      else if (rows[k + 1][1] < 1e-6) tri(out, slot, a, d, b, color);
      else quad4(out, slot, a, d, c, b, color);
    }
}

/** The Tower Top: the glazed deck on its brackets, the open decks, turrets, crown and flagpole. */
function crown(out, detail) {
  const deck = octagon(7.65, 2.45);
  // Brackets that flare from the shaft to the deck.
  if (detail >= 1) {
    const rows = pick(detail, 0, [102, 107, 112.6], [101, 104, 107, 110, 112.8], [100.6, 102.4, 104.4, 106.6, 109, 111, 113]);
    const out1 = (y) => {
      const f = Math.max(0, (y - rows[0]) / (113 - rows[0]));
      return table(HALF, y) + f * f * 2.2;
    };
    for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
      for (const t of detail === 1 ? [-0.95, 0.95] : [-0.96, -0.56, 0.56, 0.96])
        for (let k = 0; k + 1 < rows.length; k++) {
          const P = (y) => (nx ? [nx * out1(y), y, t * 5.1] : [t * 5.1, y, nz * out1(y)]);
          member(out, P(rows[k]), P(rows[k + 1]), nx ? [0, 0, 1] : [1, 0, 0], pick(detail, 0, 0.6, 0.42, 0.36), 0.22, RED, detail);
          if (detail >= 2) {
            const flat = nx ? [nx, 0, 0] : [0, 0, nz];
            strip(out, P(rows[k]), P(rows[k + 1]), flat, 0.3, RED);
          }
        }
  }
  band(out, 'steel', octagon(7.5, 2.4), deck, 113, 113.6, RED_DARK);
  lid(out, 'steel', octagon(7.5, 2.4), 113, RED_DARK, false);
  band(out, 'steel', deck, deck, 113.6, 115.9, PLATE);
  band(out, 'glass', octagon(7.55, 2.42), octagon(7.55, 2.42), 115.9, 117.95, PANE[0], PANE);
  band(out, 'steel', octagon(7.8, 2.5), octagon(7.9, 2.53), 117.95, 118.5, RED);
  lid(out, 'steel', octagon(7.8, 2.5), 117.95, RED_DARK, false);
  lid(out, 'steel', octagon(7.9, 2.53), 118.5, RED_DARK);
  if (detail >= 1) {
    // White window frames: ten to a long side, three to a corner.
    for (let i = 0; i < 8; i++) {
      const F = wallFace(deck[i], deck[(i + 1) % 8]);
      const n = i % 2 === 0 ? 10 : 3;
      if (detail === 1) {
        fbox(out, 'glass', F, 0.1, F.length - 0.1, 116, 116.2, -0.1, 0.06, WHITE);
        fbox(out, 'glass', F, 0.1, F.length - 0.1, 117.65, 117.9, -0.1, 0.06, WHITE);
        continue;
      }
      const at = (u0, u1, y0, y1) => quad4(out, 'glass', F.P(u0, y0, 0.03), F.P(u1, y0, 0.03), F.P(u1, y1, 0.03), F.P(u0, y1, 0.03), WHITE);
      at(0, F.length, 115.9, 116.08);
      at(0, F.length, 117.78, 117.95);
      for (let k = 0; k <= n; k++) {
        const u = mix(0.12, F.length - 0.12, k / n);
        at(u - 0.12, u + 0.12, 116.08, 117.78);
      }
      if (detail === 3) for (let k = 0; k < n; k++) fbox(out, 'steel', F, mix(0, F.length, (k + 0.5) / n) - 0.05, mix(0, F.length, (k + 0.5) / n) + 0.05, 113.7, 115.8, 0, 0.07, RED_DARK);
    }
  }
  railing(out, octagon(7.95, 2.55), 118.5, 2, detail);
  if (detail === 3)
    for (const [x, z] of octagon(7.95, 2.55)) {
      strip(out, [x, 118.5, z], [x, 122.4, z], [1, 0, 0], 0.12, RED);
      strip(out, [x, 118.5, z], [x, 122.4, z], [0, 0, 1], 0.12, RED);
      turned(out, 'steel', [x, z], [[121.2, 0], [121.55, 0.2], [122.7, 0]], 4, RED);
    }
  // The middle deck: closed walls, turrets on its corners.
  const mid = square(5.1);
  band(out, 'steel', mid, mid, 118.5, 121.3, PLATE);
  lid(out, 'steel', mid, 121.3, RED_DARK);
  if (detail >= 2) {
    band(out, 'steel', square(5.25), square(5.25), 120.95, 121.35, RED);
    for (let i = 0; i < 4; i++) {
      const F = wallFace(mid[i], mid[(i + 1) % 4]);
      for (const u of [3.6, 4.7, 5.8, 6.9]) quad4(out, 'glass', F.P(u - 0.32, 119.6, 0.04), F.P(u + 0.32, 119.6, 0.04), F.P(u + 0.32, 120.6, 0.04), F.P(u - 0.32, 120.6, 0.04), PANE[1]);
    }
  }
  railing(out, square(5.15), 121.3, 1.5, detail);
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const c = [x * 4.25, z * 4.25];
      if (detail === 0) {
        turned(out, 'steel', c, [[121.3, 1.2], [125, 1.2], [128.3, 0]], 4, RED_DARK);
        continue;
      }
      const s = 1.18;
      const box = square(s).map(([a, b]) => [a + c[0], b + c[1]]);
      band(out, 'steel', box, box, 121.3, 122.3, RED);
      const flare = square(s + 0.24).map(([a, b]) => [a + c[0], b + c[1]]);
      band(out, 'steel', box, flare, 124, 124.35, RED);
      band(out, 'steel', flare, box, 124.35, 124.5, RED);
      const pane = square(s - 0.12).map(([a, b]) => [a + c[0], b + c[1]]);
      band(out, 'glass', pane, pane, 122.3, 124, PALE_PANE[1], PALE_PANE);
      if (detail >= 2)
        for (const [a, b] of box) for (const n of [[1, 0, 0], [0, 0, 1]]) strip(out, [a, 122.3, b], [a, 124, b], n, 0.26, RED);
      const dome = detail === 1 ? [[124.4, 1.2], [125.4, 1.1], [126.8, 0.36]] : [[124.4, 1.12], [125, 1.2], [125.7, 1.02], [126.3, 0.62], [126.8, 0.36]];
      turned(out, 'glass', c, dome.map(([y, r]) => [y, r * 0.9]), pick(detail, 0, 4, 8, 8), PALE_PANE[0]);
      if (detail >= 2) cage(out, c, dome, 8, detail, RED);
      turned(out, 'steel', c, [[126.7, 0.42], [127.2, 0.36], [127.35, 0.5], [127.9, 0.16], [129.2, 0]], pick(detail, 0, 4, 6, 6), RED);
    }
  // The inner stage: a solid band, then open lattice up to the second deck.
  band(out, 'steel', square(3.35), square(3.35), 121.3, 124.8, PLATE);
  if (detail === 0) {
    band(out, 'steel', square(3.1), square(3), 124.8, 130.2, RED_DARK);
    band(out, 'steel', square(3.8), square(3.8), 130, 130.9, RED);
    lid(out, 'steel', square(3.8), 130.9, RED_DARK);
    lid(out, 'steel', square(3.8), 130, RED_DARK, false);
    band(out, 'steel', square(2.2), square(2.2), 130.9, 136, RED_DARK);
    turned(out, 'steel', [0, 0], [[136, 2.4], [136.6, 3], [138.6, 2.7], [141.6, 0.7], [144, 0.6], [145.4, 1.5], [149, 0]], 5, RED_DARK);
    abox(out, 'steel', [-0.2, 148, -0.2], [0.2, 158.1, 0.2], RED_DARK, { bottom: false });
    return;
  }
  lattice(out, 3.35, 3.1, 124.8, 130.1, pick(detail, 0, 1, 2, 3), detail);
  const round = octagon(4.15, 1);
  band(out, 'steel', octagon(3.5, 0.6), round, 129.7, 130.2, RED);
  band(out, 'steel', round, round, 130.2, 130.65, RED);
  lid(out, 'steel', octagon(3.5, 0.6), 129.7, RED_DARK, false);
  lid(out, 'steel', round, 130.65, RED_DARK);
  railing(out, octagon(4.2, 1), 130.65, 1.2, detail);
  if (detail >= 2)
    for (const x of [-1, 1]) for (const z of [-1, 1]) turned(out, 'steel', [x * 3.7, z * 3.7], [[130.65, 0.2], [132.7, 0.17], [132.8, 0.3], [133.1, 0.3], [133.5, 0]], 5, RED);
  lattice(out, 2.45, 2.2, 130.65, 135, pick(detail, 0, 1, 2, 3), detail);
  band(out, 'steel', square(2.25), square(2.25), 134.3, 135.3, RED);
  band(out, 'steel', square(2.25), square(3), 135.3, 136.4, RED);
  band(out, 'steel', square(3), square(3), 136.4, 136.7, RED_LIT);
  lid(out, 'steel', square(3), 136.7, RED_DARK);
  const ogee = [[136.7, 2.75], [137.6, 2.95], [138.6, 2.85], [139.6, 2.35], [140.5, 1.6], [141.3, 0.95], [142.2, 0.62], [143.6, 0.6]];
  cage(out, [0, 0], ogee, pick(detail, 0, 8, 10, 14), detail, RED);
  const lantern = [[143.6, 0.7], [144.3, 1.35], [144.6, 1.5]];
  turned(out, 'steel', [0, 0], [[143.5, 0.5], [144.4, 1.45], [144.75, 1.45]], pick(detail, 0, 6, 8, 10), RED);
  turned(out, 'steel', [0, 0], [[144.75, 1.45], [144.76, 0]], pick(detail, 0, 6, 8, 10), RED_DARK);
  cage(out, [0, 0], [[lantern[2][0], 1.42], [146, 1.42], [147.2, 1.25], [148.2, 0.7], [148.9, 0.2]], pick(detail, 0, 5, 6, 8), detail, RED);
  turned(out, 'steel', [0, 0], [[148.7, 0.32], [149.3, 0.3], [149.6, 0]], 6, RED);
  // Flagpole and flag.
  for (let k = 0; k < 2; k++) {
    const w = pick(detail, 0, 0.36, 0.24, 0.2) * (k ? 0.7 : 1);
    bar(out, [0, mix(143, 158.1, k / 2), 0], [0, mix(143, 158.1, (k + 1) / 2), 0], [1, 0, 0], w, w, k ? RED_LIT : RED);
  }
  if (detail >= 2) flag(out, detail);
}

/**
 * A Union Flag flying to the north-east in the sea wind, on a waving sheet. The sheet is cut at every place where two edges of
 * the design cross, so each strip holds plain four-sided cells: St George's cross and its white border, and the two diagonals
 * with the red set below the middle of the white by the pole and above it at the far end.
 */
function flag(out, detail) {
  const [L, H] = [3.1, 1.65];
  const wave = (u) => 0.16 * Math.sin(u * 5.2);
  const [dx, dz] = [0.82, -0.57];
  // The design is measured as on paper: 60 long, 30 high, [0, 0] at the foot of the pole's edge.
  const P = (x, y) => {
    const u = x / 60;
    return [dx * u * L + dz * wave(u), 156.9 + (y / 30 - 1) * H - u * u * 0.25, dz * u * L - dx * wave(u)];
  };
  const [WIDE, RED_IN] = [3 * Math.hypot(1, 0.5), 2 * Math.hypot(1, 0.5)];
  const edges = [10, 12, 18, 20].map((y) => [0, y]);
  // From the street the diagonals are plain white.
  const thin = detail > 2;
  for (const c of thin ? [-WIDE, -RED_IN, 0, RED_IN, WIDE] : [-WIDE, WIDE]) edges.push([0.5, c], [-0.5, 30 + c]);
  edges.push([0, 0], [0, 30]);
  const n = pick(detail, 0, 0, 3, 10);
  const cuts = [25, 27, 33, 35, ...Array.from({ length: n + 1 }, (_, i) => (i * 60) / n)];
  for (const [i, [k, c]] of edges.entries()) for (const [m, d] of edges.slice(i + 1)) if (k !== m) cuts.push((d - c) / (k - m));
  const cols = cuts
    .filter((x) => x >= 0 && x <= 60)
    .sort((a, b) => a - b)
    .filter((x, i, all) => !i || x - all[i - 1] > 0.02);
  const colorAt = (x, y) => {
    if (Math.abs(y - 15) < 3 || Math.abs(x - 30) < 3) return 1;
    if (Math.abs(y - 15) < 5 || Math.abs(x - 30) < 5) return 2;
    const off = [y - x / 2, y - 30 + x / 2].reduce((a, b) => (Math.abs(a) < Math.abs(b) ? a : b));
    const lift = x < 30 ? -off : off;
    if (thin && lift > 0 && lift < RED_IN) return 1;
    return Math.abs(off) < WIDE ? 2 : 0;
  };
  for (let i = 0; i + 1 < cols.length; i++) {
    const [x0, x1] = [cols[i], cols[i + 1]];
    const mid = (x0 + x1) / 2;
    const at = ([k, c], x) => Math.min(30, Math.max(0, k * x + c));
    const lines = edges.filter(([k, c]) => k * mid + c >= 0 && k * mid + c <= 30).sort((a, b) => at(a, mid) - at(b, mid));
    for (let from = 0; from + 1 < lines.length; ) {
      // Neighboring bands of one color become one cell.
      const tint = (j) => colorAt(mid, (at(lines[j], mid) + at(lines[j + 1], mid)) / 2);
      let to = from + 1;
      while (to + 1 < lines.length && tint(to) === tint(from)) to++;
      const color = FLAG[tint(from)];
      const [l0, l1, r0, r1] = [at(lines[from], x0), at(lines[to], x0), at(lines[from], x1), at(lines[to], x1)];
      // A band that starts or ends in a point is a triangle.
      const ring = [...(l1 - l0 > 0.02 ? [P(x0, l1), P(x0, l0)] : [P(x0, l0)]), ...(r1 - r0 > 0.02 ? [P(x1, r0), P(x1, r1)] : [P(x1, r0)])];
      for (let k = 1; k + 1 < ring.length; k++) {
        tri(out, 'glass', ring[0], ring[k], ring[k + 1], color);
        tri(out, 'glass', ring[0], ring[k + 1], ring[k], color);
      }
      from = to;
    }
  }
}

// ---------------------------------------------------------------- Tower Buildings
/** Corners of the block as mapped, [x, z]: north-west, south-west, and round by the south and east. */
const [NW, SW, S1, S2, SE, NE, N2, N1] = [[-29.6, -41.7], [-30.7, 37.5], [-26.3, 42], [26.3, 42], [31.3, 36.3], [20.3, -46], [13.4, -50.4], [-23.1, -47.9]];
const EAVES = 14.3,
  CORNICE = 11.2;

const plate = (out, slot, F, u0, u1, y0, y1, d, color) => quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
/** A projecting course: front, top and underside. */
function course(out, F, u0, u1, y0, y1, d, color, slot = 'brick') {
  plate(out, slot, F, u0, u1, y0, y1, d, color);
  quad4(out, slot, F.P(u0, y1, d), F.P(u1, y1, d), F.P(u1, y1, 0), F.P(u0, y1, 0), color);
  quad4(out, slot, F.P(u0, y0, 0), F.P(u1, y0, 0), F.P(u1, y0, d), F.P(u0, y0, d), color);
}
/** A window: pane, white frame, and bars; round-headed when `arch`. */
function light(out, F, u, y, w, h, detail, { arch = false, bars = 1, rails = 1, pane = PANE[0], frame = WHITE } = {}) {
  if (detail < 1) return;
  const half = w / 2;
  if (!arch || detail < 2) plate(out, 'glass', F, u - half, u + half, y, y + h, 0.05, pane);
  else {
    const head = roundArch(half, detail === 3 ? 6 : 3).map(([a, b]) => F.P(u + a, y + h - half + b, 0.05));
    fan(out, 'glass', [F.P(u - half, y, 0.05), F.P(u + half, y, 0.05), ...head.slice().reverse()], pane);
  }
  if (detail < 3) return;
  const t = 0.09;
  const top = arch ? y + h - half : y + h;
  plate(out, 'glass', F, u - half - t, u - half + t, y, top, 0.1, frame);
  plate(out, 'glass', F, u + half - t, u + half + t, y, top, 0.1, frame);
  plate(out, 'glass', F, u - half, u + half, y - t, y + t, 0.1, frame);
  if (!arch) plate(out, 'glass', F, u - half, u + half, y + h - t, y + h + t, 0.1, frame);
  else {
    const [a, b] = [half - t, half + t].map((r) => roundArch(r, 6));
    for (let i = 0; i < 6; i++) quad4(out, 'glass', ...[a[i], a[i + 1], b[i + 1], b[i]].map(([p, q]) => F.P(u + p, y + h - half + q, 0.1)), frame);
  }
  for (let i = 1; i <= bars; i++) plate(out, 'glass', F, u - half + (w * i) / (bars + 1) - 0.05, u - half + (w * i) / (bars + 1) + 0.05, y, arch ? y + h - half * 0.35 : y + h, 0.09, frame);
  for (let i = 1; i <= rails; i++) plate(out, 'glass', F, u - half, u + half, y + ((top - y) * i) / (rails + (arch ? 0 : 1)) - 0.05, y + ((top - y) * i) / (rails + (arch ? 0 : 1)) + 0.05, 0.09, frame);
}
/** The great half-round window of a pavilion. */
function lunette(out, F, u, y, half, rise, detail, pane) {
  if (detail < 1) return;
  const n = pick(detail, 0, 5, 8, 14);
  const at = (i, k, d) => F.P(u - half * k * Math.cos((i / n) * Math.PI), y + rise * k * Math.sin((i / n) * Math.PI), d);
  fan(out, 'glass', [F.P(u - half, y, 0.06), ...Array.from({ length: n }, (_, i) => at(i + 1, 1, 0.06))].reverse(), pane);
  if (detail < 2) return;
  for (let i = 0; i < n; i++) {
    quad4(out, 'glass', at(i + 1, 0.95, 0.12), at(i, 0.95, 0.12), at(i, 1.03, 0.12), at(i + 1, 1.03, 0.12), WHITE);
    quad4(out, 'brick', at(i + 1, 1.03, 0.3), at(i, 1.03, 0.3), at(i, 1.14, 0.3), at(i + 1, 1.14, 0.3), TERRA);
    quad4(out, 'brick', at(i, 1.03, 0), at(i, 1.03, 0.3), at(i + 1, 1.03, 0.3), at(i + 1, 1.03, 0), TERRA_DARK);
  }
  plate(out, 'glass', F, u - half, u + half, y - 0.05, y + 0.14, 0.12, WHITE);
  const bars = detail === 3 ? 9 : 5;
  for (let i = 1; i < bars; i++) {
    const t = -1 + (2 * i) / bars;
    plate(out, 'glass', F, u + t * half - 0.07, u + t * half + 0.07, y, y + rise * Math.sqrt(Math.max(0, 1 - t * t)), 0.11, WHITE);
  }
  if (detail === 3) for (const f of [0.38, 0.68]) plate(out, 'glass', F, u - half * Math.sqrt(1 - f * f), u + half * Math.sqrt(1 - f * f), y + rise * f - 0.05, y + rise * f + 0.05, 0.11, WHITE);
}
/** A dark round-headed opening of the ground floor with its brick arch. */
function doorway(out, F, u, w, h, detail) {
  if (detail < 1) return;
  const half = w / 2,
    n = pick(detail, 0, 2, 4, 7);
  const head = (r) => roundArch(r, n).map(([a, b]) => [u + a, h - half + b]);
  if (detail === 1) return plate(out, 'glass', F, u - half, u + half, 0, h, 0.06, DARK);
  fan(out, 'glass', [F.P(u - half, 0, 0.06), F.P(u + half, 0, 0.06), ...head(half).slice().reverse().map(([a, b]) => F.P(a, b, 0.06))], DARK);
  const [a, b] = [head(half), head(half + 0.42)];
  for (let i = 0; i < n; i++) {
    quad4(out, 'brick', ...[a[i], a[i + 1], b[i + 1], b[i]].map(([p, q]) => F.P(p, q, 0.28)), TERRA);
    quad4(out, 'brick', F.P(...a[i], 0), F.P(...a[i + 1], 0), F.P(...a[i + 1], 0.28), F.P(...a[i], 0.28), TERRA_DARK);
  }
  for (const s of [-1, 1]) fbox(out, 'brick', F, s < 0 ? u - half - 0.42 : u + half, s < 0 ? u - half : u + half + 0.42, 0, h - half, 0, 0.28, TERRA);
  if (detail === 3)
    for (let i = 1; i < 6; i++) {
      const t = (i / 6) * Math.PI;
      strip(out, F.P(u, h - half, 0.1), F.P(u - half * Math.cos(t), h - half + half * Math.sin(t), 0.1), [F.normal[0], 0, F.normal[1]], 0.07, TERRA_DARK, 'glass');
    }
}
/** Letters of the building's name in strokes on a 4 × 6 grid. */
const STROKES = {
  T: [[0, 6, 4, 6], [2, 0, 2, 6]], H: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]], E: [[0, 0, 0, 6], [0, 6, 4, 6], [0, 3, 3, 3], [0, 0, 4, 0]],
  B: [[0, 0, 0, 6], [0, 6, 3.4, 6], [0, 3, 3.6, 3], [0, 0, 3.6, 0], [3.7, 3, 3.7, 6], [4, 0, 4, 3]], L: [[0, 0, 0, 6], [0, 0, 4, 0]], A: [[0, 0, 2, 6], [2, 6, 4, 0], [0.8, 2.2, 3.2, 2.2]],
  C: [[0, 0, 0, 6], [0, 6, 4, 6], [0, 0, 4, 0]], K: [[0, 0, 0, 6], [0, 2.6, 4, 6], [1.2, 3.4, 4, 0]], P: [[0, 0, 0, 6], [0, 6, 4, 6], [4, 3, 4, 6], [0, 3, 4, 3]],
  O: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 6, 4, 6], [0, 0, 4, 0]], W: [[0, 6, 1, 0], [1, 0, 2, 4.4], [2, 4.4, 3, 0], [3, 0, 4, 6]], R: [[0, 0, 0, 6], [0, 6, 4, 6], [4, 3, 4, 6], [0, 3, 4, 3], [1.8, 3, 4, 0]],
};
Object.assign(STROKES, {
  N: [[0, 0, 0, 6], [0, 6, 4, 0], [4, 0, 4, 6]], I: [[2, 0, 2, 6]], S: [[0, 6, 4, 6], [0, 3, 0, 6], [0, 3, 4, 3], [4, 0, 4, 3], [0, 0, 4, 0]], Y: [[0, 6, 2, 3], [4, 6, 2, 3], [2, 0, 2, 3]], U: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 0, 4, 0]],
  '-': [[0.6, 3, 3.4, 3]], '.': [[0.6, 0.2, 1.4, 0.2]], '!': [[1, 2, 1, 6], [0.6, 0.2, 1.4, 0.2]],
});
const ADVANCE = { ' ': 2.6, '.': 2, '!': 3, I: 3.4 };
/** Letters laid on the ground, one line centered across the carpet's foot. */
function writing(out, F, text, v, height) {
  const k = height / 6,
    long = [...text].reduce((n, c) => n + (ADVANCE[c] ?? 5.5) * k, 0) - 1.5 * k;
  let u = 1.65 - long / 2;
  for (const c of text) {
    for (const [a, b, p, q] of STROKES[c] ?? []) {
      const [s, e] = [[u + a * k, b * k], [u + p * k, q * k]];
      const d = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1;
      const [dx, dy] = [((e[0] - s[0]) / d) * 0.15, ((e[1] - s[1]) / d) * 0.15];
      const at = ([x, h], along, side) => F.P(x + dx * along - dy * side, v + h + dy * along + dx * side);
      quad4(out, 'slate', at(s, -1, -1), at(e, 1, -1), at(e, 1, 1), at(s, -1, 1), INK[0]);
    }
    u += (ADVANCE[c] ?? 5.5) * k;
  }
}
function lettering(out, F, text, u, y, height) {
  const k = height / 6;
  let x = u;
  for (const c of text) {
    if (c === ' ') {
      x += k * 3.4;
      continue;
    }
    for (const [a, b, p, q] of STROKES[c]) {
      const n = [F.normal[0], 0, F.normal[1]];
      const axisFirst = unit(minus(F.P(x + p * k, y + q * k, 0), F.P(x + a * k, y + b * k, 0)));
      const side = unit(cross(n, axisFirst));
      const [s, e] = [F.P(x + a * k, y + b * k, 0.62), F.P(x + p * k, y + q * k, 0.62)];
      const w = 0.055;
      const P = (pt, sgn) => pt.map((v, i) => v + side[i] * sgn * w);
      quad4(out, 'glass', P(s, -1), P(e, -1), P(e, 1), P(s, 1), WHITE);
    }
    x += k * 5.9;
  }
}

/** A parapet with a balustrade's shadow line. */
function parapet(out, F, u0, u1, y0, y1, d, detail) {
  fbox(out, 'brick', F, u0, u1, y0, y1, -0.5, d, TERRA, { bottom: true });
  if (detail < 3) return;
  const n = Math.max(1, Math.round((u1 - u0) / 1.5));
  for (let i = 0; i < n; i++) plate(out, 'brick', F, mix(u0, u1, (i + 0.22) / n), mix(u0, u1, (i + 0.78) / n), y0 + 0.3, y1 - 0.3, d + 0.03, TERRA_DARK);
}

function masses(out, detail) {
  const wall = (ring, y1, color, top = FLAT) => extrude(out, 'brick', ring, FOOT, y1, color, { topSlot: 'slate', topColor: top });
  // North part under the ballroom's roof, promenade range, raised block, southern pavilion and the ranges behind them.
  wall([NW, [-29.9, -18.7], [24, -18.7], NE, N2, N1], EAVES, BRICK[0]);
  wall([[-29.9, -18.9], [-30.4, 18.1], [-16, 18.1], [-16, -18.9]], CORNICE, BRICK[2]);
  wall([[-16.5, -17.8], [-16.5, 17.8], [16.5, 17.8], [16.5, -17.8]], ROOF, BRICK[1]);
  wall([[-30.4, 17.9], SW, S1, [-12, 42], [-12, 17.9]], EAVES, BRICK[0]);
  wall([[-12.2, 17.6], [-12.2, 42], S2, SE, [28.8, 17.6]], 12.2, BRICK[1]);
  wall([[16.3, -18.9], [16.3, 17.8], [28.8, 17.8], [24, -18.9]], 15.6, BRICK[1]);
}

/** The ballroom's roof: a steep slate skirt, then flatter slopes up to the iron ridge, and the red arched gable to the sea. */
function ballroomRoof(out, detail) {
  const low = [[-29.4, -40.6], [-29.6, -18.7], [22.6, -18.7], [19.2, -45.4], [13, -49.8], [-22.6, -47.4]];
  const high = [[-22.6, -36.6], [-22.6, -18.7], [15.5, -18.7], [14, -40.4], [10.6, -43.6], [-19, -42]];
  const n = low.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    // Two pitches make the bell of the skirt.
    const m = (k) => [mix(low[k][0], high[k][0], 0.62), mix(low[k][1], high[k][1], 0.62)];
    const [a, b, c, d, e, f] = [low[i], low[j], m(j), m(i), high[j], high[i]];
    quad4(out, 'slate', [a[0], EAVES, a[1]], [b[0], EAVES, b[1]], [c[0], 18, c[1]], [d[0], 18, d[1]], SLATE[0]);
    quad4(out, 'slate', [d[0], 18, d[1]], [c[0], 18, c[1]], [e[0], 19.4, e[1]], [f[0], 19.4, f[1]], SLATE[1]);
  }
  // The upper roof along the hall.
  const rows = [[-42.6, 19.3], [-38.8, 21.9], [-35, 23.4], [-28.2, 23.4], [-24.6, 21.9], [-19.2, 19.4]];
  const [x0, x1] = [-21.8, 15];
  for (let i = 0; i + 1 < rows.length; i++) {
    const [[z0, y0], [z1, y1]] = [rows[i], rows[i + 1]];
    quad4(out, 'slate', [x1, y0, z0], [x0, y0, z0], [x0, y1, z1], [x1, y1, z1], SLATE[i % 2]);
  }
  // Its far end drops to the skirt behind the raised block.
  fan(out, 'slate', [[x1, 17.5, rows[0][0]], ...rows.map(([z, y]) => [x1, y, z]), [x1, 17.5, rows.at(-1)[0]]], SLATE[1]);
  // Ridge: an iron monitor with its rail.
  abox(out, 'steel', [x0 - 0.2, 23, -35], [x1, 24, -28.2], RED, { bottom: false });
  quad4(out, 'slate', [x0, 24.06, -28.4], [x1 - 0.2, 24.06, -28.4], [x1 - 0.2, 24.06, -34.8], [x0, 24.06, -34.8], SLATE[1]);
  const G = facade([x0, -31.6], [0, 1]);
  const steps = pick(detail, 4, 6, 10, 16);
  const arch = (k, d, grow = 0) => {
    const t = (k / steps) * Math.PI;
    return G.P(-(11.4 + grow) * Math.cos(t), 19.1 + (5 + grow) * Math.sin(t), d);
  };
  fan(out, 'steel', [arch(0, 0.25), ...Array.from({ length: steps }, (_, k) => arch(k + 1, 0.25))].reverse(), RED);
  for (let k = 0; k < steps; k++) {
    quad4(out, 'steel', arch(k + 1, 0.7), arch(k, 0.7), arch(k, 0.7, 0.55), arch(k + 1, 0.7, 0.55), RED_LIT);
    quad4(out, 'steel', arch(k + 1, 0.7, 0.55), arch(k, 0.7, 0.55), arch(k, -0.6, 0.55), arch(k + 1, -0.6, 0.55), RED_DARK);
    if (detail > 1) quad4(out, 'steel', arch(k, 0.7), arch(k + 1, 0.7), arch(k + 1, 0.25), arch(k, 0.25), RED_DARK);
  }
  if (detail >= 2) {
    for (let k = -3; k <= 3; k++) plate(out, 'steel', G, k * 3 - 0.12, k * 3 + 0.12, 19.2, 19.1 + 4.9 * Math.sqrt(1 - ((k * 3) / 11.4) ** 2), 0.35, RED_DARK);
    railing(out, [[x0, -34.8], [x0, -28.4], [x1 - 0.2, -28.4], [x1 - 0.2, -34.8]], 24, 1, 2, RED_DARK);
  }
}

/** The promenade front. u runs south from the north-west corner; `Z(z)` turns a plan position into it. */
function promenade(out, detail) {
  const F = wallFace(NW, SW);
  const Z = (z) => ((z - NW[1]) / (SW[1] - NW[1])) * F.length;
  const bays = [-17.7, -12.4, -7.1, -1.8, 3.4, 8.7, 13.9];
  // Pavilion blocks: the four little towers, and the walls between them up to their parapets.
  const block = (z0, z1, y1, d, back = 4) => fbox(out, 'brick', F, Z(z0), Z(z1), FOOT, y1, -back, d, BRICK[0]);
  for (const [z0, z1, top] of [[-41.5, -36.2, 17.6], [-23.7, -19.4, 17.6], [16.2, 21.5, 19.4], [32.1, 37.4, 19.4]]) block(z0, z1, top, 0.45);
  block(-36.3, -23.6, 16.2, 0.12, 2);
  block(21.4, 32.2, 16.2, 0.12, 2);
  parapet(out, F, Z(-36.2), Z(-23.7), 16.2, 17.2, 0.3, detail);
  parapet(out, F, Z(21.5), Z(32.1), 16.2, 17.2, 0.3, detail);
  // Slate mansards behind the parapets.
  for (const [z0, z1, deep] of [[-36.4, -23.5, 6], [21.4, 32.2, 9]]) {
    const [a, b] = [F.P(Z(z0), 16.6, -1), F.P(Z(z1), 16.6, -1)];
    const [c, d] = [F.P(Z(z1), 19.4, -3.2), F.P(Z(z0), 19.4, -3.2)];
    quad4(out, 'slate', a, b, c, d, SLATE[0]);
    quad4(out, 'slate', d, c, F.P(Z(z1), 19.6, -deep), F.P(Z(z0), 19.6, -deep), LEAD);
    quad4(out, 'slate', F.P(Z(z1), 14, -deep), F.P(Z(z0), 14, -deep), F.P(Z(z0), 19.6, -deep), F.P(Z(z1), 19.6, -deep), SLATE[1]);
  }
  // Stepped gables of the northern pavilion, with their roundels and ball finials.
  for (const [z0, z1] of [[-41.5, -36.2], [-23.7, -19.4]]) {
    const [u0, u1] = [Z(z0), Z(z1)],
      m = (u0 + u1) / 2,
      w = (u1 - u0) / 2;
    if (detail === 0) continue;
    fbox(out, 'slate', F, u0 + 0.4, u1 - 0.4, 17.5, 19.6, -4, -0.8, LEAD);
    for (const [k, y0, y1] of [[0.92, 17.6, 18.6], [0.6, 18.6, 19.5], [0.3, 19.5, 20.2]]) fbox(out, 'brick', F, m - w * k, m + w * k, y0, y1, -0.75, 0.5, TERRA);
    if (detail < 2) continue;
    const n = detail === 3 ? 12 : 8;
    const disk = (r, d, color, slot) => fan(out, slot, Array.from({ length: n }, (_, i) => F.P(m + r * Math.cos((i / n) * 2 * Math.PI), 17.6 + r * Math.sin((i / n) * 2 * Math.PI), d)), color);
    disk(1.25, 0.56, TERRA_DARK, 'brick');
    disk(0.62, 0.62, WHITE, 'glass');
    const top = F.P(m, 0, -0.1);
    turned(out, 'brick', [top[0], top[2]], [[20.2, 0.18], [20.6, 0.36], [20.95, 0.3], [21.5, 0]], 6, TERRA);
  }
  if (detail === 0) {
    plate(out, 'glass', F, Z(-20), Z(16), 0.3, 4, 0.1, DARK);
    plate(out, 'glass', F, Z(-20), Z(16), 11.9, 13.4, 0.1, PALE_PANE[0]);
  }
  // Courses along the whole front.
  if (detail >= 1) {
    course(out, F, 0, F.length, 4.75, 5.05, 0.55, TERRA);
    course(out, F, 0, F.length, CORNICE - 0.35, CORNICE + 0.1, 0.65, TERRA);
    if (detail >= 2) {
      course(out, F, 0, F.length, 6, 6.15, 0.52, TERRA_DARK);
      course(out, F, Z(-41.5), Z(-19.4), 15.2, 15.5, 0.62, TERRA);
      course(out, F, Z(16.2), Z(37.4), 15.2, 15.5, 0.62, TERRA);
    }
  }
  // Ground floor arches.
  for (const z of [-23.1, ...bays, 19]) doorway(out, F, Z(z), 3.5, 4.1, detail);
  if (detail >= 1) {
    // The dungeon's dark timber front under the southern pavilion, the shop fronts under the northern one.
    plate(out, 'brick', F, Z(21.8), Z(37), 0, 3.1, 0.5, rgb('7d7365'));
    plate(out, 'glass', F, Z(21.8), Z(37.2), 3.1, 4.75, 0.62, DARK);
    plate(out, 'brick', F, Z(-41), Z(-25.4), 0, 4.3, 0.5, rgb('cfc4aa'));
    for (const z of [-38.6, -33.8, -29]) plate(out, 'glass', F, Z(z) - 1.7, Z(z) + 1.7, 0.4, 3.4, 0.56, DARK);
  }
  // First floor: pairs of tall windows between brick piers.
  for (const [i, z] of bays.entries()) {
    const u = Z(z);
    if (detail >= 2) {
      for (const s of [-1, 1]) {
        light(out, F, u + s * 0.82, 6.3, 1.25, 2.05, detail, { bars: 1, rails: 1, pane: PANE[i % 3] });
        light(out, F, u + s * 0.82, 8.6, 1.25, 1, detail, { bars: 1, rails: 0, pane: PANE[(i + 1) % 3] });
      }
      course(out, F, u - 1.75, u + 1.75, 8.38, 8.56, 0.24, TERRA);
    } else light(out, F, u, 6.3, 2.9, 3.3, detail);
    if (detail >= 1) fbox(out, 'brick', F, u - 2.9, u - 2.35, 5.05, CORNICE - 0.35, 0, 0.42, TERRA);
  }
  if (detail >= 1) fbox(out, 'brick', F, Z(16) - 0.35, Z(16) + 0.2, 5.05, CORNICE - 0.35, 0, 0.42, TERRA);
  if (detail === 3) lettering(out, F, 'THE BLACKPOOL TOWER', Z(-8.7), 5.25, 0.62);
  // The pavilions: lunette, three tall arched windows, small lights and tower windows.
  const W = { ...F, P: (u, y, d) => F.P(u, y, d + 0.12) };
  for (const [z, pane] of [[-31.2, PANE[1]], [27, PALE_PANE[2]]]) {
    lunette(out, W, Z(z), 11.6, 5, 3.1, detail, pane);
    if (detail >= 1) for (const d of [-3.6, 0, 3.6]) light(out, W, Z(z) + d, 6.35, 2.4, 3.9, detail, { arch: true, bars: 2, rails: 3, pane: z < 0 ? PANE[0] : PALE_PANE[1] });
    if (detail === 3) for (const d of [-4.6, -3.2, -0.7, 0.7, 3.2, 4.6]) light(out, W, Z(z) + d, 5.15, 0.95, 0.8, 3, { rails: 0 });
  }
  if (detail >= 2) {
    const G = { ...F, P: (u, y, d) => F.P(u, y, d + 0.45) };
    for (const z of [-38.85, -21.5, 18.85, 34.75]) {
      light(out, G, Z(z), 6.6, 1, 2.2, detail, { arch: true });
      light(out, G, Z(z), 11.8, 1, 2, detail, { arch: true });
      if (z > 0) light(out, G, Z(z), 16.4, 0.9, 1.5, detail, { arch: true });
    }
    for (const [z0, z1] of [[16.2, 21.5], [32.1, 37.4]]) course(out, G, Z(z0) - 0.1, Z(z1) + 0.1, 19, 19.5, 0.25, TERRA);
  }
  galleries(out, F, Z, detail);
  corners(out, detail);
}

/** The two glazed roof-garden galleries of the middle range, one stepped back over the other. */
function galleries(out, F, Z, detail) {
  const [u0, u1] = [Z(-19.5), Z(16.3)];
  const wall = (d, y0, y1, slot, color) => plate(out, slot, F, u0, u1, y0, y1, d, color);
  const slope = (d0, y0, d1, y1, color, slot = 'slate') => quad4(out, slot, F.P(u0, y0, d0), F.P(u1, y0, d0), F.P(u1, y1, d1), F.P(u0, y1, d1), color);
  parapet(out, F, u0, u1, CORNICE + 0.1, CORNICE + 0.75, 0.5, detail);
  slope(0.5, CORNICE + 0.75, 0, CORNICE + 0.76, TERRA, 'brick');
  wall(0, CORNICE, 13.5, 'glass', PALE_PANE[0]);
  slope(0.35, 13.45, -4.3, 15.5, rgb('6f7068'));
  wall(-4.3, 15.4, 18.7, 'glass', PALE_PANE[0]);
  slope(-3.85, 18.6, -13.8, 20.6, SLATE[1]);
  // Ends of both galleries.
  for (const [u, s] of [[u0, -1], [u1, 1]]) {
    const ends = [[F.P(u, 11, 0), F.P(u, 13.5, 0), F.P(u, 15.5, -4.3), F.P(u, 11, -4.3)], [F.P(u, 15, -4.3), F.P(u, 18.65, -4), F.P(u, 20.6, -13.8), F.P(u, 15, -13.8)]];
    for (const e of ends) quad4(out, 'brick', ...(s > 0 ? e : e.reverse()), BRICK[1]);
  }
  if (detail < 1) return;
  const bars = (d, y0, y1, n, m) => {
    const W = { ...F, P: (u, y, e) => F.P(u, y, d + e) };
    course(out, W, u0, u1, y0 - 0.12, y0 + 0.12, 0.12, WHITE, 'glass');
    course(out, W, u0, u1, y1 - 0.12, y1 + 0.12, 0.12, WHITE, 'glass');
    if (detail < 2) return;
    for (let i = 0; i <= n; i++) {
      const u = mix(u0 + 0.1, u1 - 0.1, i / n);
      const w = i % m ? 0.07 : 0.2;
      plate(out, 'glass', W, u - w, u + w, y0, y1, 0.07, WHITE);
    }
    if (detail === 3)
      for (let i = 0; i < n; i++) plate(out, 'glass', W, mix(u0, u1, i / n), mix(u0, u1, (i + 0.98) / n), y0 + 0.1, y1 - 0.1, 0.03, i % 2 ? PANE[1] : PALE_PANE[i % 3]);
  };
  bars(0, 12.1, 13.4, pick(detail, 0, 0, 14, 28), detail === 3 ? 4 : 2);
  bars(-4.3, 16.3, 17.4, pick(detail, 0, 0, 14, 28), detail === 3 ? 4 : 2);
  bars(-4.3, 17.6, 18.6, pick(detail, 0, 0, 14, 28), detail === 3 ? 4 : 2);
  course(out, { ...F, P: (u, y, e) => F.P(u, y, e - 4.3) }, u0, u1, 15.5, 16.15, 0.6, TERRA_DARK);
  course(out, { ...F, P: (u, y, e) => F.P(u, y, e - 4.3) }, u0, u1, 18.6, 18.85, 0.7, RED_DARK, 'steel');
  if (detail === 3)
    for (let i = 0; i <= 24; i++) {
      const u = mix(u0 + 0.1, u1 - 0.1, i / 24);
      quad4(out, 'slate', F.P(u - 0.06, 13.5, 0.36), F.P(u + 0.06, 13.5, 0.36), F.P(u + 0.06, 15.56, -4.28), F.P(u - 0.06, 15.56, -4.28), LEAD);
    }
}

/** The rounded corners at both ends of the front and the plainer north, east and south sides. */
function corners(out, detail) {
  if (detail < 1) return;
  const N = wallFace(N1, NW),
    side = wallFace(N2, N1),
    S = wallFace(SW, S1),
    east = wallFace(SE, NE),
    south = wallFace(S1, S2);
  for (const F of [N, side, S]) {
    course(out, F, 0, F.length, 4.75, 5.05, 0.4, TERRA);
    course(out, F, 0, F.length, CORNICE - 0.35, CORNICE + 0.1, 0.5, TERRA);
    course(out, F, 0, F.length, EAVES - 0.35, EAVES + 0.05, 0.6, TERRA);
    plate(out, 'brick', F, 0.2, F.length - 0.2, 0, 4.3, 0.12, rgb('cfc4aa'));
  }
  const bays = 8;
  for (let i = 0; i < bays; i++) {
    const u = ((i + 0.5) / bays) * side.length;
    plate(out, 'glass', side, u - 1.6, u + 1.6, 0.4, 3.5, 0.2, DARK);
    if (detail >= 2) {
      fbox(out, 'brick', side, u + 2.05, u + 2.55, 5.05, CORNICE - 0.35, 0, 0.35, TERRA);
      const half = 1.45;
      const arch = roundArch(half, 5).map(([a, b]) => side.P(u + a, 9 + b * 0.9, 0.05));
      fan(out, 'brick', [side.P(u - half, 7.1, 0.05), side.P(u + half, 7.1, 0.05), ...arch.reverse()], TERRA_DARK);
      for (const s of [-0.7, 0.7]) {
        light(out, side, u + s, 5.35, 0.95, 1.3, detail, { rails: 1 });
        light(out, side, u + s, 12.4, 0.75, 1, detail, { rails: 0, bars: 0 });
      }
    } else light(out, side, u, 5.4, 2.4, 1.3, detail);
  }
  if (detail >= 2) {
    for (const f of [0.28, 0.72]) {
      light(out, N, N.length * f, 5.3, 1.1, 1.3, detail);
      light(out, N, N.length * f, 7.3, 1.6, 3, detail, { pane: TERRA_DARK, frame: TERRA, bars: 0, rails: 0 });
      light(out, S, S.length * f, 5.3, 1, 1.3, detail);
      light(out, S, S.length * f, 7.2, 1, 2.6, detail);
      light(out, S, S.length * f, 12, 0.9, 1.4, detail);
    }
    for (let i = 0; i < 5; i++) {
      const u = N.length * (0.14 + i * 0.18);
      fan(out, 'glass', Array.from({ length: 8 }, (_, k) => N.P(u + 0.38 * Math.cos((k / 8) * 2 * Math.PI), 12.8 + 0.38 * Math.sin((k / 8) * 2 * Math.PI), 0.06)), i === 3 ? WHITE : PANE[0]);
    }
    for (let i = 0; i < 12; i++)
      for (const y of [5, 9]) light(out, east, 3 + i * 6.6, y, 1.5, 2.1, detail, { rails: 1 });
    for (let i = 0; i < 6; i++) light(out, south, 5 + i * 8, 7.5, 1.6, 2, detail);
  }
}

/** The raised block the legs stand on, its corner turrets, and the glazed roofs to the south of it. */
function roofs(out, detail) {
  const sides = [[[-16.5, -17.8], [-16.5, 17.8]], [[-16.5, 17.8], [16.5, 17.8]], [[16.5, 17.8], [16.5, -17.8]], [[16.5, -17.8], [-16.5, -17.8]]];
  for (const [i, [a, b]] of sides.entries()) {
    const F = wallFace(a, b);
    fbox(out, 'brick', F, 0, F.length, ROOF - 0.4, 23.5, -0.5, 0.25, TERRA, { bottom: true });
    if (detail < 2) continue;
    const n = detail === 3 ? 14 : 7;
    for (let k = 1; k < n - 1; k++) if (i === 0 || detail === 3) plate(out, 'brick', F, mix(0, F.length, k / n) + 0.35, mix(0, F.length, (k + 1) / n) - 0.35, 22.5, 23.2, 0.28, TERRA_DARK);
  }
  for (const [x, z] of [[-15, -15.6], [-15, 15.6]]) {
    abox(out, 'brick', [x - 2.1, 14, z - 2.5], [x + 2.1, 25, z + 2.5], BRICK[2], { bottom: false });
    if (detail < 1) continue;
    abox(out, 'brick', [x - 2.4, 24.1, z - 2.8], [x + 2.4, 24.6, z + 2.8], TERRA);
    abox(out, 'brick', [x - 2.4, 25, z - 2.8], [x + 2.4, 25.35, z + 2.8], TERRA);
    if (detail < 2) continue;
    for (const [a, b] of [[-2.1, -2.5], [-2.1, 2.5], [2.1, -2.5], [2.1, 2.5]]) turned(out, 'brick', [x + a, z + b], [[25.35, 0.16], [25.8, 0.34], [26.1, 0.3], [26.5, 0]], 5, TERRA);
    const F = facade([x - 2.1, z - 2.5], [0, 1]);
    light(out, F, 2.5, 20.8, 1.7, 2.4, detail, { arch: true, pane: TERRA_DARK, frame: TERRA, bars: 0, rails: 0 });
  }
  // Pitched glass over the old roof garden and circus stairs.
  const ranges = [[18.2, 26], [26, 34], [34, 41.6]];
  for (const [z0, z1] of ranges) {
    const [x0, x1] = [-12, 27.6],
      m = (z0 + z1) / 2,
      [low, high] = [12.4, 15.2];
    quad4(out, 'glass', [x1, low, z0], [x0, low, z0], [x0, high, m], [x1, high, m], PANE[1]);
    quad4(out, 'glass', [x0, low, z1], [x1, low, z1], [x1, high, m], [x0, high, m], PANE[0]);
    tri(out, 'brick', [x0, low, z0], [x0, low, z1], [x0, high, m], BRICK[1]);
    tri(out, 'brick', [x1, low, z1], [x1, low, z0], [x1, high, m], BRICK[1]);
    if (detail < 2) continue;
    const n = detail === 3 ? 12 : 6;
    for (let i = 0; i <= n; i++) {
      const x = mix(x0 + 0.2, x1 - 0.2, i / n);
      quad4(out, 'glass', [x + 0.1, low + 0.06, z0], [x - 0.1, low + 0.06, z0], [x - 0.1, high + 0.06, m], [x + 0.1, high + 0.06, m], LEAD);
      quad4(out, 'glass', [x - 0.1, low + 0.06, z1], [x + 0.1, low + 0.06, z1], [x + 0.1, high + 0.06, m], [x - 0.1, high + 0.06, m], LEAD);
    }
    abox(out, 'slate', [x0, high - 0.05, m - 0.14], [x1, high + 0.14, m + 0.14], LEAD, { bottom: false });
  }
  if (detail < 2) return;
  // Plant on the roofs, and the pads under the legs.
  for (const [lo, hi, color] of [[[-14, 22.5, -4.6], [-11.6, 24.6, 3.4], LEAD], [[19, 15.5, -8], [23, 17.6, -2], LEAD], [[20, 15.5, 4], [24.4, 17, 9], FLAT], [[4, 22.5, 12.6], [9, 24, 16], LEAD]]) abox(out, 'slate', lo, hi, color, { bottom: false });
  for (const x of [-1, 1]) for (const z of [-1, 1]) for (const i of [0, 1]) for (const j of [0, 1]) {
    const [a, b] = [table(HALF, ROOF), table(LEG, ROOF)];
    abox(out, 'brick', [x * (a - i * b) - 0.55, ROOF - 0.2, z * (a - j * b) - 0.55], [x * (a - i * b) + 0.55, ROOF + 0.5, z * (a - j * b) + 0.55], FLAT, { bottom: false });
  }
}

// ---------------------------------------------------------------- the former Woolworths building
/** The street falls towards the south: the neighbor stands a little lower. */
const lowered = (out, by) => {
  const down = (p) => [p[0], p[1] - by, p[2]];
  return {
    addTriangle: (slot, ref, p, ...rest) => out.addTriangle(slot, ref, p.map(down), ...rest),
    addQuad: (slot, ref, p, ...rest) => out.addQuad(slot, ref, p.map(down), ...rest),
    addConvexPolygon: (slot, ref, p, ...rest) => out.addConvexPolygon(slot, ref, p.map(down), ...rest),
    addCap: (slot, ref, outer, holes, y, ...rest) => out.addCap(slot, ref, outer, holes, (p) => y(p) - by, ...rest),
  };
};
const SHOP = [[-27.3, 45.3], [-28.1, 77.7], [-23.4, 82.4], [-5.8, 78.6], [16, 70.7], [22.3, 65.5], [27.7, 57.6], [27.2, 45]];
function woolworths(out, detail) {
  extrude(out, 'brick', SHOP, FOOT, 17.4, CREAM[0], { topSlot: 'slate', topColor: FLAT });
  // Set-back storey, and the clock tower at the corner to the promenade.
  extrude(out, 'brick', [[-20, 47], [-20.6, 70], [-8, 70], [6, 65.4], [17, 58], [17, 47]], 17, 20.8, CREAM[0], { topSlot: 'slate', topColor: FLAT });
  const T = wallFace(SHOP[1], SHOP[2]);
  const m = T.length / 2;
  const tower = (half, y0, y1, d, back, color = CREAM[0]) => fbox(out, 'brick', T, m - half, m + half, y0, y1, -back, d, color);
  tower(3.5, FOOT, 19.6, 0.7, 6.6);
  tower(3.05, 19.6, 25.6, 0.35, 6.2);
  tower(2.75, 25.6, 28.2, 0.1, 5.9);
  if (detail >= 1) {
    tower(2.3, 28.2, 29, -0.3, 5.3, CREAM_DARK);
    const faces = [T, facade(T.P(m + 3.05, 0, 0.35).filter((_, i) => i !== 1), [-T.normal[0], -T.normal[1]]), facade(T.P(m - 3.05, 0, -6.2).filter((_, i) => i !== 1), [T.normal[0], T.normal[1]])];
    for (const [i, F] of faces.entries()) {
      const [u, d] = i ? [3.2, 0.06] : [m, 0.42];
      const n = detail === 3 ? 20 : 10;
      fan(out, 'glass', Array.from({ length: n }, (_, k) => F.P(u + 1.7 * Math.cos((k / n) * 2 * Math.PI), 22.6 + 1.7 * Math.sin((k / n) * 2 * Math.PI), d)), rgb('cfc7ae'));
      if (detail < 2) continue;
      for (let k = 0; k < 12; k++) {
        const t = (k / 12) * 2 * Math.PI;
        strip(out, F.P(u + 1.25 * Math.cos(t), 22.6 + 1.25 * Math.sin(t), d + 0.05), F.P(u + 1.6 * Math.cos(t), 22.6 + 1.6 * Math.sin(t), d + 0.05), [F.normal[0], 0, F.normal[1]], 0.14, DARK, 'glass');
      }
      strip(out, F.P(u, 22.6, d + 0.07), F.P(u - 0.55, 23.4, d + 0.07), [F.normal[0], 0, F.normal[1]], 0.13, DARK, 'glass');
      strip(out, F.P(u, 22.6, d + 0.07), F.P(u + 0.25, 23.95, d + 0.07), [F.normal[0], 0, F.normal[1]], 0.1, DARK, 'glass');
      if (detail === 3) for (const s of [-1.5, -0.5, 0.5, 1.5]) plate(out, 'brick', F, u + s - 0.14, u + s + 0.14, 25.2, 28, d - 0.2, CREAM_DARK);
    }
  }
  // Fronts: slim ribs from the canopy to the attic, dark glass and brick-brown panels between them.
  for (const [i, count] of detail === 1 ? [[0, 8], [2, 6], [3, 6]] : [[0, 12], [2, 7], [3, 9], [4, 3], [5, 3]]) {
    const F = wallFace(SHOP[i], SHOP[i + 1]);
    const [u0, u1] = [i === 0 ? 1 : i === 2 ? 3.2 : 0.6, i === 0 ? F.length - 3.4 : F.length - 0.6];
    if (detail === 0) {
      plate(out, 'glass', F, u0, u1, 5.4, 14.6, 0.1, SPANDREL);
      continue;
    }
    plate(out, 'glass', F, u0, u1, 0.3, 3.6, 0.1, DARK);
    course(out, F, 0, F.length, 3.7, 4.7, 1, CREAM[1]);
    plate(out, 'glass', F, u0, u1, 5.4, 14.4, 0.08, SPANDREL);
    course(out, F, 0, F.length, 17, 17.6, 0.35, CREAM[1]);
    const n = count;
    for (let k = 0; k <= n; k++) {
      const u = mix(u0, u1, k / n);
      fbox(out, 'brick', F, u - 0.42, u + 0.42, 5, 15, 0, 0.42, CREAM[k % 2]);
    }
    if (detail < 2) continue;
    for (let k = 0; k < n; k++) {
      const [a, b] = [mix(u0, u1, k / n) + 0.5, mix(u0, u1, (k + 1) / n) - 0.5];
      for (const y of [5.5, 8, 10.5, 12.9]) plate(out, 'glass', F, a, b, y, y + 1.45, 0.14, PANE[(k + Math.round(y)) % 3]);
      if (detail === 3) {
        for (const y of [5.5, 8, 10.5, 12.9]) plate(out, 'glass', F, (a + b) / 2 - 0.05, (a + b) / 2 + 0.05, y, y + 1.45, 0.18, CREAM_DARK);
        plate(out, 'glass', F, a + 0.1, b - 0.1, 15.5, 16.4, 0.06, PANE[0]);
      }
    }
  }
}

/**
 * The Comedy Carpet, a cross of granite panels let into the promenade: jokes and catchphrases in black, red and blue. Read
 * from the tower's side, its lines run north to south. Drawn as rows without overlaps: each panel is a stack of lines, each
 * line a run of letters and gaps. `PROMENADE`, below Y = 0, is the ground under the paving, level there (terrain/site-grades.json).
 */
const PROMENADE = -0.8;
const CARPET = [
  // [sea edge, land edge, north edge, south edge] of its three parts
  [-105.8, -86.6, -15.4, 7.8],
  [-86.6, -62.6, -34.2, 28.6],
  [-62.6, -58.6, -13.4, 10.1],
];
const chance = (...v) => {
  const n = Math.sin(v.reduce((a, x, i) => a + x * [12.9898, 78.233, 37.719, 9.151][i % 4], 4.1)) * 43758.5453;
  return n - Math.floor(n);
};
/** Where the greeting stands, at the foot of the cross. */
const GREETING = [-66.4, -58.6, -13.4, 10.1];
function carpet(out, detail) {
  // The World paints its paving some 20 cm above the ground, and paths 40 cm: the granite lies just over them.
  const y = PROMENADE + 0.48;
  const rect = (x0, x1, z0, z1, color) => quad4(out, 'slate', [x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], color);
  if (detail === 1) return CARPET.forEach(([x0, x1, z0, z1]) => rect(x0, x1, z0, z1, blend(GRANITE[0], INK[2], 0.24)));
  // The border: pale stones with brown plaques. Each run is [from, to] along one axis at [from, to] on the other.
  const wide = 1.05;
  const run = (x0, x1, z0, z1) => {
    const alongX = x1 - x0 > z1 - z0,
      long = alongX ? x1 - x0 : z1 - z0,
      n = Math.max(1, Math.round(long / 5.4));
    const cell = (f, g, color) => (alongX ? rect(mix(x0, x1, f), mix(x0, x1, g), z0, z1, color) : rect(x0, x1, mix(z0, z1, f), mix(z0, z1, g), color));
    for (let i = 0; i < n; i++) {
      cell(i / n, (i + 0.32) / n, BORDER);
      cell((i + 0.32) / n, (i + 0.68) / n, PLAQUE);
      cell((i + 0.68) / n, (i + 1) / n, BORDER);
    }
  };
  const [sea, wings, foot] = CARPET;
  run(sea[0], sea[0] + wide, sea[2], sea[3]);
  for (const [z, w] of [[sea[2], 0], [sea[3] - wide, 0], [wings[2], 1], [wings[3] - wide, 1]]) {
    const part = w ? wings : sea;
    run(part[0] + (w ? 0 : wide), w ? part[1] : part[1] + wide, z, z + wide);
  }
  run(wings[0], wings[0] + wide, wings[2] + wide, sea[2]);
  run(wings[0], wings[0] + wide, sea[3], wings[3] - wide);
  run(wings[1] - wide, wings[1], wings[2] + wide, foot[2]);
  run(wings[1] - wide, wings[1], foot[3], wings[3] - wide);

  // The panels.
  const fields = [
    [sea[0] + wide, wings[0] + wide, sea[2] + wide, sea[3] - wide],
    [wings[0] + wide, GREETING[0], wings[2] + wide, wings[3] - wide],
    [GREETING[0], wings[1] - wide, wings[2] + wide, foot[2]],
    [GREETING[0], wings[1] - wide, foot[3], wings[3] - wide],
  ];
  for (const [part, [x0, x1, z0, z1]] of fields.entries()) {
    const cols = Math.max(1, Math.round((x1 - x0) / 4)),
      rows = Math.round((z1 - z0) / 4.3);
    for (let i = 0; i < cols; i++)
      for (let k = 0; k < rows; k++) {
        const [a, b] = [mix(x0, x1, i / cols), mix(x0, x1, (i + 1) / cols)],
          [c, d] = [mix(z0, z1, k / rows), mix(z0, z1, (k + 1) / rows)];
        const seed = chance(part, i, k),
          stone = GRANITE[Math.floor(chance(k, i, part) * 4)];
        const ink = seed < 0.24 ? INK_BLUE : seed < 0.36 ? INK_RED : INK[Math.floor(seed * 30) % 3];
        // Loud panels of few big words, plain ones of many small lines, a solid one here and there.
        const solid = seed > 0.94 || (seed < 0.24 && seed > 0.2),
          lines = detail === 2 ? 2 : seed > 0.76 || solid ? 3 : 5 + (Math.floor(seed * 100) % 3);
        const ground = solid ? blend(ink, stone, 0.18) : stone,
          letter = solid ? stone : blend(ink, stone, 0.22);
        const step = (b - a) / lines;
        for (let n = 0; n < lines; n++) {
          const [p, q] = [a + n * step + step * 0.24, a + n * step + step * 0.78];
          rect(a + n * step, p, c, d, ground);
          rect(q, a + (n + 1) * step, c, d, ground);
          if (detail === 2) {
            rect(p, q, c, d, blend(ground, letter, 0.52));
            continue;
          }
          const words = lines === 3 ? 4 : 3;
          const inset = 0.25 + chance(n, i, k) * 0.7;
          let at = c;
          for (let w = 0; w < words; w++) {
            const from = mix(c + inset, d - inset, w / words) + 0.1,
              to = mix(c + inset, d - inset, (w + 0.74 + chance(w, n, k) * 0.24) / words);
            rect(p, q, at, from, ground);
            rect(p, q, from, to, w % 3 === 1 && lines > 3 ? blend(letter, ground, 0.35) : letter);
            at = to;
          }
          rect(p, q, at, d, ground);
        }
      }
  }
  rect(...GREETING, GRANITE[2]);
  // "Nice to see you, to see you nice", read from the road with one's back to the tower.
  const F = { normal: [0, 1], P: (u, v) => [-v, y + 0.05, -u] };
  for (const [text, v, height] of [['NICE TO SEE YOU -', 63.4, 1.75], ['TO SEE YOU... NICE!', 60.4, 1.75]]) writing(out, F, text, v, height);
  // Its rim, a low step down to the paving, and the masts, bent toward the land.
  const ring = [[-105.8, -15.4], [-86.6, -15.4], [-86.6, -34.2], [-62.6, -34.2], [-62.6, -13.4], [-58.6, -13.4], [-58.6, 10.1], [-62.6, 10.1], [-62.6, 28.6], [-86.6, 28.6], [-86.6, 7.8], [-105.8, 7.8]];
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    quad4(out, 'slate', [b[0], y - 0.5, b[1]], [a[0], y - 0.5, a[1]], [a[0], y, a[1]], [b[0], y, b[1]], GRANITE[3]);
  }
  const bend = pick(detail, 0, 0, 3, 6);
  for (const [x, z] of [[-110.6, 37.8], [-113.6, 28.5], [-110.4, 20.6], [-112, 11.1], [-113, 1.3], [-112.9, -8.4], [-112, -18], [-110, -27.6], [-113.6, -35.8], [-111.3, -45.5]]) {
    const at = (f) => [x + 2.7 * f * f * f, PROMENADE - 0.8 + 8.8 * f, z];
    for (let i = 0; i < bend; i++) member(out, at(i / bend), at((i + 1) / bend), [0, 0, 1], mix(0.42, 0.16, (i + 0.5) / bend), 0.24, MAST, detail);
  }
}

function build(out, detail) {
  if (detail > 0) carpet(out, detail);
  masses(out, detail);
  ballroomRoof(out, detail);
  promenade(out, detail);
  roofs(out, detail);
  woolworths(lowered(out, 0.65), detail);
  legs(out, detail);
  girders(out, detail);
  lifts(out, detail);
  crown(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['brick', 'slate', 'steel', 'glass'] });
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
