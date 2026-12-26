/**
 * Momine Khatun Mausoleum, Nakhchivan, by Ajami Nakhchivani, 1186: a ten-sided brick tower on a plinth of red tufa. Every side is a
 * tall sunken panel of carved brick with turquoise strips between slim columns, closed by a small stalactite hood; a turquoise band
 * of script and a cornice of two rows of cells run round the top. The tent roof is lost; a low metal roof covers the inner dome.
 *
 * Frame (footprint.json): origin in the middle of the tower, +Z the side with the door (east), Y = 0 the paving round it.
 * Sides are counted from the door towards the north. Sizes after a published section, scaled by a height of 25 m.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { arch, archBand, archWall, diamond, faces, fbox, flat, lathe, mix, ngon, panel, pick, prism, quad4, rgb, shape, TAU } from './arcade.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  carved: { slot: 'trim', graph: 'tile_mosaic', roughness: 0.92 },
  tufa: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.55 },
  glaze: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.35 },
  plain: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.9 },
};

const BRICK = rgb('cda68a'),
  LIGHT = rgb('d8b69a'),
  CARVED = rgb('bd9677'),
  DEEP = rgb('9a785e'),
  SHADE = rgb('83654f'),
  TURQ = rgb('3a9c9a'),
  TUFA = rgb('96685a'),
  TUFA2 = rgb('87594d'),
  METAL = rgb('a9aba4'),
  SEAM = rgb('7f827c'),
  PAVE = rgb('a48f86'),
  EDGE = rgb('8a7a6d'),
  GLOOM = rgb('2e251d'),
  WOOD = rgb('5a3c28');

const A = 6.76, // apothem of the shaft
  TAN = Math.tan(Math.PI / 10),
  FOOT = 1.2, // top of the plinth
  BAND0 = 20,
  BAND1 = 21.05,
  TOP = 22.7,
  C = [0, 0];

/** Outline of the hood over a panel, [u, height over the columns]: three steps of cells ending in a point. */
const HOOD = [[0.93, 0], [0.91, 0.33], [0.8, 0.56], [0.64, 0.68], [0.64, 0.95], [0.52, 1.15], [0.33, 1.27], [0.33, 1.5], [0.18, 1.72]];
const hood = (few) => {
  const half = few ? [HOOD[0], HOOD[1], HOOD[4], HOOD[7]] : HOOD;
  return [...half.map(([u, h]) => [-u, h]), [0, 1.93], ...half.slice().reverse()];
};
const COLUMNS = 16; // height of the columns' heads

function rosettes(out, F, y0, y1, d) {
  // Large stars of the net with their rings of turquoise strips.
  const step = 1.52,
    n = Math.floor((y1 - y0) / step);
  for (let i = 0; i < n; i++) {
    const y = y0 + (y1 - y0 - (n - 1) * step) / 2 + i * step;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU,
        b = ((k + 5) / 12) * TAU,
        P = (t, r) => [Math.sin(t) * r, y + Math.cos(t) * r],
        bar = (slot, p, q, w, e, color) => {
          const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
            nx = (-(q[1] - p[1]) / l) * w,
            ny = ((q[0] - p[0]) / l) * w;
          quad4(out, slot, F.P(p[0] - nx, p[1] - ny, e), F.P(q[0] - nx, q[1] - ny, e), F.P(q[0] + nx, q[1] + ny, e), F.P(p[0] + nx, p[1] + ny, e), color);
        };
      bar('brick', P(a, 0.86), P(b, 0.86), 0.022, d + 0.02 + (k % 3) * 0.004, LIGHT);
      bar('glaze', P(a + 0.12, 0.6), P(a + 0.4, 0.6), 0.026, d + 0.045, TURQ);
    }
  }
}

function sidePanel(out, F, detail, i) {
  const door = i === 0,
    half = F.half,
    top = 19,
    pts = hood(detail < 2),
    y0 = door ? 8.55 : FOOT;
  if (detail < 1) {
    flat(out, 'brick', F, -half, half, FOOT - 0.1, BAND0, 0, BRICK);
    flat(out, 'carved', F, -1, 1, y0, 17.4, 0.03, mix(CARVED, SHADE, 0.4));
    return;
  }
  // The side with its square frame, a step lower the wall with the panel, the hood over it.
  archWall(out, 'brick', F, -half, half, FOOT - 0.1, BAND0, [{ u: 0, hw: 1.4, sill: door ? 1.6 : FOOT, spring: top, pts: [[-1.4, 0], [1.4, 0]], depth: 0.14, reveal: DEEP }], { color: BRICK });
  const wallTo = door ? 8.4 : FOOT;
  if (detail < 2) {
    flat(out, 'brick', F, -1.4, 1.4, wallTo, top, -0.14, BRICK);
    panel(out, 'carved', F, 0, y0, COLUMNS, pts, -0.11, mix(CARVED, SHADE, 0.35));
  } else {
    archWall(out, 'brick', F, -1.4, 1.4, wallTo, top, [{ u: 0, hw: 0.93, sill: y0, spring: COLUMNS, pts, depth: 0.3, back: CARVED, backSlot: 'carved', reveal: DEEP }], { color: LIGHT, d: -0.14 });
    archBand(out, 'glaze', F, 0, COLUMNS, COLUMNS, pts, 0.05, -0.12, TURQ);
    // Cells of the hood: two below, one over them, a shelf under each row.
    const e = -0.44;
    for (const s of [-1, 1]) panel(out, 'brick', F, s * 0.46, COLUMNS + 0.02, COLUMNS + 0.28, arch(0.36, 0.34, 3), e + 0.05, SHADE);
    panel(out, 'brick', F, 0, COLUMNS + 0.74, COLUMNS + 0.95, arch(0.4, 0.4, 3), e + 0.09, SHADE);
    fbox(out, 'brick', F, -0.93, 0.93, COLUMNS - 0.08, COLUMNS, e, e + 0.1, LIGHT, { bottom: true });
    fbox(out, 'brick', F, -0.64, 0.64, COLUMNS + 0.66, COLUMNS + 0.74, e, e + 0.14, LIGHT, { bottom: true });
    fbox(out, 'brick', F, -0.33, 0.33, COLUMNS + 1.33, COLUMNS + 1.41, e, e + 0.18, LIGHT, { bottom: true });
    // Slim columns with rings.
    for (const s of [-1, 1]) {
      const [x, , z] = F.P(s * 1.03, 0, -0.13);
      lathe(out, 'brick', [x, z], [[y0, 0.08, 0.08], [COLUMNS + 0.1, 0.08, 0.08]], pick(detail, 0, 0, 4, 6), LIGHT);
      if (detail > 2) for (let y = y0 + 2.9; y < COLUMNS; y += 3.1) lathe(out, 'brick', [x, z], [[y - 0.09, 0.08, 0.08], [y, 0.13, 0.13], [y + 0.09, 0.08, 0.08]], 6, LIGHT);
    }
    // Carved bands: along the edges of the side, along the frame, and the strip under its top.
    for (const s of [-1, 1]) {
      flat(out, 'carved', F, s > 0 ? 1.52 : -half + 0.1, s > 0 ? half - 0.1 : -1.52, FOOT + 0.1, 19.75, 0.018, BRICK);
      flat(out, 'carved', F, s > 0 ? 1.14 : -1.36, s > 0 ? 1.36 : -1.14, y0 + 0.05, 18.4, -0.12, LIGHT);
    }
    flat(out, 'carved', F, -1.36, 1.36, 18.45, 18.9, -0.12, LIGHT);
    flat(out, 'carved', F, -1.5, 1.5, 19.15, 19.75, 0.018, BRICK);
    if (detail > 2) {
      rosettes(out, F, y0 + 0.2, COLUMNS - 0.15, -0.44);
      for (const s of [-1, 1]) for (let k = 0; k < 38; k++) diamond(out, 'brick', F, s * (1.52 + half - 0.1) * 0.5, 1.75 + k * 0.475, 0.13, 0.21, 0.035, k % 2 ? mix(BRICK, DEEP, 0.4) : mix(BRICK, LIGHT, 0.5));
    }
  }
  // Windows, where photographs show them.
  const window = (y, h) => {
    const d = detail < 2 ? -0.09 : -0.385;
    flat(out, 'plain', F, -0.36, 0.36, y - 0.08, y + h + 0.08, d, LIGHT);
    flat(out, 'plain', F, -0.28, 0.28, y, y + h, d + 0.02, GLOOM);
  };
  if (door || i === 6 || i === 8) window(13.6, 1.25);
  if (i === 8) window(4.6, 1.6);
}

function portal(out, F, detail) {
  if (detail < 1) return flat(out, 'plain', F, -0.6, 0.6, 2, 5.6, 0.03, GLOOM);
  const n = pick(detail, 1, 2, 4, 6),
    pts = arch(0.75, 1.3, n),
    d = -0.14;
  // Wall of the portal: frame, a tablet of script under a ledge, and the arch with the door.
  if (detail < 2) {
    flat(out, 'brick', F, -1.4, 1.4, 1.6, 8.4, d, BRICK);
    panel(out, 'carved', F, 0, 2, 4.7, pts, d + 0.03, CARVED);
    flat(out, 'plain', F, -0.5, 0.5, 2.1, 4.4, d + 0.06, WOOD);
  } else {
    archWall(out, 'brick', F, -1.4, 1.4, 1.6, 7.35, [{ u: 0, hw: 0.95, sill: 2, spring: 7.3, pts: [[-0.95, 0], [0.95, 0]], depth: 0.22, reveal: DEEP, floor: TUFA, floorSlot: 'tufa' }], { color: LIGHT, d });
    flat(out, 'brick', F, -1.4, 1.4, 7.35, 8.4, d, LIGHT);
    archWall(out, 'brick', F, -0.95, 0.95, 2, 7.3, [{ u: 0, hw: 0.75, sill: 2, spring: 4.7, pts, depth: 0.2, back: CARVED, backSlot: 'carved', reveal: DEEP, floor: TUFA, floorSlot: 'tufa' }], { color: BRICK, d: d - 0.22 });
    archBand(out, 'glaze', F, 0, 2, 4.7, pts, 0.05, d - 0.2, TURQ);
    fbox(out, 'brick', F, -1.1, 1.1, 8.18, 8.4, d, d + 0.18, LIGHT, { bottom: true });
    flat(out, 'carved', F, -0.95, 0.95, 7.5, 8.05, d + 0.02, BRICK);
    flat(out, 'carved', F, -0.72, 0.72, 6.2, 7.1, d - 0.2, LIGHT);
    for (const [u0, u1, y0, y1, e] of [[-1, 1, 7.42, 7.48, d + 0.03], [-1, 1, 8.07, 8.13, d + 0.03], [-0.77, 0.77, 6.15, 6.2, d - 0.18], [-0.77, 0.77, 7.1, 7.15, d - 0.18]]) flat(out, 'glaze', F, u0, u1, y0, y1, e, TURQ);
    fbox(out, 'plain', F, -0.52, 0.52, 2, 4.45, d - 0.42, d - 0.36, WOOD);
    if (detail > 2) {
      flat(out, 'plain', F, -0.012, 0.012, 2.1, 4.35, d - 0.35, GLOOM);
      for (const s of [-1, 1]) for (const y of [2.3, 3.05, 3.8]) flat(out, 'plain', F, s * 0.26 - 0.18, s * 0.26 + 0.18, y, y + 0.55, d - 0.35, mix(WOOD, GLOOM, 0.35));
    }
  }
  // Loose stair of four steps.
  const steps = pick(detail, 1, 2, 4, 4);
  for (let i = 0; i < steps; i++) fbox(out, 'tufa', F, -0.75, 0.75, -0.6, 1.6 - (i * 1.6) / (steps + 0.4), i ? 0.2 + (i * 1.7) / steps : -0.1, 0.2 + ((i + 1) * 1.7) / steps, i % 2 ? TUFA2 : TUFA);
}

function crown(out, detail) {
  const ring = (a) => faces(C, a, 10);
  if (detail < 1) {
    prism(out, 'glaze', C, [[BAND0, A + 0.02], [BAND1, A + 0.02]], 10, mix(BRICK, TURQ, 0.4), { top: false });
    prism(out, 'brick', C, [[BAND1, A], [TOP - 0.2, A + 0.36]], 10, mix(BRICK, SHADE, 0.35), { top: false });
  } else {
    ring(A).forEach((F, i) => {
      const bare = i === 5 || i === 6;
      flat(out, 'brick', F, -F.half, F.half, BAND0, BAND1, 0, bare ? BRICK : detail < 2 ? mix(BRICK, TURQ, 0.35) : BRICK);
      if (bare || detail < 2) return;
      // Band of script: two lines, uprights and slanting strokes between them.
      flat(out, 'glaze', F, -F.half, F.half, BAND0, BAND0 + 0.1, 0.03, TURQ);
      flat(out, 'glaze', F, -F.half, F.half, BAND1 - 0.09, BAND1, 0.03, TURQ);
      flat(out, 'glaze', F, -F.half + 0.1, F.half - 0.15, BAND0 + 0.24, BAND0 + 0.32, 0.03, TURQ);
      const n = pick(detail, 0, 0, 9, 13);
      for (let k = 0; k < n; k++) {
        const u = -F.half + 0.25 + ((k + ((k * 7 + i * 3) % 5) * 0.09) * (2 * F.half - 0.5)) / n,
          lean = (k * 5 + i) % 4 === 0 ? 0.24 : 0,
          h = (k + i) % 3 ? 0.62 : 0.4;
        shape(out, 'glaze', F, [[u, BAND0 + 0.3], [u + 0.07, BAND0 + 0.3], [u + 0.07 + lean, BAND0 + 0.3 + h], [u + lean, BAND0 + 0.3 + h]], 0.03, TURQ);
      }
    });
    // Two rows of cells, each standing out over the one below.
    const rows = [[BAND1, 21.78, 0.16, 7], [21.78, TOP - 0.2, 0.36, 8]];
    for (const [y0, y1, e, n] of rows) {
      const before = y0 === BAND1 ? A : A + 0.16;
      ring(A + e).forEach((F) => {
        const w = (2 * F.half) / n;
        if (detail < 2) {
          flat(out, 'brick', F, -F.half, F.half, y0, y1, 0, BRICK);
          for (let k = 0; k < n; k += 1) panel(out, 'plain', F, -F.half + (k + 0.5) * w, y0 + 0.06, y1 - 0.4, arch(w * 0.33, 0.24, 1), 0.02, SHADE);
        } else
          archWall(out, 'brick', F, -F.half, F.half, y0, y1, Array.from({ length: n }, (_, k) => ({ u: -F.half + (k + 0.5) * w, hw: w * 0.38, sill: y0 + 0.02, spring: y1 - 0.42, pts: arch(w * 0.38, 0.28, pick(detail, 1, 1, 1, 3)), depth: e - (before - A) + 0.1, back: SHADE, reveal: DEEP, floor: DEEP })), { color: LIGHT });
      });
      // Underside of the row.
      const lo = ngon(C, before - 0.02, 10),
        hi = ngon(C, A + e, 10);
      for (let i = 0; i < 10; i++) {
        const j = (i + 1) % 10;
        quad4(out, 'brick', [lo[i][0], y0, lo[i][1]], [lo[j][0], y0, lo[j][1]], [hi[j][0], y0, hi[j][1]], [hi[i][0], y0, hi[i][1]], DEEP);
      }
    }
  }
  // Metal roof: turquoise eave, sloping sides with seams, a flatter top and a cap over the dome.
  const eave = A + 0.44;
  prism(out, 'glaze', C, [[TOP - 0.2, eave - 0.1], [TOP - 0.2, eave], [TOP + 0.02, eave]], 10, TURQ, { top: false });
  prism(out, 'roof', C, [[TOP + 0.02, eave], [23.85, 5.75], [24.25, 1.35]], 10, METAL, { top: detail < 1 });
  if (detail < 1) return;
  prism(out, 'roof', C, [[24.2, 1.4], [24.45, 1.35], [25, 0]], pick(detail, 0, 10, 10, 20), mix(METAL, SEAM, 0.4), { top: false });
  if (detail < 2) return;
  const a = ngon(C, eave, 10),
    b = ngon(C, 5.75, 10),
    n = pick(detail, 0, 0, 4, 8);
  for (let i = 0; i < 10; i++)
    for (let k = 0; k < n; k++) {
      const t = k / n,
        j = (i + 1) % 10,
        at = (r, s, y) => [r[i][0] + (r[j][0] - r[i][0]) * s, y, r[i][1] + (r[j][1] - r[i][1]) * s],
        w = 0.012;
      quad4(out, 'roof', at(a, t - w * (k ? 1 : 0), TOP + 0.05), at(a, t + w, TOP + 0.05), at(b, t + w, 23.89), at(b, t - w * (k ? 1 : 0), 23.89), SEAM);
    }
}

function build(out, detail) {
  // Paving round the tower and the plinth of red tufa.
  prism(out, 'tufa', C, [[-1.2, 10], [0.06, 10]], 10, PAVE);
  if (detail > 1) prism(out, 'tufa', C, [[-1.2, 10.3], [0.05, 10.3]], 10, EDGE);
  const P = A + 0.24;
  prism(out, 'tufa', C, [[-0.4, P], [FOOT - 0.12, P], [FOOT, P - 0.1], [FOOT, A - 0.5]], 10, TUFA, { top: false });
  if (detail > 1)
    faces(C, P, 10).forEach((F) => {
      for (const y of [0.42, 0.76]) flat(out, 'plain', F, -F.half, F.half, y - 0.012, y + 0.012, 0.01, TUFA2);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) {
        const u = -F.half + ((k + (r % 2 ? 0.55 : 0.05) + 0.2) / 4) * 2 * F.half;
        flat(out, 'plain', F, u - 0.012, u + 0.012, 0.08 + r * 0.34, 0.42 + r * 0.34, 0.01, TUFA2);
      }
    });
  faces(C, A, 10).forEach((F, i) => {
    sidePanel(out, F, detail, i);
    if (i === 0) portal(out, F, detail);
  });
  crown(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['tufa', 'brick', 'carved', 'roof', 'glaze', 'plain'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
