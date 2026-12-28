import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  lime: { slot: 'wall', graph: 'concrete_plain', roughness: 0.95 },
  footing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  glaze: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.86 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
};
const lime = ['d9ddd8', 'd5dad7', 'e2e1da', 'd8ddd7'].map(rgb);
const roof = rgb('556268');
const thin = rgb('898d7d');
const stone = rgb('aaa697');
const dark = rgb('666860');
const height = [6.25, 5.7, 5.4, 5.1, 4.8, 4.6, 4.3];
const radius = [5.4, 5.05, 4.68, 4.18, 3.72, 3.22, 2.81];
function ring(out, slot, profile, color, top = true) {
  lathe(
    out,
    slot,
    [0, 0],
    profile.map(([y, r]) => [y, r, r]),
    8,
    color,
    { capTop: top, rotation: Math.PI / 8 },
  );
}
function niches(out, y, h, r, detail) {
  const n = detail === 'master' ? 8 : 4;
  for (let side = 0; side < n; side++) {
    const a = (side * 2 * Math.PI) / n;
    const c = Math.cos(a),
      s = Math.sin(a);
    const apothem = (r + 0.014) * Math.cos(Math.PI / 8) + 0.035;
    const point = (x, e, depth = 0) => [
      (apothem + depth) * c + x * s,
      y + e,
      (apothem + depth) * s - x * c,
    ];
    const width = r * (detail === 'master' ? 0.26 : 0.2);
    const pts = [
      point(-width, 0),
      point(width, 0),
      point(width, h * 0.73),
      point(0, h),
      point(-width, h * 0.73),
    ];
    quad4(out, 'frame', pts[0], pts[1], pts[2], pts[4], dark);
    tri(out, 'frame', pts[4], pts[2], pts[3], dark);
    if (detail === 'master')
      for (const v of [-1, 1])
        beam(
          out,
          'lime',
          point(v * width, 0, 0.04),
          point(v * width, h * 0.73, 0.04),
          0.11,
          0.13,
          lime[(side + 2) % 4],
        );
  }
}
function build(out, detail) {
  ring(
    out,
    'footing',
    [
      [-2, 6.44],
      [0.25, 6.44],
      [0.71, 5.62],
    ],
    stone,
  );
  let y = 0.71;
  for (let i = 0; i < height.length; i++) {
    const r = radius[i],
      h = height[i];
    ring(
      out,
      'lime',
      [
        [y, r],
        [y + h - 0.85, r * 0.985],
      ],
      lime[i % 4],
    );
    if (detail !== 'skyline') niches(out, y + h * 0.19, h * 0.43, r * 0.997, detail);
    const e = y + h;
    ring(
      out,
      'lime',
      [
        [e - 0.85, r * 0.985],
        [e - 0.7, r + 0.1],
        [e - 0.65, r + 0.55],
      ],
      lime[(i + 1) % 4],
      false,
    );
    ring(
      out,
      'glaze',
      [
        [e - 0.66, r + 0.56],
        [e - 0.44, r + 0.59],
        [e - 0.12, r + 0.1],
        [e, r - 0.09],
      ],
      roof,
    );
    if (detail === 'master')
      ring(
        out,
        'frame',
        [
          [e - 0.7, r + 0.49],
          [e - 0.58, r + 0.49],
        ],
        thin,
        false,
      );
    y = e;
  }
  ring(
    out,
    'glaze',
    [
      [y, 2.71],
      [y + 0.78, 2.15],
      [39.18, 0.68],
      [39.5, 0.34],
    ],
    roof,
  );
  ring(
    out,
    'frame',
    [
      [39.44, 0.36],
      [40.24, 0.44],
      [41, 0.08],
    ],
    thin,
  );
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildSkyline = outward((out) => build(out, 'skyline'));
