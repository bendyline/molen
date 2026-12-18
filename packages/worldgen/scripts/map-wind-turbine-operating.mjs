/** Original generic NREL 5 MW-scale form for the operating utility turbine. */
import './install-deterministic-math.mjs';
import { rotationTrack } from '../../tooling/scripts/operating-structure-glb.mjs';
import { beam, loft, normalFor, radialRing, sphere, torus } from './authored-structure-mesh.mjs';
import { box, profile, quad, tube } from './structure-mesh.mjs';

export const surfaces = {
  paint: { slot: 'wall', graph: 'metal_painted', roughness: 0.84, metallic: 0.13 },
  steel: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.72, metallic: 0.55 },
  device: { slot: 'trim', graph: 'metal_painted', roughness: 0.76, metallic: 0.2 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.98, metallic: 0 },
};
const white = [0.85, 0.865, 0.85],
  edge = [0.64, 0.69, 0.7],
  steel = [0.33, 0.38, 0.41];
const frame = [0.2, 0.28, 0.31],
  housing = [0.39, 0.48, 0.49],
  amber = [0.66, 0.45, 0.22];
const concrete = [0.64, 0.62, 0.55];
const tau = 2 * Math.PI;
const shaftTilt = (5 * Math.PI) / 180;
const precone = (2.5 * Math.PI) / 180;
const shaftSin = Math.sin(shaftTilt);
const shaftCos = Math.cos(shaftTilt);
const coneSin = Math.sin(precone);
const coneCos = Math.cos(precone);

export const apex = [0, 90, 5];
export const towerTop = 87.6;
export const shaftAxis = [0, shaftSin, shaftCos];
export const ratedRpm = 12.1;
export const gearboxRatio = 97;
export const noseSleeveRadius = 1.12;
// Six complete turns also close both planetary stages at the clip boundary.
const turnsPerClip = 6;
export const cycleSeconds = (60 * turnsPerClip) / ratedRpm;
const yawPeak = (1.5 * Math.PI) / 180;
export const sweptBounds = { min: [-64, 0, -13], max: [64, 153, 13] };

const finalGear = { axial: -7.12, sunRadius: 0.66, pinionRadius: (0.66 * 25) / 97 };
const fastAxisX = finalGear.sunRadius + finalGear.pinionRadius;
const planetary = [
  {
    axial: -5.25,
    sunRadius: 0.285,
    width: 0.64,
    input: 'rotor',
    output: 'firstSun',
    inputRatio: 1,
  },
  {
    axial: -6.26,
    sunRadius: 0.225,
    width: 0.56,
    input: 'firstSun',
    output: 'secondSun',
    inputRatio: 5,
  },
];
const planetCenter = (stage, index) => {
  const distance = stage.sunRadius * 2.5;
  const angle = (index * tau) / 3;
  return [distance * Math.cos(angle), distance * Math.sin(angle)];
};

// OpenFAST r-test v5.0.0 (dd5feaa), AeroDyn BlSpn + 1.5 m hub radius, chord and twist.
// Geometry uses the measured thickness fractions in Sandia SAND2013-2569 and an original camber fit.
// The aerodynamic tip row repeats its preceding chord. The last row below caps the modeled skin.
const bladeStations = [
  [1.5, 3.542, 13.308, 1],
  [2.8667, 3.542, 13.308, 1],
  [5.6, 3.854, 13.308, 1],
  [8.3333, 4.167, 13.308, 1],
  [11.75, 4.557, 13.308, 0.405],
  [15.85, 4.652, 11.48, 0.3509],
  [19.95, 4.458, 10.162, 0.3509],
  [24.05, 4.249, 9.011, 0.3],
  [28.15, 4.007, 7.795, 0.25],
  [32.25, 3.748, 6.544, 0.25],
  [36.35, 3.502, 5.361, 0.21],
  [40.45, 3.256, 4.188, 0.21],
  [44.55, 3.01, 3.125, 0.18],
  [48.65, 2.764, 2.319, 0.18],
  [52.75, 2.518, 1.526, 0.18],
  [56.1667, 2.313, 0.863, 0.18],
  [58.9, 2.086, 0.37, 0.18],
  [61.6333, 1.419, 0.106, 0.18],
  [62.63, 0.79, 0.05, 0.18],
  [63, 0.13, 0, 0.16],
];
const bladeLevels = [
  [0, 2, 4, 5, 8, 12, 16, 19],
  [0, 1, 3, 4, 5, 7, 9, 12, 14, 17, 19],
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19],
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19],
];

export const shaftPoint = (u, v, axial) => [
  u,
  apex[1] + v * shaftCos + axial * shaftSin,
  apex[2] - v * shaftSin + axial * shaftCos,
];
const shaftRing = (axial, radius, count) =>
  Array.from({ length: count }, (_, i) => {
    const angle = (i * tau) / count;
    return shaftPoint(radius * Math.cos(angle), radius * Math.sin(angle), axial);
  });
const strut = (out, a, b, width, color = steel) => beam(out, 'steel', a, b, width, width, color);

const thickness = (u) =>
  5 *
  (0.2969 * Math.sqrt(u) -
    0.126 * u -
    0.3516 * u * u +
    0.2843 * u * u * u -
    0.1036 * u * u * u * u);
const fitThickness = 2 * thickness(0.3);
function camber(u) {
  const peak = 0.4;
  const mean = 0.025;
  const run = u <= peak ? peak : 1 - peak;
  const offset = u - peak;
  return mean * (1 - (offset * offset) / (run * run));
}

export function bladePoints(lod, blade) {
  const sides = [8, 14, 28, 44][lod];
  const azimuth = (blade * tau) / 3;
  const azCos = Math.cos(azimuth);
  const azSin = Math.sin(azimuth);
  return bladeLevels[lod].map((index) => {
    const [radius, chord, twist, ratio] = bladeStations[index];
    const angle = (twist * Math.PI) / 180;
    const twistCos = Math.cos(angle);
    const twistSin = Math.sin(angle);
    return Array.from({ length: sides }, (_, i) => {
      const perimeter = (i * tau) / sides;
      const u = (1 - Math.cos(perimeter)) / 2;
      const inboard = ratio === 1;
      // The blade's leading edge points in its clockwise direction of travel.
      const chordwise = ((inboard ? 0.5 : index === 4 ? 0.33 : 0.25) - u) * chord;
      const transverse = inboard
        ? (Math.sin(perimeter) * chord) / 2
        : (camber(u) + ((i < sides / 2 ? 1 : -1) * thickness(u) * ratio) / fitThickness) * chord;
      const x = chordwise * twistCos - transverse * twistSin;
      const z = chordwise * twistSin + transverse * twistCos;
      const radial = radius * coneCos + z * coneSin;
      return shaftPoint(
        x * azCos + radial * azSin,
        -x * azSin + radial * azCos,
        z * coneCos - radius * coneSin,
      );
    }).reverse();
  });
}

function drawFoundation(out, lod) {
  profile(
    out,
    [
      [0, 4.3, 4.3, 'foundation', concrete],
      [0.65, 4.3, 4.3, 'foundation', concrete],
      [0.9, 3.15, 3.15, 'foundation', concrete],
    ],
    [12, 20, 40, 64][lod],
  );
  const sections = [2, 5, 13, 24][lod];
  const sides = [12, 20, 40, 64][lod];
  const tower = [];
  for (let i = 0; i <= sections; i++) {
    const y = 0.9 + (i * (towerTop - 0.9)) / sections;
    const r = 3 - (y / towerTop) * 1.065;
    tower.push(radialRing(y, r, r, sides));
  }
  loft(out, 'paint', tower, white);
  if (lod >= 1) {
    box(out, 'steel', [-0.52, 0.95, 2.94], [0.52, 3.4, 3.04], edge);
    box(out, 'paint', [-0.46, 1.08, 3.045], [0.46, 3.34, 3.075], white);
    for (let i = 0; i < 3; i++) {
      box(
        out,
        'foundation',
        [-0.75, (0.65 * i) / 3, 4.16],
        [0.75, (0.65 * (i + 1)) / 3, 5.15 - 0.31 * i],
        concrete,
      );
    }
  }
  if (lod >= 2) {
    for (const y of [1.15, 21.8, 43.6, 65.4, 86.6])
      torus(out, 'steel', [0, y, 0], 3 - (y / towerTop) * 1.065, 0.037, edge, lod < 3 ? 24 : 48, 6);
    box(out, 'steel', [0.28, 2, 3.08], [0.33, 2.2, 3.14], steel);
  }
}

export const nacelleProfile = [
  [-7.7, 1.61, 1.43, 89.95],
  [-7.2, 2.1, 1.95, 90],
  [-4.5, 2.45, 2.32, 90],
  [1.85, 2.18, 2.05, 90],
  [2.3, 1.5, 1.48, 89.9],
];
function nacelleRings(lod) {
  const sides = [8, 12, 18, 24][lod];
  return nacelleProfile.map(([z, w, h, y]) =>
    Array.from({ length: sides }, (_, i) => {
      const theta = (i * tau) / sides;
      const c = Math.cos(theta),
        s = Math.sin(theta);
      return [
        Math.sign(c) * Math.pow(Math.abs(c), 0.55) * w,
        y + Math.sign(s) * Math.pow(Math.abs(s), 0.55) * h,
        z,
      ];
    }),
  );
}
function drawNacelle(out, lod, inspection) {
  const rings = nacelleRings(lod);
  if (!inspection) loft(out, 'paint', rings, white);
  else {
    // Keep the positive-X and lower shell in a review-only cutaway.
    for (let i = 0; i < rings.length - 1; i++) {
      const a = rings[i],
        b = rings[i + 1];
      for (let k = 0; k < a.length; k++) {
        const j = (k + 1) % a.length;
        const averageY = (a[k][1] + a[j][1]) * 0.5;
        if (averageY > 91 || (a[k][0] + a[j][0] < -0.15 && averageY > 89.4)) continue;
        const face = [a[k], a[j], b[j], b[k]];
        quad(out, 'paint', face, normalFor(...face), white);
      }
    }
  }
  tube(out, 'steel', [0, 87.48, 0], [0, 88.12, 0], 1.99, edge, [10, 16, 24, 40][lod]);
  // Recess the broad nose, then bridge to the hub with a narrow coaxial sleeve.
  const sleeveSides = [8, 12, 18, 30][lod];
  loft(
    out,
    'paint',
    [
      shaftRing(-2.75, noseSleeveRadius, sleeveSides),
      shaftRing(-2.4, noseSleeveRadius, sleeveSides),
      shaftRing(-1.24, 0.74, sleeveSides),
    ],
    white,
  );
  if (lod === 0 || inspection) return;
  box(out, 'device', [-0.95, 92.18, -5.4], [0.95, 92.53, -2.0], edge);
  if (lod === 1) return;
  for (let i = 0; i < (lod < 3 ? 8 : 14); i++) {
    const z = -5.15 + i * (lod < 3 ? 0.38 : 0.215);
    box(out, 'steel', [-0.9, 92.54, z], [0.9, 92.57, z + 0.075], steel);
  }
  for (const x of inspection ? [1.6] : [-1.6, 1.6]) {
    for (const z of [-6.3, -4.2, -2.0]) strut(out, [x, 92.0, z], [x, 93.1, z], 0.055);
    strut(out, [x, 93.1, -6.3], [x, 93.1, -2.0], 0.055);
  }
  const sense = [0, 93.9, -6.2];
  tube(out, 'steel', [0, 92.05, -6.2], sense, 0.055, steel, 8);
  for (let i = 0; i < 3; i++) {
    const angle = (i * tau) / 3;
    const cup = [Math.cos(angle) * 0.32, sense[1], sense[2] + Math.sin(angle) * 0.32];
    strut(out, sense, cup, 0.04);
    sphere(out, 'device', cup, [0.09, 0.065, 0.09], frame, 8, 4);
  }
}

function drawRotor(out, lod, inspection) {
  const sections = [5, 8, 14, 21][lod];
  const sides = [10, 18, 28, 42][lod];
  const spinner = Array.from({ length: sections + 1 }, (_, i) => {
    const angle = (i / sections - 0.5) * Math.PI;
    return shaftRing(0.72 + 1.85 * Math.sin(angle), Math.max(0.065, 1.52 * Math.cos(angle)), sides);
  });
  loft(out, 'paint', spinner, white);
  const shaftBack = lod >= 2 ? -5.05 : -2.38;
  tube(
    out,
    'steel',
    shaftPoint(0, 0, shaftBack),
    shaftPoint(0, 0, 0.6),
    0.58,
    edge,
    [8, 12, 20, 36][lod],
  );
  for (let blade = 0; blade < 3; blade++) {
    const rings = bladePoints(lod, blade);
    loft(out, 'paint', rings, white);
    if (lod >= 1) {
      const angle = (blade * tau) / 3;
      const root = (span) =>
        shaftPoint(span * Math.sin(angle), span * Math.cos(angle), -span * coneSin);
      tube(out, 'steel', root(1.28), root(2.14), 1.53, edge, [0, 10, 18, 24][lod]);
      if (lod === 3 && !inspection) {
        for (let i = 0; i < 16; i++) {
          const a = (i * tau) / 16;
          const u = Math.cos(a) * 1.43;
          const v = Math.sin(a) * 1.43;
          const p = shaftPoint(
            u * Math.cos(angle) + 2.14 * Math.sin(angle),
            -u * Math.sin(angle) + 2.14 * Math.cos(angle),
            v - 2.14 * coneSin,
          );
          sphere(out, 'steel', p, [0.05, 0.05, 0.05], steel, 6, 4);
        }
      }
    }
  }
}

function bearing(out, axial, radius, lod) {
  const center = shaftPoint(0, 0, axial);
  const count = lod < 3 ? 14 : 26;
  tube(
    out,
    'device',
    shaftPoint(0, 0, axial - 0.3),
    shaftPoint(0, 0, axial + 0.3),
    radius,
    housing,
    count,
  );
  tube(
    out,
    'steel',
    shaftPoint(0, 0, axial - 0.35),
    shaftPoint(0, 0, axial + 0.35),
    radius * 0.85,
    edge,
    count,
  );
  for (const x of [-0.7, 0.7])
    box(
      out,
      'device',
      [x - 0.2, 88.2, center[2] - 0.45],
      [x + 0.2, center[1] - 0.3, center[2] + 0.45],
      housing,
    );
}

function gear(out, x, v, axial, radius, width, teeth, color) {
  const rings = [axial - width / 2, axial + width / 2].map((z) =>
    Array.from({ length: teeth * 4 }, (_, i) => {
      const angle = (i * tau) / (teeth * 4);
      const size = radius * (i % 4 === 1 || i % 4 === 2 ? 1 : 0.91);
      return shaftPoint(x + size * Math.cos(angle), v + size * Math.sin(angle), z);
    }),
  );
  loft(out, 'device', rings, color, { cap: false });
  for (const [index, ring] of rings.entries()) {
    const center = shaftPoint(x, v, axial + ((index === 0 ? -1 : 1) * width) / 2);
    const normal = shaftAxis.map((component) => component * (index === 0 ? -1 : 1));
    for (let i = 0; i < ring.length; i++) {
      const points = [center, ring[i], ring[(i + 1) % ring.length]];
      out.addTriangle(
        'device',
        'palette:#ffffff',
        points,
        normal,
        [
          [0, 0],
          [1, 0],
          [0, 1],
        ],
        color,
      );
    }
  }
}

function ringHousing(out, axial, radius, width, count, openSide) {
  const point = (i, r, z) => {
    const a = (i * tau) / count;
    return shaftPoint(Math.cos(a) * r, Math.sin(a) * r, z);
  };
  const front = axial + width / 2;
  const back = axial - width / 2;
  const inner = radius - 0.1;
  for (let i = 0; i < count; i++) {
    const j = i + 1;
    if (openSide && Math.cos(((i + 0.5) * tau) / count) < 0) continue;
    const outerFront = point(i, radius, front),
      outerNext = point(j, radius, front);
    const outerBack = point(i, radius, back),
      backNext = point(j, radius, back);
    const innerFront = point(i, inner, front),
      innerNext = point(j, inner, front);
    const innerBack = point(i, inner, back),
      innerBackNext = point(j, inner, back);
    for (const face of [
      [outerBack, backNext, outerNext, outerFront],
      [innerBackNext, innerBack, innerFront, innerNext],
      [outerFront, outerNext, innerNext, innerFront],
      [backNext, outerBack, innerBack, innerBackNext],
    ])
      quad(out, 'device', face, normalFor(...face), housing);
  }
}

function drawDrive(parts, lod, inspection) {
  const { yaw: out, rotor, fast, firstSun, secondSun } = parts;
  const count = lod < 3 ? 18 : 32;
  for (const x of [-1.16, 1.16]) {
    box(out, 'steel', [x - 0.22, 88.04, -6.39], [x + 0.22, 88.42, 2.45], frame);
    box(out, 'steel', [x - 0.16, 88.41, -6.39], [x + 0.16, 88.5, 2.45], steel);
  }
  for (const z of [1.5, -1.1, -5.6])
    box(out, 'steel', [-1.41, 88.1, z - 0.23], [1.41, 88.38, z + 0.23], frame);
  bearing(out, -3.07, 0.88, lod);
  bearing(out, -4.15, 0.94, lod);
  for (const [stageIndex, stage] of planetary.entries()) {
    const { axial, sunRadius, width, input, output } = stage;
    const radius = 4 * sunRadius + 0.115;
    ringHousing(out, axial, radius, width + 0.16, count, inspection);
    const support = shaftPoint(0, 0, axial);
    box(
      out,
      'device',
      [-0.56, 88.17, support[2] - width / 2],
      [0.56, support[1] - radius + 0.04, support[2] + width / 2],
      housing,
    );
    gear(parts[output], 0, 0, axial, sunRadius, width * 0.66, 16, amber);
    for (let i = 0; i < 3; i++) {
      const [x, v] = planetCenter(stage, i);
      tube(
        parts[input],
        'steel',
        shaftPoint(0, 0, axial + width * 0.43),
        shaftPoint(x, v, axial + width * 0.43),
        0.11,
        steel,
        8,
      );
      tube(
        parts[input],
        'steel',
        shaftPoint(x, v, axial - width * 0.35),
        shaftPoint(x, v, axial + width * 0.43),
        0.1,
        edge,
        8,
      );
      gear(parts[`planet${stageIndex}${i}`], x, v, axial, sunRadius * 1.5, width * 0.64, 24, steel);
    }
  }
  tube(rotor, 'steel', shaftPoint(0, 0, -4.85), shaftPoint(0, 0, -5.16), 0.35, edge, count);
  tube(firstSun, 'steel', shaftPoint(0, 0, -5.26), shaftPoint(0, 0, -6.38), 0.17, edge, count);
  tube(secondSun, 'steel', shaftPoint(0, 0, -6.28), shaftPoint(0, 0, -7.29), 0.14, edge, count);
  gear(secondSun, 0, 0, finalGear.axial, finalGear.sunRadius, 0.29, lod < 3 ? 49 : 97, amber);
  gear(fast, fastAxisX, 0, finalGear.axial, finalGear.pinionRadius, 0.28, lod < 3 ? 13 : 25, amber);
  if (!inspection) {
    ringHousing(out, finalGear.axial, 1.14, 0.52, count, false);
  } else {
    box(out, 'device', [-0.64, 88.37, -2.4], [0.86, 88.63, -1.87], housing);
  }
  tube(
    fast,
    'steel',
    shaftPoint(fastAxisX, 0, -7.0),
    shaftPoint(fastAxisX, 0, -9.5),
    0.134,
    edge,
    count,
  );
  tube(
    fast,
    'steel',
    shaftPoint(fastAxisX, 0, -8.17),
    shaftPoint(fastAxisX, 0, -8.35),
    0.55,
    edge,
    count,
  );
  box(out, 'device', [1.07, 89.0, -3.56], [1.35, 89.58, -3.08], amber);
  tube(
    out,
    'device',
    shaftPoint(fastAxisX, 0, -9.1),
    shaftPoint(fastAxisX, 0, -11.65),
    0.89,
    housing,
    count,
  );
  tube(
    out,
    'steel',
    shaftPoint(fastAxisX, 0, -9.18),
    shaftPoint(fastAxisX, 0, -9.38),
    0.91,
    edge,
    count,
  );
  tube(
    out,
    'steel',
    shaftPoint(fastAxisX, 0, -11.25),
    shaftPoint(fastAxisX, 0, -11.52),
    0.9,
    edge,
    count,
  );
  for (let i = 0; i < (lod < 3 ? 6 : 10); i++) {
    const a = (i * tau) / (lod < 3 ? 6 : 10);
    const x = fastAxisX + Math.cos(a) * 0.88;
    const y = Math.sin(a) * 0.88;
    strut(out, shaftPoint(x, y, -9.4), shaftPoint(x, y, -11.16), 0.084);
  }
  box(out, 'device', [-1.63, 88.42, -6.54], [-0.84, 90.3, -5.71], frame);
}

export function turbineOperatingDefinition(lod, inspection = false) {
  const parts = [
    { key: 'base', name: 'Foundation and tower', origin: [0, 0, 0] },
    { key: 'yaw', name: 'Nacelle yaw', origin: [0, towerTop, 0], parent: 'base' },
    { key: 'rotor', name: 'Rotor and low-speed shaft', origin: apex, parent: 'yaw' },
  ];
  const quarters = turnsPerClip * 4;
  const time = Array.from({ length: quarters + 1 }, (_, i) => (cycleSeconds * i) / quarters);
  const turns = rotationTrack(
    'rotor',
    shaftAxis,
    time,
    time.map((_, i) => (-i * tau) / 4),
  );
  const yaw = rotationTrack(
    'yaw',
    [0, 1, 0],
    time,
    time.map((_, i) => yawPeak * Math.sin((i * tau) / quarters)),
  );
  const tracks = [yaw, turns];
  if (lod >= 2) {
    function spin(key, ratio) {
      const steps = Math.ceil(quarters * Math.abs(ratio));
      const times = Array.from({ length: steps + 1 }, (_, i) => (cycleSeconds * i) / steps);
      return rotationTrack(
        key,
        shaftAxis,
        times,
        times.map((_, i) => (i * tau * turnsPerClip * ratio) / steps),
      );
    }
    for (const [stageIndex, stage] of planetary.entries()) {
      parts.push({
        key: stage.output,
        name: `Planetary stage ${stageIndex + 1} sun`,
        origin: shaftPoint(0, 0, stage.axial),
        parent: 'yaw',
      });
      tracks.push(spin(stage.output, -stage.inputRatio * 5));
      for (let i = 0; i < 3; i++) {
        const [x, v] = planetCenter(stage, i);
        const key = `planet${stageIndex}${i}`;
        parts.push({
          key,
          name: `Planetary stage ${stageIndex + 1} planet ${i + 1}`,
          origin: shaftPoint(x, v, stage.axial),
          parent: stage.input,
        });
        tracks.push(spin(key, (stage.inputRatio * 64) / 24));
      }
    }
    parts.push({
      key: 'fast',
      name: 'High-speed shaft and brake disk',
      origin: shaftPoint(fastAxisX, 0, -7.1),
      parent: 'yaw',
    });
    tracks.push(spin('fast', gearboxRatio));
  }
  return {
    name: 'Three-blade utility wind turbine',
    surfaces,
    parts,
    tracks,
    sweptBounds,
    draw: (parts) => {
      const { base, yaw, rotor } = parts;
      drawFoundation(base, lod);
      drawNacelle(yaw, lod, inspection);
      drawRotor(rotor, lod, inspection);
      if (lod >= 2) drawDrive(parts, lod, inspection);
    },
  };
}
