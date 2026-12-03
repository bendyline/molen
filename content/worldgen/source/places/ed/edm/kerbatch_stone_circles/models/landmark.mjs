import { quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import layout from '../stone-layout.json' with { type: 'json' };

export const surfaces = {
  laterite: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  weathered: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.99 },
};
const earth = [0.363, 0.169, 0.093],
  patina = [0.244, 0.151, 0.095];
const heights = [0.88, 1.04, 0.76, 1.02, 1.16, 1.23, 1.39, 0.95, 1.05];
const widths = [0.64, 0.68, 0.55, 0.61, 0.63, 0.67, 0.74, 0.64, 0.59];
const rand = (i) => ((719 * i + 87 * (i % 43) + 619) % 4133) / 4132;
const tint = (c, s) => c.map((x) => x * s);
const mean = (pts, key) => pts.reduce((v, p) => v + p[key] / pts.length, 0);

function dimensions(point, section, index, key) {
  const row = section.kind === 'ring';
  const symbolSpan = Math.min(8, (point.pixelWidth + point.pixelDepth) * 0.5);
  const scale = 0.74 + 0.058 * symbolSpan;
  const isFallen =
    section.kind === 'scatter' || section.kind === 'framework' || (row && rand(key + 134) < 0.11);
  const isFrontal = section.kind === 'frontal';
  const baseHeight = row
    ? heights[index]
    : isFrontal
      ? 0.92
      : section.kind === 'framework'
        ? 0.42
        : 0.29;
  let height = baseHeight * (0.72 + 0.52 * rand(key + 36));
  if (isFallen) height = Math.min(0.55, height * 0.56);
  let width =
    scale * (row ? widths[index] : isFrontal ? 0.64 : 0.54) * (0.82 + 0.38 * rand(key + 39));
  let depth = width * (0.87 + 0.12 * rand(key + 48));
  if (isFallen) {
    width *= 1.1 + 0.33 * rand(key + 36);
    depth *= 1.21 + 0.54 * rand(key + 44);
  }
  return { height, width, depth, isFallen };
}

function verticalSections(height, stage, seed, fallen) {
  if (!stage)
    return [
      [-0.2, 0.97],
      [height, 0.71],
    ];
  if (stage === 1)
    return [
      [-0.17, 1],
      [height * 0.67, 1 + 0.04 * rand(seed + 31)],
      [height, 0.77],
    ];
  if (stage === 2)
    return [
      [-0.18, 0.96],
      [height * 0.24, 0.99],
      [height * 0.68, 1.02],
      [height * 0.91, 0.91],
      [height, 0.67],
    ];
  const lip = height * (fallen ? 0.83 : 0.83 + 0.09 * rand(seed + 43));
  return [
    [-0.19, 0.95],
    [height * 0.13, 1.01],
    [height * 0.4, 1 + 0.07 * rand(seed + 32)],
    [height * 0.66, 0.96 + 0.05 * rand(seed + 45)],
    [lip, 0.86 + 0.09 * rand(seed + 33)],
    [height, 0.56 + 0.23 * rand(seed + 39)],
  ];
}
function rock(out, point, d, stage, seed) {
  const { x, z, ground } = point,
    { height, width, depth, isFallen } = d;
  const n = stage >= 3 ? (isFallen ? 7 : 8) : stage === 2 ? 7 : 4;
  const sections = verticalSections(height, stage, seed, isFallen);
  const rot = rand(seed + 34) * Math.PI * 2,
    rw = width * 0.5,
    rd = depth * 0.5;
  const lean = (rand(seed + 32) - 0.44) * (isFallen ? 0.16 : height * 0.17),
    yaw = rand(seed + 106) * Math.PI * 2;
  const sn = Math.sin(yaw),
    cs = Math.cos(yaw),
    ro = Math.cos(rot),
    si = Math.sin(rot);
  const indexes = Array.from({ length: n }, (_, i) => i);
  const colors = [
    tint(earth, 0.86 + rand(seed + 17) * 0.45),
    tint(patina, 0.84 + 0.23 * rand(seed + 101)),
  ];
  const slot = rand(seed + 25) > 0.16 ? 'laterite' : 'weathered';
  const plot = (angle, rad, y, i, j) => {
    const curve = rad * (1 + (rand(seed + 47 * i + 29 * j) - 0.5) * (0.17 + 0.029 * stage));
    const u = Math.cos(angle) * rw * curve,
      v = Math.sin(angle) * rd * curve;
    const ly = y < 0 ? 0 : y / height;
    const bump =
      stage >= 2 && j > 0
        ? (rand(seed + 13 * i + 61 * j) - 0.54) *
          height *
          (j === sections.length - 1 ? 0.078 : 0.05)
        : 0;
    return [
      x + u * ro + v * si + lean * ly * cs,
      ground + y + bump,
      z + v * ro - u * si + lean * ly * sn,
    ];
  };
  const panels = sections.map(([y, rad], j) =>
    indexes.map((i) => {
      const angle = (2 * Math.PI * i) / n + (stage >= 2 ? 0.11 * (rand(seed + 27 * i) - 0.47) : 0);
      return plot(angle, rad, y, i, j);
    }),
  );
  for (let j = 0; j < panels.length - 1; j++) {
    const floor = panels[j],
      top = panels[j + 1];
    for (const i of indexes) {
      const k = (i + 1) % n,
        delta = rand(seed + 8 * i + 79 * j);
      const c = tint(colors[slot === 'laterite' ? 0 : 1], 0.82 + 0.245 * delta);
      if (stage >= 3) {
        const lip = panels.length - 2 === j ? 0.07 : 0.035;
        const lift = rand(seed + 14 * i + 36 * j) * lip;
        const mid = [
          (floor[i][0] + floor[k][0] + top[i][0] + top[k][0]) * 0.25 +
            lift * Math.cos(rot + (2 * Math.PI * i) / n),
          (floor[i][1] + floor[k][1] + top[i][1] + top[k][1]) * 0.25,
          (floor[i][2] + floor[k][2] + top[i][2] + top[k][2]) * 0.25 +
            lift * Math.sin(rot + (2 * Math.PI * i) / n),
        ];
        tri(out, slot, floor[k], floor[i], mid, c);
        tri(out, slot, floor[i], top[i], mid, tint(c, 0.92 + 0.14 * delta));
        tri(out, slot, top[i], top[k], mid, tint(c, 0.85 + 0.18 * rand(seed + i + 13 * j)));
        tri(out, slot, top[k], floor[k], mid, c);
      } else if (stage) {
        tri(out, slot, floor[k], floor[i], top[i], c);
        tri(out, slot, floor[k], top[i], top[k], c);
      } else quad4(out, slot, floor[k], floor[i], top[i], top[k], c);
    }
  }
  const crown = panels.at(-1);
  const central = [
    mean(
      crown.map((p) => ({ x: p[0] })),
      'x',
    ),
    ground + height * (1 + (rand(seed + 917) - 0.41) * 0.14),
    mean(
      crown.map((p) => ({ z: p[2] })),
      'z',
    ),
  ];
  for (const i of indexes)
    tri(
      out,
      slot,
      central,
      crown[(i + 1) % n],
      crown[i],
      tint(colors[slot === 'laterite' ? 0 : 1], 0.78 + 0.35 * rand(seed + 7 * i + 83)),
    );
}

function bifidMonolith(out, point, stage) {
  const n = stage >= 2 ? 11 : stage ? 7 : 4;
  const side = layout.transformation.worldFrameAngle,
    u = [Math.cos(side), Math.sin(side)];
  const normal = [-u[1], u[0]];
  const stoneTone = [0.348, 0.157, 0.089],
    joint = [0.608, 0.523, 0.388];
  function loft(profiles) {
    const rings = profiles.map((p, j) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i * 2 * Math.PI) / n;
        const r = stage >= 2 ? 0.94 + 0.15 * rand(91 * i + j * 193) : 1;
        const x = p[1] + p[2] * r * Math.cos(a),
          z = p[3] * r * Math.sin(a);
        const well = stage >= 2 && j === profiles.length - 1 ? 0.045 * (rand(69 * i) - 0.5) : 0;
        return [
          point.x + u[0] * x + normal[0] * z,
          point.ground + p[0] + well,
          point.z + u[1] * x + normal[1] * z,
        ];
      }),
    );
    for (let j = 0; j < rings.length - 1; j++) {
      const lower = rings[j],
        upper = rings[j + 1],
        patch = profiles[j][4];
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % n;
        const c = tint(patch ? joint : stoneTone, 0.85 + 0.25 * rand(21 * i + j * 71 + 24));
        const slot = patch ? 'weathered' : 'laterite';
        tri(out, slot, lower[k], lower[i], upper[i], c);
        tri(out, slot, lower[k], upper[i], upper[k], c);
      }
    }
    const crown = rings.at(-1),
      center = [
        point.x + u[0] * profiles.at(-1)[1],
        point.ground + profiles.at(-1)[0] + 0.014,
        point.z + u[1] * profiles.at(-1)[1],
      ];
    for (let i = 0; i < n; i++)
      tri(
        out,
        'laterite',
        center,
        crown[(i + 1) % n],
        crown[i],
        tint(stoneTone, 0.81 + 0.23 * rand(i * 91 + 41)),
      );
  }
  loft([
    [-0.19, 0, 0.27, 0.23],
    [0.28, 0, 0.259, 0.219],
    [0.43, 0, 0.258, 0.197],
  ]);
  loft([
    [0.3, -0.115, 0.171, 0.18],
    [0.54, -0.191, 0.172, 0.169],
    [1.22, -0.295, 0.181, 0.164],
    [1.63, -0.36, 0.161, 0.149],
  ]);
  const right =
    stage >= 2
      ? [
          [0.31, 0.121, 0.162, 0.168],
          [0.57, 0.17, 0.166, 0.157],
          [0.843, 0.241, 0.154, 0.144, 1],
          [0.899, 0.253, 0.154, 0.151],
          [1.32, 0.319, 0.17, 0.151],
          [1.568, 0.351, 0.151, 0.137],
        ]
      : [
          [0.31, 0.121, 0.162, 0.168],
          [0.89, 0.253, 0.154, 0.151],
          [1.568, 0.351, 0.151, 0.137],
        ];
  loft(right);
}

function selected(section, stage) {
  const points = section.stones;
  if (stage) return points;
  if (section.kind !== 'ring') return points.length > 4 ? [points[0], points.at(-1)] : [points[0]];
  const cx = mean(points, 'x'),
    cz = mean(points, 'z');
  const ring = points.toSorted(
    (a, b) => Math.atan2(a.z - cz, a.x - cx) - Math.atan2(b.z - cz, b.x - cx),
  );
  const count = 5;
  return Array.from({ length: count }, (_, i) => ring[Math.floor((i * ring.length) / count)]);
}
function build(out, stage) {
  for (const [i, sec] of layout.samples.entries()) {
    for (const point of selected(sec, stage)) {
      const key = i * 83 + sec.stones.indexOf(point) * 53 + 17;
      if (sec.kind === 'bifid') bifidMonolith(out, point, stage);
      else rock(out, point, dimensions(point, sec, i, key), stage, key);
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
