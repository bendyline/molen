import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rock: surface('wall', 'stone_limestone_weathered', 0.97),
  worn: surface('trim', 'stone_limestone_raw', 0.98),
};
const color = palette({
  honey: 'beab8e',
  gray: 'b5aa98',
  weathered: 'b8a285',
  seam: 'ae9a80',
});

function stripProfile(row, facing, detail, index) {
  const [inner, outer, z, relief, near, far] = row;
  const notch = Math.sin(index * 2.3) * 0.027;
  const tombSide = [outer, far - 0.08, z];
  const bed = [inner - facing * 0.05, near - 0.13, z];
  const crown = [inner + facing * 0.075, near + relief, z];
  if (detail === 0) return [bed, crown, tombSide];
  const toe = [inner - facing * 0.02, near + relief * 0.18, z];
  const brokenFace = [inner + notch, near + relief * 0.73, z];
  const weatheredLip = [mix(inner, outer, 0.43), mix(near, far, 0.43) + relief * 0.64, z];
  return detail < 2
    ? [bed, brokenFace, crown, weatheredLip, tombSide]
    : [bed, toe, brokenFace, crown, weatheredLip, tombSide];
}

function pointsFor(strip, detail) {
  const divisions = [0, 0, 1, 3][detail];
  const stride = detail === 0 ? 2 : 1;
  const controls = strip.filter((_, i) => i % stride === 0 || i === strip.length - 1);
  return controls.flatMap((row, i) => {
    if (i === 0) return [row];
    const previous = controls[i - 1];
    return [
      ...Array.from({ length: divisions }, (_, j) => {
        const fraction = (j + 1) / (divisions + 1);
        const point = row.map((value, k) => mix(previous[k], value, fraction));
        const weather = Math.sin(i * 7.13 + j * 4.31);
        point[0] += weather * 0.036;
        point[3] -= Math.abs(weather) * 0.032;
        return point;
      }),
      row,
    ];
  });
}

function carveStrip(out, strip, detail) {
  const facing = Math.sign(strip[0][1] - strip[0][0]);
  const rows = pointsFor(strip, detail).map((row, i) => stripProfile(row, facing, detail, i));
  const lip = [1, 2, 3, 3][detail];
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1];
    const b = rows[i];
    for (let j = 0; j < a.length - 1; j++) {
      const crown = j >= lip;
      const points = [a[j], b[j], b[j + 1], a[j + 1]];
      const tone = (1 + Math.sin((a[0][2] + b[0][2]) * 0.58 + facing)) * 0.5;
      const base = crown ? color.honey : color.weathered;
      const tint = base.map((channel, k) => mix(channel, color.gray[k], tone * 0.48));
      const target = crown ? [0, 1, 0] : [-facing, 0.15, 0];
      face(out, crown ? 'worn' : 'rock', [points[0], points[1], points[2]], target, tint);
      face(out, crown ? 'worn' : 'rock', [points[0], points[2], points[3]], target, tint);
    }
  }
  for (const [i, zNormal] of [
    [0, -1],
    [rows.length - 1, 1],
  ]) {
    const row = rows[i];
    for (let j = 1; j < row.length - 1; j++) {
      face(out, 'rock', [row[0], row[j], row[j + 1]], [0, 0, zNormal], color.seam);
    }
  }
}

function build(out, detail) {
  for (const strip of site.strips) carveStrip(out, strip, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
