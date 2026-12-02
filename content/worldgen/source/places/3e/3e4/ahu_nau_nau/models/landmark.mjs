import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  tuff: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.98 },
  scoria: { slot: 'roof', graph: 'stone_basalt_raw', roughness: 0.98 },
  wall: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  paving: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.98 },
};

const tau = Math.PI * 2;
const volcanicTuff = rgb('8e8067');
const redScoria = rgb('8b4e45');
const dryMasonry = rgb('645e51');
const basaltCourse = rgb('7b7164');
const earthInfill = rgb('575143');
const slabLip = rgb('876357');
const poro = [rgb('857a64'), rgb('675f53'), rgb('a09175'), rgb('736958'), rgb('968775')];
const shade = (tint, factor) => tint.map((value) => value * factor);
const peak = (v, at, spread) => Math.max(0, 1 - Math.abs(v - at) / spread);

const { middle, axis, front, dims, stations, deckCenterGrade, moai } = site;
const P = (u, y, v) => [
  middle[0] + u * axis[0] + v * front[0],
  y,
  middle[1] + u * axis[1] + v * front[1],
];
const bands = [-3, 0, 1.1, 3.65, 7.3, 8.0];
const lerp = (a, b, t) => a + (b - a) * t;
function grade(u, v) {
  const x = (u + 18) / 2;
  const i = Math.max(0, Math.min(stations.length - 2, Math.floor(x)));
  const j = Math.max(0, Math.min(bands.length - 2, bands.findIndex((value) => value > v) - 1));
  const t = (v - bands[j]) / (bands[j + 1] - bands[j]);
  const s = x - i;
  return lerp(
    lerp(stations[i][j + 1], stations[i + 1][j + 1], s),
    lerp(stations[i][j + 2], stations[i + 1][j + 2], s),
    t,
  );
}
const deck = (u) => deckCenterGrade + 1.42 + 0.027 * u;
function height(u, v) {
  if (v <= dims.crownFront) return deck(u);
  const lip = grade(u, dims.shoulder) + 0.43;
  return v <= dims.shoulder
    ? lerp(deck(u), lip, (v - dims.crownFront) / (dims.shoulder - dims.crownFront))
    : lerp(
        lip - 0.23,
        grade(u, dims.apronFront) + 0.085,
        (v - dims.shoulder) / (dims.apronFront - dims.shoulder),
      );
}

function quad(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}

function stage(out, level) {
  const rails = [dims.rear, dims.crownFront, dims.shoulder, dims.shoulder + 0.06, dims.apronFront];
  const baseLeft = [dims.left + 0.6, dims.left, dims.left, dims.left, dims.left + 0.38];
  const baseRight = [
    dims.right - 0.58,
    dims.right,
    dims.right + 0.14,
    dims.right + 0.14,
    dims.right - 0.6,
  ];
  const cuts = [4, 9, 20, 34][level];
  const U = (j, n) => lerp(baseLeft[j], baseRight[j], n / cuts);
  const top = (j, i) => P(U(j, i), height(U(j, i), rails[j]), rails[j]);
  const lower = (j, i) => P(U(j, i), grade(U(j, i), rails[j]) - 0.23, rails[j]);
  for (let i = 0; i < cuts; i++) {
    for (let j = 1; j < rails.length; j++) {
      const tint =
        j === 3
          ? slabLip
          : shade(j === 1 ? dryMasonry : poro[1], 0.97 + 0.05 * Math.sin(i * 1.62 + j));
      quad(out, 'paving', top(j - 1, i), top(j, i), top(j, i + 1), top(j - 1, i + 1), tint);
    }
    quad(out, 'wall', lower(0, i), top(0, i), top(0, i + 1), lower(0, i + 1), earthInfill);
    quad(out, 'wall', lower(4, i), lower(4, i + 1), top(4, i + 1), top(4, i), earthInfill);
  }
  for (let j = 1; j < rails.length; j++) {
    quad(out, 'wall', lower(j - 1, 0), lower(j, 0), top(j, 0), top(j - 1, 0), dryMasonry);
    quad(
      out,
      'wall',
      lower(j - 1, cuts),
      top(j - 1, cuts),
      top(j, cuts),
      lower(j, cuts),
      dryMasonry,
    );
  }
  if (level === 0) return;

  const courses = [0, 2, 3, 4][level];
  const blocks = Math.ceil((dims.right - dims.left) / [0, 2.85, 1.72, 1.12][level]);
  for (let layer = 0; layer < courses; layer++) {
    const boundary = (i) => {
      if (i === 0) return baseLeft[0];
      if (i === blocks) return baseRight[0];
      const w = (baseRight[0] - baseLeft[0]) / blocks;
      return baseLeft[0] + w * (i + 0.24 * Math.sin(layer * 4.28 + i * 2.61));
    };
    for (let i = 0; i < blocks; i++) {
      const a = boundary(i) + 0.013,
        b = boundary(i + 1) - 0.013;
      const stone = (u, f, e) => {
        const floor = grade(u, dims.rear) - 0.18;
        const crown = deck(u) - 0.025;
        const y = lerp(floor, crown, f / courses);
        return P(u, y + 0.045 * Math.sin((u + f * 4.1) * 3.19), dims.rear - e);
      };
      const d = 0.035 + 0.098 * (0.5 + 0.5 * Math.sin(i * 3.72 + layer * 2.95));
      const left = stone(a, layer + 0.038, 0.011),
        right = stone(b, layer + 0.041, 0.011);
      const topL = stone(a + 0.029, layer + 1 - 0.038, 0.019),
        topR = stone(b - 0.027, layer + 1 - 0.041, 0.019);
      const face = [
        stone(a + 0.04, layer + 0.12, d),
        stone(a + 0.058, layer + 0.86, d),
        stone(b - 0.062, layer + 0.89, d),
        stone(b - 0.026, layer + 0.12, d),
      ];
      const tint = shade(
        basaltCourse,
        0.78 + 0.16 * (0.5 + 0.5 * Math.cos(i * 3.39 + layer * 2.72)),
      );
      quad(out, 'wall', ...face, tint);
      quad(out, 'wall', left, topL, face[1], face[0], tint);
      quad(out, 'wall', topL, topR, face[2], face[1], tint);
      quad(out, 'wall', topR, right, face[3], face[2], tint);
      quad(out, 'wall', right, left, face[0], face[3], tint);
    }
  }
  const lipSegments = [0, 18, 29, 43][level];
  for (let i = 0; i < lipSegments; i++) {
    const begin = (n) => lerp(dims.left + 0.08, dims.right + 0.08, n / lipSegments);
    const a = begin(i) + 0.022,
      b = begin(i + 1) - 0.022;
    const z = dims.shoulder + 0.023;
    const H = (u) => height(u, dims.shoulder);
    const tint = shade(slabLip, 0.84 + 0.17 * (0.5 + 0.5 * Math.cos(i * 4.96)));
    quad(
      out,
      'wall',
      P(a, H(a) - 0.236, z),
      P(b, H(b) - 0.235, z),
      P(b, H(b) + 0.028, z),
      P(a, H(a) + 0.028, z),
      tint,
    );
    quad(
      out,
      'wall',
      P(a, H(a) + 0.028, z - 0.19),
      P(a, H(a) + 0.028, z),
      P(b, H(b) + 0.028, z),
      P(b, H(b) + 0.028, z - 0.19),
      tint,
    );
  }
}

function cobbles(out, level) {
  if (level < 2) return;
  const stride = level === 2 ? 0.71 : 0.39;
  const sections = [
    [-2.01, 1.06, 0.84],
    [1.28, 3.51, 0.99],
    [3.91, 7.22, 0.38],
  ];
  let count = 0;
  for (const [start, end, density] of sections) {
    let row = 0;
    for (let v = start + stride / 2; v < end; v += stride, row++) {
      for (
        let u = dims.left + 0.5 + (row % 2) * stride * 0.42;
        u < dims.right - 0.44;
        u += stride
      ) {
        count++;
        const rank = 0.5 + 0.5 * Math.sin(count * 27.884 + v * 77.01);
        if (rank > density) continue;
        const x = u + stride * 0.19 * Math.sin(count * 3.1);
        const z = v + stride * 0.18 * Math.cos(count * 7.2);
        if (
          moai.some(
            ({ platformCenter: [a, b], width }) =>
              Math.abs(a - x) < width * 0.55 && Math.abs(b - z) < width * 0.43,
          )
        )
          continue;
        const y = height(x, z);
        const r = stride * ((start < 3.6 ? 0.46 : 0.37) + 0.091 * Math.sin(count * 14.11));
        const n = level === 2 ? 5 : 7;
        const ring = Array.from({ length: n }, (_, j) => {
          const angle = (-j * tau) / n + count * 0.72;
          const radius = r * (0.89 + 0.12 * Math.sin(j * 3.19 + count));
          return P(x + radius * Math.cos(angle), y - 0.022, z + radius * 0.84 * Math.sin(angle));
        });
        const cap = P(x + r * 0.1 * Math.cos(count), y + r * 0.36, z + r * 0.19 * Math.sin(count));
        const tint = poro[count % poro.length];
        for (let j = 0; j < n; j++) tri(out, 'paving', ring[j], ring[(j + 1) % n], cap, tint);
      }
    }
  }
}

// Each figure differs in height and breadth. The common profile traces the
// visible shoulders, sternum, nose, heavy brow, forehead and flattened crown.
const outlines = [
  [0, 0.186, 0.096, 0.01, 0, 0],
  [0.028, 0.194, 0.107, 0.01, 0, 0],
  [0.114, 0.199, 0.113, 0.012, 0, 0],
  [0.206, 0.215, 0.119, 0.008, 0, 0],
  [0.309, 0.221, 0.115, 0.0, 0, 0],
  [0.397, 0.208, 0.109, -0.008, 0, 0],
  [0.461, 0.182, 0.099, -0.012, 0, 0],
  [0.509, 0.157, 0.093, -0.014, 0, 0],
  [0.561, 0.143, 0.101, 0.014, 0.009, 0],
  [0.596, 0.158, 0.12, 0.026, 0.019, 0],
  [0.641, 0.165, 0.116, 0.02, 0.013, 0],
  [0.679, 0.166, 0.115, 0.02, 0.025, 0],
  [0.71, 0.168, 0.121, 0.019, 0.052, 0],
  [0.74, 0.169, 0.121, 0.016, 0.075, 0.009],
  [0.778, 0.17, 0.118, 0.012, 0.064, 0.028],
  [0.822, 0.17, 0.112, 0.008, 0.04, 0.029],
  [0.856, 0.175, 0.123, 0.008, 0.038, -0.013],
  [0.898, 0.17, 0.129, 0.008, 0.022, -0.006],
  [0.952, 0.159, 0.119, 0.001, 0.004, 0],
  [1, 0.148, 0.114, -0.006, 0, 0],
];
const torso = [
  [0, 0.23, 0.155, 0],
  [0.075, 0.267, 0.183, 0],
  [0.42, 0.297, 0.192, 0],
  [0.751, 0.279, 0.166, -0.01],
  [0.923, 0.229, 0.142, -0.011],
  [1, 0.173, 0.123, -0.014],
];
const uprightStations = [
  [0, 4, 7, 10, 13, 16, 19],
  [0, 2, 4, 6, 7, 9, 11, 13, 15, 16, 18, 19],
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19],
  outlines.map((_, i) => i),
];

function statue(out, record, index, level) {
  const {
    platformCenter: [x, z],
    width,
    height,
    headless,
    topknot,
  } = record;
  const floor = deck(x) - 0.025;
  const sides = [6, 10, 16, 22][level];
  const turn = [0.04, 0.016, -0.007, -0.018, -0.013, 0.035, 0.03][index];
  const R = (u, y, v) =>
    P(
      x + u * Math.cos(turn) + v * Math.sin(turn),
      floor + y,
      z - u * Math.sin(turn) + v * Math.cos(turn),
    );
  const tint = shade(volcanicTuff, 0.84 + 0.16 * (0.5 + 0.5 * Math.sin(index * 2.63)));
  const sample = headless ? torso : uprightStations[level].map((i) => outlines[i]);
  const rings = sample.map(([y, r, d, shift, nose = 0, orbit = 0], j) =>
    Array.from({ length: sides }, (_, i) => {
      const angle = Math.PI / 2 - (i * tau) / sides;
      const u = Math.cos(angle),
        v = Math.sin(angle),
        forward = Math.max(0, v),
        abs = Math.abs(u);
      const lobe = headless ? 0 : 0.018 * peak(v, 0.26, 0.41) * peak(y, 0.72, 0.195);
      const arm = headless ? 0 : 0.026 * peak(y, 0.28, 0.26) * peak(abs, 0.89, 0.29);
      const hand = headless ? 0 : 0.024 * peak(y, 0.14, 0.08) * peak(abs, 0.6, 0.44);
      const lean = 0.018 * Math.pow(y, 1.42) * (index % 2 ? 0.78 : -0.74);
      const mouth = peak(y, 0.639, 0.043) * peak(abs, 0.18, 0.56) * (headless ? 0 : -0.008);
      const face = nose * peak(abs, 0, 0.38) - orbit * peak(abs, 0.46, 0.34) + mouth;
      const chipped = level >= 2 ? 0.0032 * Math.sin(j * 2.52 + i * 6.37 + index * 1.79) : 0;
      const widthScale = width / (headless ? 0.595 : 0.442);
      const depthScale = width / (headless ? 0.56 : 0.47);
      const backCarve =
        level === 3 && index > 2 ? Math.max(0, -v) * peak(y, 0.285 + 0.038 * u, 0.034) * 0.012 : 0;
      return R(
        widthScale * (u * (r + lobe + chipped) + lean),
        height * (y + chipped),
        depthScale * (d * v + shift + forward * (face + hand + arm) + chipped + backCarve),
      );
    }),
  );
  loft(out, 'tuff', rings, tint);
  if (!topknot) return;
  const [mass, capH] = topknot;
  const stoneWidth = mass / 2,
    base = height - 0.085;
  const body = [
    [0, 0.91],
    [0.095, 0.98],
    [0.72, 1],
    [0.93, 0.89],
    [1, 0.82],
  ];
  const knob = index === 1 || index === 3;
  const shape = knob ? [...body, [1.015, 0.36], [1.11, 0.34], [1.23, 0.37], [1.27, 0.31]] : body;
  const caps = shape.map(([e, r], j) =>
    Array.from({ length: sides }, (_, i) => {
      const a = Math.PI / 2 - (i * tau) / sides;
      const chip = level >= 2 ? 0.017 * Math.sin(i * 3.42 + j * 1.37 + index) : 0;
      return R(
        (stoneWidth * r + chip) * Math.cos(a) + 0.066 * Math.sin(index * 3.7),
        base + capH * e + chip,
        (stoneWidth * r + chip) * 0.9 * Math.sin(a) - 0.06,
      );
    }),
  );
  loft(out, 'scoria', caps, shade(redScoria, 0.88 + 0.055 * index));
}

function build(out, level) {
  stage(out, level);
  moai.forEach((m, i) => {
    statue(out, m, i, level);
  });
  cobbles(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
