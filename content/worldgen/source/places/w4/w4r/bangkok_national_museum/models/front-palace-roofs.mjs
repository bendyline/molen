/** Longitudinal Thai roof sections, gable fascia and simplified Front Palace finials. */
import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  triangle,
} from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const tile = rgb('bd6544');
export const darkTile = rgb('995439');
export const oldTile = rgb('a0714f');
export const paleRoof = rgb('d3dadb');
const brickTile = rgb('ac6748');
export const gilding = rgb('ce9a48');
const wood = rgb('663c32');
const goldShade = rgb('aa7638');
const mirroredGlass = rgb('8c7340');
const panes = rgb('4a5a68');

function gableProfile(width, eave, rise, steps, kinks) {
  const half = width / 2;
  // A concave slope given by its points, from the eave upward.
  if (kinks)
    return [
      ...kinks.map(([z, y]) => [-z, y]),
      [0, eave + rise],
      ...kinks.toReversed().map(([z, y]) => [z, y]),
    ];
  const flank = [[-half, eave]];
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const at = -half * (1 - t);
    const y = eave + rise * (t * 0.73 + t * t * 0.27);
    flank.push([at - 0.1, y - 0.13], [at, y + 0.2]);
  }
  return [...flank, [0, eave + rise], ...flank.toReversed().map(([z, y]) => [-z, y])];
}

function finials(out, x, sign, z, top, width, lod, color = gilding, shade = goldShade) {
  const h = Math.min(1.8, width * 0.087);
  const tip = (y, t, u = 0) => [x + t * sign, top + h * y, z + u];
  if (lod === 1) {
    beamPath(out, 'gold', [tip(-0.1, -0.14), tip(0.91, 0.43)], h * 0.13, h * 0.12, color);
    return;
  }
  const shaft = [
    tip(-0.14, -0.18),
    tip(0.42, 0.11),
    tip(0.84, 0.36),
    tip(1.05, 0.28),
    tip(0.93, 0.64),
  ];
  beamPath(out, 'gold', shaft, h * 0.105, h * 0.11, color);
  if (lod > 1) {
    const root = shaft[0];
    for (const s of [-1, 1])
      beamPath(
        out,
        'gold',
        [root, tip(0.19, 0.1, s * h * 0.16), tip(0.46, 0.27, s * h * 0.075)],
        0.09,
        0.1,
        shade,
      );
  }
}

function gableRelief(out, x, sign, z, width, eave, rise) {
  const xy = (h, w, depth) => [x + sign * depth, eave + rise * h, z + width * w];
  const panel = (slot, points, tint) =>
    triangle(out, slot, sign > 0 ? points : [...points].reverse(), tint);
  panel('gold', [xy(0.1, 0.3, 0.022), xy(0.1, -0.3, 0.022), xy(0.74, 0, 0.022)], goldShade);
  panel('gold', [xy(0.13, 0.27, 0.032), xy(0.13, -0.27, 0.032), xy(0.68, 0, 0.032)], mirroredGlass);
  for (const side of [-1, 1]) {
    const stops = [
      xy(0.15, 0.2 * side, 0.045),
      xy(0.23, 0.12 * side, 0.045),
      xy(0.41, 0.023 * side, 0.045),
    ];
    beamPath(out, 'gold', stops, 0.1, 0.062, gilding);
  }
  beamPath(
    out,
    'gold',
    [xy(0.14, 0, 0.055), xy(0.45, 0, 0.055), xy(0.54, 0, 0.055)],
    0.12,
    0.078,
    gilding,
  );
}

/** The filled gable: a gilt field inside the roof slope, or red timber lattice with panes. */
function gableField(out, x, sign, z, profile, eave, rise, lattice, lod) {
  const at = (w, y, depth) => [x + sign * depth, y, z + w];
  const spread = (y) => {
    const i = profile.findIndex(
      ([w, yy], k) => w <= 0 && profile[k + 1] && profile[k + 1][1] >= y && yy <= y,
    );
    const [[w, y0], [ww, y1]] = [profile[i], profile[i + 1]];
    return -(w + ((ww - w) * (y - y0)) / (y1 - y0));
  };
  const quad = (y0, y1, from, to, shrink, depth, tint) => {
    const [a, b] = [spread(y0) - shrink, spread(y1) - shrink].map((w) => Math.max(0.02, w));
    const u = (half, t) => half * (2 * t - 1);
    const ring = [
      at(u(a, from), y0, depth),
      at(u(a, to), y0, depth),
      at(u(b, to), y1, depth),
      at(u(b, from), y1, depth),
    ];
    face(out, 'gold', sign > 0 ? [...ring].reverse() : ring, tint);
  };
  const base = eave + rise * 0.07;
  if (lod < 2) {
    const y = profile[1][1];
    quad(base, y, 0, 1, 0.5, 0.03, lattice ? panes : mirroredGlass);
    quad(y, eave + rise * 0.8, 0, 1, 0.5, 0.03, lattice ? panes : mirroredGlass);
    return;
  }
  if (lattice) {
    const rows = lod === 3 ? 5 : 3;
    for (let k = 0; k < rows; k++) {
      const [y0, y1] = [0.08, 0.92].map((t) => eave + rise * (0.06 + (0.68 * (k + t)) / rows));
      const cells = Math.max(1, Math.round(spread(y0) / 0.62) - 1);
      for (let i = 0; i < cells; i++)
        quad(y0, y1, (i + 0.07) / cells, (i + 0.93) / cells, 0.32, 0.03, panes);
    }
    return;
  }
  const kink =
    profile[1][1] > base && profile[1][1] < eave + rise * 0.6 ? profile[1][1] : eave + rise * 0.4;
  const top = eave + rise * 0.8;
  const inset = Math.min(0.75, profile.at(-1)[0] * 0.12);
  for (const [y0, y1] of [
    [base, kink],
    [kink, top],
  ]) {
    quad(y0, y1, 0, 1, inset, 0.024, goldShade);
    quad(
      y0 === base ? base + 0.14 : y0,
      y1 === top ? top - 0.3 : y1,
      0,
      1,
      inset + 0.16,
      0.055,
      mirroredGlass,
    );
  }
  // Scrolls, thicker toward the middle, stand for the carved foliage.
  const reach = spread(base) - inset - 0.3;
  for (const side of [-1, 1])
    for (const [w0, h0, w1, h1, w2, h2] of [
      [0.9, 0.11, 0.55, 0.15, 0.4, 0.3],
      [0.5, 0.11, 0.24, 0.2, 0.28, 0.42],
      [0.16, 0.12, 0.1, 0.3, 0.06, 0.62],
    ])
      beamPath(
        out,
        'gold',
        [
          at(side * reach * w0, eave + rise * h0, 0.09),
          at(side * reach * w1, eave + rise * h1, 0.09),
          at(side * reach * w2, eave + rise * h2, 0.09),
        ],
        0.1,
        0.16,
        gilding,
      );
  beamPath(
    out,
    'gold',
    [at(0, eave + rise * 0.12, 0.1), at(0, eave + rise * 0.5, 0.1)],
    0.12,
    0.3,
    gilding,
  );
}

export function gabledRoof(
  out,
  {
    x0,
    x1,
    z,
    width,
    eave,
    rise,
    steps = 1,
    flank,
    roofTile = tile,
    ridgeTint = roofTile,
    trimTint = wood,
    gilt = false,
    lattice = false,
    relief = true,
    horn,
    bare = 0,
    gableTint = wood,
  },
  lod,
) {
  const stepCount = lod === 0 ? 1 : lod === 1 ? Math.min(steps, 2) : steps;
  const profile = gableProfile(width, eave, rise, stepCount, flank);
  // A bare end lies inside a higher roof.
  const ends = [
    [x0, -1],
    [x1, 1],
  ].filter(([, sign]) => sign !== bare);
  for (let i = 0; i + 1 < profile.length; i++) {
    const [a, y] = profile[i];
    const [b, yy] = profile[i + 1];
    const y0 = eave - 0.18;
    face(
      out,
      'tiles',
      [
        [x0, y, z + a],
        [x0, yy, z + b],
        [x1, yy, z + b],
        [x1, y, z + a],
      ],
      !flank && lod > 0 && Math.abs(b - a) < 0.2 ? brickTile : roofTile,
    );
    for (const [x, sign] of ends) {
      const wall = [
        [x, y0, z + a],
        [x, y, z + a],
        [x, yy, z + b],
        [x, y0, z + b],
      ];
      face(out, 'wood', sign > 0 ? wall : [...wall].reverse(), gableTint);
      if (lod === 0) continue;
      const rail = gilt ? 0.145 : trimTint === wood ? 0.075 : 0.2;
      const board = (points) =>
        face(
          out,
          gilt ? 'gold' : 'wood',
          sign > 0 ? points : [...points].reverse(),
          gilt ? gilding : trimTint,
        );
      if (lod === 1) {
        // Far away the board lies flat on the gable, so it needs no back.
        const lap = x + sign * 0.045;
        board([
          [lap, y - rail, z + a],
          [lap, y, z + a],
          [lap, yy, z + b],
          [lap, yy - rail, z + b],
        ]);
        continue;
      }
      // The board stands above the tiles and shows its top and its back from the other end of the roof.
      const inner = x - sign * 0.08;
      const [low, high] = [y + rail, yy + rail];
      board([
        [x, y, z + a],
        [x, low, z + a],
        [x, high, z + b],
        [x, yy, z + b],
      ]);
      board([
        [x, low, z + a],
        [inner, low, z + a],
        [inner, high, z + b],
        [x, high, z + b],
      ]);
      board([
        [inner, y, z + a],
        [inner, yy, z + b],
        [inner, high, z + b],
        [inner, low, z + a],
      ]);
    }
  }
  const drop = flank ? 0.32 : 0.1;
  if (flank || lod > 1)
    for (const s of [-1, 1]) {
      // The board under the long eaves closes the slit between the tiles and the ceiling or the next roof below.
      const w = (s * width) / 2;
      const board = [
        [x0, eave - drop, z + w],
        [x1, eave - drop, z + w],
        [x1, eave, z + w],
        [x0, eave, z + w],
      ];
      face(out, 'wood', s > 0 ? board : board.reverse(), gableTint);
    }
  if (gilt && relief && flank && lod < 2)
    for (const [x, sign] of ends) gableField(out, x, sign, z, profile, eave, rise, lattice, lod);
  if (lod === 0) return;
  if (lod > 1) {
    const half = width / 2;
    face(
      out,
      'wood',
      [
        [x0, eave - 0.1, z - half],
        [x1, eave - 0.1, z - half],
        [x1, eave - 0.1, z + half],
        [x0, eave - 0.1, z + half],
      ],
      gableTint,
    );
  }
  box(
    out,
    'tiles',
    [x0, eave + rise - 0.04, z - 0.08],
    [x1, eave + rise + 0.12, z + 0.08],
    ridgeTint,
  );
  if (horn)
    for (const [x, sign] of ends)
      finials(out, x, sign, z, eave + rise, width * 1.6, lod, horn, horn);
  if (!gilt) return;
  for (const [x, sign] of ends) {
    finials(out, x, sign, z, eave + rise, width, lod);
    if (lod < 2) continue;
    if (relief && flank) gableField(out, x, sign, z, profile, eave, rise, lattice, lod);
    else if (relief) gableRelief(out, x, sign, z, width, eave, rise);
    for (const side of [-1, 1]) {
      const edge = z + (side * width) / 2;
      beamPath(
        out,
        'gold',
        [
          [x - sign * 0.12, eave - 0.11, edge],
          [x + sign * 0.12, eave + 0.03, edge + side * 0.22],
          [x + sign * 0.18, eave + 0.38, edge + side * 0.23],
        ],
        0.13,
        0.13,
        gilding,
      );
    }
  }
}
