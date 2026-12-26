import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.82 },
  zellij: {
    slot: 'foundation',
    localRef: 'palette:#ffffff',
    name: 'glazed wall tiles',
    roughness: 0.45,
  },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.7 },
  paint: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'clock faces, window screens and carved lace',
    roughness: 0.68,
  },
};
const ochre = rgb('dcbf80'),
  stucco = rgb('d2bd87'),
  white = rgb('dadbd3'),
  lace = rgb('d6cfae'),
  laceMark = rgb('b3a883'),
  corbel = rgb('5a564c'),
  corbelDark = rgb('45423b'),
  roofTile = rgb('5d6247'),
  domeTile = rgb('5f6549'),
  glaze = rgb('a9b3ae'),
  glazeLight = rgb('c6c9b2'),
  cobalt = rgb('3d4f72'),
  plaque = rgb('5f5a50'),
  relief = rgb('8a8372'),
  screen = rgb('2c403a'),
  bars = rgb('4a625a'),
  dial = rgb('cfcbb8'),
  dialInner = rgb('b4cbc4'),
  ink = rgb('26292b'),
  blue = rgb('8fb3d9'),
  pole = rgb('b9bcb8');

// Metres, scaled so that the urn on the dome tops out at 23. The shaft is a square with cut
// corners: r is the distance of the four wide faces from the axis, a their half width.
const FOOT = -1.2;
const S = [2.05, 1.05];

const corners = ([r, a]) => [
  [-a, r],
  [a, r],
  [r, a],
  [r, -a],
  [a, -r],
  [-a, -r],
  [-r, -a],
  [-r, a],
];
/** Eight walls between two levels. */
function octo(out, slot, lo, y0, hi, y1, color) {
  const p = corners(lo),
    q = corners(hi);
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    quad4(
      out,
      slot,
      [p[i][0], y0, p[i][1]],
      [p[j][0], y0, p[j][1]],
      [q[j][0], y1, q[j][1]],
      [q[i][0], y1, q[i][1]],
      color,
    );
  }
}
const grow = ([r, a], d) => [r + d, a + d * 0.42];
/** A course round the tower with its underside and top. */
function course(out, slot, base, over, y0, y1, color) {
  const o = grow(base, over);
  octo(out, slot, base, y0, o, y0, color);
  octo(out, slot, o, y0, o, y1, color);
  octo(out, slot, o, y1, base, y1, color);
}
/** Facades of the eight faces with their half width; even ones are the wide clock sides. */
function faces([r, a]) {
  const c = corners([r, a]);
  return c.map((p, i) => {
    const q = c[(i + 1) % 8],
      half = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2,
      F = facade([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [q[0] - p[0], q[1] - p[1]]);
    return { F, half, wide: i % 2 === 0 };
  });
}
const flat = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
const diamond = (out, slot, F, u, y, w, h, d, color) =>
  fan(out, slot, [F.P(u, y - h, d), F.P(u + w, y, d), F.P(u, y + h, d), F.P(u - w, y, d)], color);

/** Stepped plaster pendants under an eaves course. */
function pendants(out, base, y0, y1, reach, detail) {
  octo(out, 'trim', grow(base, 0.03), y0, grow(base, reach * 0.62), y1, corbelDark);
  if (!detail) return;
  for (const { F, half, wide } of faces(base)) {
    const n = wide ? 6 : 4,
      pitch = (half * 2 + 0.1) / n,
      h = y1 - y0;
    for (let i = 0; i < n; i++) {
      const u = -half - 0.05 + pitch * (i + 0.5);
      const steps =
        detail > 1
          ? [
              [0.44, 0.5, 1, reach],
              [0.3, 0.26, 0.5, reach * 0.68],
              [0.16, 0.06, 0.26, reach * 0.4],
            ]
          : [[0.36, 0.34, 1, reach]];
      for (const [w, a, b, d] of steps)
        fbox(out, 'trim', F, u - pitch * w, u + pitch * w, y0 + h * a, y0 + h * b, 0, d, corbel, {
          bottom: true,
        });
    }
  }
}
/** Tiled skirt roof with its white fascia. */
function eaves(out, edge, y0, y1, inner, y2, detail) {
  octo(out, 'trim', grow(edge, -0.42), y0, edge, y0, white);
  octo(out, 'trim', edge, y0, edge, y1, white);
  octo(out, 'tile', grow(edge, 0.04), y1, inner, y2, roofTile);
  octo(out, 'tile', edge, y1 - 0.06, grow(edge, 0.04), y1, roofTile);
  if (detail < 2) return;
  for (const { F, half } of faces(grow(edge, 0.04))) {
    const n = Math.round((half * 2) / 0.29),
      run = edge[0] + 0.04 - inner[0];
    for (let i = 0; i < n; i++) {
      const u = -half + ((i + 0.5) * half * 2) / n,
        w = 0.085,
        k = Math.max(0.1, 1 - (run * 0.42) / half);
      const [a, b, c] = [
          F.P(u - w, y1 - 0.02, 0.05),
          F.P(u, y1 + 0.09, 0.05),
          F.P(u + w, y1 - 0.02, 0.05),
        ],
        [e, f, g] = [
          F.P(u * k - w, y2, -run),
          F.P(u * k, y2 + 0.09, -run),
          F.P(u * k + w, y2, -run),
        ];
      tri(out, 'tile', a, c, b, roofTile);
      quad4(out, 'tile', b, c, g, f, roofTile);
      quad4(out, 'tile', a, b, f, e, roofTile);
    }
  }
}
function base(out, detail) {
  const P0 = [2.79, 1.34],
    B = [2.12, 1.09];
  octo(out, 'zellij', grow(P0, 0.3), FOOT, grow(P0, 0.3), 0.08, glaze);
  octo(out, 'zellij', grow(P0, 0.3), 0.08, P0, 0.16, glaze);
  octo(out, 'zellij', P0, 0.1, P0, 0.8, glaze);
  octo(out, 'zellij', P0, 0.8, grow(B, 0.12), 1.36, glaze);
  octo(out, 'trim', grow(B, 0.12), 1.36, B, 1.46, corbel);
  octo(out, 'wall', B, 1.4, B, 3.42, stucco);
  if (detail) {
    course(out, 'zellij', P0, 0.03, 0.74, 0.8, cobalt);
    course(out, 'zellij', P0, 0.02, 0.16, 0.2, cobalt);
  }
  if (detail > 1) {
    course(out, 'zellij', grow(B, 0.12), 0.03, 1.31, 1.37, cobalt);
    // Star tiles in two rows on the upright and the sloping part.
    for (const { F, half, wide } of faces(P0)) {
      const n = Math.round((half * 2) / 0.34);
      for (let i = 0; i < n; i++)
        for (const y of [0.33, 0.6]) {
          const u = -half + ((i + 0.5) * half * 2) / n;
          diamond(out, 'zellij', F, u, y, 0.12, 0.11, 0.008, glazeLight);
          flat(out, 'zellij', F, u - 0.045, u + 0.045, y - 0.045, y + 0.045, 0.016, cobalt);
        }
      const T = grow(B, 0.12),
        run = wide ? P0[0] - T[0] : (P0[0] + P0[1] - T[0] - T[1]) / Math.SQRT2;
      for (let i = 0; i < n; i++)
        for (const t of [0.27, 0.72]) {
          const y = 0.8 + 0.56 * t,
            k = 1 - (t * (half - half * (B[1] / P0[1]))) / half,
            u = (-half + ((i + 0.5) * half * 2) / n) * k,
            Q = { P: (a, b, d) => F.P(a, b, d - ((b - 0.8) / 0.56) * run + 0.03) };
          diamond(out, 'zellij', Q, u, y, 0.11, 0.1, 0, glazeLight);
        }
    }
  }
  octo(out, 'trim', grow(B, 0.03), 3.38, grow(B, 0.03), 3.52, corbel);
  for (const { F, half } of faces(B)) {
    if (!detail) continue;
    const w = half > 0.8 ? 0.29 : 0.25;
    fbox(out, 'trim', F, -w, w, 2.48, 3.14, 0, 0.05, plaque);
    if (detail > 1) {
      flat(out, 'trim', F, -w + 0.07, w - 0.07, 2.55, 3.07, 0.055, relief);
      fbox(out, 'trim', F, -0.09, 0.1, 2.62, 2.95, 0.05, 0.1, plaque);
    }
  }
  pendants(out, B, 3.52, 4.16, 0.42, detail);
  eaves(out, [2.62, 1.31], 4.14, 4.31, S, 4.72, detail);
}
/** Moorish opening: straight jambs under a head that tapers almost evenly to its point. */
function moorArch(out, F, w, sill, spring, apex, detail, slot = 'paint') {
  const ts = [0, 0.2, 0.42, 0.65, 0.85],
    arc = ts.map((t) => [w * (1 - t ** 1.45), spring + (apex - spring) * t]);
  const ring = [
    [-w, sill],
    [w, sill],
    ...arc,
    [0, apex],
    ...arc
      .slice()
      .reverse()
      .map(([u, y]) => [-u, y]),
  ];
  fan(
    out,
    'paint',
    ring.map(([u, y]) => F.P(u, y, 0.045)),
    screen,
  );
  if (detail < 2) return;
  const e = 0.075,
    line = ring.slice(1),
    wide = line.map(([u, y], i) =>
      i === 0 || i === line.length - 1
        ? [u + Math.sign(u) * e, y]
        : [
            u + Math.sign(u) * e * 0.8,
            y + (y > spring ? e * (0.5 + (y - spring) / (apex - spring)) : 0),
          ],
    );
  line.push([-w, sill]);
  wide.push([-w - e, sill]);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b, c, d] = [line[i], line[i + 1], wide[i + 1], wide[i]];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-4) continue;
    const Q = ([u, y], k) => F.P(u, y, k);
    quad4(out, slot, Q(d, 0.08), Q(c, 0.08), Q(b, 0.08), Q(a, 0.08), ochre);
    quad4(out, slot, Q(a, 0.08), Q(b, 0.08), Q(b, 0.02), Q(a, 0.02), ochre);
    quad4(out, slot, Q(d, 0.02), Q(c, 0.02), Q(c, 0.08), Q(d, 0.08), ochre);
  }
}
/** Pointed window with its carved panel, hood, sill and slim columns. */
function windowBay(out, F, half, wide, [sill, spring, apex, top], detail, w = wide ? 0.41 : 0.27) {
  const inner = half - 0.23;
  if (!detail) {
    fbox(out, 'paint', F, -w, w, sill, spring + 0.5, -0.1, 0.03, screen);
    return;
  }
  flat(out, 'paint', F, -inner, inner, spring, top, 0.02, lace);
  if (detail < 2) {
    moorArch(out, F, w, sill, spring, apex, detail, 'trim');
    if (top < 15)
      fbox(out, 'tile', F, -inner, inner, top, top + 0.16, 0, 0.2, roofTile, { bottom: true });
    return;
  }
  // Rows of small marks stand for the carving.
  const n = wide ? 9 : 5;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 7; j++) {
      const u = -inner + ((i + 0.5) * inner * 2) / n,
        y = spring + 0.07 + ((top - spring - 0.1) * (j + 0.5)) / 7;
      const reach = w * Math.max(0, 1 - ((y - spring) / (apex - spring)) ** 1.6) + 0.14;
      if (Math.abs(u) > reach) diamond(out, 'paint', F, u, y, 0.055, 0.075, 0.03, laceMark);
    }
  moorArch(out, F, w, sill, spring, apex, detail, 'trim');
  for (const [a, b] of [
    [-1, 1],
    [1, -1],
  ])
    for (let k = 0; k < 4; k++) {
      const y = sill + 0.1 + ((spring - sill) * k) / 4,
        e = (spring - sill) / 4;
      fan(
        out,
        'paint',
        a < 0
          ? [
              F.P(-w, y, 0.045),
              F.P(-w + 0.04, y, 0.045),
              F.P(w, y + e, 0.045),
              F.P(w - 0.04, y + e, 0.045),
            ]
          : [
              F.P(w - 0.04, y, 0.045),
              F.P(w, y, 0.045),
              F.P(-w + 0.04, y + e, 0.045),
              F.P(-w, y + e, 0.045),
            ],
        bars,
      );
    }
  if (wide)
    for (const s of [-1, 1]) {
      const u = s * (w + 0.055);
      fbox(out, 'trim', F, u - 0.045, u + 0.045, sill, spring - 0.1, 0, 0.12, white);
      fbox(out, 'trim', F, u - 0.075, u + 0.075, spring - 0.12, spring + 0.02, 0, 0.15, white);
      fbox(out, 'trim', F, u - 0.07, u + 0.07, sill, sill + 0.08, 0, 0.14, white);
    }
  const edge = wide ? inner : inner - 0.02;
  fbox(out, 'trim', F, -edge, edge, sill - 0.12, sill - 0.02, 0, 0.17, corbel, { bottom: true });
  fbox(out, 'trim', F, -edge, edge, sill - 0.02, sill + 0.03, 0, 0.19, white);
  // Tiled hood.
  fbox(out, 'trim', F, -inner, inner, top, top + 0.07, 0, 0.17, ochre, { bottom: true });
  quad4(
    out,
    'tile',
    F.P(-inner - 0.03, top + 0.07, 0.23),
    F.P(inner + 0.03, top + 0.07, 0.23),
    F.P(inner, top + 0.21, 0),
    F.P(-inner, top + 0.21, 0),
    roofTile,
  );
  quad4(
    out,
    'tile',
    F.P(inner + 0.03, top + 0.07, 0.23),
    F.P(-inner - 0.03, top + 0.07, 0.23),
    F.P(-inner, top + 0.06, 0),
    F.P(inner, top + 0.06, 0),
    roofTile,
  );
}
function shaft(out, detail) {
  octo(out, 'wall', S, 4.5, S, 14.5, ochre);
  for (const { F, half, wide } of faces(S)) {
    if (detail) {
      for (const s of [-1, 1]) {
        const [u0, u1] = s < 0 ? [-half - 0.02, -half + 0.22] : [half - 0.22, half + 0.02];
        fbox(out, 'trim', F, u0, u1, 4.85, 14.5, 0, 0.06, white);
      }
    }
    windowBay(out, F, half, wide, [5.42, 6.65, 7.55, 8.18], detail);
    windowBay(out, F, half, wide, [9.62, 10.8, 11.73, 12.36], detail);
    // Pierced white screen above the upper window.
    if (!detail) continue;
    const inner = half - 0.3;
    if (detail < 2) {
      flat(out, 'paint', F, -inner, inner, 13.67, 14.38, 0.03, white);
      continue;
    }
    fbox(out, 'trim', F, -inner, inner, 13.67, 14.38, 0, 0.05, white);
    const n = wide ? 8 : 5;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 3; j++)
        diamond(
          out,
          'paint',
          F,
          -inner + ((i + 0.5) * inner * 2) / n,
          13.67 + (0.71 * (j + 0.5)) / 3,
          (inner / n) * 0.72,
          0.09,
          0.06,
          ink,
        );
  }
  octo(out, 'trim', grow(S, 0.07), 14.44, grow(S, 0.07), 15.02, white);
  octo(out, 'trim', S, 14.44, grow(S, 0.07), 14.44, white);
  course(out, 'trim', S, 0.11, 14.98, 15.14, white);
  course(out, 'trim', S, 0.17, 15.2, 15.36, white);
  if (detail < 2) return;
  for (const { F, half, wide } of faces(grow(S, 0.07))) {
    const n = wide ? 9 : 6;
    for (let i = 0; i < n; i++) {
      const u = -half + ((i + 0.5) * half * 2) / n;
      diamond(out, 'paint', F, u, 14.72, half / n, 0.16, 0.01, laceMark);
      diamond(out, 'paint', F, u, 14.72, (half / n) * 0.62, 0.1, 0.018, white);
    }
  }
}
function clockStage(out, detail) {
  octo(out, 'wall', S, 14.5, S, 17.15, lace);
  for (const { F, half, wide } of faces(S)) {
    if (!wide) {
      windowBay(out, F, half - 0.02, false, [15.5, 16.12, 16.8, 17.1], detail && 1, 0.21);
      if (detail > 1)
        for (const s of [-1, 1])
          fbox(out, 'trim', F, s * 0.28 - 0.04, s * 0.28 + 0.04, 15.42, 16.14, 0, 0.12, white);
      continue;
    }
    const disc = (r, d, color, n) =>
      fan(
        out,
        'paint',
        Array.from({ length: n }, (_, i) => {
          const t = (i * Math.PI * 2) / n;
          return F.P(r * Math.cos(t), 16.19 + r * Math.sin(t), d);
        }),
        color,
      );
    const n = [10, 16, 28][detail];
    if (detail > 1)
      for (let i = 0; i < 9; i++)
        for (let j = 0; j < 7; j++) {
          const u = -0.92 + i * 0.23,
            y = 15.5 + j * 0.23;
          if (Math.hypot(u, y - 16.19) > 0.86)
            diamond(out, 'paint', F, u, y, 0.07, 0.07, 0.01, laceMark);
        }
    if (detail) disc(0.8, 0.02, laceMark, n);
    disc(0.75, 0.035, dial, n);
    if (detail) disc(0.42, 0.05, dialInner, n);
    if (detail < 2) continue;
    const bar = (t, r0, r1, w, d) => {
      const c = Math.cos(t),
        s = Math.sin(t),
        q = (r, e) => F.P(r * c - e * s, 16.19 + r * s + e * c, d);
      fan(out, 'paint', [q(r0, w), q(r0, -w), q(r1, -w), q(r1, w)], ink);
    };
    for (let i = 0; i < 12; i++) bar((i * Math.PI) / 6, 0.49, 0.68, 0.035, 0.05);
    bar(Math.PI * 0.21, -0.1, 0.62, 0.025, 0.07);
    bar(Math.PI * 0.83, -0.1, 0.42, 0.035, 0.065);
  }
  pendants(out, S, 17.15, 17.76, 0.36, detail);
  eaves(out, [2.42, 1.23], 17.74, 17.92, [1.72, 0.9], 18.14, detail);
}
function crown(out, detail) {
  // White stepped merlons on the roof edge.
  if (detail)
    for (const { F, half } of faces([2.02, 1.04])) {
      const n = half > 0.8 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const u = -half + ((i + 0.5) * half * 2) / n;
        fbox(out, 'trim', F, u - 0.11, u + 0.11, 17.96, 18.42, -0.14, 0, white);
        if (detail > 1)
          fbox(out, 'trim', F, u - 0.21, u + 0.21, 18.24, 18.56, -0.12, -0.02, white, {
            bottom: true,
          });
      }
    }
  const n = [10, 16, 32][detail];
  const round = (slot, steps, color, sides = n, o = { capTop: false }) =>
    lathe(
      out,
      slot,
      [0, 0],
      steps.map(([y, r]) => [y, r, r]),
      sides,
      color,
      o,
    );
  lathe(
    out,
    'tile',
    [0, 0],
    [
      [18.06, 1.8, 1.8],
      [18.16, 1.2, 1.2],
    ],
    n,
    roofTile,
    { capTop: false },
  );
  round(
    'wall',
    [
      [18, 1.29],
      [20.02, 1.29],
    ],
    ochre,
  );
  round(
    'trim',
    detail
      ? [
          [19.92, 1.29],
          [20.02, 1.45],
          [20.28, 1.48],
          [20.42, 1.36],
        ]
      : [
          [19.9, 1.45],
          [20.4, 1.45],
        ],
    lace,
  );
  if (detail > 1)
    for (let i = 0; i < 32; i++) {
      const t = ((i + 0.5) * Math.PI) / 16,
        c = [Math.cos(t) * 1.42, Math.sin(t) * 1.42],
        F = facade(c, [Math.sin(t), -Math.cos(t)]);
      fbox(out, 'trim', F, -0.075, 0.075, 20.36, 20.5, -0.06, 0.05, white);
    }
  for (let i = 0; i < 4; i++) {
    const t = (i * Math.PI) / 2,
      F = facade([Math.sin(t) * 1.28, Math.cos(t) * 1.28], [Math.cos(t), -Math.sin(t)]);
    if (!detail) continue;
    fbox(out, 'trim', F, -0.4, 0.4, 18.2, 19.92, -0.12, 0.03, lace);
    moorArch(out, F, 0.29, 18.3, 19.12, 19.72, detail, 'trim');
  }
  // Pointed dome of scale tiles, urn, pole and the blue and white city flag.
  const dome = [
    [20.4, 1.31],
    [20.72, 1.27],
    [21.05, 1.14],
    [21.38, 0.9],
    [21.68, 0.6],
    [21.92, 0.3],
    [22.06, 0.14],
  ];
  round('tile', detail ? dome : [dome[0], dome[2], dome[4], dome[6]], domeTile);
  round(
    'trim',
    detail > 1
      ? [
          [21.98, 0.2],
          [22.1, 0.12],
          [22.3, 0.07],
          [22.4, 0.13],
          [22.5, 0.07],
          [22.72, 0.22],
          [22.8, 0.27],
          [23, 0.27],
        ]
      : [
          [21.98, 0.16],
          [22.5, 0.08],
          [22.75, 0.26],
          [23, 0.26],
        ],
    white,
    detail > 1 ? 12 : 6,
    { capTop: true },
  );
  if (!detail) return;
  round(
    'trim',
    [
      [22.9, 0.035],
      [25.3, 0.025],
    ],
    pole,
    5,
    { capTop: true },
  );
  if (detail < 2) return;
  const wave = (u) => 0.1 * Math.sin(u * 4.2);
  for (let i = 0; i < 6; i++) {
    const [a, b] = [i * 0.22, (i + 1) * 0.22];
    for (let j = 0; j < 5; j++) {
      const [y0, y1] = [24.3 + j * 0.17, 24.47 + j * 0.17],
        p = (u, y) => [0.03 + u, y - 0.12 * u, wave(u)],
        c = j % 2 ? white : blue;
      quad4(out, 'paint', p(a, y0), p(b, y0), p(b, y1), p(a, y1), c);
      quad4(out, 'paint', p(b, y0), p(a, y0), p(a, y1), p(b, y1), c);
    }
  }
}

const wrap = (detail, maxTriangles) =>
  layered(
    outward(
      (out) => {
        base(out, detail);
        shaft(out, detail);
        clockStage(out, detail);
        crown(out, detail);
      },
      { grade: FOOT, maxTriangles },
    ),
    { over: ['wall', 'zellij', 'tile', 'trim', 'paint'], grade: FOOT },
  );
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildCloseup = wrap(2, 16000);
export const buildStreet = buildCloseup;
