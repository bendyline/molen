import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rock: surface('trim', 'stone_limestone_weathered', 0.98),
  cut: surface('wall', 'stone_limestone_raw', 0.98),
};
const color = palette({
  weathered: 'b4a995',
  buff: 'b8a48a',
  floor: '9d8e76',
  silt: 'a69984',
});
const point = ([x, z], y) => [x, y, z];
const up = [0, 1, 0];

function section(cut, i, fraction, wear) {
  const j = (i + 1) % cut.outline.length;
  const row = (points) => points[i].map((v, k) => mix(v, points[j][k], fraction));
  const [x, z] = row(cut.outline);
  const [outerX, outerZ] = row(cut.surrounding);
  const height = mix(cut.ground[i], cut.ground[j], fraction);
  const grade = mix(cut.outerGround[i], cut.outerGround[j], fraction);
  const [centerX, centerZ] = cut.center;
  const innerWall = [mix(x, centerX, 0.069), mix(z, centerZ, 0.069)];
  const innerFloor = [mix(x, centerX, 0.11), mix(z, centerZ, 0.11)];
  return [
    [outerX, grade + 0.008, outerZ],
    [x, height + 0.036 + wear, z],
    point(innerWall, mix(cut.floor, height, 0.46) + wear * 0.62),
    point(innerFloor, cut.floor),
  ];
}

function grave(out, cut, detail, index) {
  const n = [1, 2, 4, 7][detail];
  const profiles = Array.from({ length: cut.outline.length * n }, (_, k) => {
    const i = Math.floor(k / n);
    const fraction = (k % n) / n;
    const displacement =
      detail <= 1 ? 0 : Math.sin(k * 1.88 + index * 2.43) * 0.023 * Math.sin(Math.PI * fraction);
    return section(cut, i, fraction, displacement);
  });
  const floorTint = index === 1 ? color.silt : color.floor;
  const floorCenter = point(cut.center, cut.floor);
  for (const [i, a] of profiles.entries()) {
    const b = profiles[(i + 1) % profiles.length];
    const interior = [
      cut.center[0] - (a[1][0] + b[1][0]) * 0.5,
      0,
      cut.center[1] - (a[1][2] + b[1][2]) * 0.5,
    ];
    const strip = (slot, j, target, tint) => {
      face(out, slot, [a[j], b[j], b[j + 1]], target, tint);
      face(out, slot, [a[j], b[j + 1], a[j + 1]], target, tint);
    };
    strip('rock', 0, up, color.weathered);
    if (detail === 0) {
      face(out, 'cut', [a[1], b[1], b[3]], interior, color.buff);
      face(out, 'cut', [a[1], b[3], a[3]], interior, color.buff);
    } else {
      strip('cut', 1, interior, color.buff);
      strip('cut', 2, interior, color.floor);
    }
    face(out, 'cut', [floorCenter, a[3], b[3]], up, floorTint);
  }
}

function build(out, detail) {
  for (const [index, cut] of site.cuts.entries()) grave(out, cut, detail, index);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
