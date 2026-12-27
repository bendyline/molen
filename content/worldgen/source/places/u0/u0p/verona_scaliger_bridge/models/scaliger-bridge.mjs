import {
  fan,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward as outwardFaces } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  pave: { slot: 'foundation', graph: 'stone_checker_fine', roughness: 0.97 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.97 },
};
const C = {
  red: rgb('c08a70'),
  middle: rgb('c69278'),
  inner: rgb('b58069'),
  cream: rgb('e4dac8'),
  chalk: rgb('ece3d5'),
  rose: rgb('dfc9ba'),
  foot: rgb('dfd8ca'),
  footWet: rgb('bbb29f'),
  base: rgb('a79683'),
  pave: rgb('a18f7e'),
  edge: rgb('c3b8a8'),
  black: rgb('43352e'),
};
const {
  design: { endpoints, deckProfile, edges, archSpans, piers, turretBays, waterY },
  axes: { u, v },
} = site;
// Heights above the deck, scaled from the photographs against the mapped pier widths.
const SILL = 1.13; // crenel sill of the side walls
const MERLON = 2.15; // swallowtail merlons of the side walls
const THICK = 0.5;
const RING = [1.55, 1.4, 1.3]; // visible depth of the limestone arch rings
const FOOT = [4.55, 4.3]; // pale pier courses above the water

const point = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const blend = (a, b, t) => a + (b - a) * t;
const variation = (c, n, k = 0.11) =>
  c.map((q) => q * (1 + k * ((Math.imul(n + 31, 0x3b9aca07) >>> 16) / 32767 - 1)));
const interp = (arr, x, j) => {
  let i = 1;
  while (x > arr[i][0] && i + 1 < arr.length) i++;
  const [a, b] = [arr[i - 1], arr[i]];
  return blend(a[j], b[j], Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))));
};
const deck = (x) => interp(deckProfile, x, 1);
const edge = (x, side) => interp(edges, x, side > 0 ? 2 : 1);
const put = (out, slot, pts, shade) => quad4(out, slot, ...pts.map(point), shade);

/** Wall quad over the plan line p to q, seen from the right-hand side of its direction. */
function wall(out, slot, p, q, lowP, lowQ, topP, topQ, shade) {
  put(
    out,
    slot,
    [
      [p[0], lowP, p[1]],
      [q[0], lowQ, q[1]],
      [q[0], topQ, q[1]],
      [p[0], topP, p[1]],
    ],
    shade,
  );
}
/** Upward-facing strip between two plan lines. */
function top(out, slot, a, b, c, d, ya, yb, shade) {
  put(
    out,
    slot,
    [
      [a[0], ya, a[1]],
      [b[0], yb, b[1]],
      [c[0], yb, c[1]],
      [d[0], ya, d[1]],
    ],
    shade,
  );
}
/** Plan line p to q as a frame: P(along, outward), exterior on the right of the direction. */
function line(p, q) {
  const length = Math.hypot(q[0] - p[0], q[1] - p[1]),
    t = [(q[0] - p[0]) / length, (q[1] - p[1]) / length],
    n = [-t[1], t[0]];
  return { length, P: (s, d = 0) => [p[0] + t[0] * s + n[0] * d, p[1] + t[1] * s + n[1] * d] };
}
/** The long side walls run so that their exterior is on the outer side. */
const side = (x, xx, s, d = 0) => {
  const [a, b] = s > 0 ? [x, xx] : [xx, x];
  return [
    [a, edge(a, s) + d * s],
    [b, edge(b, s) + d * s],
  ];
};

function arch(out, { a, b, rise, spring }, stage, index) {
  const half = (b - a) / 2,
    r = (half * half + rise * rise) / (2 * rise),
    theta = Math.asin(half / r),
    n = [
      [7, 6, 5],
      [22, 16, 14],
      [48, 30, 28],
      [92, 56, 50],
    ][stage][index],
    depth = RING[index];
  const arc = (i, offset = 0) => {
    // The first and last ring stones end with the bridge.
    const q = -theta + (2 * theta * i) / n,
      x = (a + b) / 2 + (r + offset) * Math.sin(q),
      y = spring - r + rise + (r + offset) * Math.cos(q);
    return [Math.min(endpoints[1], Math.max(endpoints[0], x)), y];
  };
  for (let i = 0; i < n; i++) {
    const [x0, y0] = arc(i),
      [x1, y1] = arc(i + 1),
      [c0, d0] = arc(i, depth - 0.2),
      [c1, d1] = arc(i + 1, depth - 0.2),
      // Dressed blocks of uneven length give the ring its toothed upper edge.
      tooth = stage > 1 ? depth + (((i * 7) % 5) - 2) * 0.07 : depth,
      [e0, f0] = arc(i, tooth),
      [e1, f1] = arc(i + 1, tooth);
    put(
      out,
      'stone',
      [
        [x0, y0, edge(x0, -1) - 0.05],
        [x1, y1, edge(x1, -1) - 0.05],
        [x1, y1, edge(x1, 1) + 0.05],
        [x0, y0, edge(x0, 1) + 0.05],
      ],
      variation(C.base, index * 413 + i * 67, 0.16),
    );
    for (const s of [-1, 1]) {
      const band = [
        [x0, y0, edge(x0, s) + 0.05 * s],
        [x1, y1, edge(x1, s) + 0.05 * s],
        [e1, f1, edge(e1, s) + 0.06 * s],
        [e0, f0, edge(e0, s) + 0.06 * s],
      ];
      put(
        out,
        'trim',
        s < 0 ? band.reverse() : band,
        variation([C.cream, C.chalk, C.rose, C.cream, C.chalk][(i * 3) % 5], index * 318 + i, 0.05),
      );
      const yt = Math.max(deck(c0) - 0.025, d0 + 0.05),
        yy = Math.max(deck(c1) - 0.025, d1 + 0.05),
        w = [
          [c0, d0, edge(c0, s)],
          [c1, d1, edge(c1, s)],
          [c1, yy, edge(c1, s)],
          [c0, yt, edge(c0, s)],
        ];
      if (c1 - c0 < 0.01) continue;
      put(out, 'brick', s < 0 ? w.reverse() : w, variation(C.red, i * 313 + index * 73, 0.025));
    }
  }
}

/** Swallowtail outline: two rounded horns falling to a notch in the middle. */
function hornProfile(width, height, stage) {
  if (stage === 0)
    return [
      [0, height * 0.92],
      [width, height * 0.92],
    ];
  const n = [0, 1, 3, 4][stage],
    drop = 0.55;
  const left = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [(t * width) / 2, height - drop * (1 - Math.sqrt(1 - t * t))];
  });
  return [
    ...left,
    ...left
      .slice(0, -1)
      .map(([x, y]) => [width - x, y])
      .reverse(),
  ];
}
/** One merlon on a frame between s0 and s1; base(s) is the sill height. */
function merlon(out, F, s0, s1, base, height, stage, shade) {
  const profile = hornProfile(s1 - s0, height, stage),
    back = stage ? -THICK : 0;
  for (let i = 1; i < profile.length; i++) {
    const [a, ya] = profile[i - 1],
      [b, yb] = profile[i],
      [p, q] = [s0 + a, s0 + b],
      [lp, lq] = [base(p), base(q)];
    wall(out, 'brick', F.P(p), F.P(q), lp, lq, lp + ya, lq + yb, shade);
    wall(out, 'brick', F.P(q, back), F.P(p, back), lq, lp, lq + yb, lp + ya, C.inner);
    if (stage)
      top(out, 'brick', F.P(p), F.P(q), F.P(q, -THICK), F.P(p, -THICK), lp + ya, lq + yb, shade);
  }
  if (!stage) return;
  const [l, r] = [base(s0), base(s1)];
  wall(out, 'brick', F.P(s0, -THICK), F.P(s0), l, l, l + height, l + height, shade);
  wall(out, 'brick', F.P(s1), F.P(s1, -THICK), r, r, r + height, r + height, shade);
  if (stage > 2) {
    // Course at the foot of the horns and a narrow loophole.
    const k = height - 0.62,
      m = (s0 + s1) / 2;
    wall(
      out,
      'brick',
      F.P(s0, 0.035),
      F.P(s1, 0.035),
      l + k,
      r + k,
      l + k + 0.09,
      r + k + 0.09,
      C.middle,
    );
    wall(
      out,
      'iron',
      F.P(m - 0.06, 0.035),
      F.P(m + 0.06, 0.035),
      l + 0.25,
      l + 0.25,
      l + 0.8,
      l + 0.8,
      C.black,
    );
  }
}
/** Merlons in an even rhythm along a frame, with pale stone on the open sills between them. */
function battlement(out, F, base, height, stage, seed, pitch = 2.55) {
  const count = Math.max(1, Math.round((F.length + 0.9) / (stage ? pitch : 2.9))),
    step = (F.length + 0.9) / count,
    width = step - 0.9;
  for (let i = 0; i < count; i++) {
    const s = i * step;
    merlon(out, F, s, s + width, base, height, stage, variation(C.red, seed * 431 + i * 31, 0.13));
    if (stage > 1 && i + 1 < count) {
      const [a, b] = [s + width, s + step];
      wall(
        out,
        'trim',
        F.P(a, 0.04),
        F.P(b, 0.04),
        base(a) - 0.1,
        base(b) - 0.1,
        base(a) + 0.03,
        base(b) + 0.03,
        C.edge,
      );
      top(
        out,
        'trim',
        F.P(a, 0.04),
        F.P(b, 0.04),
        F.P(b, -THICK),
        F.P(a, -THICK),
        base(a) + 0.03,
        base(b) + 0.03,
        C.edge,
      );
    }
  }
}

/** Parapet of the long walls: crenellated between the towers, plain where a tower stands in front. */
function parapets(out, stage, bays) {
  const [a, b] = endpoints,
    knots = [...edges, ...deckProfile].map(([x]) => x);
  for (const s of [-1, 1]) {
    const taken = bays
      .filter(({ west }) => west === s < 0)
      .map(({ from, to }) => [from, to])
      .sort((p, q) => p[0] - q[0]);
    const stations = [...new Set([...knots, ...taken.flat()])]
      .filter((x) => x >= a && x <= b)
      .sort((p, q) => p - q);
    for (let i = 1; i < stations.length; i++) {
      const [x, xx] = [stations[i - 1], stations[i]],
        [p, q] = side(x, xx, s, -0.02),
        [pi, qi] = side(x, xx, s, -0.72),
        [yp, yq] = [deck(p[0]), deck(q[0])];
      wall(out, 'brick', p, q, yp - 0.35, yq - 0.35, yp + SILL, yq + SILL, C.red);
      wall(out, 'brick', qi, pi, yq - 0.05, yp - 0.05, yq + SILL, yp + SILL, C.inner);
      top(out, 'brick', p, q, qi, pi, yp + SILL, yq + SILL, C.middle);
    }
    for (const [x, out1] of [
      [a, -1],
      [b, 1],
    ]) {
      const [p, q] = [
        [x, edge(x, s) - 0.02 * s],
        [x, edge(x, s) - 0.72 * s],
      ];
      const [l, r] = s * out1 > 0 ? [q, p] : [p, q];
      wall(out, 'brick', r, l, deck(x), deck(x), deck(x) + SILL, deck(x) + SILL, C.red);
    }
    let from = a;
    for (const [l, r] of [...taken, [b, b]]) {
      if (l - from > 2) {
        const [p, q] = side(from, l, s, -0.02);
        const F = line(p, q),
          x = (t) => blend(p[0], q[0], t / F.length);
        battlement(out, F, (t) => deck(x(t)) + SILL, MERLON, stage, s * 7 + Math.round(l));
        if (stage > 2)
          for (let t = 2.2; t < F.length - 1; t += 4.4) {
            const y = deck(x(t)) - 0.32;
            wall(
              out,
              'iron',
              F.P(t - 0.1, 0.05),
              F.P(t + 0.1, 0.05),
              y,
              y,
              y + 0.2,
              y + 0.2,
              C.black,
            );
          }
      }
      from = r;
    }
  }
}

/** Fortified bay: outer walls on an open plan chain, a raised platform and its own battlement. */
function tower(out, { chain, low, stop, sill, height, crenels, foot, seed }, stage) {
  const segments = chain.slice(1).map((q, i) => line(chain[i], q));
  // Inner parapet line by mitred offset, kept on the wall line at both ends.
  const inner = chain.map((p, i) => {
    if (i === 0) return segments[0].P(0, -THICK);
    if (i === segments.length) return segments.at(-1).P(segments.at(-1).length, -THICK);
    const [a, b] = [segments[i - 1], segments[i]],
      [p0, p1] = [a.P(0, -THICK), a.P(a.length, -THICK)],
      [q0, q1] = [b.P(0, -THICK), b.P(b.length, -THICK)],
      d = [p1[0] - p0[0], p1[1] - p0[1]],
      e = [q1[0] - q0[0], q1[1] - q0[1]],
      t = ((q0[0] - p0[0]) * e[1] - (q0[1] - p0[1]) * e[0]) / (d[0] * e[1] - d[1] * e[0]);
    return [p0[0] + d[0] * t, p0[1] + d[1] * t];
  });
  // From afar the bay is a solid block; near by it is a platform behind a parapet.
  const plat = stage ? sill - 1.55 : sill;
  segments.forEach((F, i) => {
    const shade = variation(C.red, seed * 217 + i * 97, 0.04),
      [p, q] = [chain[i], chain[i + 1]];
    if (foot) {
      wall(out, 'trim', p, q, low, low, foot, foot, C.foot);
      wall(out, 'brick', p, q, foot, foot, sill, sill, shade);
    } else wall(out, 'brick', p, q, low, low, sill, sill, shade);
    if (stage) {
      wall(out, 'brick', inner[i + 1], inner[i], plat, plat, sill, sill, C.inner);
      top(out, 'trim', p, q, inner[i + 1], inner[i], sill, sill, C.edge);
    }
    if (crenels && F.length > 3) battlement(out, F, () => sill, height, stage, seed + i, 2.45);
    if (stage > 1 && F.length > 3 && crenels)
      for (const t of F.length > 7 ? [0.25, 0.5, 0.75] : [0.3, 0.7])
        wall(
          out,
          'iron',
          F.P(F.length * t - 0.08, 0.04),
          F.P(F.length * t + 0.08, 0.04),
          sill - 1.9,
          sill - 1.9,
          sill - 1.15,
          sill - 1.15,
          C.black,
        );
    if (stage > 2 && stop)
      // Pale quoins climb a little above the stone courses at the outer corners.
      for (const [at, dir] of [
        [0, 1],
        [F.length, -1],
      ]) {
        if (at === 0 ? i === 0 : i === segments.length - 1) continue;
        for (const [k, w] of [1.5, 0.95, 0.6].entries()) {
          const [l, r] = dir > 0 ? [0, w] : [F.length - w, F.length],
            y = stop + k * 0.55;
          wall(
            out,
            'trim',
            F.P(l, 0.035),
            F.P(r, 0.035),
            y,
            y,
            y + 0.55,
            y + 0.55,
            k ? C.cream : C.foot,
          );
        }
      }
  });
  const floor = (stage ? inner : chain).map(([x, z]) => point([x, plat, z]));
  fan(out, 'pave', floor.reverse(), C.pave);
  // Ends of the parapet where it meets the long wall.
  const [first, last] = [
    [chain[0], inner[0]],
    [inner.at(-1), chain.at(-1)],
  ];
  if (stage)
    for (const [p, q] of [first, last]) wall(out, 'brick', q, p, plat, plat, sill, sill, C.inner);
  // Face towards the walkway, from below the deck up to the platform.
  wall(out, 'brick', chain.at(-1), chain[0], low, low, plat, plat, C.inner);
}

const outerRing = (poly, scale) => {
  const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length,
    cz = poly.reduce((s, p) => s + p[1], 0) / poly.length;
  return poly.map(([x, z]) => [cx + (x - cx) * scale, cz + (z - cz) * scale]);
};
/** Pier below the deck: battered pale courses, then brick up to the towers. */
function pier(out, poly, stage, index) {
  const start = waterY - 1.4,
    baseTop = waterY + FOOT[index],
    stop = Math.min(...poly.map(([x]) => deck(x))) - 0.045,
    steps = [1, 2, 6, 6][stage];
  const scale = (j) => blend(1.024, 0.996, j / steps);
  for (let i = 0; i < poly.length; i++) {
    const next = (i + 1) % poly.length;
    for (let j = 0; j < steps; j++) {
      const [lo, hi] = [outerRing(poly, scale(j)), outerRing(poly, scale(j + 1))],
        [a, b] = [blend(start, baseTop, j / steps), blend(start, baseTop, (j + 1) / steps)];
      put(
        out,
        'trim',
        [
          [next, lo, a],
          [i, lo, a],
          [i, hi, b],
          [next, hi, b],
        ]
          .map(([k, ring, y]) => [ring[k][0], y, ring[k][1]])
          .reverse(),
        variation(stage && j === 0 ? C.footWet : C.foot, j * 381 + i * 31 + index * 49, 0.065),
      );
    }
    const ring = outerRing(poly, 0.995);
    wall(
      out,
      'brick',
      ring[i],
      ring[next],
      baseTop,
      baseTop,
      stop,
      stop,
      variation(C.red, i * 341 + index * 217, 0.04),
    );
  }
}

function abutments(out) {
  const [a, b] = endpoints,
    low = waterY - 1.4;
  // The north arch ring ends short of the landing; the south one runs into the castle bank.
  const last = archSpans[2],
    half = (last.b - last.a) / 2,
    r = (half * half + last.rise * last.rise) / (2 * last.rise),
    from = last.b + ((RING[2] - 0.2) * half) / r;
  for (const s of [-1, 1]) {
    const [p, q] = side(from, b, s);
    wall(out, 'brick', p, q, low, low, deck(p[0]) - 0.025, deck(q[0]) - 0.025, C.red);
  }
  for (const [x, s] of [
    [a, 1],
    [b, -1],
  ])
    wall(out, 'brick', [x, edge(x, s)], [x, edge(x, -s)], low, low, deck(x), deck(x), C.middle);
}

function pavedDeck(out, stage) {
  const [a, b] = endpoints,
    n = [1, 20, 44, 63][stage];
  const cols = stage >= 2 ? [-1, -0.63, -0.34, 0.34, 0.63, 1] : [-1, 1];
  const z = (x, s) => (s < 0 ? (edge(x, -1) + 0.72) * -s : (edge(x, 1) - 0.72) * s);
  // Preserve authored grade breaks at every LOD; a uniform tessellation otherwise
  // bridges over a kink and opens a narrow gap beside the parapet.
  const stations = [
    ...new Set([
      ...Array.from({ length: n + 1 }, (_, i) => blend(a, b, i / n)),
      ...deckProfile.map(([x]) => x),
      ...edges.map(([x]) => x),
    ]),
  ].sort((p, q) => p - q);
  for (let j = 0; j + 1 < stations.length; j++) {
    const [i, k] = [stations[j], stations[j + 1]];
    for (let q = 0; q < cols.length - 1; q++) {
      const [l, r] = [cols[q], cols[q + 1]];
      top(
        out,
        'pave',
        [i, z(i, l)],
        [k, z(k, l)],
        [k, z(k, r)],
        [i, z(i, r)],
        deck(i),
        deck(k),
        q === 1 || q === 3 ? C.edge : variation(C.pave, j * 43 + q, 0.045),
      );
    }
  }
}

/** The bays that rise beside the walkway: pointed towards upstream, square downstream. */
function bays() {
  const list = [];
  for (const [i, poly] of piers.entries()) {
    const r = outerRing(poly, 0.995),
      mid = deck((r[0][0] + r[2][0]) / 2),
      common = {
        low: Math.min(...poly.map(([x]) => deck(x))) - 0.045,
        stop: waterY + FOOT[i],
        sill: mid + [3.12, 2.95][i],
        height: 2.45,
        crenels: true,
      };
    const w = (x) => edge(x, -1) - 0.02,
      e = (x) => edge(x, 1) + 0.02;
    list.push({
      ...common,
      seed: i * 2 + 1,
      west: true,
      from: r[0][0],
      to: r[2][0],
      chain: [[r[2][0], w(r[2][0])], r[2], r[1], r[0], [r[0][0], w(r[0][0])]],
    });
    list.push({
      ...common,
      seed: i * 2 + 2,
      west: false,
      from: r[4][0],
      to: r[3][0],
      chain: [[r[4][0], e(r[4][0])], r[4], r[3], [r[3][0], e(r[3][0])]],
    });
  }
  // North landing: a crenellated bay upstream, a plain wall panel downstream.
  for (const [k, [a, b, l, r]] of turretBays.slice(4).entries()) {
    const west = l < 0,
      z = west ? l : r,
      s = west ? -1 : 1,
      chain = [
        [a, edge(a, s) + 0.02 * s],
        [a, z],
        [b, z],
        [b, edge(b, s) + 0.02 * s],
      ];
    list.push({
      seed: 9 + k,
      west,
      from: a,
      to: b,
      low: waterY - 1.4,
      foot: west ? 0 : waterY + 4,
      stop: west ? 0 : waterY + 4,
      sill: deck((a + b) / 2) + (west ? 1.6 : 3.2),
      height: 2.2,
      crenels: west,
      chain: west ? chain.reverse() : chain,
    });
  }
  return list;
}

/** Small passage on way 138834903. The separate keep remains a map building. */
function castlePassage(out, stage) {
  // Project the mapped corners onto the bridge axis. Use a third of the width for the opening.
  const near = -62.25,
    far = -70.78,
    left = -4.7,
    right = 1.47;
  const base = -9,
    spring = 2.14,
    crown = 4.3,
    radius = 1.15;
  const sections = [2, 6, 12, 18][stage];
  const end = (x, z1, z2, y1, y2) => {
    const a = [x, z1],
      b = [x, z2];
    if (x === near) wall(out, 'brick', b, a, y2, y1, crown, crown, C.red);
    else wall(out, 'brick', a, b, y1, y2, crown, crown, C.red);
  };
  for (const x of [near, far]) {
    end(x, left, -radius, base, base);
    end(x, radius, right, base, base);
    if (stage) {
      const facing = x === near ? 1 : -1;
      const f = x + facing * 0.045;
      for (const s of [-1, 1]) {
        const a = [f, s * radius],
          b = [f, s * (radius + 0.25)];
        const [p, q] = facing * s < 0 ? [a, b] : [b, a];
        wall(out, 'trim', p, q, base, base, spring, spring, C.cream);
      }
    }
  }
  wall(out, 'brick', [near, left], [far, left], base, base, crown, crown, C.middle);
  wall(out, 'brick', [far, right], [near, right], base, base, crown, crown, C.middle);
  wall(out, 'brick', [far, -radius], [near, -radius], base, base, spring, spring, C.inner);
  wall(out, 'brick', [near, radius], [far, radius], base, base, spring, spring, C.inner);
  top(out, 'brick', [near, left], [far, left], [far, right], [near, right], crown, crown, C.inner);
  const arc = (i, r) => {
    const a = (Math.PI * i) / sections;
    return [spring + r * Math.sin(a), -r * Math.cos(a)];
  };
  for (let i = 0; i < sections; i++) {
    const a = arc(i, radius),
      b = arc(i + 1, radius);
    put(
      out,
      'brick',
      [
        [near, ...a],
        [near, ...b],
        [far, ...b],
        [far, ...a],
      ],
      C.inner,
    );
    for (const x of [near, far]) {
      end(x, a[1], b[1], a[0], b[0]);
      if (!stage) continue;
      const f = x + (x === near ? 0.045 : -0.045);
      const band = [
        [f, ...a],
        [f, ...b],
        [f, ...arc(i + 1, radius + 0.25)],
        [f, ...arc(i, radius + 0.25)],
      ];
      put(out, 'trim', x === near ? band.reverse() : band, i % 2 ? C.cream : C.rose);
    }
  }
  if (stage) {
    battlement(out, line([near, right], [near, left]), () => crown, 1.32, stage, 48, 2.3);
    battlement(out, line([far, left], [far, right]), () => crown, 1.32, stage, 49, 2.3);
  }
}

function build(out, stage) {
  castlePassage(out, stage);
  const list = bays();
  for (const [i, span] of archSpans.entries()) arch(out, span, stage, i);
  abutments(out);
  for (const [i, p] of piers.entries()) pier(out, p, stage, i);
  pavedDeck(out, stage);
  parapets(out, stage, list);
  for (const bay of list) tower(out, bay, stage);
}

export const buildSkyline = outwardFaces((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outwardFaces((out) => build(out, 1));
export const buildStreet = outwardFaces((out) => build(out, 2));
export const buildCloseup = outwardFaces((out) => build(out, 3));
export const buildMaster = buildCloseup;
