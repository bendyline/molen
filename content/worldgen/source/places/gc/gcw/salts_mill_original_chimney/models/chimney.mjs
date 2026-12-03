import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import fit from '../native-map.json' with { type: 'json' };

export const surfaces = {
  body: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  dressed: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.96 },
  inside: { slot: 'foundation', graph: 'brick', roughness: 0.98 },
};
const outline = fit.outline;
const stone = rgb('bcaa8b'),
  plinth = rgb('ab9575'),
  flue = rgb('564b41'),
  lining = rgb('655044');
const dressed = rgb('b8a281'),
  soot = rgb('877d6c');
const p = ([x, z], y) => [x, y, z];
const ring = (q) => outline.map(([x, z]) => [x * q, z * q]);
function seam(out, lo, q0, hi, q1, slot, color) {
  const a = ring(q0),
    b = ring(q1);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, slot, p(a[i], lo), p(b[i], hi), p(b[j], hi), p(a[j], lo), color);
  }
}

function base(out, lod) {
  const solid = withFootprintCaps(out);
  extrude(solid, 'dressed', ring(1), -2.15, 0.47, plinth);
  seam(out, 0.47, 1, 0.735, 0.972, 'dressed', dressed);
  extrude(solid, 'body', ring(0.962), 0.69, 11.5, plinth);
  seam(out, 11.46, 0.965, 11.65, 1.029, 'dressed', dressed);
  seam(out, 11.65, 1.029, 11.94, 1.055, 'dressed', dressed);
  seam(out, 11.94, 1.055, 12.23, 1.031, 'dressed', dressed);
  seam(out, 12.23, 1.031, 12.31, 0.875, 'dressed', dressed);
  seam(out, 12.31, 0.875, 12.9, 0.784, 'dressed', dressed);
  seam(out, 12.9, 0.784, 13.09, 0.756, 'dressed', soot);
  if (lod === 0) return;
  const step = [1.59, 1.18, 0.85][lod - 1],
    outer = ring(0.974);
  const counts = [3, 5, 6],
    brackets = counts[lod - 1];
  for (let face = 0; face < 4; face++) {
    const F = wallFace(outer[(face + 1) % 4], outer[face]),
      length = F.length;
    for (let y = 0.82, row = 0; y < 10.72; y += step, row++) {
      const width = (row + face) % 2 === 0 ? 1.1 : 0.81;
      const top = Math.min(y + step - 0.09, 11.37);
      fbox(out, 'dressed', F, 0.025, width, y, top, -0.04, 0.14, dressed);
      fbox(out, 'dressed', F, length - width, length - 0.024, y, top, -0.06, 0.14, dressed);
    }
    for (let b = 0; b < brackets; b++) {
      const x = 0.4 + ((length - 0.8) * b) / (brackets - 1);
      fbox(out, 'dressed', F, x - 0.23, x + 0.23, 11.05, 11.64, -0.05, 0.24, dressed);
      fbox(out, 'dressed', F, x - 0.28, x + 0.28, 11.57, 11.8, 0.02, 0.35, dressed);
    }
  }
}

function shaft(out, lod) {
  const foot = 13.09,
    head = 67.8,
    lower = 0.756,
    upper = 0.443;
  const scaler = (y) => lower + ((upper - lower) * (y - foot)) / (head - foot);
  const lights =
    lod === 0
      ? []
      : lod === 1
        ? [
            [20.3, 23.1],
            [47.6, 50.4],
          ]
        : [
            [19.7, 23.2],
            [35.3, 38.7],
            [48.2, 51.3],
            [59.1, 61.6],
          ];
  for (let side = 0; side < 4; side++) {
    const F = wallFace(outline[(side + 1) % 4], outline[side]);
    const point = (x, y, d = 0) => {
      const ratio = scaler(y);
      const [a, _, b] = F.P(F.length * 0.5 + x / ratio, y);
      return [a * ratio + d * F.normal[0], y, b * ratio + d * F.normal[1]];
    };
    const edge = (y, direction) => F.length * 0.5 * scaler(y) * direction;
    const panel = (
      bottom,
      top,
      leftAtBottom,
      rightAtBottom,
      leftAtTop,
      rightAtTop,
      color = stone,
    ) => {
      quad4(
        out,
        'body',
        point(leftAtBottom, bottom),
        point(rightAtBottom, bottom),
        point(rightAtTop, top),
        point(leftAtTop, top),
        color,
      );
    };
    let used = foot;
    for (const [low, high] of lights) {
      const hw = 0.16,
        depth = 0.26;
      panel(used, low, edge(used, -1), edge(used, 1), edge(low, -1), edge(low, 1));
      panel(low, high, edge(low, -1), -hw, edge(high, -1), -hw);
      panel(low, high, hw, edge(low, 1), hw, edge(high, 1));
      const opening = [
        [-hw, low],
        [hw, low],
        [hw, high],
        [-hw, high],
      ];
      for (let i = 0; i < opening.length; i++) {
        const a = opening[i],
          b = opening[(i + 1) % opening.length];
        quad4(
          out,
          'dressed',
          point(...a),
          point(...b),
          point(...b, -depth),
          point(...a, -depth),
          dressed,
        );
      }
      fan(
        out,
        'inside',
        opening.map((a) => point(...a, -depth)),
        flue,
      );
      used = high;
    }
    panel(used, head, edge(used, -1), edge(used, 1), edge(head, -1), edge(head, 1));
  }
  seam(out, head, upper, 67.89, upper + 0.009, 'dressed', soot);
  seam(out, 67.89, upper + 0.009, fit.height.current, upper + 0.009, 'dressed', soot);
  const lip = ring(upper + 0.009),
    opening = ring(0.315);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'dressed', p(lip[j], 68), p(lip[i], 68), p(opening[i], 68), p(opening[j], 68), soot);
    quad4(
      out,
      'inside',
      p(opening[j], 68),
      p(opening[i], 68),
      p(opening[i], 65.88),
      p(opening[j], 65.88),
      lining,
    );
  }
  fan(
    out,
    'inside',
    opening
      .slice()
      .reverse()
      .map((q) => p(q, 65.88)),
    flue,
  );
}

function build(out, lod) {
  base(out, lod);
  shaft(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
