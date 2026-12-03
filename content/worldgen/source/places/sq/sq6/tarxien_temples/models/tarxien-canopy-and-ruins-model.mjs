import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  canvas: { slot: 'roof', graph: 'fabric_canvas', roughness: 0.96 },
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  rubble: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.79, metallic: 0.14 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.38 },
};
const colors = {
  canvas: rgb('eeebe3'),
  lining: rgb('e6e1d3'),
  seam: rgb('d0c9b8'),
  frame: rgb('bebdb4'),
  rail: rgb('939588'),
  deck: rgb('a79879'),
  glass: rgb('515a53'),
  rubble: rgb('b69369'),
  stones: ['c5ac86', 'c0a67e', 'cbb091', 'ad956e', 'c7a67d', 'b7a187'].map(rgb),
};

const mix = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);
const at = ([x, z], y) => [x, y, z];
const apex = site.grade + 10.13;
const outline = outwardRing(site.canopy);
const saddlePoints = site.legs.flat().map(([x, z]) => [x, z]);
const edgeHeights = outline.map(([x, z]) => {
  const proximity = Math.min(...saddlePoints.map(([a, b]) => Math.hypot(x - a, z - b)));
  return site.grade + 2.49 + 3.87 * Math.min(1, proximity / 14.5);
});
const roofHeight = (radial, edge) => apex + (edge - apex) * radial * radial;

function weatheredStone(out, F, start, end, foot, top, width, tint) {
  const mid = (start + end) * 0.5;
  const L = end - start;
  const offsets = [
    [0.14, 0.69],
    [0.39, 0.95],
    [0.78, 0.85],
    [1, 0.41],
    [0.94, -0.51],
    [0.67, -0.96],
    [0.21, -0.83],
    [0, -0.18],
  ];
  const rings = [
    offsets.map(([u, v]) => F.P(start + u * L, foot, v * width)),
    offsets.map(([u, v], i) =>
      F.P(start + u * L * 0.97, top - (0.17 + ((i + tint) % 3) * 0.043), v * width * 0.91),
    ),
    offsets.map(([u, v], i) =>
      F.P(mid + (u - 0.5) * L * 0.73, top - ((i + tint) % 3) * 0.042, v * width * 0.63),
    ),
  ];
  for (let i = 0; i < offsets.length; i++) {
    const j = (i + 1) % offsets.length;
    for (let layer = 1; layer < rings.length; layer++) {
      const a = rings[layer - 1],
        b = rings[layer];
      const color = colors.stones[(tint + (i % 4 === 0 ? 1 : 0)) % 6];
      tri(out, 'stone', a[i], a[j], b[j], color);
      tri(out, 'stone', a[i], b[j], b[i], color);
    }
    const cap = rings[2];
    tri(out, 'stone', F.P(mid, top - 0.044, 0), cap[i], cap[j], colors.stones[tint]);
  }
}

function ceiling([x, z]) {
  for (let i = 0; i < outline.length; i++) {
    const j = (i + 1) % outline.length;
    const [a, b] = outline[i];
    const [u, v] = outline[j];
    const determinant = a * v - b * u;
    const S = (v * x - u * z) / determinant;
    const T = (a * z - b * x) / determinant;
    if (S < -0.00001 || T < -0.00001) continue;
    const r = S + T;
    return r < 0.00001 ? apex : roofHeight(r, (edgeHeights[i] * S + edgeHeights[j] * T) / r);
  }
  throw Error('Roof arch outside Tarxien membrane');
}

function canopy(out, level) {
  const rings = [1, 3, 5, 10][level];
  const shell = (t, inset) =>
    outline.map((p, i) =>
      at(
        p.map((n) => n * t),
        roofHeight(t, edgeHeights[i]) - inset,
      ),
    );
  for (const [thickness, tint] of [
    [0, colors.canvas],
    [0.08, colors.lining],
  ]) {
    let previous = shell(1 / rings, thickness);
    const center = [0, apex - thickness, 0];
    for (let i = 0; i < outline.length; i++) {
      const j = (i + 1) % outline.length;
      if (thickness) tri(out, 'canvas', center, previous[j], previous[i], tint);
      else tri(out, 'canvas', center, previous[i], previous[j], tint);
    }
    for (let k = 2; k <= rings; k++) {
      const next = shell(k / rings, thickness);
      for (let i = 0; i < outline.length; i++) {
        const j = (i + 1) % outline.length;
        if (thickness) {
          tri(out, 'canvas', previous[i], next[j], next[i], tint);
          tri(out, 'canvas', previous[i], previous[j], next[j], tint);
        } else {
          tri(out, 'canvas', previous[i], next[i], next[j], tint);
          tri(out, 'canvas', previous[i], next[j], previous[j], tint);
        }
      }
      previous = next;
    }
  }
  if (level >= 2) beamPath(out, 'canvas', shell(1, 0.043), 0.074, 0.064, colors.seam, true);
  if (level >= 2) {
    for (let i = 0; i < outline.length; i += 3) {
      const seam = Array.from({ length: rings + 1 }, (_, j) => {
        const t = j / rings;
        return at(
          outline[i].map((n) => n * t),
          roofHeight(t, edgeHeights[i]) - 0.096,
        );
      });
      beamPath(out, 'canvas', seam, 0.031, 0.022, colors.seam);
    }
  }
}

function supports(out, level) {
  const segments = [6, 12, 20, 28][level];
  for (const [a, b] of site.legs) {
    const p = [a[0], a[1]],
      q = [b[0], b[1]];
    const outside = wallFace(p, q).normal;
    const upper = Array.from({ length: segments + 1 }, (_, i) => {
      const P = mix(p, q, i / segments);
      return at(P, ceiling(P) - 0.19);
    });
    const bottom = upper.map(([x, y, z], i) => {
      const t = i / segments;
      return [x, y - 0.74 - 0.38 * (1 - 4 * t * (1 - t)), z];
    });
    beamPath(out, 'metal', upper, 0.2, 0.18, colors.frame);
    for (const [k, point] of [
      [0, a],
      [segments, b],
    ]) {
      beam(
        out,
        'metal',
        at([point[0], point[1]], point[2] - 0.08),
        upper[k],
        0.26,
        0.25,
        colors.frame,
      );
    }
    if (!level) continue;
    for (const sign of [-1, 1]) {
      const offset = ([x, y, z]) => [x + outside[0] * sign * 0.29, y, z + outside[1] * sign * 0.29];
      const rail = bottom.map(offset);
      beamPath(out, 'metal', rail, 0.11, 0.12, colors.frame);
      for (let i = 1; level >= 2 && i <= segments; i++) {
        beam(out, 'metal', rail[i - 1], upper[i], 0.077, 0.076, colors.frame);
        if (level >= 3) beam(out, 'metal', rail[i], upper[i - 1], 0.058, 0.06, colors.frame);
      }
    }
  }
}

function ruin(out, row, level, rowNumber) {
  for (let j = 1; j < row.path.length; j++) {
    const a = row.path[j - 1],
      b = row.path[j];
    const F = wallFace(a.slice(0, 2), b.slice(0, 2));
    const L = F.length;
    if (L < 0.06) continue;
    const pass = (j * 17 + rowNumber * 13) % 11;
    const H = row.height * (0.84 + pass * 0.029);
    const wide = 0.38 + (pass % 4) * 0.067;
    const grade = (a[2] + b[2]) / 2;
    if (!level) {
      if (j % 2 || row.path.length < 6)
        fbox(
          out,
          'stone',
          F,
          -0.04,
          L + 0.04,
          grade - 0.27,
          grade + H,
          -wide,
          wide,
          colors.stones[pass % 6],
        );
      continue;
    }
    const count = Math.max(1, Math.round(L / [0, 3.1, 1.35, 1.08][level]));
    for (let i = 0; i < count; i++) {
      const tint = (pass + i * 3 + rowNumber) % 6;
      const y = a[2] + ((b[2] - a[2]) * (i + 0.5)) / count;
      const start = (i * L) / count + 0.028;
      const end = ((i + 1) * L) / count - 0.028;
      if (end - start < 0.032) continue;
      const top = y + H * (0.76 + tint * 0.08);
      const foot = y - 0.23;
      const block = (s, height, depth) => F.P(s, height, depth);
      if (level === 1) {
        fbox(out, 'stone', F, start, end, foot, top, -wide, wide, colors.stones[tint]);
        continue;
      }
      if (level === 3) {
        weatheredStone(out, F, start, end, foot, top, wide, tint);
        if (tint % 2 === 0) {
          const s = (start + end) * 0.5,
            offset = wide + 0.12;
          fbox(
            out,
            'rubble',
            F,
            s - 0.13,
            s + 0.18,
            y - 0.08,
            y + 0.23,
            offset,
            offset + 0.27,
            colors.rubble,
          );
        }
        continue;
      }
      const rim = [
        [start, wide],
        [end, wide * 0.9],
        [end, -wide],
        [start, -wide * 0.9],
      ];
      const taper = Math.min(0.14, (end - start) * 0.18);
      const cap = rim.map(([s, offset], i) =>
        block(
          s + (i === 0 || i === 3 ? taper : -taper),
          top - (i % 2) * 0.042,
          offset * (0.77 + 0.045 * tint),
        ),
      );
      const base = rim.map(([s, offset]) => block(s, foot, offset));
      for (let k = 0; k < 4; k++) {
        const n = (k + 1) % 4;
        tri(out, 'stone', base[k], base[n], cap[n], colors.stones[tint]);
        tri(out, 'stone', base[k], cap[n], cap[k], colors.stones[tint]);
      }
      tri(out, 'stone', cap[0], cap[1], cap[2], colors.stones[tint]);
      tri(out, 'stone', cap[0], cap[2], cap[3], colors.stones[tint]);
    }
  }
}

function walkway(out, path, level) {
  for (let i = 1; i < path.path.length; i++) {
    const a = path.path[i - 1],
      b = path.path[i];
    const F = wallFace(a.slice(0, 2), b.slice(0, 2)),
      L = F.length;
    if (L < 0.09) continue;
    const W = path.width / 2;
    const P = (t, y, w) => F.P(t * L, a[2] + (b[2] - a[2]) * t + y, w);
    quad4(out, 'wood', P(0, 0, W), P(1, 0, W), P(1, 0, -W), P(0, 0, -W), colors.deck);
    if (!level) continue;
    for (const side of [-1, 1]) {
      const w = side * (W - 0.05);
      const cheek = [
        P(0, -0.18, side * W),
        P(1, -0.18, side * W),
        P(1, 0, side * W),
        P(0, 0, side * W),
      ];
      if (side === -1) cheek.reverse();
      quad4(out, 'wood', ...cheek, colors.deck);
      beam(out, 'metal', P(0, 0.95, w), P(1, 0.95, w), 0.054, 0.055, colors.rail);
      if (level === 1) continue;
      if (level >= 3) beam(out, 'metal', P(0, 0.36, w), P(1, 0.36, w), 0.021, 0.018, colors.rail);
      const n = Math.ceil(L / (level === 2 ? 3.1 : 2.1));
      for (let k = 0; k < n; k++) {
        const t = k / n;
        beam(out, 'metal', P(t, -0.05, w), P(t, 0.95, w), 0.056, 0.068, colors.rail);
        if (level >= 3)
          beam(
            out,
            'metal',
            P(t, -0.77, w * 0.93),
            P(t, -0.11, w * 0.93),
            0.096,
            0.104,
            colors.frame,
          );
      }
    }
  }
}

function serviceBuilding(out, p, level) {
  extrude(out, 'stone', p.ring, p.grade - 0.54, p.grade + p.height, colors.stones[1], {
    topSlot: 'rubble',
    topColor: colors.rubble,
  });
  if (!level || p.name !== 'ticket pavilion') return;
  const F = wallFace(p.ring[1], p.ring[2]);
  const u = F.length * 0.5;
  fbox(
    out,
    'metal',
    F,
    u - 1.2,
    u + 1.2,
    p.grade + 0.84,
    p.grade + 2.42,
    0.028,
    0.102,
    colors.frame,
  );
  fbox(
    out,
    'glass',
    F,
    u - 1.09,
    u + 1.09,
    p.grade + 0.93,
    p.grade + 2.32,
    0.092,
    0.14,
    colors.glass,
  );
  fbox(out, 'metal', F, u - 1.29, u + 1.29, p.grade + 2.43, p.grade + 2.55, 0, 0.59, colors.frame);
}

function build(out, level) {
  canopy(out, level);
  supports(out, level);
  const capped = withFootprintCaps(out);
  for (const p of site.structures) serviceBuilding(capped, p, level);
  const traces = [...site.stones, ...site.traces];
  for (const [i, row] of traces.entries()) ruin(out, row, level, i);
  for (const p of site.walks) walkway(out, p, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
