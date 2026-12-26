import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  lathe,
  quad4,
  rgb,
  roundArch,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.98 },
  masonry: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  deck: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.96 },
  rails: { slot: 'trim', graph: 'metal_stainless', roughness: 0.72 },
};
const red = rgb('a5443b');
const darkRed = rgb('87372f');
const edgeRed = rgb('b35046');
const baseStone = rgb('b6afa1');
const capStone = rgb('c3bcae');
const wetStone = rgb('7d7e71');
const grey = rgb('6b6660');
const iron = rgb('7e807e');

// Stations run south along the bridge from the north end of the model, t to its left and right.
// Heights count from high water, as in the published description of 1890.
const profile = site.cantileverProfile;
const { truss, approach, endPier, granitePier, viaduct } = profile;
const start = site.decks[0].path[0];
const { roadAxis: along, transverseAxis: across } = profile;
const deck = profile.deckLevel;
const middle = (s) =>
  profile.middle[0] + ((profile.middle[1] - profile.middle[0]) * s) / profile.length;
const raw = (s, y, t) => [
  start[0] + s * along[0] + t * across[0],
  y,
  start[1] + s * along[1] + t * across[1],
];
const P = (s, y, t) => raw(s, y, t + middle(s));
const mix = (a, b, f) => a + (b - a) * f;
const between = (a, b, f) => a.map((v, i) => mix(v, b[i], f));

function bar(out, slot, a, b, width, depth, tint) {
  beam(out, slot, P(...a), P(...b), width, depth, tint);
}
function block(out, slot, s0, s1, y0, y1, t0, t1, tint) {
  const y = (y0 + y1) / 2;
  const t = (t0 + t1) / 2;
  bar(out, slot, [s0, y, t], [s1, y, t], t1 - t0, y1 - y0, tint);
}
/** Flat strip seen from both sides, lying in the side planes of the trusses. */
function strip(out, a, b, width, tint) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ds = ((b[1] - a[1]) / d) * width * 0.5;
  const dy = ((a[0] - b[0]) / d) * width * 0.5;
  const ring = [
    P(a[0] + ds, a[1] + dy, a[2]),
    P(a[0] - ds, a[1] - dy, a[2]),
    P(b[0] - ds, b[1] - dy, b[2]),
    P(b[0] + ds, b[1] + dy, b[2]),
  ];
  quad4(out, 'steel', ...ring, tint);
  quad4(out, 'steel', ...ring.reverse(), tint);
}
/** Strip across the bridge, its width measured upright. */
function crossStrip(out, a, b, width, tint) {
  const h = width / 2;
  const ring = [
    P(a[0], a[1] - h, a[2]),
    P(b[0], b[1] - h, b[2]),
    P(b[0], b[1] + h, b[2]),
    P(a[0], a[1] + h, a[2]),
  ];
  quad4(out, 'steel', ...ring, tint);
  quad4(out, 'steel', ...ring.reverse(), tint);
}
/** Strip lying in plan, its width measured along the bridge. */
function planStrip(out, a, b, width, tint) {
  const h = width / 2;
  const ring = [
    P(a[0] - h, a[1], a[2]),
    P(a[0] + h, a[1], a[2]),
    P(b[0] + h, b[1], b[2]),
    P(b[0] - h, b[1], b[2]),
  ];
  quad4(out, 'steel', ...ring, tint);
  quad4(out, 'steel', ...ring.reverse(), tint);
}
/** Tapering tube through several points, mitred at every kink and open at its hidden ends. */
function tubes(out, points, radii, sides, tint) {
  const world = points.map((p) => P(...p));
  const unit = (v) => {
    const l = Math.hypot(...v);
    return v.map((n) => n / l);
  };
  const dirs = world.slice(1).map((p, i) => unit(p.map((v, k) => v - world[i][k])));
  const rings = world.map((center, i) => {
    const axis = unit((dirs[i - 1] ?? dirs[i]).map((v, k) => v + (dirs[i] ?? dirs[i - 1])[k]));
    const upright = Math.abs(axis[1]) > 0.95 ? along : null;
    const u = upright ? unit([along[1], 0, -along[0]]) : unit([axis[2], 0, -axis[0]]);
    const v = [
      axis[1] * u[2] - axis[2] * u[1],
      axis[2] * u[0] - axis[0] * u[2],
      axis[0] * u[1] - axis[1] * u[0],
    ];
    return Array.from({ length: sides }, (_, j) => {
      const a = ((j + 0.5) / sides) * Math.PI * 2;
      return center.map((n, k) => n + radii[i] * (Math.cos(a) * u[k] + Math.sin(a) * v[k]));
    });
  });
  for (let i = 1; i < rings.length; i++)
    for (let j = 0; j < sides; j++) {
      const k = (j + 1) % sides;
      quad4(out, 'steel', rings[i - 1][j], rings[i - 1][k], rings[i][k], rings[i][j], tint);
    }
}
/** Open girder: corner bars with a zigzag on its two sides, as the ties and top members are. */
function lattice(out, a, b, size, turns, tint, single = false) {
  const [w0, d0, w1, d1] = size;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  const at = (f, u, v) => {
    const p = between(a, b, f);
    const d = (mix(d0, d1, f) * v) / 2;
    return [p[0] + n[0] * d, p[1] + n[1] * d, p[2] + (mix(w0, w1, f) * u) / 2];
  };
  const thick = Math.max(0.24, d0 * 0.13);
  for (const v of [-1, 1]) bar(out, 'steel', at(0, 0, v), at(1, 0, v), w0 * 0.96, thick, tint);
  for (const u of single ? [0] : [-1, 1])
    for (let i = 0; i < turns; i++)
      strip(
        out,
        at(i / turns, u * 0.9, i % 2 ? 1 : -1),
        at((i + 1) / turns, u * 0.9, i % 2 ? -1 : 1),
        Math.max(0.2, d0 * (single ? 0.16 : 0.1)),
        darkRed,
      );
}

// The six bays of one cantilever, counted from its tower; every junction as [station share, height, half width].
const { bays, lowerRise, towerLow, towerHigh, tipLow, tipHigh } = truss;
const { baseHalf, topHalf, tipBaseHalf, tipTopHalf, reach } = truss;
const lowerAt = (j) => [
  bays[j],
  mix(towerLow, tipLow, lowerRise[j]),
  mix(baseHalf, tipBaseHalf, bays[j]),
];
const upperAt = (j) => [
  bays[j],
  mix(towerHigh, tipHigh, bays[j]),
  mix(topHalf, tipTopHalf, bays[j]),
];
const bottomRadius = (j) => mix(1.83, 0.99, Math.min(1, bays[j] / bays[4])) * (j > 4 ? 0.75 : 1);

function cantilever(out, column, direction, level) {
  const S = ([f, y, half], side) => [column + direction * reach * f, y, side * half];
  const lower = bays.map((_, j) => lowerAt(j));
  const upper = bays.map((_, j) => upperAt(j));
  const last = bays.length - 1;
  for (const side of [-1, 1]) {
    // Bottom member: a tube of 12 ft at the tower, straight from junction to junction.
    if (level === 0)
      for (const [i, k] of [
        [0, 1],
        [1, 3],
        [3, last],
      ])
        strip(out, S(lower[i], side), S(lower[k], side), 2.2 * bottomRadius(i), red);
    else
      tubes(
        out,
        lower.map((p) => S(p, side)),
        bays.map((_, j) => bottomRadius(j)),
        [3, 4, 8, 16][level],
        red,
      );
    // Top member: one straight open girder.
    if (level === 0) strip(out, S(upper[0], side), S(upper[last], side), 2.4, edgeRed);
    else if (level === 1)
      bar(out, 'steel', S(upper[0], side), S(upper[last], side), 1.6, 2, edgeRed);
    else
      for (let j = 0; j < last; j++) {
        const deep = (i) => mix(3.6, 1, bays[i]);
        const wide = (i) => mix(2.6, 0.95, bays[i]);
        lattice(
          out,
          S(upper[j], side),
          S(upper[j + 1], side),
          [wide(j), deep(j), wide(j + 1), deep(j + 1)],
          level === 2 ? 3 : 12,
          edgeRed,
          level === 2,
        );
      }
    const depth = level === 0 ? 3 : last;
    for (let j = 0; j < depth; j++) {
      const a = S(lower[j], side),
        b = S(upper[j + 1], side),
        c = S(upper[j], side),
        d = S(lower[j + 1], side);
      const thick = mix(2.5, 0.9, j / 5);
      if (level < 2) {
        strip(out, a, b, thick, red);
        if (level > 0 || j < 2) strip(out, c, d, thick * 0.8, darkRed);
      } else {
        // Strut in compression, a tube; tie in tension, an open girder.
        tubes(out, [a, b], [thick / 2, thick / 2.3], level === 2 ? 6 : 10, red);
        if (level === 2) bar(out, 'steel', c, d, thick * 0.6, thick * 0.62, darkRed);
        else
          lattice(
            out,
            c,
            d,
            [thick * 0.9, thick * 0.95, thick * 0.75, thick * 0.8],
            Math.max(6, Math.round(26 - 3.6 * j)),
            edgeRed,
          );
      }
      if (level === 0) continue;
      // A hanging tie carries the bottom member halfway between its junctions.
      const cross = crossing(a, b, c, d);
      const f = (cross[0] - a[0]) / (d[0] - a[0]);
      const foot = between(a, d, f);
      if (level === 1) {
        if (j < 4) strip(out, cross, foot, 0.8, darkRed);
      } else if (level === 2) bar(out, 'steel', cross, foot, 0.62, 0.7, darkRed);
      else if (cross[1] - foot[1] > 4)
        latticeUpright(out, cross, foot, mix(1.5, 0.8, j / 5), Math.round(9 - j));
    }
  }
  // End post, a hollow box closing the cantilever.
  if (level > 0) {
    const [f, y0, w0] = lower[last];
    const [, y1, w1] = upper[last];
    const s = column + direction * reach * f;
    for (const side of [-1, 1])
      bar(out, 'steel', [s, y0 - 0.8, side * w0], [s, y1 + 0.8, side * w1], 0.95, 1.35, red);
    if (level > 1)
      for (const [y, w] of [
        [y0, w0],
        [y1, w1],
      ])
        block(out, 'steel', s - 0.5, s + 0.5, y - 0.45, y + 0.45, -w, w, darkRed);
  }
  if (level < 2) return;
  for (let j = 0; j < last; j++) {
    const a = lower[j],
      b = upper[j + 1],
      d = lower[j + 1];
    const along0 = (f) => column + direction * reach * f;
    // Wind bracing between the two struts of a pair, below and above the track.
    const strut = (f, side) => [
      along0(mix(a[0], b[0], f)),
      mix(a[1], b[1], f),
      side * mix(a[2], b[2], f),
    ];
    const pass = (deck - 7 - a[1]) / (b[1] - a[1]);
    const clear = (deck + 7 - a[1]) / (b[1] - a[1]);
    const width = mix(1, 0.55, j / 5);
    for (const [f0, f1] of [
      [0.03, pass],
      [clear, 0.97],
    ]) {
      if (f1 - f0 < 0.12) continue;
      for (const side of [-1, 1])
        crossStrip(out, strut(f0, side), strut(f1, -side), width, darkRed);
      if (f0 > 0.1) crossStrip(out, strut(f0, -1), strut(f0, 1), width, darkRed);
    }
    crossStrip(out, strut(0.99, -1), strut(0.99, 1), width * 1.6, red);
    // Two crossed girders a bay between the bottom members, and a beam at every junction.
    const half = level === 2 ? 1 : 0.5;
    for (const h of level === 2 ? [0] : [0, 0.5]) {
      const p = between(a, d, h),
        q = between(a, d, h + half);
      for (const side of [-1, 1])
        planStrip(
          out,
          [along0(p[0]), p[1], side * p[2]],
          [along0(q[0]), q[1], -side * q[2]],
          width,
          darkRed,
        );
    }
    // Trestles on the bottom members carry the railway at the ends of the first three bays.
    if (j < 3) {
      const s = along0(d[0]);
      for (const side of [-1, 1])
        bar(
          out,
          'steel',
          [s, d[1], side * d[2]],
          [s, deck - viaduct.depth, side * viaduct.half],
          0.7,
          0.8,
          darkRed,
        );
      if (level === 2) continue;
      block(out, 'steel', s - 0.4, s + 0.4, d[1] - 0.45, d[1] + 0.45, -d[2], d[2], darkRed);
      const m = between(a, d, 0.5);
      block(
        out,
        'steel',
        along0(m[0]) - 0.35,
        along0(m[0]) + 0.35,
        deck - viaduct.depth - 0.9,
        deck - viaduct.depth - 0.03,
        -hangerHalf(a, b, upper[j], d),
        hangerHalf(a, b, upper[j], d),
        darkRed,
      );
    } else {
      const s = along0(d[0]);
      const w = mix(d[2], 4.9, 0.5);
      block(out, 'steel', s - 0.35, s + 0.35, deck - 1.5, deck - 0.62, -w, w, darkRed);
    }
  }
}
/** Where a strut and a tie of one bay cross, in the side plane of the truss. */
function crossing(a, b, c, d) {
  const k = (b[1] - a[1]) / (b[0] - a[0]),
    m = (d[1] - c[1]) / (d[0] - c[0]);
  const s = (c[1] - a[1] + k * a[0] - m * c[0]) / (k - m);
  return between(a, b, (s - a[0]) / (b[0] - a[0]));
}
const hangerHalf = (a, b, c, d) => {
  const cross = crossing(a, b, c, d);
  const low = mix(a[2], d[2], 0.5);
  return mix(
    low,
    cross[2],
    Math.min(1, (deck - viaduct.depth - mix(a[1], d[1], 0.5)) / (cross[1] - mix(a[1], d[1], 0.5))),
  );
};
function latticeUpright(out, top, foot, size, turns) {
  const h = size / 2;
  for (const v of [-1, 1])
    bar(
      out,
      'steel',
      [foot[0] + v * h, foot[1], foot[2]],
      [top[0] + v * h, top[1], top[2]],
      0.55,
      0.24,
      darkRed,
    );
  for (let i = 0; i < turns; i++) {
    const p = between(foot, top, i / turns),
      q = between(foot, top, (i + 1) / turns);
    const v = i % 2 ? 1 : -1;
    strip(out, [p[0] + v * h, p[1], p[2]], [q[0] - v * h, q[1], q[2]], 0.2, darkRed);
  }
}

function tower(out, group, level) {
  const [north, south] = group.columns;
  const low = towerLow,
    high = towerHigh;
  const half = (y) => mix(baseHalf, topHalf, (y - low) / (high - low));
  const wide = south - north;
  const long = wide > 60;
  for (const [i, s] of group.columns.entries()) {
    for (const side of [-1, 1]) {
      footing(out, group.footings[i], side, level);
      tubes(
        out,
        [
          [s, low - 0.6, side * half(low - 0.6)],
          [s, high, side * topHalf],
        ],
        [1.83, 1.83],
        [3, 8, 10, 18][level],
        red,
      );
      // The skewback spreads the feet of five tubes over the bedplate.
      if (level > 2)
        lathe(
          out,
          'steel',
          skewCentre(group.footings[i], s, side),
          [
            [granitePier.top + 0.25, 3.3, 3.3],
            [low - 0.4, 2.35, 2.35],
            [low + 1.9, 1.95, 1.95],
          ],
          14,
          darkRed,
          { capBottom: false },
        );
    }
    if (level === 0) continue;
    // Four crossed braces between the columns, and beams at foot, middle and top.
    block(out, 'steel', s - 1, s + 1, high - 1.2, high + 1.2, -topHalf, topHalf, edgeRed);
    if (level > 1) {
      block(out, 'steel', s - 1.1, s + 1.1, low - 0.9, low + 0.9, -baseHalf, baseHalf, red);
      const stages = [low + 1, deck - 7, deck + 8, 83, high - 1.5];
      for (let j = 1; j < stages.length; j++)
        for (const side of [-1, 1])
          crossStrip(
            out,
            [s, stages[j - 1], side * half(stages[j - 1])],
            [s, stages[j], -side * half(stages[j])],
            1.15,
            darkRed,
          );
      block(
        out,
        'steel',
        s - 0.5,
        s + 0.5,
        deck - viaduct.depth - 1.1,
        deck - viaduct.depth - 0.03,
        -half(deck - viaduct.depth),
        half(deck - viaduct.depth),
        darkRed,
      );
    }
  }
  const centre = (north + south) / 2;
  const mid = (low + high) / 2;
  for (const side of [-1, 1]) {
    const foot = side * baseHalf,
      head = side * topHalf,
      waist = side * half(mid);
    if (level === 0) {
      strip(out, [north, low, foot], [south, low, foot], 3.4, red);
      strip(out, [north, high, head], [south, high, head], 3, edgeRed);
      strip(out, [north, low, foot], [south, high, head], 2.4, red);
      strip(out, [south, low, foot], [north, high, head], 2.4, red);
      continue;
    }
    tubes(
      out,
      [
        [north, low, foot],
        [south, low, foot],
      ],
      [1.83, 1.83],
      [3, 6, 8, 16][level],
      red,
    );
    if (level === 1) bar(out, 'steel', [north, high, head], [south, high, head], 1.8, 3, edgeRed);
    else
      lattice(
        out,
        [north, high, head],
        [south, high, head],
        [2.6, 3.6, 2.6, 3.6],
        Math.round(wide / (level === 2 ? 12 : 3.6)),
        edgeRed,
        level === 2,
      );
    for (const [a, b] of [
      [north, south],
      [south, north],
    ]) {
      if (level === 1) strip(out, [a, low, foot], [b, high, head], 2.3, red);
      else
        tubes(
          out,
          [
            [a, low, foot],
            [b, high, head],
          ],
          [1.2, 1.15],
          level === 2 ? 6 : 10,
          red,
        );
    }
    if (level === 1) strip(out, [north, mid, waist], [south, mid, waist], 1.2, darkRed);
    else bar(out, 'steel', [north, mid, waist], [south, mid, waist], 1, 1.7, darkRed);
    // The longer tower on Inchgarvie has a post and a hanging tie in its middle.
    if (long) {
      if (level === 1) strip(out, [centre, low, foot], [centre + 0.01, high, head], 1.4, darkRed);
      else {
        tubes(
          out,
          [
            [centre, mid, waist],
            [centre, high, head],
          ],
          [0.95, 0.95],
          level === 2 ? 6 : 10,
          red,
        );
        bar(out, 'steel', [centre, low, foot], [centre, mid, waist], 1, 1.3, darkRed);
      }
    }
  }
  if (level > 1) {
    const parts = long ? [north, centre, south] : [north, south];
    for (let i = 1; i < parts.length; i++)
      for (const [y, w] of [
        [low, baseHalf],
        [mid, half(mid)],
        [high, topHalf],
      ])
        for (const side of [-1, 1])
          planStrip(out, [parts[i - 1], y, side * w], [parts[i], y, -side * w], 1.3, darkRed);
  }
}
const skewCentre = (footingStation, column, side) => {
  const [x, , z] = P((footingStation + column) / 2, 0, side * baseHalf);
  return [x, z];
};
function footing(out, s, side, level) {
  const [x, , z] = P(s, 0, side * baseHalf);
  const { foot, low, neck, neckLevel, top } = granitePier;
  // Only the finest look has a skewback; the others carry the granite up to the tubes.
  const lid = level > 2 ? top : top + 0.6;
  const at = (y) => mix(low, neck, (y - foot) / (neckLevel - foot));
  const layers =
    level === 0
      ? [
          [-2.4, at(-2.4), at(-2.4)],
          [lid, neck, neck],
        ]
      : [
          [-2.4, at(-2.4), at(-2.4)],
          ...(level > 2
            ? [
                [neckLevel, neck, neck],
                [neckLevel + 0.48, neck, neck],
              ]
            : [[neckLevel + 0.48, neck, neck]]),
          ...(level > 1
            ? [
                [neckLevel + 0.5, neck + 0.32, neck + 0.32],
                [top - 0.35, neck + 0.32, neck + 0.32],
              ]
            : []),
          [lid, neck - 0.25, neck - 0.25],
        ];
  lathe(out, 'granite', [x, z], layers, [4, 8, 10, 28][level], baseStone, {
    rotation: Math.PI / 4,
  });
  if (level > 1)
    lathe(
      out,
      'granite',
      [x, z],
      [
        [-2.39, at(-2.39) + 0.05, at(-2.39) + 0.05],
        [0.9, at(0.9) + 0.05, at(0.9) + 0.05],
        ...(level > 2 ? [[0.96, at(0.96) + 0.01, at(0.96) + 0.01]] : []),
      ],
      [4, 8, 10, 28][level],
      wetStone,
      { capTop: false, rotation: Math.PI / 4 },
    );
}

/** Suspended girder between two cantilevers: eight crossed bays under a top member of eight chords. */
function centralGirder(out, a, b, level) {
  const count = level === 1 ? 4 : 8;
  const top = (f) => tipHigh + truss.centralRise * (1 - (2 * f - 1) ** 2);
  const s = (f) => mix(a + 0.75, b - 0.75, f);
  for (const side of [-1, 1]) {
    const foot = side * tipBaseHalf,
      head = side * tipTopHalf;
    const parts = level === 0 ? 2 : count;
    for (let i = 0; i < parts; i++) {
      const p = i / parts,
        q = (i + 1) / parts;
      const x = [s(p), top(p), head],
        y = [s(q), top(q), head];
      if (level === 0) {
        strip(out, x, y, 1.3, red);
        continue;
      }
      if (level === 1) strip(out, x, y, 1.1, red);
      else bar(out, 'steel', x, y, 0.8, 0.95, red);
      const u = [s(p), tipLow, foot],
        v = [s(q), tipLow, foot];
      if (level === 1) {
        strip(out, u, y, 0.6, red);
        strip(out, x, v, 0.6, darkRed);
      } else {
        if (level === 2) {
          strip(out, u, y, 0.66, red);
          strip(
            out,
            [x[0], x[1], x[2] - side * 0.2],
            [v[0], v[1], v[2] - side * 0.2],
            0.52,
            darkRed,
          );
        } else {
          bar(out, 'steel', u, y, 0.52, 0.66, red);
          bar(out, 'steel', x, v, 0.4, 0.52, darkRed);
        }
        const cross = crossing(u, y, x, v);
        if (level > 2) bar(out, 'steel', [cross[0], tipLow, foot], cross, 0.3, 0.34, darkRed);
        crossStrip(out, [y[0], y[1], -head], [y[0], y[1], head], 0.7, darkRed);
        if (side > 0)
          for (const k of [-1, 1])
            planStrip(out, [x[0], x[1], k * head], [y[0], y[1], -k * head], 0.45, darkRed);
      }
    }
    if (level === 0) continue;
    if (level === 1) strip(out, [s(0), tipLow, foot], [s(1), tipLow, foot], 1.1, red);
    else bar(out, 'steel', [s(0), tipLow, foot], [s(1), tipLow, foot], 0.85, 0.95, red);
  }
  if (level > 2)
    for (let i = 0; i <= 16; i++) {
      const x = s(i / 16);
      block(
        out,
        'steel',
        x - 0.2,
        x + 0.2,
        deck - 1.45,
        deck - 0.62,
        -tipBaseHalf,
        tipBaseHalf,
        darkRed,
      );
    }
}

/** Lattice girders under the track: crossed in the approach spans, single in the internal viaduct. */
function girders(out, a, b, depth, panels, crossed, level) {
  const top = deck - 0.85,
    low = deck - depth + 0.2;
  for (const side of [-1, 1]) {
    const t = side * viaduct.half;
    if (level === 3)
      for (const y of [top, low]) bar(out, 'steel', [a, y, t], [b, y, t], 0.5, 0.55, red);
    for (let i = 0; i < panels; i++) {
      const p = mix(a, b, i / panels),
        q = mix(a, b, (i + 1) / panels);
      const w = level === 1 ? 0.6 : 0.4;
      if (level === 1) {
        strip(out, [p, i % 2 ? top : low, t], [q, i % 2 ? low : top, t], w, edgeRed);
        continue;
      }
      strip(out, [p, low, t], [q, top, t], w, edgeRed);
      if (crossed) strip(out, [q, low, t + 0.12], [p, top, t + 0.12], w, darkRed);
      else if (level > 2) strip(out, [q, low, t], [q + 0.01, top, t], w, darkRed);
      if (crossed && level > 2)
        strip(
          out,
          [(p + q) / 2, (low + top) / 2, t - 0.12],
          [(p + q) / 2 + 0.01, top, t - 0.12],
          0.3,
          darkRed,
        );
    }
  }
  if (level > 2)
    for (let i = 0; i < panels; i += 2) {
      const p = mix(a, b, i / panels),
        q = mix(a, b, Math.min(1, (i + 2) / panels));
      for (const side of [-1, 1])
        planStrip(
          out,
          [p, low, side * viaduct.half],
          [q, low, -side * viaduct.half],
          0.35,
          darkRed,
        );
    }
}

/** Top and bottom booms of the lattice girders over a whole run, for the coarser looks. */
function booms(out, a, b, depth, level) {
  if (level > 2) return;
  for (const side of [-1, 1])
    for (const y of [deck - 0.85, deck - depth + 0.2]) {
      const t = side * viaduct.half;
      if (level === 1) strip(out, [a, y, t], [b, y, t], 0.7, red);
      else bar(out, 'steel', [a, y, t], [b, y, t], 0.5, 0.55, red);
    }
}

/** Wind fence and hand rail along both footpaths. */
function fence(out, a, b, level) {
  const t0 = viaduct.deckHalf - 0.08;
  for (const side of [-1, 1]) {
    const t = side * t0;
    if (level === 2) {
      for (const [y, h] of [
        [deck + 1.32, 0.2],
        [deck + 0.6, 0.16],
      ])
        strip(out, [a, y, t], [b, y, t], h, red);
      continue;
    }
    bar(out, 'steel', [a, deck + 1.32, t], [b, deck + 1.32, t], 0.12, 0.12, red);
    strip(out, [a, deck + 0.68, t], [b, deck + 0.68, t], 0.07, red);
    const n = Math.max(1, Math.round((b - a) / 5.3));
    for (let i = 0; i < n; i++)
      strip(
        out,
        [mix(a, b, i / n), deck, t],
        [mix(a, b, i / n) + 0.01, deck + 1.32, t],
        0.16,
        darkRed,
      );
  }
}

/** Granite approach pier with battered sides; those on the south shore stand on rounded bases. */
function approachPier(out, s, round, level) {
  const { top, topHalfLength, topHalfWidth, baseLevel } = approach;
  const [baseLength, baseWidth] = round ? approach.southBase : approach.northBase;
  const body = round
    ? [level > 1 ? approach.cutwaterTop : baseLevel, baseLength - 0.75, approach.southBodyWidth]
    : [baseLevel, baseLength, baseWidth];
  const rows = [
    body,
    [top - 1.5, topHalfLength, topHalfWidth],
    ...(level > 1
      ? [
          [top - 1.48, topHalfLength + 0.28, topHalfWidth + 0.28],
          [top, topHalfLength + 0.28, topHalfWidth + 0.28],
        ]
      : [[top, topHalfLength, topHalfWidth]]),
  ];
  if (level < 2) rows.splice(1, 1);
  const corners = ([y, l, w]) => [P(s - l, y, -w), P(s + l, y, -w), P(s + l, y, w), P(s - l, y, w)];
  const rings = rows.map(corners);
  for (let i = 1; i < rings.length; i++)
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      quad4(
        out,
        'masonry',
        rings[i - 1][j],
        rings[i - 1][k],
        rings[i][k],
        rings[i][j],
        i > 1 ? capStone : baseStone,
      );
    }
  if (level > 0) quad4(out, 'masonry', ...rings.at(-1), capStone);
  if (round && level > 1) roundBase(out, s, baseLength, baseWidth, approach.cutwaterTop, level);
}
/** Oblong base with half-round cutwaters, in plan as mapped. */
function roundBase(out, s, l, w, top, level) {
  const n = level === 2 ? 3 : 9;
  const ring = (grow, y) => {
    const points = [];
    for (const side of [-1, 1])
      for (let i = 0; i <= n; i++) {
        const a = -Math.PI / 2 + (i / n) * Math.PI;
        const r = l + grow;
        points.push(P(s - side * Math.sin(a) * -r, y, side * (w - l + Math.cos(a) * r)));
      }
    return points;
  };
  const rows = [
    [ring(0, approach.baseLevel), wetStone],
    [ring(-0.45, top - 0.5), baseStone],
    [ring(-0.2, top - 0.48), capStone],
    [ring(-0.2, top), capStone],
  ];
  for (let i = 1; i < rows.length; i++)
    for (let j = 0; j < rows[i][0].length; j++) {
      const k = (j + 1) % rows[i][0].length;
      quad4(
        out,
        'granite',
        rows[i - 1][0][k],
        rows[i - 1][0][j],
        rows[i][0][j],
        rows[i][0][k],
        rows[i][1],
      );
    }
  const lid = rows.at(-1)[0];
  const c = P(s, top, 0);
  for (let j = 0; j < lid.length; j++) {
    const k = (j + 1) % lid.length;
    out.addTriangle(
      'granite',
      { u: 0, v: 0 },
      [lid[k], lid[j], c],
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      capStone,
    );
  }
}

/**
 * Tall battered granite pier at each end of the steel cantilevers. It takes in the end of the
 * cantilever and has one arched opening for the two tracks.
 */
function portal(out, s, south, level) {
  const { top, coping, topHalf: narrow, openHalf, openSpring } = endPier;
  const foot = south ? endPier.southFoot : endPier.northFoot;
  const shaftTop = level === 0 ? top : top - coping;
  const size = (y) =>
    [1, 2].map((k) => mix(foot[k], narrow[k - 1], (y - foot[0]) / (top - foot[0])));
  // Point on the north (-1) or south (1) face, t across the bridge.
  const face = (dir, y, t) => P(s + dir * size(y)[0], y, t);
  const edge = (dir, y, side) => face(dir, y, side * size(y)[1]);
  const floor = deck - 0.3;
  const stone = (...ring) => quad4(out, 'masonry', ...ring, baseStone);
  // Outward for the south face; the north face turns round.
  const both = (dir, p, q, r, u) => (dir > 0 ? stone(q, p, u, r) : stone(p, q, r, u));
  for (const side of [-1, 1]) {
    const ring = [
      edge(-1, foot[0], side),
      edge(1, foot[0], side),
      edge(1, shaftTop, side),
      edge(-1, shaftTop, side),
    ];
    stone(...(side < 0 ? ring : [ring[1], ring[0], ring[3], ring[2]]));
  }
  const arch = roundArch(openHalf, [2, 4, 10, 18][level]).map(([t, y]) => [t, openSpring + y]);
  for (const dir of [-1, 1]) {
    both(
      dir,
      edge(dir, foot[0], 1),
      edge(dir, foot[0], -1),
      edge(dir, floor, -1),
      edge(dir, floor, 1),
    );
    for (const side of [-1, 1]) {
      const inner = [face(dir, floor, side * openHalf), face(dir, shaftTop, side * openHalf)];
      const outer = [edge(dir, floor, side), edge(dir, shaftTop, side)];
      if (side > 0) both(dir, outer[0], inner[0], inner[1], outer[1]);
      else both(dir, inner[0], outer[0], outer[1], inner[1]);
    }
    for (let i = 1; i < arch.length; i++) {
      const [[t0, y0], [t1, y1]] = [arch[i - 1], arch[i]];
      both(
        dir,
        face(dir, y1, t1),
        face(dir, y0, t0),
        face(dir, shaftTop, t0),
        face(dir, shaftTop, t1),
      );
    }
  }
  const throat = [[-openHalf, floor], ...arch, [openHalf, floor]];
  for (let i = 1; i < throat.length; i++) {
    const [[t0, y0], [t1, y1]] = [throat[i - 1], throat[i]];
    quad4(
      out,
      'masonry',
      face(-1, y0, t0),
      face(-1, y1, t1),
      face(1, y1, t1),
      face(1, y0, t0),
      capStone,
    );
  }
  const lid = (y, [l, w], tint) => {
    quad4(out, 'masonry', P(s - l, y, -w), P(s + l, y, -w), P(s + l, y, w), P(s - l, y, w), tint);
  };
  if (level === 0) lid(top, size(top), capStone);
  else {
    const [l, w] = size(top).map((v) => v + 0.7);
    block(out, 'masonry', s - l, s + l, top - coping, top, -w, w, capStone);
  }
  if (!south) return;
  // The south pier stands in the water on a broader base.
  const [l, w] = endPier.southBase;
  block(out, 'granite', s - l, s + l, approach.baseLevel, foot[0] + 0.02, -w, w, wetStone);
  if (level > 1)
    block(
      out,
      'granite',
      s - l + 0.12,
      s + l - 0.12,
      foot[0] - 0.02,
      foot[0] + 0.4,
      -w + 0.12,
      w - 0.12,
      capStone,
    );
}

function tracks(out) {
  const { axisOffsets, gauge, railHeadAboveDeck } = profile.tracks;
  const spread = gauge / 2 + 0.036;
  const line = (slot, a, b, y, ta, tb, width, depth, tint) =>
    beam(out, slot, raw(a, y, ta), raw(b, y, tb), width, depth, tint);
  for (let i = 1; i < axisOffsets.length; i++) {
    const [a, ...from] = axisOffsets[i - 1];
    const [b, ...to] = axisOffsets[i];
    for (const [j, ta] of from.entries()) {
      line('deck', a, b, deck - 0.12, ta, to[j], 2.62, 0.34, grey);
      for (const side of [-1, 1])
        line(
          'rails',
          a,
          b,
          deck + railHeadAboveDeck - 0.075,
          ta + side * spread,
          to[j] + side * spread,
          0.072,
          0.15,
          iron,
        );
    }
  }
}

function masonryEnds(out, level) {
  const w = approach.archHalfWidth;
  const top = deck - (level === 0 ? 2.45 : 0.62);
  const [n0, n1] = approach.northAbutment;
  const [s0, s1] = approach.southAbutment;
  if (level === 0) {
    block(out, 'masonry', n0, n0 + 2.6, approach.baseLevel, top, -w, w, baseStone);
    block(out, 'masonry', 0, approach.archPier, approach.baseLevel, top, -w, w, baseStone);
    block(out, 'masonry', s1 - 1.6, s1, approach.baseLevel, top, -w, w, baseStone);
    return;
  }
  block(out, 'masonry', n0, n1, approach.baseLevel, approach.top, -w, w, baseStone);
  block(out, 'masonry', n0, n0 + 2.6, approach.top, top, -w, w, baseStone);
  block(out, 'masonry', s0, s1, approach.baseLevel, approach.top, -w, w, baseStone);
  block(out, 'masonry', s1 - 1.6, s1, approach.top, top, -w, w, baseStone);
  // Masonry arches north of the abutment, as far as the model reaches.
  const { northArches, archPier, archRise } = approach;
  for (const [a, b] of northArches) {
    block(out, 'masonry', a, a + archPier, approach.baseLevel, top, -w, w, baseStone);
    const p = a + archPier;
    const half = (b - p) / 2,
      centre = (b + p) / 2;
    const spring = top - 1.5 - half * archRise;
    const arch = roundArch(half, [2, 6, 10, 16][level]).map(([x, y]) => [
      centre + x,
      spring + y * archRise,
    ]);
    for (let j = 1; j < arch.length; j++) {
      const [[a0, y0], [a1, y1]] = [arch[j - 1], arch[j]];
      quad4(
        out,
        'masonry',
        P(a0, y0, -w),
        P(a1, y1, -w),
        P(a1, top, -w),
        P(a0, top, -w),
        baseStone,
      );
      quad4(out, 'masonry', P(a1, y1, w), P(a0, y0, w), P(a0, top, w), P(a1, top, w), baseStone);
      quad4(out, 'masonry', P(a1, y1, -w), P(a0, y0, -w), P(a0, y0, w), P(a1, y1, w), wetStone);
    }
  }
}

function build(out, level) {
  const groups = profile.towerGroups;
  const { length } = profile;
  const [northPier, southPier] = endPier.stations;
  // Track floor from end to end, at one level as published.
  // From afar it takes in the girders beneath, which are not drawn there.
  const under = level === 0 ? 2.4 : 0.6;
  block(out, 'deck', 0, length, deck - under, deck, -viaduct.deckHalf, viaduct.deckHalf, grey);
  for (const g of groups) {
    tower(out, g, level);
    cantilever(out, g.columns[0], -1, level);
    cantilever(out, g.columns[1], 1, level);
  }
  for (let i = 1; i < groups.length; i++)
    centralGirder(out, groups[i - 1].columns[1] + reach, groups[i].columns[0] - reach, level);
  for (const s of approach.northPiers) approachPier(out, s, false, level);
  for (const s of approach.southPiers) approachPier(out, s, true, level);
  portal(out, northPier, false, level);
  portal(out, southPier, true, level);
  masonryEnds(out, level);
  if (level === 0) return;
  const panels = [0, 4, 6, 8][level];
  for (const stations of [
    [approach.northAbutment[1] - 1.6, ...approach.northPiers, northPier],
    [southPier, ...approach.southPiers, approach.southAbutment[0] + 1.6],
  ]) {
    booms(out, stations[0], stations.at(-1), approach.girderDepth, level);
    for (let i = 1; i < stations.length; i++)
      girders(out, stations[i - 1], stations[i], approach.girderDepth, panels, true, level);
  }
  if (level > 1)
    for (const g of groups) {
      const a = g.columns[0] - reach * bays[4],
        b = g.columns[1] + reach * bays[4];
      booms(out, a, b, viaduct.depth, level);
      girders(
        out,
        a,
        b,
        viaduct.depth,
        Math.round((b - a) / (level === 2 ? 13 : 6.7)),
        false,
        level,
      );
    }
  if (level > 1) {
    tracks(out);
    fence(out, 0, length, level);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
