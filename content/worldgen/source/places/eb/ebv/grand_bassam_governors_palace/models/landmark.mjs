import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.91 },
  paving: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.95 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.98 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
};
const cream = [0.841, 0.773, 0.652],
  stone = [0.731, 0.685, 0.578],
  ivory = [0.875, 0.824, 0.698];
const pavement = [0.586, 0.556, 0.469],
  shingle = [0.456, 0.367, 0.25],
  baked = [0.416, 0.197, 0.147];
const oak = [0.369, 0.29, 0.221],
  lightWood = [0.46, 0.365, 0.27],
  inner = [0.065, 0.054, 0.043];
const iron = [0.259, 0.282, 0.257],
  globe = [0.778, 0.686, 0.472],
  leaf = [0.148, 0.246, 0.078];
const rnd = (i) => ((47 * i + 79 * (i % 19) + 29) % 151) / 150;
const tint = (c, s) => c.map((x) => x * s);
const mix = (a, b, t) => a + (b - a) * t;
const { offset, across, into } = site.frame;
const { floor, width, footprintUV, depth } = site;
const deck = 2.74,
  top = 8.67,
  middle = width / 2;
const xz = (u, v) => [0, 1].map((i) => offset[i] + u * across[i] + v * into[i]);
const P = (u, y, v) => {
  const [x, z] = xz(u, v);
  return [x, floor + y, z];
};
const face = (a, b) => {
  const p = xz(...a),
    q = xz(...b);
  return facade(
    p,
    q.map((v, i) => v - p[i]),
  );
};
const F = facade(offset, across),
  front = face([0.25, 0.66], [width, 0.66]);
const at = (f, [u, y], d) => f.P(u, floor + y, d);
const box = (out, s, f, a, b, c, d, e, g, t) =>
  fbox(out, s, f, a, b, floor + c, floor + d, e, g, t);
const rect = (a, b, y, z) => [
  [a, y],
  [b, y],
  [b, z],
  [a, z],
];
const edges = (r) => r.map((a, i) => [a, r[(i + 1) % r.length]]);
const length = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

function horizontal(out, slot, pts, color) {
  const [a, b, c] = pts;
  const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  const ordered = up >= 0 ? pts : pts.toReversed();
  if (ordered.length === 4) quad4(out, slot, ...ordered, color);
  else tri(out, slot, ...ordered, color);
}

function pile(out, frame, u, y, h, depth, weight, detail) {
  if (detail < 2) {
    box(
      out,
      'trim',
      frame,
      u - weight,
      u + weight,
      y,
      y + h,
      depth - weight,
      depth + weight,
      ivory,
    );
    return;
  }
  for (const [a, b, w] of [
    [0, 0.12, weight * 1.23],
    [0.12, h - 0.15, weight],
    [h - 0.15, h, weight * 1.22],
  ]) {
    box(out, 'trim', frame, u - w, u + w, y + a, y + b, depth - w, depth + w, ivory);
  }
  if (detail >= 2)
    box(
      out,
      'lime',
      frame,
      u - weight * 0.58,
      u + weight * 0.58,
      y + 0.15,
      y + h - 0.16,
      depth + weight,
      depth + weight + 0.023,
      tint(cream, 0.96),
    );
}

function outlineFace(out, f, slot, outline, apertures, color, depth) {
  const rings = [outline, ...apertures],
    pts = rings.flat(),
    starts = [];
  let j = outline.length;
  for (const p of apertures) {
    starts.push(j);
    j += p.length;
  }
  const q = earcut(pts.flat(), starts);
  for (let i = 0; i < q.length; i += 3) {
    const [a, b, c] = q.slice(i, i + 3).map((j) => at(f, pts[j], 0));
    tri(out, slot, a, b, c, color);
  }
  if (depth)
    for (const h of apertures)
      for (const [a, b] of edges(h)) {
        quad4(
          out,
          'trim',
          at(f, a, 0),
          at(f, b, 0),
          at(f, b, -depth),
          at(f, a, -depth),
          tint(stone, 0.88),
        );
      }
}

function segmental(x, w, lo, spring, rise, n) {
  return [
    [x - w / 2, lo],
    [x + w / 2, lo],
    ...Array.from({ length: n + 1 }, (_, j) => {
      const t = (Math.PI * j) / n;
      return [x + (w / 2) * Math.cos(t), spring + rise * Math.sin(t)];
    }),
  ];
}

function ribbon(out, slot, f, a, b, depth, w, c) {
  const d = length(a, b),
    ux = ((a[1] - b[1]) * w) / (2 * d),
    uy = ((b[0] - a[0]) * w) / (2 * d);
  quad4(
    out,
    slot,
    at(f, [a[0] + ux, a[1] + uy], depth),
    at(f, [a[0] - ux, a[1] - uy], depth),
    at(f, [b[0] - ux, b[1] - uy], depth),
    at(f, [b[0] + ux, b[1] + uy], depth),
    c,
  );
}

function shutters(out, f, u, w, lo, hi, detail) {
  if (detail < 2) {
    const panel = (a, b, d, c) =>
      quad4(out, 'wood', ...rect(a, b, lo, hi).map((p) => at(f, p, d)), c);
    panel(u - w * 0.5, u + w * 0.5, -0.68, inner);
    panel(u - w * 0.49, u - w * 0.25, -0.24, oak);
    panel(u + w * 0.25, u + w * 0.49, -0.24, lightWood);
    if (detail)
      for (let j = 1; j <= 5; j++) {
        const y = mix(lo, hi, j / 6);
        for (const [a, b] of [
          [u - w * 0.49, u - w * 0.25],
          [u + w * 0.25, u + w * 0.49],
        ])
          ribbon(out, 'wood', f, [a, y], [b, y], -0.231, 0.026, lightWood);
      }
    return;
  }
  box(out, 'wood', f, u - w * 0.5, u + w * 0.5, lo, hi, -0.74, -0.69, inner);
  const leaf = w * 0.235,
    bottom = lo + 0.06,
    top = hi - 0.07;
  for (const [i, [a, b]] of [
    [u - w * 0.49, u - w * 0.49 + leaf],
    [u + w * 0.49 - leaf, u + w * 0.49],
  ].entries()) {
    box(out, 'wood', f, a, b, bottom, top, -0.33, -0.25, tint(oak, 0.91 + i * 0.14));
    if (detail) {
      for (const x of [a, b])
        box(out, 'wood', f, x - 0.034, x + 0.034, bottom, top, -0.25, -0.21, lightWood);
      const n = detail >= 2 ? 13 : 5;
      for (let j = 1; j <= n; j++) {
        const y = mix(bottom, top, j / (n + 1));
        ribbon(
          out,
          'wood',
          f,
          [a + 0.031, y],
          [b - 0.031, y],
          -0.205,
          0.026,
          tint(lightWood, 0.83 + 0.19 * rnd(j + i)),
        );
      }
    }
  }
  if (detail >= 2) {
    box(out, 'wood', f, u - w * 0.27, u + w * 0.27, top - 0.09, top - 0.033, -0.41, -0.23, oak);
    box(out, 'wood', f, u - 0.026, u + 0.026, lo, hi, -0.75, -0.63, tint(oak, 0.89));
  }
}

function panelFrieze(out, f, w, y, h, detail) {
  box(out, 'lime', f, 0, w, y, y + h, 0, 0.055, cream);
  if (detail) box(out, 'trim', f, -0.07, w + 0.07, y + h - 0.055, y + h + 0.025, 0.03, 0.12, stone);
}

function gallery(out, frame, w, n, detail, isFront = false) {
  const span = w / n;
  const upper = { lo: 6.46, spring: 7.64, rise: 0.54 };
  const lower = { lo: deck + 0.11, spring: 4.3, rise: 0.4 };
  if (!isFront && !detail) {
    outlineFace(out, frame, 'lime', rect(0, w, deck - 0.025, top), [], cream, 0);
    for (let i = 0; i < n; i++)
      for (const { lo, spring } of [lower, upper]) {
        const x = (i + 0.5) * span,
          half = span * 0.39;
        quad4(
          out,
          'wood',
          ...rect(x - half, x + half, lo, spring).map((p) => at(frame, p, 0.014)),
          tint(oak, 0.74),
        );
      }
    box(out, 'trim', frame, 0, w, 8.47, 8.64, 0, 0.105, ivory);
    return;
  }
  const arcs = [];
  for (let i = 0; i < n; i++)
    for (const [index, s] of [lower, upper].entries()) {
      let x = (i + 0.5) * span,
        w = span * 0.82;
      if (isFront && index === 0 && (i === 2 || i === 3)) {
        x += i === 2 ? -0.33 : 0.33;
        w *= 0.68;
      }
      arcs.push({ x, w, ...s });
    }
  const steps = detail >= 2 ? 14 : detail ? 9 : 5;
  const door = isFront ? rect(w / 2 - 0.86, w / 2 + 0.86, deck + 0.017, 4.67) : null;
  const shapes = arcs.map(({ x, w, lo, spring, rise }) => segmental(x, w, lo, spring, rise, steps));
  if (door) shapes.push(door);
  outlineFace(out, frame, 'lime', rect(0, w, deck - 0.025, top), shapes, cream, detail ? 0.19 : 0);
  for (const { x, w, lo, spring, rise } of arcs) {
    shutters(out, frame, x, w, lo, spring, detail);
    if (detail) {
      const border = segmental(x, w + 0.11, lo - 0.032, spring + 0.026, rise + 0.061, steps);
      for (const [a, b] of edges(border)) ribbon(out, 'trim', frame, a, b, 0.057, 0.067, ivory);
      const tr = segmental(x, w + 0.2, spring - 0.17, spring + 0.105, rise + 0.105, steps);
      outlineFace(
        out,
        { P: (u, y, d) => frame.P(u, y, d - 0.266) },
        'wood',
        tr,
        [],
        tint(oak, 0.95),
        0,
      );
    } else {
      const tr = rect(x - w * 0.52, x + w * 0.52, spring - 0.1, spring + rise + 0.1);
      outlineFace(
        out,
        { P: (u, y, d) => frame.P(u, y, d - 0.22) },
        'wood',
        tr,
        [],
        tint(oak, 0.93),
        0,
      );
    }
  }
  if (door) {
    box(out, 'wood', frame, w / 2 - 1.09, w / 2 + 1.09, deck - 0.06, 4.83, -0.79, -0.73, inner);
    for (const [a, b] of edges(door)) ribbon(out, 'trim', frame, a, b, 0.07, 0.092, ivory);
  }
  for (let i = 0; i <= n; i++) {
    const x = Math.max(0.09, Math.min(w - 0.09, span * i));
    if (isFront && i === 3) {
      pile(out, frame, x, 5.55, top - 5.56, 0.18, 0.112, detail);
    } else pile(out, frame, x, deck + 0.05, top - deck - 0.06, 0.18, 0.114, detail);
  }
  panelFrieze(out, frame, w, 5.26, 0.11, detail);
  panelFrieze(out, frame, w, 8.44, 0.22, detail);
}

function body(out, detail) {
  const surface = [...footprintUV],
    pts = earcut(surface.flat());
  for (let i = 0; i < pts.length; i += 3) {
    const points = pts.slice(i, i + 3).map((j) => surface[j]);
    horizontal(
      out,
      'paving',
      points.map(([u, v]) => P(u, deck, v)),
      stone,
    );
  }
  for (const [i, [a, b]] of edges(surface).entries()) {
    const frame = face(a, b),
      w = length(a, b);
    const near = i === 1;
    box(out, 'paving', frame, 0, w, deck - 0.24, deck + 0.02, -0.125, 0.035, pavement);
    box(out, 'brick', frame, 0.06, w - 0.06, -0.35, deck - 0.25, -1.61, -1.5, tint(baked, 0.62));
    if (near) {
      for (let j = 0; j <= 6; j++)
        pile(
          out,
          frame,
          Math.max(0.15, Math.min(w - 0.15, (j * w) / 6)),
          -0.24,
          deck + 0.22,
          -0.14,
          0.146,
          detail,
        );
      if (detail >= 2)
        for (let j = 0; j < 6; j++)
          for (let k = 0; k < 5; k++) {
            const u = ((j + 0.15 + k * 0.17) * w) / 6,
              y = 0.48 + (k % 2) * 0.22;
            const r = [
              [u - 0.17, y],
              [u, y + 0.19],
              [u + 0.17, y],
              [u, y - 0.19],
            ];
            for (const [a, b] of edges(r))
              ribbon(out, 'paving', frame, a, b, -0.127, 0.018, tint(pavement, 0.9));
          }
    } else {
      const w = length(a, b);
      const inset = [
        a.map((v, i) => v + (i === 0 ? 0.08 : 0.09)),
        b.map((v, i) => v + (i === 0 ? 0.08 : 0.09)),
      ];
      gallery(out, face(...inset), w, Math.max(3, Math.round(w / 4.4)), detail >= 2 ? detail : 0);
    }
  }
  gallery(out, front, width - 0.5, 6, detail, true);
  for (const [a, b] of [
    [0.23, 0.38],
    [width - 0.38, width - 0.23],
  ]) {
    box(out, 'lime', F, a, b, deck, top, -0.67, -0.08, cream);
  }
}

function roof(out, detail) {
  const low = top - 0.025,
    ridge = top + 1.17;
  const deck = earcut(footprintUV.flat());
  for (let i = 0; i < deck.length; i += 3) {
    const triangle = deck
      .slice(i, i + 3)
      .map((j) => P(footprintUV[j][0], low - 0.013, footprintUV[j][1]));
    horizontal(out, 'roof', triangle, tint(shingle, 0.72));
  }
  const a = 0.28,
    b = width - 0.3,
    n = 0.15,
    s = depth - 0.17,
    m = depth * 0.49;
  const wing = [
    [
      [a, low, n],
      [b, low, n],
      [b - 2.8, ridge, m],
      [a + 2.63, ridge, m],
    ],
    [
      [a + 2.63, ridge, m],
      [b - 2.8, ridge, m],
      [b + 0.12, low, s],
      [a + 0.21, low, s],
    ],
    [
      [a, low, n],
      [a + 2.63, ridge, m],
      [a + 0.21, low, s],
    ],
    [
      [b, low, n],
      [b + 0.12, low, s],
      [b - 2.8, ridge, m],
    ],
  ];
  for (const [i, shell] of wing.entries())
    horizontal(
      out,
      'roof',
      shell.map((p) => P(...p)),
      tint(shingle, 0.87 + 0.16 * rnd(i)),
    );
  box(out, 'wood', F, 0.25, width - 0.26, top - 0.1, top + 0.055, -0.15, 0.12, tint(oak, 0.77));
  box(out, 'lime', F, 0.22, width - 0.22, top - 0.15, top + 0.062, -0.78, 0.107, cream);
  if (detail >= 2)
    for (let i = 0; i < 76; i++) {
      const u = (i + 0.16) / 76,
        v = (i + 0.48) / 76;
      horizontal(
        out,
        'roof',
        [
          [mix(a, b, u), low + 0.012, n],
          [mix(a, b, v), low + 0.012, n],
          [mix(a + 2.63, b - 2.8, v), ridge + 0.011, m],
          [mix(a + 2.63, b - 2.8, u), ridge + 0.011, m],
        ].map((p) => P(...p)),
        tint(shingle, 0.83 + rnd(i) * 0.13),
      );
    }
}

function frontRail(out, start, end, detail) {
  const dir = F,
    v = 0.105;
  box(out, 'trim', dir, start, end, deck + 0.02, deck + 0.14, v - 0.12, v + 0.08, stone);
  box(out, 'trim', dir, start, end, deck + 0.69, deck + 0.83, v - 0.12, v + 0.08, ivory);
  const n = Math.ceil((end - start) * (detail >= 2 ? 4.2 : detail ? 2.6 : 1.0));
  for (let j = 0; j <= n; j++) {
    const u = mix(start, end, j / n);
    if (detail >= 2) {
      box(
        out,
        'trim',
        dir,
        u - 0.047,
        u + 0.047,
        deck + 0.12,
        deck + 0.71,
        v - 0.037,
        v + 0.038,
        ivory,
      );
      box(
        out,
        'trim',
        dir,
        u - 0.066,
        u + 0.066,
        deck + 0.14,
        deck + 0.34,
        v - 0.051,
        v + 0.052,
        stone,
      );
    } else
      quad4(
        out,
        'trim',
        at(dir, [u - 0.047, deck + 0.13], v),
        at(dir, [u + 0.047, deck + 0.13], v),
        at(dir, [u + 0.047, deck + 0.72], v),
        at(dir, [u - 0.047, deck + 0.72], v),
        ivory,
      );
  }
}

function lamp(out, u, v, detail) {
  box(out, 'trim', F, u - 0.23, u + 0.23, 0.16, 0.91, -v - 0.23, -v + 0.23, ivory);
  box(out, 'iron', F, u - 0.053, u + 0.053, 0.89, 2.27, -v - 0.051, -v + 0.051, iron);
  const s = detail >= 2 ? 12 : 6,
    rows = detail >= 2 ? 6 : 3;
  const point = (j, i) => {
    const phi = (Math.PI * j) / rows,
      theta = (2 * Math.PI * i) / s,
      r = 0.174;
    return P(
      u + r * Math.sin(phi) * Math.cos(theta),
      2.42 + r * Math.cos(phi),
      v + r * Math.sin(phi) * Math.sin(theta),
    );
  };
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < s; i++) {
      const a = point(j, i),
        b = point(j, i + 1),
        c = point(j + 1, i + 1),
        d = point(j + 1, i);
      if (j === 0) tri(out, 'trim', a, c, d, globe);
      else if (j === rows - 1) tri(out, 'trim', a, b, c, globe);
      else quad4(out, 'trim', a, b, c, d, globe);
    }
}

function approaches(out, detail) {
  const link = site.apron;
  const path = (sgn, t, margin) => {
    const gap = 0.54 + 0.79 * t + 0.82 * t * t;
    return [middle + sgn * (gap + margin), mix(-3.87, 0.29, t) + 0.15 * Math.sin(Math.PI * t)];
  };
  const n = [4, 8, 13, 18][detail];
  const floor = 0.24;
  for (const sign of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const t = i / n,
        v = (i + 1) / n,
        y = mix(floor, deck, v),
        low = mix(floor, deck, t);
      const [p, q, r, s] = [
        path(sign, t, 0),
        path(sign, t, 1.57),
        path(sign, v, 1.57),
        path(sign, v, 0),
      ];
      horizontal(
        out,
        'paving',
        [p, q, r, s].map(([u, v]) => P(u, y, v)),
        tint(pavement, 0.9 + 0.12 * rnd(i)),
      );
      const riser = [P(p[0], low, p[1]), P(q[0], low, q[1]), P(q[0], y, q[1]), P(p[0], y, p[1])];
      quad4(out, 'paving', ...(sign > 0 ? riser : riser.toReversed()), tint(stone, 0.92));
      if (detail) {
        const stringer = [
          P(q[0], 0.128, q[1]),
          P(r[0], 0.128, r[1]),
          P(r[0], y, r[1]),
          P(q[0], y, q[1]),
        ];
        quad4(out, 'brick', ...(sign > 0 ? stringer : stringer.toReversed()), tint(baked, 0.86));
      }
    }
    for (const margin of [0.01, 1.6])
      for (let j = 0; j < n; j++) {
        const t = j / n,
          s = (j + 1) / n,
          [u, v] = path(sign, t, margin),
          [x, z] = path(sign, s, margin);
        const h = mix(floor, deck, t),
          r = mix(floor, deck, s);
        horizontal(
          out,
          'trim',
          [
            P(u - 0.067, h + 0.83, v),
            P(u + 0.067, h + 0.83, v),
            P(x + 0.067, r + 0.83, z),
            P(x - 0.067, r + 0.83, z),
          ],
          ivory,
        );
        quad4(
          out,
          'trim',
          P(u - 0.068, h + 0.72, v),
          P(u - 0.068, h + 0.83, v),
          P(x - 0.068, r + 0.83, z),
          P(x - 0.068, r + 0.72, z),
          stone,
        );
        if (detail || j % 2 === 0)
          box(
            out,
            'trim',
            F,
            u - 0.048,
            u + 0.048,
            h + 0.05,
            h + 0.73,
            -v - 0.047,
            -v + 0.046,
            ivory,
          );
        if (detail >= 2) {
          const [u, v] = path(sign, (t + s) * 0.5, margin),
            h = mix(floor, deck, (t + s) * 0.5);
          box(
            out,
            'trim',
            F,
            u - 0.042,
            u + 0.042,
            h + 0.097,
            h + 0.76,
            -v - 0.041,
            -v + 0.04,
            ivory,
          );
        }
      }
    if (detail) lamp(out, middle + sign * link.lampX, link.lampZ, detail);
  }
  frontRail(out, 0.11, middle - 3.8, detail);
  frontRail(out, middle + 3.81, width - 0.11, detail);
  frontRail(out, middle - 1.51, middle + 1.49, detail);
  for (const [i, [w, d, h]] of [
    [2.53, 0.82, 0.1],
    [2.46, 0.59, 0.18],
    [2.38, 0.41, 0.25],
  ].entries()) {
    const n = detail >= 2 ? 20 : 10;
    const ring = Array.from({ length: n + 1 }, (_, i) => [
      middle - w * Math.cos((i * Math.PI) / n),
      -3.64 - d * Math.sin((i * Math.PI) / n),
    ]);
    for (const [j, [a, b]] of edges(ring).entries()) {
      quad4(
        out,
        'paving',
        P(a[0], -0.19, a[1]),
        P(b[0], -0.19, b[1]),
        P(b[0], h, b[1]),
        P(a[0], h, a[1]),
        tint(stone, 0.88 + 0.06 * i),
      );
      if (j < n)
        horizontal(
          out,
          'paving',
          [P(middle, h, -3.64), P(a[0], h, a[1]), P(b[0], h, b[1])],
          tint(pavement, 0.88 + 0.06 * i),
        );
    }
  }
  if (detail) {
    const depth = -1.57,
      n = detail >= 2 ? 20 : 10;
    const ring = Array.from({ length: n }, (_, i) => [
      middle + 1.13 * Math.cos((Math.PI * 2 * i) / n),
      depth + 1.53 * Math.sin((Math.PI * 2 * i) / n),
    ]);
    for (const [a, b] of edges(ring)) {
      quad4(
        out,
        'trim',
        P(a[0], 0.21, a[1]),
        P(b[0], 0.21, b[1]),
        P(b[0], 0.55, b[1]),
        P(a[0], 0.55, a[1]),
        stone,
      );
      horizontal(
        out,
        'paving',
        [P(middle, 0.55, depth), P(a[0], 0.55, a[1]), P(b[0], 0.55, b[1])],
        tint(baked, 0.75),
      );
    }
    for (let i = 0; i < (detail >= 2 ? 24 : 10); i++) {
      const a = i * 2.394,
        y = 0.93 + 0.91 * rnd(i),
        r = 0.56 + 0.49 * rnd(i + 14),
        u = middle + 0.24 * Math.cos(a),
        v = depth + 0.25 * Math.sin(a);
      const tip = [u + r * Math.cos(a), y, v + r * Math.sin(a)],
        fork = [u + 0.56 * r * Math.cos(a), y + 0.18, v + 0.56 * r * Math.sin(a)];
      const l = 0.048 + (detail >= 2 ? 0.02 : 0),
        a0 = [fork[0] - l * Math.sin(a), fork[1], fork[2] + l * Math.cos(a)],
        b0 = [fork[0] + l * Math.sin(a), fork[1], fork[2] - l * Math.cos(a)];
      const q = [P(u, 0.57, v), P(...a0), P(...tip), P(...b0)];
      for (const [a, b, c] of [
        [q[0], q[1], q[2]],
        [q[0], q[2], q[3]],
      ]) {
        tri(out, 'lime', a, b, c, tint(leaf, 0.85 + rnd(i + 5) * 0.27));
        tri(out, 'lime', a, c, b, tint(leaf, 0.78 + rnd(i) * 0.27));
      }
    }
  }
}

function signboard(out, detail) {
  const x = middle - 0.25;
  box(out, 'trim', front, x - 1.68, x + 1.68, 4.86, 5.5, 0.042, 0.108, [0.719, 0.708, 0.574]);
  if (!detail) return;
  const glyphs = {
    M: [
      [0, 0],
      [0, 1],
      [0.5, 0.53],
      [1, 1],
      [1, 0],
    ],
    U: [
      [0, 1],
      [0, 0.15],
      [0.22, 0],
      [0.78, 0],
      [1, 0.15],
      [1, 1],
    ],
    S: [
      [1, 0.96],
      [0.14, 0.96],
      [0, 0.8],
      [0.12, 0.55],
      [0.84, 0.42],
      [1, 0.25],
      [0.85, 0.02],
      [0, 0.02],
    ],
    E: [
      [1, 1],
      [0, 1],
      [0, 0],
      [1, 0],
    ],
  };
  for (const [i, c] of [...'MUSEE'].entries()) {
    const p = glyphs[c].map(([q, z]) => [x - 0.66 + 0.275 * i + 0.197 * q, 5.19 + 0.21 * z]);
    for (let j = 1; j < p.length; j++)
      ribbon(out, 'lime', front, p[j - 1], p[j], 0.114, 0.018, [0.47, 0.094, 0.068]);
    if (c === 'E')
      ribbon(
        out,
        'lime',
        front,
        [p[1][0], 5.295],
        [p[1][0] + 0.15, 5.295],
        0.114,
        0.018,
        [0.47, 0.094, 0.068],
      );
  }
  if (detail >= 2) {
    ribbon(
      out,
      'lime',
      front,
      [x + 0.276, 5.432],
      [x + 0.35, 5.47],
      0.114,
      0.016,
      [0.47, 0.094, 0.068],
    );
    ribbon(
      out,
      'lime',
      front,
      [x - 0.88, 5.087],
      [x + 0.88, 5.087],
      0.112,
      0.022,
      [0.26, 0.391, 0.423],
    );
  }
}

function connector(out, detail) {
  const p = footprintUV[2],
    a = site.annexCanopy;
  if (detail) {
    const frame = face([p[0] - 0.26, a.entryV], [p[0] + a.overhang, a.entryV]);
    box(out, 'roof', frame, 0, a.overhang + 0.26, 3.49, 3.6, 0, 1.66, tint(shingle, 0.63));
    box(out, 'paving', frame, 0, a.overhang + 0.25, 0.12, 0.31, 0, 1.64, pavement);
  }
}

function build(out, detail) {
  body(out, detail);
  roof(out, detail);
  approaches(out, detail);
  signboard(out, detail);
  connector(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
