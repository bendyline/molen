import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../arch-plan.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.93 },
  bed: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.87 },
};
const gray = rgb('4c4946');
const dark = rgb('2d3031');
const wet = rgb('49494a');
const rust = rgb('745345');
const crown = rgb('504b48');
const mix = (a, b, t) => a + (b - a) * t;
const blend = (a, b, t) => a.map((value, i) => mix(value, b[i], t));

function face(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}

function build(out, lod) {
  const selected =
    lod === 0
      ? [0, 2, 4, 6, 8, 9, 11, 13, 16, 18, 20, 22, 23].map((i) => plan.profile[i])
      : plan.profile;
  const steps = [1, 2, 3, 4][lod];
  const courses = [2, 5, 8, 13][lod];
  const roofRows = [2, 2, 4, 6][lod];
  const sections = selected.flatMap((row, i) =>
    i === 0
      ? [row]
      : Array.from({ length: steps }, (_, j) => blend(selected[i - 1], row, (j + 1) / steps)),
  );
  function point(i, t, side) {
    const [x, floor, top, z, half] = sections[i];
    const y = mix(floor, top, t);
    const band = Math.sin(y * 1.13 + x * 0.3 + side * 0.35);
    const edge = Math.sin(x * 1.22 + y * 1.03 + side * 1.6);
    const inland = Math.max(0, Math.min(1, (x + 37) / 15));
    const variation = [0.12, 0.2, 0.29, 0.34][lod] * inland;
    const bend = Math.sin(t * Math.PI);
    const shoulder = -0.26 * side ** 2 * t;
    return [
      x + variation * edge * bend,
      y + variation * (band * 0.72 + edge * 0.28) * bend + shoulder,
      z + side * (half * (0.92 + 0.1 * Math.sin(t * 13)) + variation * (band + 0.41 * edge)),
    ];
  }
  for (let index = 0; index + 1 < sections.length; index++) {
    for (let layer = 0; layer < courses; layer++) {
      const a = layer / courses;
      const b = (layer + 1) / courses;
      for (const side of [-1, 1]) {
        const p = [
          point(index, a, side),
          point(index + 1, a, side),
          point(index + 1, b, side),
          point(index, b, side),
        ];
        const y = (p[0][1] + p[2][1]) / 2;
        const x = (p[0][0] + p[2][0]) / 2;
        const iron = Math.max(0, Math.sin(y * 0.83 + 0.48 * Math.sin(x * 0.22))) ** 2;
        const fracture = 0.5 + 0.5 * Math.sin(x * 9.7 + y * 7.15 + side * 12.3);
        let tint = blend(gray, dark, 0.16 + 0.58 * fracture);
        tint = blend(tint, rust, 0.29 * iron);
        tint = blend(tint, wet, Math.max(0, 0.36 - 0.063 * y));
        if (side > 0) face(out, 'stone', ...p, tint);
        else face(out, 'stone', ...p.reverse(), tint);
      }
    }
    for (let strip = 0; strip < roofRows; strip++) {
      const a = 1 - (2 * strip) / roofRows;
      const b = 1 - (2 * (strip + 1)) / roofRows;
      const tint = blend(crown, gray, 0.2 + 0.31 * Math.sin(index * 2.77 + strip * 1.52) ** 2);
      face(
        out,
        'stone',
        point(index, 1, a),
        point(index + 1, 1, a),
        point(index + 1, 1, b),
        point(index, 1, b),
        tint,
      );
    }
    face(
      out,
      'bed',
      point(index, 0, -1),
      point(index + 1, 0, -1),
      point(index + 1, 0, 1),
      point(index, 0, 1),
      dark,
    );
  }
  for (const end of [0, sections.length - 1]) {
    for (let row = 0; row < courses; row++) {
      const low = row / courses;
      const high = (row + 1) / courses;
      const p = [
        point(end, low, -1),
        point(end, low, 1),
        point(end, high, 1),
        point(end, high, -1),
      ];
      face(
        out,
        'stone',
        ...(end === 0 ? p : p.reverse()),
        blend(gray, dark, 0.33 + 0.17 * Math.sin(row * 11)),
      );
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
