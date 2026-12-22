import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../gorge-plan.json' with { type: 'json' };
import terrain from '../rim-samples.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  basalt: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.94 },
  terrace: { slot: 'trim', graph: 'stone_basalt', roughness: 0.96 },
  flow: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'Falling water',
    roughness: 0.68,
    doubleSided: true,
  },
  foam: { slot: 'trim', localRef: 'palette:#ffffff', name: 'Foam', roughness: 0.82 },
  river: { slot: 'foundation', localRef: 'palette:#ffffff', name: 'Lower river', roughness: 0.55 },
  mist: {
    slot: 'trim',
    localRef: 'palette:#edf3f5',
    name: 'Waterfall spray',
    roughness: 1,
    alphaMode: 'BLEND',
    baseColorFactor: [0.92, 0.96, 0.98, 0.13],
  },
};

const { outline } = controls;
const highStage = 171;
const basalt = rgb('67665a');
const ledge = rgb('787d52');
const crest = rgb('79824b');
const pale = rgb('dbe8e6');
const white = rgb('fff8de');
const spray = rgb('b0c5c1');
const riverTone = rgb('547876');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const bound = (v, a, b) => Math.max(a, Math.min(b, v));
const terrainCrest = terrain.rim.map(({ sampledElevationsM }) =>
  bound(sampledElevationsM[0] - highStage, -2.8, 2.2),
);
const cutProfiles = [
  [
    [0, 0],
    [1, 4],
  ],
  [
    [0, 0],
    [0.18, 1.15],
    [0.58, 2.2],
    [1, 4.5],
  ],
  [
    [0, 0],
    [0.06, 0.1],
    [0.21, 1.2],
    [0.23, 2.0],
    [0.53, 2.48],
    [0.57, 3.45],
    [0.76, 3.9],
    [1, 4.7],
  ],
];

function sheet(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}

function normals(a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const length = Math.hypot(dx, dz);
  return [-dz / length, dx / length];
}

const directions = outline.map((p, i) => normals(p, outline[(i + 1) % outline.length]));
const joints = outline.map((_, i) => {
  const sum = mix(directions[(i + outline.length - 1) % outline.length], directions[i], 0.5);
  const length = Math.hypot(...sum);
  return sum.map((n) => n / Math.max(0.55, length));
});
const rim = outline.map(([x, z], i) => [
  x,
  (terrainCrest[Math.min(terrainCrest.length - 1, i)] + terrainCrest[Math.max(0, i - 1)]) * 0.5,
  z,
]);
function lowWater(x, z) {
  const outlet = bound((-z - 80) * 0.089, 0, 23.5);
  return -76 + outlet - 0.0037 * Math.max(0, x + 110);
}

function mistBank(out, center, along, inward, radius, height, lod) {
  const sides = lod === 3 ? 10 : 7;
  const rim = Array.from({ length: sides }, (_, i) => {
    const phase = (2 * Math.PI * i) / sides;
    const x = Math.cos(phase) * radius;
    const z = Math.sin(phase) * radius * 0.56;
    return [
      center[0] + x * along[0] + z * inward[0],
      center[1] + height * (0.22 + 0.08 * Math.cos(phase * 3)),
      center[2] + x * along[1] + z * inward[1],
    ];
  });
  const top = [
    center[0] + 0.12 * radius * inward[0],
    center[1] + height,
    center[2] + 0.12 * radius * inward[1],
  ];
  for (let i = 0; i < sides; i++) tri(out, 'mist', rim[(i + 1) % sides], rim[i], top, pale);
}

function sector(out, i, lod) {
  const a = rim[i],
    b = rim[i + 1];
  const limit = [Infinity, 38, 19, 9][lod];
  const count = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / limit));
  const ledges = cutProfiles[Math.min(lod, 2)];
  const origin = (t) => mix(a, b, t);
  const point = (t, depth, frac, override) => {
    const [x, top, z] = origin(t);
    const [nx, nz] = mix(joints[i], joints[i + 1], t);
    return [x + nx * depth, override ?? top + (lowWater(x, z) - top) * frac, z + nz * depth];
  };
  for (let k = 0; k < count; k++) {
    const l = k / count,
      r = (k + 1) / count,
      mid = (l + r) * 0.5;
    const [x, , z] = origin(mid);
    const eddy = 0.5 + 0.5 * Math.sin(0.109 * x + 0.049 * z);
    const chute = 0.5 + 0.5 * Math.sin(0.023 * x - 0.043 * z + 0.78 * Math.cos(0.028 * z));
    const majorCrest = bound((z + 204) / 144, 0, 1);
    for (let j = 1; j < ledges.length; j++) {
      const [f0, d0] = ledges[j - 1],
        [f1, d1] = ledges[j];
      const lip =
        j === 1 ? mix(ledge, crest, chute) : j === 3 || j === 5 ? mix(basalt, ledge, eddy) : basalt;
      const bulge = 1.55 * (1 - majorCrest) * (1 - chute);
      sheet(
        out,
        j === 3 || j === 5 ? 'terrace' : 'basalt',
        point(l, d0 + f0 * bulge, f0),
        point(l, d1 + f1 * bulge, f1),
        point(r, d1 + f1 * bulge, f1),
        point(r, d0 + f0 * bulge, f0),
        lip.map((n) => n * (0.86 + 0.16 * eddy)),
      );
    }
    // The horseshoe head flows continuously. The lower rim alternates channels with exposed basalt.
    if (chute < 0.26 && majorCrest < 0.54) continue;
    const gap = (0.038 * Math.pow(1 - chute, 2) * (1 - majorCrest)) / count;
    const start = l + gap * 0.54,
      end = r - gap * 0.46;
    const depth = (t) => 1.15 + t * 9.1 + t * t * 2.6;
    const rows = [1, 3, 6, 9][lod],
      ribbons = [1, 2, 3, 4][lod];
    const ribbon = (u, f) => {
      const t = start + (end - start) * u;
      const [px, py, pz] = origin(t);
      const curl =
        (0.49 * Math.sin(px * 0.21 + pz * 0.16 + f * 3.4) +
          0.52 * Math.sin(px * 0.086 - pz * 0.086 + f * 2.1)) *
        f;
      const grade =
        py + (lowWater(px, pz) - py) * f + Math.sin(px * 0.076 + pz * 0.13) * f * (1 - f) * 1.9;
      return point(t, depth(f) + curl, f, grade);
    };
    for (let j = 0; j < rows; j++)
      for (let c = 0; c < ribbons; c++) {
        const f0 = j / rows,
          f1 = (j + 1) / rows,
          u0 = c / ribbons,
          u1 = (c + 1) / ribbons;
        const [px, , pz] = origin(start + (end - start) * (u0 + u1) * 0.5);
        const streak = 0.5 + 0.5 * Math.sin(j * 0.41 + px * 0.201 + pz * 0.124);
        const whiteness = bound(
          0.41 + 0.28 * majorCrest + 0.21 * streak + 0.13 * Math.pow(f1, 3),
          0,
          1,
        );
        sheet(
          out,
          'flow',
          ribbon(u0, f0),
          ribbon(u0, f1),
          ribbon(u1, f1),
          ribbon(u1, f0),
          mix(spray, white, whiteness),
        );
      }
    if (lod > 0) {
      const foamy = (t, d, lift) => {
        const [x, , z] = origin(t);
        return point(t, depth(1) + d, 1, lowWater(x, z) + lift);
      };
      const reach = 7.6 + 15.6 * eddy;
      const middle = (start + end) / 2;
      sheet(
        out,
        'foam',
        foamy(start, 0, 0.2),
        foamy(start, reach * 0.48, 0.47),
        foamy(end, reach * 0.35, 0.38),
        foamy(end, 0, 0.18),
        pale,
      );
      if (lod > 1) {
        sheet(
          out,
          'foam',
          foamy(start, reach * 0.46, 0.22),
          foamy(middle, reach * 0.76, 0.37),
          foamy(end, reach * 0.52, 0.25),
          foamy(end, reach * 0.31, 0.28),
          mix(spray, riverTone, 0.32),
        );
        if ((i * 13 + k * 7) % 6 === 2 && majorCrest > 0.22) {
          const inward = joints[i];
          mistBank(
            out,
            foamy(middle, 7 + 8 * eddy, 0.31),
            [inward[1], -inward[0]],
            inward,
            16 + 18 * eddy,
            9 + 27 * chute,
            lod,
          );
        }
      }
    }
  }
}

function build(out, lod) {
  const basin = withFootprintCaps({
    ...out,
    addTriangle(slot, ref, points, _normal, uv, color) {
      const p = points.map(([x, , z]) => [x, lowWater(x, z), z]);
      out.addTriangle(slot, ref, p, normalFor(...p), uv, color);
    },
  });
  if (
    !basin.addCap(
      'river',
      'palette:#ffffff',
      outline,
      [],
      () => 0,
      [0, 1, 0],
      ([x, , z]) => [x, z],
      riverTone,
    )
  )
    throw new Error('Unable to build the modeled gorge basin');
  for (let i = 0; i < rim.length - 1; i++) sector(out, i, lod);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['basalt', 'river', 'terrace'], open: ['flow', 'mist'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['basalt', 'river', 'terrace'], open: ['flow', 'mist'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['basalt', 'river', 'terrace'], open: ['flow', 'mist'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['basalt', 'river', 'terrace'], open: ['flow', 'mist'] });
export const buildMaster = buildCloseup;
