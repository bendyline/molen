import { facade, fbox, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import layout from '../stone-layout.json' with { type: 'json' };

export const surfaces = {
  laterite: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: .98 },
  weathered: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: .99 },
};
const ochre = [.289, .159, .091];
const umber = [.208, .135, .085];
const random = (seed) => ((719 * seed + 87 * (seed % 43) + 619) % 4133) / 4132;
const tint = (color, scale) => color.map((value) => value * scale);
const stepSample = (points, max) => points.length <= max ? points
  : Array.from({ length: max }, (_, index) => points[Math.floor(index * points.length / max)]);

function dimensions(point, group, seed) {
  const slender = group.profile === 'slender';
  const ring = group.kind === 'ring';
  const symbolSize = (point.pixelWidth + point.pixelDepth) * .5;
  const broken = ring && (point.isElongated || random(seed + 17) < .16);
  const fallen = broken && (point.isElongated || random(seed + 19) < .40);
  const scale = .73 + .06 * Math.min(8, symbolSize);
  const uprightHeight = ring ? slender ? 1.09 : .77 : .68;
  const width = scale * (slender ? .38 : .56) * (.82 + .38 * random(seed + 31));
  const height = uprightHeight * (.65 + .69 * random(seed + 43));
  return {
    width: width * (fallen ? 1.65 : 1),
    depth: width * (fallen ? .83 : .78 + .28 * random(seed + 81)),
    height: height * (fallen ? .27 : broken ? .55 : 1),
    angle: point.isElongated ? -point.rotation : random(seed + 31) * Math.PI * 2,
    lean: fallen ? .07 : height * (.06 + .29 * random(seed + 54)),
  };
}

function addStone(out, point, profiles, count, angle, slot, color, stage, seed, lean = 0) {
  const cs = Math.cos(angle), sn = Math.sin(angle);
  const rows = profiles.map(([y, x, w, d], row) => Array.from({ length: count }, (_, pole) => {
    const phase = 2 * Math.PI * (pole + .5) / count;
    const radius = .94 + random(seed + pole * 177 + row * 111) * .15;
    const apron = stage >= 2 && row ? (random(seed + pole * 137 + row * 211) - .48) * .06 : 0;
    const u = x + w * radius * Math.cos(phase) + lean * row / (profiles.length - 1);
    const v = d * radius * Math.sin(phase);
    return [point.x + u * cs + v * sn, point.ground + y + apron, point.z + v * cs - u * sn];
  }));
  for (let row = 0; row < rows.length - 1; row++) {
    const floor = rows[row], top = rows[row + 1];
    for (let pole = 0; pole < count; pole++) {
      const next = (pole + 1) % count;
      const variation = random(seed + row * 41 + pole * 97);
      const shade = tint(color, .82 + .27 * variation);
      if (stage < 3) {
        tri(out, slot, floor[next], floor[pole], top[pole], shade);
        tri(out, slot, floor[next], top[pole], top[next], shade);
        continue;
      }
      const corners = [floor[next], floor[pole], top[pole], top[next]];
      const middle = [0, 1, 2].map(i => corners.reduce((sum, p) => sum + p[i] * .25, 0));
      const phase = (pole + 1) * 2 * Math.PI / count - angle;
      const offset = .012 + .021 * variation;
      middle[0] += offset * Math.cos(phase);
      middle[2] += offset * Math.sin(phase);
      for (let j = 0; j < 4; j++) {
        tri(out, slot, corners[j], corners[(j + 1) % 4], middle,
          tint(shade, .94 + .12 * random(seed + pole * 47 + row * 71 + j * 113)));
      }
    }
  }
  const top = rows.at(-1);
  const cap = [0, 1, 2].map(i => top.reduce((sum, point) => sum + point[i] / count, 0));
  cap[1] += stage >= 2 ? .028 : .007;
  for (let pole = 0; pole < count; pole++) {
    tri(out, slot, cap, top[(pole + 1) % count], top[pole], tint(color, .90 + .18 * random(seed + pole * 43)));
  }
}

function standard(out, point, group, stage, seed) {
  const { width, depth, height, lean, angle } = dimensions(point, group, seed);
  const lower = [-.17, .92], cap = [height, .73 + .15 * random(seed + 51)];
  const profiles = stage < 2 ? [lower, cap] : stage === 2 ? [lower, [height * .57, 1], cap]
    : [lower, [height * .29, 1.04], [height * .76, .97], cap];
  const gray = random(seed + 113) < .18;
  addStone(out, point, profiles.map(([y, ratio]) => [y, 0, width * ratio * .5, depth * ratio * .5]),
    stage >= 3 ? 8 : stage === 2 ? 6 : 4, angle,
    gray ? 'weathered' : 'laterite', tint(gray ? umber : ochre, .81 + .45 * random(seed + 31)), stage, seed, lean);
}

function lyre(out, point, stage, seed) {
  const narrow = .86 + random(seed + 39) * .30;
  const height = 1.01 + random(seed + 31) * .34;
  const part = (profiles, seedOffset) => addStone(out, point,
    profiles.map(([y, u, w, d]) => [y * height, u * narrow, w * narrow, d * narrow]),
    stage >= 3 ? 8 : stage === 2 ? 6 : 4, point.azimuth, 'laterite',
    tint(umber, 1.04 + random(seed) * .14), stage, seed + seedOffset);
  part([[-.14, 0, .29, .18], [.31, 0, .34, .18]], 41);
  for (const side of [-1, 1]) {
    const y = side === 1 ? .96 : 1.08;
    const shoulder = [.17, side * .12, .14, .17], top = [y, side * .267, .133, .154];
    part(stage < 2 ? [shoulder, top]
      : [shoulder, [.48, side * .219, .142, .157], [.77, side * .248, .145, .151], top], side + 73);
  }
  if (point.crosspiece) {
    const frame = facade([point.x, point.z], [Math.cos(point.azimuth), -Math.sin(point.azimuth)]);
    fbox(out, 'laterite', frame, -.17, .17, point.ground + height * .74,
      point.ground + height * .84, -.096, .118, tint(umber, 1.13), { bottom: true });
  }
}

function select(section, stage) {
  const points = section.stones;
  if (stage >= 2) return points;
  if (section.kind === 'bifid') return stage === 0 ? [points[1], points[2]] : points;
  if (section.kind === 'frontal') return stepSample(points, stage === 0 ? 8 : 55);
  const center = ['x', 'z'].map(axis => points.reduce((sum, p) => sum + p[axis] / points.length, 0));
  const angle = p => Math.atan2(p.z - center[1], p.x - center[0]);
  const ring = points.toSorted((a, b) => angle(a) - angle(b));
  return stepSample(ring, stage === 0 ? 3 : 11);
}
function build(out, stage) {
  for (const [groupIndex, group] of layout.samples.entries()) {
    for (const point of select(group, stage)) {
      const seed = groupIndex * 83 + group.stones.indexOf(point) * 53 + 17;
      if (group.kind === 'bifid') lyre(out, point, stage, seed);
      else standard(out, point, group, stage, seed);
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
