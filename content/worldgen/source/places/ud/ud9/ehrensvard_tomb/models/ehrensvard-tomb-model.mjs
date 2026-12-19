import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.92 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.75 },
  dark: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  pavers: { slot: 'foundation', graph: 'stone_granite', roughness: 0.98 },
  planting: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
};
const C = {
  granite: rgb('a59f93'),
  trim: rgb('8d8a81'),
  panel: rgb('7e7c72'),
  bronze: rgb('57786d'),
  patina: rgb('45675c'),
  rib: rgb('628479'),
  light: rgb('c6b281'),
  pavers: rgb('a09685'),
  grass: rgb('8b956d'),
  hedge: rgb('71805b'),
};
const F = facade(site.frame.origin, site.frame.axis);
const G = site.grade;

function courtyard(out, level) {
  const { outline, terrainEdge, gardens, hedges } = site.courtyard;
  const H = ([x, z]) => G - 0.017 * x + 0.003 * z - 0.06;
  const edge = new Map(outline.map((p, i) => [p.join(','), terrainEdge[i]]));
  const ring = outwardRing(outline);
  const P = ([x, z], y) => [x, y, z];
  if (!out.addCap('pavers', surfaces.pavers.graph, ring, [], H, [0, 1, 0], (p) => p, C.pavers))
    throw new Error('Great Courtyard perimeter cannot be triangulated');
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const A = H(a),
      B = H(b),
      C0 = edge.get(a.join(',')),
      D = edge.get(b.join(','));
    const u = C0 - A,
      v = D - B;
    const panel = [P(a, C0), P(b, D), P(b, B), P(a, A)];
    // Close the exposed edge where the public elevation raster meets the court surface.
    if (u * v > 0) quad4(out, 'pavers', ...panel, C.trim);
    else {
      const t = Math.abs(u) / (Math.abs(u) + Math.abs(v));
      if (!Number.isFinite(t)) continue;
      const mid = a.map((x, j) => x + (b[j] - x) * t);
      const corner = P(mid, H(mid));
      if (Math.abs(u) > 0.0001) tri(out, 'pavers', panel[0], corner, panel[3], C.trim);
      if (Math.abs(v) > 0.0001) tri(out, 'pavers', corner, panel[1], panel[2], C.trim);
    }
  }
  for (const patch of gardens) {
    if (
      !out.addCap(
        'planting',
        'palette:#ffffff',
        patch,
        [],
        (p) => H(p) + 0.046,
        [0, 1, 0],
        (p) => p,
        C.grass,
      )
    )
      throw new Error('Park garden cannot be triangulated');
  }
  if (level === 0) return;
  for (const trace of hedges)
    for (let i = 0; i + 1 < trace.length; i++) {
      const a = trace[i],
        b = trace[i + 1],
        W = wallFace(a, b);
      const y = (H(a) + H(b)) * 0.5;
      fbox(out, 'planting', W, -0.06, W.length + 0.064, y - 0.13, y + 0.66, -0.27, 0.28, C.hedge);
      if (level === 3)
        fbox(out, 'planting', W, -0.029, W.length + 0.038, y + 0.61, y + 0.77, -0.2, 0.2, C.hedge);
    }
}

function plinth(out, level) {
  fbox(out, 'granite', F, -3.35, 3.35, G - 0.14, G + 0.31, -1.98, 1.98, C.granite, {
    bottom: true,
  });
  fbox(out, 'granite', F, -2.31, 2.31, G + 0.29, G + 0.61, -1.22, 1.22, C.granite);
  fbox(out, 'trim', F, -1.85, 1.85, G + 0.58, G + 1.77, -0.93, 0.93, C.trim);
  for (const side of [-1, 1]) {
    const W =
      side > 0
        ? F
        : facade(
            F.origin,
            F.along.map((x) => -x),
          );
    fbox(out, 'granite', W, -1.9, 1.9, G + 1.43, G + 1.76, 0.89, 1.008, C.granite);
    for (const u of [-1, 1])
      fbox(
        out,
        'granite',
        W,
        u * 1.68 - 0.215,
        u * 1.68 + 0.215,
        G + 0.61,
        G + 1.45,
        0.89,
        1.007,
        C.granite,
      );
    quad4(
      out,
      'trim',
      W.P(-1.47, G + 0.65, 0.943),
      W.P(1.47, G + 0.65, 0.943),
      W.P(1.47, G + 1.433, 0.943),
      W.P(-1.47, G + 1.433, 0.943),
      C.panel,
    );
    if (level === 3 && side === 1) {
      for (const [row, width] of [0.59, 1.81, 2.6, 1.81, 1.52].entries()) {
        const y = G + 1.3 - row * 0.126;
        const count = Math.round(width / 0.083);
        for (let j = 0; j < count; j++) {
          const u = (j - count / 2) * 0.082;
          if ((j + 4 * row) % 8 <= 1) continue;
          quad4(
            out,
            'trim',
            W.P(u, y, 0.948),
            W.P(u + 0.047, y + 0.01, 0.948),
            W.P(u + 0.057, y + 0.028, 0.948),
            W.P(u + 0.01, y + 0.046, 0.948),
            C.light,
          );
        }
      }
    }
  }
  if (level >= 2)
    for (const u of [-2.22, -1.12, 0, 1.12, 2.22]) {
      for (const side of [-1, 1])
        beam(
          out,
          'trim',
          F.P(u, G + 0.311, side * 1.25),
          F.P(u, G + 0.311, side * 1.96),
          0.015,
          0.005,
          C.trim,
        );
    }
}

function hull(out, level) {
  const slices = [
    [-3.23, 0.1, 1.55, 1.51],
    [-2.66, 0.46, 1.5, 1.33],
    [-2.05, 0.68, 1.46, 0.86],
    [-1.48, 0.77, 1.54, 0.72],
    [0, 0.83, 1.6, 0.71],
    [1.48, 0.77, 1.54, 0.72],
    [2.05, 0.68, 1.46, 0.86],
    [2.66, 0.46, 1.5, 1.33],
    [3.23, 0.1, 1.55, 1.51],
  ];
  const n = [8, 12, 16, 24][level];
  const p = ([u, w, top, bottom], j) => {
    const a = (2 * Math.PI * j) / n,
      c = Math.cos(a),
      v = Math.sin(a);
    return F.P(u, G + (top + bottom) * 0.5 + (top - bottom) * 0.5 * c, v * w);
  };
  for (let i = 0; i + 1 < slices.length; i++) {
    for (let j = 0; j < n; j++)
      quad4(
        out,
        'bronze',
        p(slices[i], j),
        p(slices[i], j + 1),
        p(slices[i + 1], j + 1),
        p(slices[i + 1], j),
        j % n < 2 || j % n > n - 2 ? C.bronze : C.patina,
      );
    if (level >= 1)
      for (const side of [-1, 1]) {
        const j = side > 0 ? n / 4 : (n * 3) / 4;
        const a = p(slices[i], j),
          b = p(slices[i + 1], j);
        beam(
          out,
          'bronze',
          [a[0], G + slices[i][2] + 0.006, a[2]],
          [b[0], G + slices[i + 1][2] + 0.006, b[2]],
          0.051,
          0.057,
          C.rib,
        );
      }
  }
  for (const [i, j] of [
    [0, -1],
    [slices.length - 1, 1],
  ]) {
    const ring = Array.from({ length: n }, (_, k) => p(slices[i], k));
    fan(out, 'bronze', j > 0 ? ring : ring.reverse(), C.patina);
  }
}

function helmet(out, level) {
  const profiles = [
    [1.708, 0.52, 0.38, 0.12],
    [1.816, 0.55, 0.395, 0.13],
    [1.855, 0.51, 0.357, 0.163],
    [1.93, 0.468, 0.346, 0.207],
    [2.12, 0.414, 0.342, 0.244],
    [2.32, 0.38, 0.305, 0.262],
    [2.5, 0.28, 0.248, 0.275],
    [2.6, 0.13, 0.126, 0.27],
    [2.626, 0, 0, 0.26],
  ];
  const n = [8, 12, 18, 28][level];
  const p = ([y, u, d, center], j) => {
    const a = (2 * Math.PI * j) / n;
    return F.P(
      center + u * Math.cos(a),
      G + y + (2.626 - y) * 0.075 * Math.cos(a),
      d * Math.sin(a),
    );
  };
  for (let i = 0; i < profiles.length - 1; i++) {
    for (let j = 0; j < n; j++) {
      const a = p(profiles[i], j),
        b = p(profiles[i], j + 1),
        c = p(profiles[i + 1], j + 1),
        d = p(profiles[i + 1], j);
      const color = i === 1 ? C.rib : i === 0 ? C.patina : C.bronze;
      if (i === profiles.length - 2) tri(out, 'bronze', b, a, d, color);
      else quad4(out, 'bronze', b, a, d, c, color);
    }
  }
  for (const side of [-1, 1]) {
    const p = (u, y, d) => F.P(u, G + y, d * side);
    const plate = [
      p(-0.13, 1.91, 0.3),
      p(0.51, 1.94, 0.282),
      p(0.41, 1.782, 0.335),
      p(-0.3, 1.778, 0.32),
    ];
    fan(out, 'bronze', side > 0 ? plate.reverse() : plate, C.patina);
  }
}

function plume(out, level) {
  const crest = [
    [-0.74, 1.729, 0.12, 0.038],
    [-0.59, 1.818, 0.13, 0.07],
    [-0.46, 2.01, 0.14, 0.078],
    [-0.37, 2.24, 0.15, 0.085],
    [-0.33, 2.49, 0.16, 0.104],
    [-0.23, 2.68, 0.167, 0.119],
    [-0.06, 2.83, 0.173, 0.133],
    [0.17, 2.901, 0.171, 0.132],
    [0.41, 2.879, 0.146, 0.118],
    [0.61, 2.78, 0.112, 0.09],
    [0.68, 2.71, 0.06, 0.046],
    [0.699, 2.676, 0.021, 0.023],
  ];
  const n = [6, 8, 12, 18][level];
  const layers = crest.map(([u, y, a, b], i) => {
    const prev = crest[Math.max(0, i - 1)],
      next = crest[Math.min(crest.length - 1, i + 1)];
    const dx = next[0] - prev[0],
      dy = next[1] - prev[1],
      l = Math.hypot(dx, dy);
    return Array.from({ length: n }, (_, j) => {
      const angle = (2 * Math.PI * j) / n,
        wave = level === 3 ? 1 + 0.09 * Math.cos(5 * angle) : 1;
      const r = b * Math.cos(angle) * wave;
      return F.P(u - (dy / l) * r, G + y + (dx / l) * r, a * Math.sin(angle) * wave);
    });
  });
  for (let i = 0; i < layers.length - 1; i++)
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      quad4(
        out,
        'bronze',
        layers[i][j],
        layers[i][k],
        layers[i + 1][k],
        layers[i + 1][j],
        level >= 2 && j % 3 === 0 ? C.rib : C.patina,
      );
    }
  fan(out, 'bronze', layers[0].slice().reverse(), C.patina);
  fan(out, 'bronze', layers.at(-1), C.patina);
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  courtyard(out, level);
  hull(out, level);
  plinth(out, level);
  const n = [8, 12, 20, 28][level];
  const rim = Array.from({ length: n }, (_, i) => {
    const a = (-2 * Math.PI * i) / n;
    return F.P(1.63 * Math.cos(a), G + 1.791, 0.92 * Math.sin(a));
  });
  fan(out, 'bronze', rim, C.bronze);
  helmet(out, level);
  plume(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['pavers', 'planting'], grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['pavers', 'planting'], grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['pavers', 'planting'], grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['pavers', 'planting'], grade: -2 });
export const buildMaster = buildCloseup;
