/**
 * Gur-e-Amir in Samarkand, the mausoleum of Timur (1404) as restored since the 1950s and completed with
 * its two court minarets in 1996: the ribbed azure dome with sixty-four ribs on a tall inscribed drum,
 * over an octagon in glazed brick; the court front with its white iwan between two-storey arcades; the
 * brick shell of the great western iwan; Ulugh Beg's gallery on the east; and the free-standing entrance
 * portal with its stalactite hood on the far side of a walled court, between the low brick foundations
 * of the vanished madrasa and khanqah.
 *
 * Frame (footprint.json): the dome's centre is the origin, +Z runs to the entrance portal (north-northwest)
 * and +X to the west. Plan is the mapped one; heights are read from the photographs in
 * reference-observations.json, scaled by the published dome (15 m across, 12.5 m high) and total height
 * (34.09 m). One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  tile: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.42 },
  dome: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.34 },
  marble: { slot: 'foundation', graph: 'stone_marble', roughness: 0.8 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.65 },
};

const BRICK = rgb('dcbc92'),
  PALE = rgb('e6cba6'),
  RUIN = rgb('c4a47b'),
  ROOF = rgb('b59c7b'),
  SHADE = rgb('7b6044');
const BLUE = rgb('5a72aa'),
  NAVY = rgb('40548a'),
  MIX = rgb('8799bf'),
  TEAL = rgb('3f9dab'),
  WHITE = rgb('e9ebe4'),
  OCHRE = rgb('c98f56');
const AZURE = rgb('3a9db4'),
  AZURE_LIGHT = rgb('55b4c4'),
  AZURE_DEEP = rgb('27728f'),
  COBALT = rgb('27508f'),
  YELLOW = rgb('d9b964');
const DRUM = rgb('d6bd98'),
  PLASTER = rgb('efece3'),
  GREY = rgb('b9bbbb'),
  STONE = rgb('d9d8d1'),
  PAVE = rgb('cdc4b2'),
  GOLD = rgb('e2ad3c'),
  DARK = rgb('3a322c');

const TAU = Math.PI * 2;
const TOP = { octagon: 11.2, drum: 19.3, wing: 8.9, front: 13, gate: 14.4, minaret: 26 };
const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
const arch = ({ u, half, low, spring, rise }, steps) => [
  [u - half, low],
  ...pointedArch(half, rise, steps).map(([a, y]) => [u + a, spring + y]),
  [u + half, low],
];

/** A wall panel u0..u1, y0..y1 with arched holes standing side by side in it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], holes, d, color) {
  let from = u0;
  for (const hole of holes) {
    const inner = hole.slice(1, -1);
    const [left, low] = hole[0],
      right = hole.at(-1)[0];
    if (left > from + 0.005) flat(out, slot, F, from, left, y0, y1, d, color);
    if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
    for (let i = 0; i + 1 < inner.length; i++) {
      const [a, y] = inner[i],
        [b, Y] = inner[i + 1];
      quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
    }
    from = right;
  }
  if (u1 > from + 0.005) flat(out, slot, F, from, u1, y0, y1, d, color);
}

/** The reveal of an arch: front edge at dA, back at dB. */
function reveal(out, slot, F, hole, dA, dB, color) {
  for (let i = 0; i + 1 < hole.length; i++)
    quad4(out, slot, F.P(...hole[i], dA), F.P(...hole[i], dB), F.P(...hole[i + 1], dB), F.P(...hole[i + 1], dA), color);
}

const pane = (out, slot, F, hole, d, color) =>
  fan(
    out,
    slot,
    hole
      .slice()
      .reverse()
      .map(([u, y]) => F.P(u, y, d)),
    color,
  );

/** A raised moulding round an arch. */
function archivolt(out, slot, F, a, wide, steps, d, color) {
  const inner = arch(a, steps),
    outer = arch({ ...a, half: a.half + wide, rise: a.rise + wide * 1.25 }, steps);
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

/** A band of white script on a blue ground: upright strokes of two heights and a running stroke. */
function script(out, F, u0, u1, y0, y1, d, detail) {
  flat(out, 'tile', F, u0, u1, y0, y1, d, detail < 2 ? MIX : BLUE);
  if (detail < 2) return;
  const h = y1 - y0,
    n = Math.max(3, Math.round((u1 - u0) / (detail === 3 ? 0.36 : 0.9)));
  flat(out, 'tile', F, u0 + 0.08, u1 - 0.08, y0 + h * 0.3, y0 + h * 0.4, d + 0.04, WHITE);
  for (let i = 0; i < n; i++) {
    const u = u0 + 0.12 + ((u1 - u0 - 0.24) * (i + 0.5)) / n,
      w = detail === 3 ? 0.05 : 0.1,
      up = [0.86, 0.6, 0.82, 0.52, 0.9][i % 5];
    flat(out, 'tile', F, u - w, u + w, y0 + h * 0.14, y0 + h * up, d + 0.04, WHITE);
  }
}

/** A stalactite hood in a niche: tiers of prisms closing from the back wall to the arch's apex. */
function hood(out, F, a, back, tiers, facets, colors) {
  const profile = pointedArch(a.half, a.rise, 24);
  const widthAt = (t) => {
    const y = a.rise * t;
    for (let i = 0; i < 24; i++)
      if (profile[i + 1][1] >= y) {
        const [p, q] = [profile[i], profile[i + 1]];
        return -(p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1] || 1));
      }
    return 0;
  };
  const ring = (k, y) => {
    const t = k / tiers,
      w = Math.max(0.12, widthAt(Math.min(0.985, t)));
    return Array.from({ length: facets + 1 }, (_, i) => {
      const s = (i / facets) * 2 - 1,
        zig = i % 2 ? 0.9 : 1;
      const x = Math.sign(s) * (1 - (1 - Math.abs(s)) * (1 - Math.abs(s))) * w * (i === 0 || i === facets ? 1 : zig);
      const deep = back * (1 - Math.pow(Math.abs(s), 3)) * (0.18 + 0.82 * (w / a.half)) * zig;
      return F.P(a.u + x, y, -deep);
    });
  };
  for (let k = 0; k < tiers; k++) {
    const y = a.spring + (a.rise * k) / tiers,
      Y = a.spring + (a.rise * (k + 1)) / tiers;
    const low = ring(k, y),
      high = ring(k, Y),
      next = ring(k + 1, Y);
    for (let i = 0; i < facets; i++) {
      quad4(out, 'tile', low[i], low[i + 1], high[i + 1], high[i], colors[(i + k) % colors.length]);
      quad4(out, 'tile', high[i], high[i + 1], next[i + 1], next[i], colors[(i + k + 1) % colors.length]);
    }
  }
  return ring(0, a.spring);
}

/** The dome: sixty-four ribs over a pointed, slightly swelling profile. */
const DOME = [
  [19.75, 7.32],
  [20.5, 7.45],
  [21.4, 7.52],
  [22.6, 7.51],
  [23.6, 7.4],
  [24.6, 7.2],
  [25.5, 6.92],
  [26.4, 6.54],
  [27.2, 6.12],
  [28, 5.62],
  [28.7, 5.02],
  [29.3, 4.4],
  [29.9, 3.7],
  [30.5, 2.88],
  [31.05, 2],
  [31.55, 1.12],
  [31.95, 0.42],
];
function dome(out, detail) {
  const rows = pick(detail, [0, 3, 7, 11, 16], [0, 2, 4, 6, 8, 10, 12, 14, 16], [0, 1, 3, 5, 7, 9, 11, 13, 15, 16], DOME.map((_, i) => i)).map(
    (i) => DOME[i],
  );
  const ribs = 64;
  if (detail < 2) {
    // From afar the ribs are a stripe of light and shade.
    const n = pick(detail, 24, 64);
    for (let j = 0; j + 1 < rows.length; j++)
      for (let i = 0; i < n; i++) {
        const at = ([y, r], k) => [r * Math.cos((k / n) * TAU), y, r * Math.sin((k / n) * TAU)];
        quad4(out, 'dome', at(rows[j], i), at(rows[j + 1], i), at(rows[j + 1], i + 1), at(rows[j], i + 1), j === 0 ? AZURE_DEEP : i % 2 ? AZURE : AZURE_DEEP);
      }
  } else {
    // Each rib a rounded bead; the groove between two lies 5 % deeper.
    const bead = detail === 3 ? [[0, 0], [0.2, 0.66], [0.5, 1], [0.8, 0.66]] : [[0, 0], [0.5, 1]];
    const at = ([y, r], rib, [t, up]) => {
      const a = ((rib + t) / ribs) * TAU,
        R = r * (0.945 + 0.055 * up);
      return [R * Math.cos(a), y, R * Math.sin(a)];
    };
    for (let j = 0; j + 1 < rows.length; j++)
      for (let rib = 0; rib < ribs; rib++)
        for (let b = 0; b < bead.length; b++) {
          const p = bead[b],
            q = bead[b + 1] ?? [1, 0];
          const edge = b === 0 || b === bead.length - 1;
          const color = detail === 3 ? (edge ? ((j + rib) % 2 ? AZURE : AZURE_DEEP) : (j + rib) % 2 ? AZURE_LIGHT : AZURE) : (j + b) % 2 ? AZURE_LIGHT : AZURE;
          quad4(out, 'dome', at(rows[j], rib, p), at(rows[j + 1], rib, p), at(rows[j + 1], rib, q), at(rows[j], rib, q), color);
        }
    if (detail === 3) {
      // Cobalt lozenges with a yellow heart up every rib.
      const radius = (y) => {
        const j = Math.max(0, DOME.findIndex(([v]) => v > y) - 1);
        const [p, q] = [DOME[j], DOME[j + 1]];
        return p[1] + ((q[1] - p[1]) * (y - p[0])) / (q[0] - p[0]);
      };
      for (let rib = 0; rib < ribs; rib++)
        for (let k = 0; k < 9; k++) {
          const y = 20.45 + k * 1.02 + (rib % 2 ? 0.5 : 0),
            r = radius(y);
          if (y > 29.6) continue;
          const a = ((rib + 0.5) / ribs) * TAU;
          const spot = (h, w, up, color) => {
            const p = (dy, da) => {
              const R = radius(y + dy) + up;
              return [R * Math.cos(a + da / r), y + dy, R * Math.sin(a + da / r)];
            };
            quad4(out, 'dome', p(-h, 0), p(0, -w), p(h, 0), p(0, w), color);
          };
          spot(0.36, 0.17 * Math.min(1, r / 6), 0.05, COBALT);
          spot(0.13, 0.075, 0.09, YELLOW);
        }
    }
  }
  // Stalactites under the ribs, then the finial.
  if (detail === 3)
    for (let i = 0; i < ribs; i++) {
      const a = ((i + 0.5) / ribs) * TAU;
      const F = facade([7.04 * Math.cos(a), 7.04 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      const p = [F.P(-0.27, 19.78, 0.3), F.P(0.27, 19.78, 0.3), F.P(0, 19.16, 0.06), F.P(-0.27, 19.78, 0), F.P(0.27, 19.78, 0)];
      tri(out, 'tile', p[2], p[1], p[0], i % 2 ? AZURE : COBALT);
      tri(out, 'tile', p[2], p[0], p[3], NAVY);
      tri(out, 'tile', p[2], p[4], p[1], NAVY);
    }
  lathe(out, 'dome', [0, 0], [[19.35, 7.1, 7.1], [19.78, 7.34, 7.34]], pick(detail, 16, 32, 64, 64), NAVY, { capTop: false });
  const sides = pick(detail, 4, 6, 8, 12);
  const finial =
    detail < 2
      ? [[31.8, 0.4, 0.4], [32.9, 0.42, 0.42], [34.1, 0, 0]]
      : [[31.85, 0.44, 0.44], [32.2, 0.22, 0.22], [32.35, 0.3, 0.3], [32.6, 0.43, 0.43], [32.85, 0.4, 0.4], [33.15, 0.14, 0.14], [33.35, 0.2, 0.2], [33.5, 0.1, 0.1], [34.09, 0, 0]];
  lathe(out, 'gold', [0, 0], finial, sides, GOLD);
}

/** The drum: tan brick, a tall band of angular Kufic, two narrow bands and the azure collar. */
function drum(out, detail) {
  const n = pick(detail, 16, 32, 64, 64),
    r = 7.08;
  const band = (y, Y, color, slot = 'tile') =>
    lathe(out, slot, [0, 0], [[y, r, r], [Y, r, r]], n, color, { capTop: false });
  band(TOP.octagon - 0.6, 17.95, DRUM, 'brick');
  band(17.95, 19.35, detail ? BLUE : AZURE_DEEP);
  if (detail === 0) return;
  const wall = (i) => {
    const a = (i / n) * TAU,
      b = ((i + 1) / n) * TAU;
    const F = facade([r * Math.cos(b), r * Math.sin(b)], [Math.cos(a) - Math.cos(b), Math.sin(a) - Math.sin(b)]);
    return { ...F, length: 2 * r * Math.sin(Math.PI / n) };
  };
  for (let i = 0; i < n; i++) {
    const F = wall(i),
      L = F.length;
    // Narrow bands: rings of blue at three heights.
    flat(out, 'tile', F, 0, L, 16.05, 16.3, 0.05, detail === 1 ? MIX : BLUE);
    if (detail === 1) {
      flat(out, 'tile', F, L * 0.25, L * 0.62, 12.2, 15.4, 0.06, i % 3 ? MIX : WHITE);
      continue;
    }
    flat(out, 'tile', F, 0, L, 17.3, 17.42, 0.05, NAVY);
    flat(out, 'tile', F, 0, L, 11.75, 11.95, 0.05, BLUE);
    for (const [u, y] of [[L * 0.28, 16.8], [L * 0.78, 16.8]]) {
      const s = 0.17;
      quad4(out, 'tile', F.P(u, y - s * 1.5, 0.05), F.P(u + s, y, 0.05), F.P(u, y + s * 1.5, 0.05), F.P(u - s, y, 0.05), i % 2 ? NAVY : TEAL);
    }
    if (detail === 3)
      for (const u of [0.12, 0.38, 0.64, 0.9])
        for (const y of [18.2, 18.66, 19.08])
          flat(out, 'tile', F, L * u - 0.06, L * u + 0.06, y - 0.1, y + 0.1, 0.05, (Math.round(u * 8) + Math.round(y * 2)) % 2 ? AZURE_LIGHT : WHITE);
    // Kufic letters 3 m tall: uprights, hooks and a base line, white edged in navy.
    const k = i % 8;
    const tall = [15.3, 15.3, 13.1, 15.3, 14.2, 13.1, 15.3, 14.6][k];
    const stroke = (a, b, y, Y) => {
      flat(out, 'tile', F, a - 0.05, b + 0.05, y, Y + 0.05, 0.045, NAVY);
      flat(out, 'tile', F, a, b, y + 0.04, Y, 0.09, WHITE);
    };
    stroke(L * 0.16, L * 0.36, 12.35, tall);
    stroke(L * 0.6, L * 0.8, 12.35, k === 2 || k === 5 ? 15.3 : 13.4);
    if (k !== 3) flat(out, 'tile', F, L * 0.36, L * 0.6, 12.35, 12.6, 0.09, WHITE);
    if (k === 1 || k === 4 || k === 6) flat(out, 'tile', F, L * 0.36, L * 0.95, 14.1, 14.32, 0.09, WHITE);
    // A window on each quarter.
    if (i % 16 === 7) {
      flat(out, 'tile', F, -0.12, L + 0.12, 14.2, 16.1, 0.12, OCHRE);
      flat(out, 'tile', F, 0.02, L - 0.02, 14.36, 15.92, 0.17, DARK);
      if (detail === 3)
        for (const t of [0.25, 0.5, 0.75]) {
          flat(out, 'tile', F, L * t - 0.03, L * t + 0.03, 14.36, 15.92, 0.21, PALE);
          flat(out, 'tile', F, 0.02, L - 0.02, 14.36 + 1.56 * t - 0.03, 14.36 + 1.56 * t + 0.03, 0.22, PALE);
        }
    }
  }
}

/** The octagon in glazed brick: a navy lattice with turquoise crosses over tan brick, marble below. */
const OCTAGON = [
  [-4.5, -9.15],
  [4.1, -9.1],
  [8.3, -4.7],
  [8.3, 4],
  [4.1, 8.4],
  [-4.5, 8.4],
  [-8.75, 3.95],
  [-8.75, -4.7],
];
function octagon(out, detail) {
  extrude(out, 'brick', OCTAGON, -1.2, TOP.octagon, BRICK, { topColor: ROOF });
  if (detail === 0) return;
  const faces = [
    [[4.1, -9.1], [-4.5, -9.15]],
    [[8.3, -4.7], [4.1, -9.1]],
    [[-4.5, -9.15], [-8.75, -4.7]],
    [[-8.75, -4.7], [-8.75, 3.95]],
  ];
  for (const [k, [a, b]] of faces.entries()) {
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const low = k === 3 ? 8.4 : 1.7;
    if (k !== 3) fbox(out, 'marble', F, -0.05, L + 0.05, -1.2, 1.3, -0.1, 0.12, STONE);
    if (detail === 1) {
      flat(out, 'tile', F, 0.2, L - 0.2, low, 10.4, 0.12, rgb('7f9a9c'));
      flat(out, 'tile', F, 0, L, 10.5, 11.1, 0.14, MIX);
      continue;
    }
    script(out, F, 0.05, L - 0.05, 10.45, 11.1, 0.06, detail);
    for (const u of [0.12, L - 0.42]) flat(out, 'tile', F, u, u + 0.3, low - 0.3, 10.4, 0.05, NAVY);
    flat(out, 'tile', F, 0.42, L - 0.42, low - 0.3, low, 0.05, NAVY);
    // Lattice bars clipped to the panel.
    const lo = [0.5, low],
      hi = [L - 0.5, 10.35],
      gap = detail === 3 ? 1.8 : 2.4,
      w = detail === 3 ? 0.13 : 0.2;
    for (const s of [1, -1])
      for (let c = -14; c < 26; c++) {
        // The line y = s * u + c * gap inside the panel.
        const at = (u) => s * u + c * gap;
        let [u, v] = [lo[0], hi[0]];
        const cross = (y) => (y - c * gap) / s;
        const [p, q] = [cross(lo[1]), cross(hi[1])].sort((m, n) => m - n);
        u = Math.max(u, p);
        v = Math.min(v, q);
        if (v - u < w * 1.5) continue;
        const e = w * 0.707;
        const bar = [
          [u - e * s * 0.5, at(u) + e * 0.5],
          [u + e * s * 0.5, at(u) - e * 0.5],
          [v + e * s * 0.5, at(v) - e * 0.5],
          [v - e * s * 0.5, at(v) + e * 0.5],
        ].map(([m, n]) => F.P(m, n, s > 0 ? 0.05 : 0.09));
        quad4(out, 'tile', ...(s > 0 ? bar : bar.reverse()), NAVY);
      }
    // A turquoise swastika-like cross in every mesh, drawn as two bars.
    for (let i = 0; i < 12; i++)
      for (let j = -12; j < 24; j++) {
        const u = ((i - j) * gap) / 2,
          y = ((i + j + 1) * gap) / 2 + 0;
        if (u < lo[0] + 0.45 || u > hi[0] - 0.45 || y < lo[1] + 0.45 || y > hi[1] - 0.45) continue;
        const m = gap * 0.17,
          t = gap * 0.075;
        for (const s of [1, -1]) {
          const bar = [
            [u - m - t * s * 0.7, y - m * s + t * 0.7],
            [u - m + t * s * 0.7, y - m * s - t * 0.7],
            [u + m + t * s * 0.7, y + m * s - t * 0.7],
            [u + m - t * s * 0.7, y + m * s + t * 0.7],
          ].map(([p, q]) => F.P(p, q, s > 0 ? 0.05 : 0.08));
          quad4(out, 'tile', ...bar, TEAL);
        }
      }
    if (k === 3) continue;
    // The lattice window in its blue frame.
    const c = L / 2;
    flat(out, 'tile', F, c - 1.35, c + 1.35, 1.9, 7.4, 0.14, BLUE);
    flat(out, 'tile', F, c - 1.1, c + 1.1, 2.1, 7.1, 0.19, OCHRE);
    flat(out, 'tile', F, c - 0.95, c + 0.95, 2.2, 6.95, 0.24, TEAL);
    const window = arch({ u: c, half: 0.6, low: 3.9, spring: 5.7, rise: 0.8 }, 4);
    pane(out, 'tile', F, window, 0.29, WHITE);
    flat(out, 'tile', F, c - 0.6, c + 0.6, 2.2, 3.7, 0.29, WHITE);
    if (detail === 3)
      for (let j = 0; j < 9; j++)
        for (let i = 0; i < 4; i++) {
          const u = c - 0.42 + i * 0.28,
            y = 4.05 + j * 0.24;
          quad4(out, 'tile', F.P(u, y - 0.08, 0.33), F.P(u + 0.08, y, 0.33), F.P(u, y + 0.08, 0.33), F.P(u - 0.08, y, 0.33), DARK);
        }
  }
}

/** One arched panel of the court arcade: pale brick sunk in a blue frame. */
function bay(out, F, u, half, y0, y1, detail, { door = false, window = false } = {}) {
  const steps = pick(detail, 2, 2, 3, 5),
    rise = half * 0.95,
    head = y1 - 0.35 - rise;
  const a = { u, half: half - 0.14, low: y0, spring: head, rise };
  const hole = arch(a, steps);
  pierced(out, 'tile', F, [u - half, u + half], [y0, y1], [hole], 0.12, detail === 1 ? MIX : BLUE);
  if (detail < 2) return;
  reveal(out, 'brick', F, hole, 0.12, 0, PALE);
  archivolt(out, 'tile', F, a, 0.09, steps, 0.16, WHITE);
  if (door) {
    pane(out, 'tile', F, arch({ u, half: half * 0.62, low: y0, spring: head - 0.35, rise: rise * 0.62 }, steps), 0.05, DARK);
  }
  if (window) {
    flat(out, 'tile', F, u - 0.42, u + 0.42, y0 + 1.25, y0 + 2.6, 0.06, OCHRE);
    flat(out, 'tile', F, u - 0.32, u + 0.32, y0 + 1.35, y0 + 2.5, 0.1, DARK);
  }
}

/** A stretch of the court arcade, bays given as [centre, half width, kind]. */
function arcade(out, F, u0, u1, bays, detail) {
  script(out, F, u0, u1, 7.85, 8.6, 0.08, detail);
  flat(out, 'brick', F, u0, u1, 8.6, TOP.wing, 0.1, PALE);
  quad4(out, 'brick', F.P(u0, 7.85, 0), F.P(u1, 7.85, 0), F.P(u1, 7.85, 0.08), F.P(u0, 7.85, 0.08), PALE);
  const strip = (a, b, y, Y) => flat(out, 'tile', F, a, b, y, Y, 0.06, detail === 1 ? MIX : NAVY);
  if (detail >= 1) {
    strip(u0, u1, 7.55, 7.75);
    strip(u0, u1, 0.35, 0.6);
  }
  for (const [u, half, kind] of bays) {
    if (kind === 'tall') {
      bay(out, F, u, half, 0.7, 5.4, detail);
      flat(out, 'tile', F, u - half, u + half, 5.75, 6.35, 0.1, BLUE);
      if (detail > 1) flat(out, 'tile', F, u - half, u + half, 6.6, 7.35, 0.1, MIX);
      continue;
    }
    bay(out, F, u, half, 0.7, 3.95, detail, { door: kind === 'door', window: kind === 'window' });
    bay(out, F, u, half, 4.35, 7.45, detail);
    if (detail > 1) strip(u - half, u + half, 4.05, 4.25);
  }
  if (detail < 2) return;
  // Rosette strips between the bays.
  const edges = [u0, ...bays.flatMap(([u, half]) => [u - half, u + half]), u1];
  for (let i = 0; i < edges.length; i += 2) {
    const c = (edges[i] + edges[i + 1]) / 2;
    if (edges[i + 1] - edges[i] < 0.12) continue;
    if (detail === 2) {
      flat(out, 'tile', F, c - 0.06, c + 0.06, 0.6, 7.55, 0.05, NAVY);
      continue;
    }
    for (let k = 0; k < 17; k++) {
      const y = 0.85 + k * 0.4;
      quad4(out, 'tile', F.P(c, y - 0.13, 0.05), F.P(c + 0.13, y, 0.05), F.P(c, y + 0.13, 0.05), F.P(c - 0.13, y, 0.05), k % 2 ? NAVY : TEAL);
    }
  }
}

/** A great portal screen: blue field, bands, side panels, spandrels and the arch moulding. */
function screen(out, F, [u0, u1], [y0, y1], a, d, detail) {
  const steps = pick(detail, 3, 4, 6, 10);
  const c = a.u,
    hole = arch(a, steps);
  pierced(out, 'tile', F, [u0 + 0.35, u1 - 0.35], [y0, y1 - 0.4], [hole], d, detail < 2 ? MIX : BLUE);
  if (detail < 1) return;
  const wide = (u1 - u0) / 2 - 0.35;
  // White script over the arch and down both sides, tan borders, star panels in ochre.
  const topY = y1 - 0.55;
  if (detail === 1) {
    flat(out, 'tile', F, u0 + 0.6, u1 - 0.6, topY - 1.35, topY - 0.75, d + 0.12, WHITE);
    return;
  }
  const line = (p, q, y, Y, color = PALE) => flat(out, 'tile', F, p, q, y, Y, d + 0.05, color);
  const inner = a.half + 0.55;
  for (const s of [-1, 1]) {
    const m = (p, q) => (s > 0 ? [c + p, c + q] : [c - q, c - p]);
    line(...m(inner, inner + 0.1), y0, topY - 0.75);
    line(...m(wide - 0.12, wide), y0, topY);
    const [p, q] = m(inner + 0.2, wide - 0.22);
    if (q - p > 0.35) {
      const rows = detail === 3 ? 6 : 4,
        h = (topY - 0.9 - y0 - 0.2) / rows;
      for (let k = 0; k < rows; k++) {
        const y = y0 + 0.2 + k * h;
        if (k % 2) {
          flat(out, 'tile', F, p, q, y + 0.08, y + h - 0.08, d + 0.05, NAVY);
          const v = y + h / 2,
            r = Math.min(q - p, h) * 0.36,
            u = (p + q) / 2;
          quad4(out, 'tile', F.P(u, v - r, d + 0.1), F.P(u + r, v, d + 0.1), F.P(u, v + r, d + 0.1), F.P(u - r, v, d + 0.1), k % 4 === 1 ? OCHRE : TEAL);
        } else {
          const half = (q - p) / 2;
          pane(out, 'tile', F, arch({ u: (p + q) / 2, half, low: y + 0.05, spring: y + h - 0.2 - half, rise: half }, 3), d + 0.05, OCHRE);
          if (detail === 3)
            for (let j = 0; j < 4; j++) {
              const v = y + 0.05 + ((h - 0.3 - half) * (j + 0.6)) / 4,
                r = Math.min(half * 0.6, 0.24),
                u = (p + q) / 2;
              quad4(out, 'tile', F.P(u, v - r, d + 0.1), F.P(u + r, v, d + 0.1), F.P(u, v + r, d + 0.1), F.P(u - r, v, d + 0.1), NAVY);
            }
        }
      }
    }
    // A white rose in each spandrel.
    const u = c + s * a.half * 0.72,
      y = a.spring + a.rise * 0.98;
    for (const [r, h, color] of [[0.42, 0.05, WHITE], [0.24, 0.09, TEAL]])
      fan(out, 'tile', Array.from({ length: 8 }, (_, i) => F.P(u + r * Math.cos((i / 8) * TAU), y + r * Math.sin((i / 8) * TAU), d + h)), color);
    if (detail === 3)
      for (let i = 0; i < 5; i++) {
        const v = u + s * (0.1 + i * 0.13) - s * 0.5,
          z = y - 0.75 - i * 0.24;
        quad4(out, 'tile', F.P(v, z - 0.1, d + 0.05), F.P(v + 0.1, z, d + 0.05), F.P(v, z + 0.1, d + 0.05), F.P(v - 0.1, z, d + 0.05), WHITE);
      }
  }
  if (detail === 3) {
    const vine = arch({ ...a, half: a.half + 0.62, rise: a.rise + 0.78 }, 14).slice(1, -1);
    for (const [i, [u, y]] of vine.entries()) {
      if (y > topY - 1.75) continue;
      const r = i % 2 ? 0.12 : 0.17;
      quad4(out, 'tile', F.P(u, y - r, d + 0.05), F.P(u + r, y, d + 0.05), F.P(u, y + r, d + 0.05), F.P(u - r, y, d + 0.05), [WHITE, OCHRE, WHITE, TEAL][i % 4]);
    }
  }
  script(out, F, c - inner - 0.1, c + inner + 0.1, topY - 1.5, topY - 0.8, d + 0.05, detail);
  line(c - wide, c + wide, topY - 0.12, topY);
  line(c - wide, c + wide, topY - 0.75, topY - 0.65);
  for (let i = 0, n = detail === 3 ? 12 : 6; i < n; i++) {
    const u = c - wide + ((i + 0.5) / n) * 2 * wide,
      y = topY - 0.38;
    quad4(out, 'tile', F.P(u, y - 0.17, d + 0.05), F.P(u + 0.2, y, d + 0.05), F.P(u, y + 0.17, d + 0.05), F.P(u - 0.2, y, d + 0.05), i % 2 ? OCHRE : WHITE);
  }
  archivolt(out, 'tile', F, a, 0.3, steps, d + 0.1, detail === 3 ? TEAL : WHITE);
  archivolt(out, 'tile', F, a, 0.09, steps, d + 0.15, WHITE);
}

/** The court front: the white iwan in its blue screen between two arcades, with the broken side walls. */
function courtFront(out, detail) {
  const F = facade([-14.6, 17.6], [1, 0]); // u = x + 14.6
  const x = (v) => v + 14.6;
  const mid = 1.4;
  // Wings.
  abox(out, 'brick', [-15.6, -1.2, 14.6], [-3.4, TOP.wing, 17.6], BRICK, { bottom: false });
  abox(out, 'brick', [6.2, -1.2, 14.6], [20.8, TOP.wing, 17.6], BRICK, { bottom: false });
  if (detail) {
    arcade(out, F, x(-14.6), x(-3.95), [[x(-12.6), 1.6, 'tall'], [x(-10.1), 0.6], [x(-7.95), 1.3, 'door'], [x(-5.35), 1.15]], detail);
    arcade(out, F, x(6.75), x(20), [[x(8.45), 1.45], [x(11.55), 1.45, 'window'], [x(13.85), 0.65], [x(17.2), 2.3, 'tall']], detail);
  } else {
    flat(out, 'tile', F, x(-14.6), x(-3.9), 7.4, 8.6, 0.12, MIX);
    flat(out, 'tile', F, x(6.7), x(20), 7.4, 8.6, 0.12, MIX);
  }
  // The pishtaq is a screen a metre thick in front of the iwan's vault.
  const a = { u: x(mid), half: 2.95, low: 0.35, spring: 6.6, rise: 3.7 };
  const steps = pick(detail, 3, 4, 6, 10);
  const hole = arch(a, steps);
  const G = facade([-14.6, 18.3], [1, 0]);
  pierced(out, 'brick', G, [x(-3.9), x(6.7)], [-1.2, TOP.front], [hole], 0, PALE);
  for (const s of [-3.9, 6.7]) {
    const S = facade([s, s < 0 ? 16.9 : 18.3], [0, s < 0 ? 1 : -1]);
    flat(out, 'brick', S, 0, 1.4, -1.2, TOP.front, 0, BRICK);
  }
  quad4(out, 'brick', [-3.9, TOP.front, 18.3], [6.7, TOP.front, 18.3], [6.7, TOP.front, 16.9], [-3.9, TOP.front, 16.9], PALE);
  const back = facade([6.7, 16.9], [-1, 0]);
  flat(out, 'brick', back, 0, 10.6, 10.45, TOP.front, 0, BRICK);
  for (const [p, q] of [[0, 2.35], [8.25, 10.6]]) flat(out, 'brick', back, p, q, 8, 10.45, 0, BRICK);
  screen(out, G, [x(-3.9), x(6.7)], [0.35, TOP.front], a, 0.1, detail);
  if (detail === 0) {
    pane(out, 'tile', G, hole, 0.05, GREY);
  } else {
    // White plaster vault, 5.2 m deep, closing on the grey stalactite niche of the tomb's door.
    const deep = -5.2;
    reveal(out, 'marble', G, hole, 0.1, deep, PLASTER);
    const b = { u: x(mid), half: 1.9, low: 0.35, spring: 5.2, rise: 2.5 };
    const inner = arch(b, steps);
    pierced(out, 'marble', G, [x(mid) - 2.95, x(mid) + 2.95], [0.35, 10.3], [inner], deep, PLASTER);
    if (detail === 1) pane(out, 'tile', G, inner, deep + 0.12, GREY);
    else {
      const H = facade([-14.6, 18.3 + deep], [1, 0]);
      const back = 1.7;
      hood(out, H, b, back, detail === 3 ? 8 : 5, detail === 3 ? 12 : 8, [GREY, STONE, rgb('a3a8ab')]);
      for (const s of [-1, 1]) {
        flat(out, 'marble', facade([mid + s * 1.9, 18.3 + deep + (s < 0 ? 0 : -back)], [0, s < 0 ? -1 : 1]), 0, back, 0.35, 5.2, 0, GREY);
      }
      flat(out, 'marble', H, b.u - 1.9, b.u + 1.9, 0.35, 5.25, -back, GREY);
      flat(out, 'tile', H, b.u - 0.75, b.u + 0.75, 0.35, 2.9, -back + 0.08, DARK);
      flat(out, 'tile', H, b.u - 0.9, b.u + 0.9, 2.9, 3.15, -back + 0.1, TEAL);
      pane(out, 'tile', H, arch({ u: b.u, half: 0.7, low: 3.5, spring: 4.4, rise: 0.75 }, 4), -back + 0.08, WHITE);
      flat(out, 'tile', G, a.u - 2.95, b.u - 1.95, 0.35, 0.95, deep + 0.06, TEAL);
      flat(out, 'tile', G, b.u + 1.95, a.u + 2.95, 0.35, 0.95, deep + 0.06, TEAL);
    }
    quad4(out, 'marble', [mid - 2.95, 0.36, 18.3], [mid + 2.95, 0.36, 18.3], [mid + 2.95, 0.36, 11], [mid - 2.95, 0.36, 11], STONE);
  }
  // Broken stubs of the court's side ranges, tiled on the inner side.
  for (const [s, px] of [[-1, -14.6], [1, 20]]) {
    const at = [Math.min(px, px + s * 1), Math.max(px, px + s * 1)];
    abox(out, 'brick', [at[0], -1.2, 17.5], [at[1], TOP.wing, 21], BRICK, { bottom: false });
    abox(out, 'brick', [at[0], -1.2, 21], [at[1], TOP.wing - 1.6, 21.7], RUIN, { bottom: false });
    if (detail < 1) continue;
    const S = s < 0 ? facade([px, 21], [0, -1]) : facade([px, 17.6], [0, 1]);
    arcade(out, S, 0, 3.4, [[1.7, 1.2, 'tall']], detail);
  }
}

/** Everything behind the court front that is not the tomb itself: roofs, the west iwan, the ruin, the gallery. */
function ranges(out, detail) {
  // The iwan's vault and the block of stairs and tombs beside it, a storey above the wing.
  for (const [p, q, z, y] of [[-3.3, -1.6, 17.1, 7], [4.4, 6.1, 17.1, 7], [-1.65, 4.45, 11, 7]])
    abox(out, 'brick', [p, y, 8], [q, 11, z], ROOF, { bottom: false });
  abox(out, 'brick', [-3.3, 10.45, 10.9], [6.1, 11.05, 17.1], ROOF);
  abox(out, 'brick', [6, -1.2, 5.8], [20.65, 11.3, 16.6], RUIN, { bottom: false });
  if (detail) {
    lathe(out, 'brick', [10.2, 11.4], [[11.2, 2.7, 2.7], [11.75, 2.45, 2.45], [12.3, 1.7, 1.7], [12.6, 0, 0]], pick(detail, 6, 8, 12, 20), PALE);
    const F = facade([6, 16.6], [1, 0]);
    flat(out, 'tile', F, 5.6, 6.6, 9.5, 10.6, 0.06, SHADE);
    if (detail === 3) for (const t of [0.25, 0.5, 0.75]) {
      flat(out, 'brick', F, 5.6 + t - 0.04, 5.6 + t + 0.04, 9.5, 10.6, 0.11, PALE);
      flat(out, 'brick', F, 5.6, 6.6, 9.5 + t * 1.1 - 0.04, 9.5 + t * 1.1 + 0.04, 0.12, PALE);
    }
    const S = facade([20.65, 16.6], [0, -1]);
    flat(out, 'brick', S, 4.8, 7.2, 7.6, 10, 0.06, DARK);
    if (detail > 1) {
      flat(out, 'brick', S, 4.2, 8.8, 5.9, 6.2, 0.16, PALE);
      pane(out, 'brick', S, arch({ u: 7.2, half: 1.1, low: 0.2, spring: 3.4, rise: 1.3 }, 4), 0.06, SHADE);
    }
  }
  // The gallery of Ulugh Beg on the east.
  extrude(out, 'brick', [[-15.6, -6], [-15.6, 14.8], [-3, 14.8], [-3, 8], [-8, 3], [-8, -6]], -1.2, 8.2, BRICK, { topColor: ROOF });
  if (detail) {
    const E = facade([-15.6, -6], [0, 1]);
    for (const u of [2.6, 6.8, 11, 15.2]) {
      pane(out, 'brick', E, arch({ u, half: 1.3, low: 0.4, spring: 3.8, rise: 1.5 }, pick(detail, 2, 2, 3, 5)), 0.06, u === 11 ? SHADE : RUIN);
      if (detail === 3) archivolt(out, 'brick', E, { u, half: 1.3, low: 0.4, spring: 3.8, rise: 1.5 }, 0.25, 5, 0.14, PALE);
      if (detail > 1) flat(out, 'brick', E, u - 0.35, u + 0.35, 6.3, 7.3, 0.06, DARK);
    }
    const N = facade([-8, -6], [-1, 0]);
    pane(out, 'brick', N, arch({ u: 3.8, half: 1.1, low: 0.2, spring: 2.9, rise: 1.3 }, pick(detail, 2, 2, 3, 5)), 0.06, SHADE);
  }
  // The unfinished western iwan: two thick walls under a bare pointed vault, open to the west.
  const [x0, x1] = [8, 20.8],
    half = 4.15,
    outer = 6.3,
    spring = 7.6,
    rise = 6.1;
  const steps = pick(detail, 2, 3, 5, 8);
  const W = facade([x1, outer], [0, -1]); // u = 6.3 - z
  const a = { u: outer, half, low: 0.2, spring, rise };
  const hole = arch(a, steps);
  const shell = [[0, -1.2], [0, 10.4], [1.7, 12.6], [3.8, 14.5], [6.3, 15.8], [8.8, 14.5], [10.9, 12.6], [12.6, 10.4], [12.6, -1.2]];
  const shellAt = (u) => {
    for (let i = 1; i + 2 < shell.length; i++) if (u <= shell[i + 1][0] + 1e-9) return shell[i][1] + ((shell[i + 1][1] - shell[i][1]) * (u - shell[i][0])) / (shell[i + 1][0] - shell[i][0]);
    return shell.at(-2)[1];
  };
  // West face between the arch and the outline of the vault.
  const breaks = [...new Set([...hole.slice(1, -1).map(([u]) => u), ...shell.map(([u]) => u).filter((u) => u > outer - half && u < outer + half)].map((u) => +u.toFixed(4)))].sort((m, n) => m - n);
  const archAt = (u) => {
    const q = hole.slice(1, -1);
    for (let i = 0; i + 1 < q.length; i++) if (u <= q[i + 1][0] + 1e-4) return q[i][1] + ((q[i + 1][1] - q[i][1]) * (u - q[i][0])) / (q[i + 1][0] - q[i][0]);
    return q.at(-1)[1];
  };
  for (let i = 0; i + 1 < breaks.length; i++)
    quad4(out, 'brick', W.P(breaks[i], archAt(breaks[i]), 0), W.P(breaks[i + 1], archAt(breaks[i + 1]), 0), W.P(breaks[i + 1], shellAt(breaks[i + 1]), 0), W.P(breaks[i], shellAt(breaks[i]), 0), BRICK);
  for (const [p, q] of [[0, outer - half], [outer + half, outer * 2]]) {
    const cut = [p, ...shell.map(([u]) => u).filter((u) => u > p && u < q), q];
    for (let i = 0; i + 1 < cut.length; i++)
      quad4(out, 'brick', W.P(cut[i], -1.2, 0), W.P(cut[i + 1], -1.2, 0), W.P(cut[i + 1], shellAt(cut[i + 1]), 0), W.P(cut[i], shellAt(cut[i]), 0), BRICK);
  }
  flat(out, 'brick', W, outer - half, outer + half, -1.2, 0.36, 0, PALE);
  const depth = x0 - x1;
  for (let i = 0; i + 1 < shell.length; i++)
    quad4(out, 'brick', W.P(...shell[i], depth), W.P(...shell[i], 0), W.P(...shell[i + 1], 0), W.P(...shell[i + 1], depth), i > 0 && i + 2 < shell.length ? ROOF : RUIN);
  fan(out, 'brick', shell.slice().map(([u, y]) => W.P(u, y, depth)), RUIN);
  reveal(out, 'brick', W, hole, 0, -9.5, RUIN);
  pane(out, 'brick', W, hole, -9.5, BRICK);
  quad4(out, 'brick', W.P(outer - half, 0.36, 0), W.P(outer + half, 0.36, 0), W.P(outer + half, 0.36, -9.5), W.P(outer - half, 0.36, -9.5), PAVE);
  if (detail > 1) {
    archivolt(out, 'brick', W, a, 0.5, steps, 0.12, PALE);
    pane(out, 'brick', W, arch({ u: outer, half: 1.7, low: 0.36, spring: 4.4, rise: 2 }, steps), -9.4, SHADE);
    for (const y of [5.4, 7]) flat(out, 'brick', W, outer - half, outer + half, y, y + 0.22, -9.42, PALE);
  }
  // The torn south wall, its niches open to the garden, falling away to the west.
  const S = facade([20.7, -10.3], [-1, 0]); // u = 20.7 - x
  const top = [[0, 3.4], [2, 7.2], [4.8, 9.6], [8.6, 10.8], [8.6, 12.4], [14.7, 13]];
  const topAt = (u) => {
    for (let i = 0; i + 1 < top.length; i++) if (u <= top[i + 1][0] && top[i + 1][0] > top[i][0]) return top[i][1] + ((top[i + 1][1] - top[i][1]) * (u - top[i][0])) / (top[i + 1][0] - top[i][0]);
    return top.at(-1)[1];
  };
  const niches = [
    { u: 6.5, half: 1.25, low: 0.2, spring: 4.6, rise: 1.6 },
    { u: 11.4, half: 1.6, low: 0.2, spring: 6.6, rise: 2.2 },
  ];
  const n = pick(detail, 1, 2, 3, 5);
  for (const [i, [p, q]] of [[0, 4.8], [4.8, 8.6], [8.6, 14.7]].entries()) {
    const seg = i ? [[p, q]] : [[0, 2], [2, 4.8]];
    if (i && detail) {
      const h = arch(niches[i - 1], n);
      pierced(out, 'brick', S, [p, q], [-1.2, 9.4], [h], 0, RUIN);
      quad4(out, 'brick', S.P(p, 9.4, 0), S.P(q, 9.4, 0), S.P(q, topAt(q), 0), S.P(p, topAt(p + 0.001), 0), RUIN);
      reveal(out, 'brick', S, h, 0, -1.9, RUIN);
      pane(out, 'brick', S, h, -1.9, SHADE);
      if (detail > 1) archivolt(out, 'brick', S, niches[i - 1], 0.35, n, 0.1, BRICK);
    } else for (const [r, s] of seg) quad4(out, 'brick', S.P(r, -1.2, 0), S.P(s, -1.2, 0), S.P(s, topAt(s), 0), S.P(r, topAt(r + 0.001), 0), RUIN);
    for (const [r, s] of seg) {
      quad4(out, 'brick', S.P(r, topAt(r + 0.001), 0), S.P(s, topAt(s), 0), S.P(s, topAt(s), -4.2), S.P(r, topAt(r + 0.001), -4.2), ROOF);
      quad4(out, 'brick', S.P(s, -1.2, -4.2), S.P(r, -1.2, -4.2), S.P(r, topAt(r + 0.001), -4.2), S.P(s, topAt(s), -4.2), RUIN);
    }
  }
  quad4(out, 'brick', S.P(0, -1.2, -4.2), S.P(0, -1.2, 0), S.P(0, 3.4, 0), S.P(0, 3.4, -4.2), RUIN);
  quad4(out, 'brick', S.P(8.6, 10.6, -4.2), S.P(8.6, 10.6, 0), S.P(8.6, 12.4, 0), S.P(8.6, 12.4, -4.2), RUIN);
  quad4(out, 'brick', S.P(14.7, -1.2, 0), S.P(14.7, -1.2, -4.2), S.P(14.7, 13, -4.2), S.P(14.7, 13, 0), RUIN);
}

/** A court minaret: marble foot, brick shaft wound with glazed bands, inscribed collar, stalactite crown. */
function minaret(out, [x, z], detail) {
  const n = pick(detail, 5, 8, 16, 28);
  const c = [x, z];
  const R = (y) => 1.52 - ((y - 1.2) * 0.1) / 19;
  lathe(out, 'marble', c, [[-1.2, 1.75, 1.75], [1.2, 1.68, 1.68]], detail < 2 ? n : 8, STONE, { rotation: Math.PI / 8 });
  lathe(out, 'brick', c, [[1.2, R(1.2), R(1.2)], [20.2, R(20.2), R(20.2)]], n, detail ? BRICK : rgb('a39a86'), { capTop: false });
  const bands =
    detail < 2
      ? [[20.2, 23.4, MIX]]
      : [[20.2, 20.75, WHITE], [20.75, 22.1, NAVY], [22.1, 22.45, WHITE], [22.45, 23.4, BLUE]];
  for (const [y, Y, color] of bands) lathe(out, 'tile', c, [[y, 1.45, 1.45], [Y, 1.45, 1.45]], n, color, { capTop: false });
  lathe(out, 'tile', c, [[23.4, 1.45, 1.45], [24.2, 1.62, 1.62], [25.2, 2.1, 2.1]], n, detail < 2 ? NAVY : BLUE, { capTop: false });
  lathe(out, 'brick', c, [[25.2, 2.1, 2.1], [25.75, 2.1, 2.1]], n, PALE, { capTop: false });
  lathe(out, 'brick', c, [[25.75, 2.1, 2.1], [TOP.minaret + 0.15, 0, 0]], n, GREY);
  if (detail === 0) return;
  // Glazed bands climbing the shaft: six dark ones, and between them broken turquoise lettering.
  const turns = 1.75,
    seg = pick(detail, 0, 14, 26, 44),
    helices = detail === 1 ? 3 : 6;
  const p = (a, y, up) => {
    const f = Math.PI / n;
    const inFacet = (((a % (2 * f)) + 2 * f) % (2 * f)) - f;
    const r = (R(y) * Math.cos(f)) / Math.cos(inFacet) + up;
    return [x + r * Math.cos(a), y, z + r * Math.sin(a)];
  };
  for (let h = 0; h < helices; h++)
    for (let k = 0; k < seg; k++) {
      const y0 = 1.75 + (k / seg) * 17.7,
        y1 = 1.75 + ((k + 1) / seg) * 17.7;
      const a0 = (h / helices) * TAU - (k / seg) * turns * TAU,
        a1 = (h / helices) * TAU - ((k + 1) / seg) * turns * TAU;
      const w = detail === 1 ? 0.55 : 0.17;
      quad4(out, 'tile', p(a0, y0 - w, 0.06), p(a1, y1 - w, 0.06), p(a1, y1 + w, 0.06), p(a0, y0 + w, 0.06), detail === 1 ? MIX : NAVY);
      if (detail === 1 || k % 2) continue;
      const mid = TAU / helices / 2;
      for (const s of detail === 3 ? [-0.28, 0.28] : [0]) {
        const t = 0.12;
        quad4(out, 'tile', p(a0 - mid, y0 + s - t, 0.06), p(a1 - mid, y1 + s - t, 0.06), p(a1 - mid, y1 + s + t, 0.06), p(a0 - mid, y0 + s + t, 0.06), TEAL);
      }
    }
  if (detail < 3) return;
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU,
      F = facade([x + 1.5 * Math.cos(a), z + 1.5 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    fbox(out, 'tile', F, -0.13, 0.13, 24.35, 25.05, 0, 0.42, i % 2 ? WHITE : TEAL, { bottom: true });
    flat(out, 'tile', F, -0.05, 0.05, 20.95, 21.9 - (i % 3) * 0.25, 0.03, WHITE);
  }
}

/** The entrance portal: a brick block with a tiled screen, a stalactite hood and a passage to the court. */
function gate(out, detail) {
  const F = facade([-2.2, 57.7], [1, 0]),
    wide = 9.8,
    c = wide / 2,
    H = TOP.gate;
  const steps = pick(detail, 3, 4, 6, 10);
  const a = { u: c, half: 2.8, low: 0.35, spring: 7.4, rise: 3.6 };
  const hole = arch(a, steps);
  pierced(out, 'brick', F, [0, wide], [-1.2, H], [hole], 0, PALE);
  for (const s of [0, wide]) {
    const S = s ? facade([-2.2 + s, 57.7], [0, -1]) : facade([-2.2, 52.1], [0, 1]);
    flat(out, 'brick', S, 0, 5.6, -1.2, H, 0, BRICK);
  }
  quad4(out, 'brick', [-2.2, H, 57.7], [7.6, H, 57.7], [7.6, H, 52.1], [-2.2, H, 52.1], ROOF);
  const door = { u: c, half: 1.3, low: 0.35, spring: 2.3, rise: 1.35 };
  const B = facade([7.6, 52.1], [-1, 0]);
  const deep = 2.9;
  screen(out, F, [0, wide], [0.35, H], a, 0.1, detail);
  if (detail === 0) {
    pane(out, 'tile', F, hole, 0.04, MIX);
    flat(out, 'brick', B, 0, wide, -1.2, H, 0, BRICK);
    return;
  }
  const way = arch(door, steps),
    wayBack = arch({ ...door, u: wide - c }, steps);
  pierced(out, 'brick', B, [0, wide], [-1.2, H], [wayBack], 0, BRICK);
  // Niche walls, their dado of navy tile, and the hood above.
  const back = facade([-2.2, 57.7 - deep], [1, 0]);
  pierced(out, 'tile', back, [c - 2.8, c + 2.8], [0.35, 7.45], [way], 0, NAVY);
  for (const s of [-1, 1]) {
    const S = s < 0 ? facade([-2.2 + c - 2.8, 57.8], [0, -1]) : facade([-2.2 + c + 2.8, 57.7 - deep], [0, 1]);
    flat(out, 'tile', S, 0, deep + (s < 0 ? 0.1 : 0.1), 0.35, 7.4, 0, NAVY);
    if (detail > 1) {
      flat(out, 'tile', S, 0.15, deep - 0.05, 4.3, 5, 0.05, BLUE);
      flat(out, 'tile', S, 0.5, deep - 0.4, 1.5, 3.9, 0.05, TEAL);
    }
  }
  if (detail > 1) {
    script(out, back, c - 2.75, c + 2.75, 4.3, 5, 0.06, detail);
    archivolt(out, 'brick', back, door, 0.4, steps, 0.1, PALE);
    for (const s of [-1, 1]) flat(out, 'tile', back, c + s * 2.25 - 0.35, c + s * 2.25 + 0.35, 1.2, 3.9, 0.06, TEAL);
  }
  if (detail === 1) {
    pane(out, 'tile', F, [[a.u - 2.8, a.spring - 0.05], ...hole.slice(1, -1), [a.u + 2.8, a.spring - 0.05]], -0.6, MIX);
    quad4(out, 'tile', F.P(c + 2.8, 7.35, -0.6), F.P(c - 2.8, 7.35, -0.6), F.P(c - 2.8, 7.35, -deep), F.P(c + 2.8, 7.35, -deep), NAVY);
  } else hood(out, F, a, deep, detail === 3 ? 9 : 5, detail === 3 ? 16 : 8, [MIX, rgb('c3cbce'), BLUE, rgb('4f8f9d')]);
  // The front edge of the opening, then the passage.
  for (let i = 1; i + 2 < hole.length; i++)
    quad4(out, 'tile', F.P(...hole[i], 0.1), F.P(...hole[i], -0.6), F.P(...hole[i + 1], -0.6), F.P(...hole[i + 1], 0.1), NAVY);
  const through = arch({ ...door, u: c }, steps);
  reveal(out, 'brick', back, through, 0, -(5.6 - deep), PALE);
  quad4(out, 'marble', [-0.1, 0.36, 57.8], [5.5, 0.36, 57.8], [5.5, 0.36, 52], [-0.1, 0.36, 52], STONE);
}

/** The court's floor and walls, the domed lodge by the east wall and the brick foundations outside. */
function court(out, detail) {
  // The gate's shoulders, 9 m high, and low court walls.
  for (const [p, q] of [[-5.4, -2.1], [7.5, 10.8]]) {
    abox(out, 'brick', [p, -1.2, 52.2], [q, 9, 53.4], BRICK, { bottom: false });
  }
  const wall = (lo, hi, h = 2.2) => {
    abox(out, 'brick', [lo[0], -1.2, lo[1]], [hi[0], h, hi[1]], BRICK, { bottom: false });
    if (detail > 1) abox(out, 'marble', [lo[0] - 0.1, h, lo[1] - 0.1], [hi[0] + 0.1, h + 0.14, hi[1] + 0.1], STONE);
  };
  wall([-15.5, 52.2], [-5.3, 53.2]);
  wall([10.7, 52.2], [20.8, 53.2]);
  wall([-15.5, 25.2], [-14.6, 52.3]);
  wall([20.05, 21.6], [20.85, 52.3]);
  if (detail) for (const x of [-15.5, 20.7]) lathe(out, 'brick', [x, 52.9], [[-1.2, 1.1, 1.1], [2.9, 1.1, 1.1]], pick(detail, 6, 6, 10, 16), BRICK);
  quad4(out, 'marble', [-14.7, 0.35, 52.3], [20.1, 0.35, 52.3], [20.1, 0.35, 17.5], [-14.7, 0.35, 17.5], STONE);
  // The lodge.
  abox(out, 'brick', [-24, -1.2, 17.4], [-14.5, 3.6, 25.3], BRICK, { bottom: false });
  if (detail) {
    lathe(out, 'marble', [-19.4, 21.3], [[3.55, 2.6, 2.6], [4.2, 2.35, 2.35], [4.9, 1.5, 1.5], [5.3, 0, 0]], pick(detail, 6, 8, 12, 20), GREY);
    if (detail > 1) abox(out, 'brick', [-24.15, 3.35, 17.25], [-14.6, 3.75, 25.45], PALE);
  }
  if (detail > 1) {
    // Two planted beds and the walk between, as in the court today.
    for (const [p, q] of [[-12, -1.2], [6.5, 17.5]])
      abox(out, 'brick', [p, 0.2, 41], [q, 0.62, 49.5], RUIN, { bottom: false });
  }
  if (!detail) return;
  // Low foundations: the madrasa west of the court, the khanqah east of it.
  const bed = (lo, hi, walls) => {
    abox(out, 'brick', [lo[0], -1.2, lo[1]], [hi[0], 0.42, hi[1]], rgb('c2a581'), { bottom: false });
    for (const [x0, z0, x1, z1, h] of walls) abox(out, 'brick', [x0, 0.3, z0], [x1, h, z1], detail === 1 ? RUIN : BRICK, { bottom: false });
  };
  const west = [],
    east = [];
  for (const [i, z] of [30, 35.4, 40.8, 46.2].entries()) {
    west.push([24.4, z, 28.6, z + 1.3, 1.25], [30.6, z + 0.4, 34.6, z + 1.7, i % 2 ? 1.5 : 1.1]);
    if (detail > 1) west.push([25.6, z + 1.2, 26.8, z + 3, 1.05], [32.2, z + 1.6, 33.6, z + 3.4, 1.2]);
    east.push([-29.5, z - 1.2, -25.8, z + 0.2, i % 2 ? 1.35 : 1.05], [-35.6, z - 0.8, -31.4, z + 0.6, 1.2]);
    if (detail > 1) east.push([-28.4, z + 0.1, -27.2, z + 2.4, 1.05], [-34.6, z + 0.5, -33.2, z + 2.8, 1.1]);
  }
  bed([22.6, 27.5], [36, 50.5], west);
  bed([-37, 27.5], [-23.8, 48.5], east);
}

function skyline(out) {
  courtFront(out, 0);
  ranges(out, 0);
  octagon(out, 0);
  drum(out, 0);
  dome(out, 0);
  for (const at of MINARETS) minaret(out, at, 0);
  gate(out, 0);
  court(out, 0);
}

const MINARETS = [
  [-15.9, 13.9],
  [20.9, 14.4],
];
function build(out, detail) {
  courtFront(out, detail);
  ranges(out, detail);
  octagon(out, detail);
  drum(out, detail);
  dome(out, detail);
  for (const at of MINARETS) minaret(out, at, detail);
  gate(out, detail);
  court(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['brick', 'marble', 'tile', 'dome', 'gold'] });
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
