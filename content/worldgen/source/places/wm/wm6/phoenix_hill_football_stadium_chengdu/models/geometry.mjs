/** Open sunflower-roof football bowl on the Phoenix Hill raised concourse. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  podium: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  bowl: { slot: 'wall', graph: 'concrete_panel', roughness: 0.83, metallic: 0 },
  fascia: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.61, metallic: 0.19 },
  roof: {
    slot: 'roof',
    localRef: 'palette:#769ace',
    name: 'blue ETFE daylight canopy',
    roughness: 0.44,
    metallic: 0.06,
  },
  glazing: {
    slot: 'window',
    localRef: 'palette:#54707c',
    name: 'under-bowl entrance glass',
    roughness: 0.33,
    metallic: 0.14,
  },
  turf: {
    slot: 'foundation',
    localRef: 'palette:#557a42',
    name: 'striped football grass',
    roughness: 0.92,
    metallic: 0,
  },
  seats: {
    slot: 'wall',
    localRef: 'palette:#809494',
    name: 'blue and amber seat tiers',
    roughness: 0.79,
    metallic: 0,
  },
  marks: {
    slot: 'trim',
    localRef: 'palette:#eeeecc',
    name: 'pitch markings',
    roughness: 0.93,
    metallic: 0,
  },
};
const cement = [0.56, 0.56, 0.52];
const light = [0.69, 0.7, 0.68];
const weave = [0.55, 0.59, 0.58];
const dark = [0.31, 0.36, 0.37];
const glass = [0.23, 0.34, 0.39];
const roof = [
  [0.3, 0.48, 0.69],
  [0.35, 0.51, 0.68],
  [0.32, 0.5, 0.67],
];
const seats = [
  [0.75, 0.55, 0.095],
  [0.66, 0.47, 0.1],
  [0.065, 0.19, 0.37],
  [0.08, 0.23, 0.46],
];

function point(a, y, rx, rz, shape = 1) {
  const curve = (v) => Math.sign(v) * Math.pow(Math.abs(v), shape);
  return [rx * curve(Math.cos(a)), y, rz * curve(Math.sin(a))];
}
function ring(y, rx, rz, shape, sides) {
  return Array.from({ length: sides }, (_, i) =>
    point((-2 * Math.PI * i) / sides, y, rx, rz, shape),
  );
}
function face(out, slot, q, color) {
  quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
}
function stadiumBowl(out, detail) {
  const sides = { master: 88, district: 44, skyline: 24 }[detail];
  loft(
    out,
    'podium',
    [
      ring(-3, 142.5, 161, 0.91, sides),
      ring(0.67, 142.5, 161, 0.91, sides),
      ring(7, 136, 153, 0.94, sides),
    ],
    cement,
  );
  loft(out, 'glazing', [ring(7, 82, 104, 0.88, sides), ring(14.5, 87, 109, 0.88, sides)], glass, {
    cap: false,
  });
  loft(out, 'bowl', [ring(14.5, 87, 109, 0.88, sides), ring(32, 97, 117, 0.91, sides)], weave, {
    cap: false,
  });
  const rows = detail === 'master' ? 14 : detail === 'district' ? 7 : 1;
  for (let j = 0; j < rows; j++) {
    const u = j / rows,
      t = (j + 1) / rows;
    const inner = ring(7 + 25 * u, 40 + 55 * u, 55 + 59 * u, 0.53 + 0.32 * u, sides);
    const outer = ring(7 + 25 * t, 40 + 55 * t, 55 + 59 * t, 0.53 + 0.32 * t, sides);
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      const aisle = detail !== 'skyline' && (i * 16) % sides < 16;
      const shade = aisle
        ? cement
        : j === Math.floor(rows * 0.48) && rows > 1
          ? dark
          : seats[(u < 0.48 ? 0 : 2) + ((i + j) % 2)];
      face(out, 'seats', [inner[i], outer[i], outer[k], inner[k]], shade);
    }
  }
  // The upper rows end at the circulation ring under the canopy.
  const cap = ring(41.5, 101, 121, 0.91, sides);
  const last = ring(32, 95, 114, 0.85, sides),
    rim = ring(32, 97, 117, 0.91, sides);
  for (let i = 0; i < sides; i++) {
    const k = (i + 1) % sides;
    face(out, 'bowl', [last[i], rim[i], rim[k], last[k]], cement);
    const upper = [rim[i], rim[k], cap[k], cap[i]];
    face(out, 'bowl', upper, weave);
    face(out, 'bowl', upper.toReversed(), dark);
  }
  if (detail === 'skyline') return;
  const loops = detail === 'master' ? 8 : 3;
  for (let j = 0; j < loops; j++) {
    for (let i = 0; i < sides; i++) {
      const a = (-2 * Math.PI * i) / sides,
        b = (-2 * Math.PI * (i + 1)) / sides;
      const y = (angle) => 17 + (j / (loops - 1)) * 21 + 1.35 * Math.sin(angle * 4 + j * 0.75);
      const p = (angle, dy) =>
        point(
          angle,
          y(angle) + dy,
          88 + (y(angle) - 15) * 0.54,
          109.7 + (y(angle) - 15) * 0.48,
          0.9,
        );
      const tone = (i + j) % 4 < 2 ? light : [0.42, 0.46, 0.47];
      const strip = [p(a, -0.51), p(b, -0.51), p(b, 0.51), p(a, 0.51)];
      face(out, 'fascia', strip, tone);
      face(out, 'fascia', strip.toReversed(), dark);
    }
  }
}

function roofRim(out, detail) {
  const sides = { master: 88, district: 44, skyline: 24 }[detail];
  const bands = detail === 'skyline' ? [0, 0.51, 1] : [0, 0.27, 0.62, 0.85, 1];
  const p = (a, t) => {
    const base = 47 + 6 * Math.cos(2 * a) + 1.3 * Math.sin(a);
    const y = base + (11.7 - 8.8 * t) * Math.sin(t * Math.PI) - 2 * t;
    return point(a, y + 4.1, 101 - 52 * t, 121 - 56 * t, 0.91 - 0.12 * t);
  };
  for (let j = 0; j < bands.length - 1; j++) {
    for (let i = 0; i < sides; i++) {
      const a = (-2 * Math.PI * i) / sides,
        b = (-2 * Math.PI * (i + 1)) / sides;
      if (j === 0) {
        const outer = p(a, 0),
          next = p(b, 0);
        face(
          out,
          'fascia',
          [[outer[0], 41.5, outer[2]], [next[0], 41.5, next[2]], next, outer],
          light,
        );
      }
      face(
        out,
        j === 0 ? 'fascia' : 'roof',
        [p(a, bands[j + 1]), p(a, bands[j]), p(b, bands[j]), p(b, bands[j + 1])],
        j === 0 ? light : roof[i % roof.length],
      );
    }
  }
  if (detail === 'skyline') return;
  const step = detail === 'master' ? 2 : 3;
  for (let i = 0; i < sides; i += step) {
    const a = (-2 * Math.PI * i) / sides;
    beam(out, 'fascia', p(a, 0.26), p(a + 0.12, 1), 0.32, 0.35, light);
  }
}

function pitch(out, detail) {
  const striping = detail === 'skyline' ? 5 : 11;
  for (let i = 0; i < striping; i++) {
    const a = -64 + (i * 128) / striping;
    box(
      out,
      'turf',
      [-39.6, 7.0, a],
      [39.6, 7.16, a + 128 / striping],
      i % 2 ? [0.26, 0.4, 0.21] : [0.28, 0.43, 0.22],
    );
  }
  const line = (a, b, c, d) => box(out, 'marks', [a, 7.159, b], [c, 7.203, d], [0.72, 0.73, 0.65]);
  for (const x of [-34, 33.8]) line(x, -52.5, x + 0.2, 52.5);
  for (const z of [-52.5, -0.1, 52.3]) line(-34, z, 34, z + 0.2);
  if (detail === 'skyline') return;
  for (const sign of [-1, 1]) {
    const low = sign > 0 ? 36 : -52.5,
      high = sign > 0 ? 52.5 : -36;
    for (const x of [-19.8, 19.6]) line(x, low, x + 0.2, high);
    const z = sign * 36;
    line(-19.8, z - 0.1, 19.8, z + 0.1);
  }
  const circleOut = radialRing(7.203, 9.18, 9.18, 28),
    circleIn = radialRing(7.203, 8.99, 8.99, 28);
  for (let i = 0; i < 28; i++) {
    const k = (i + 1) % 28;
    face(out, 'marks', [circleIn[i], circleOut[i], circleOut[k], circleIn[k]], [0.72, 0.73, 0.65]);
  }
}

function build(out, detail) {
  stadiumBowl(out, detail);
  roofRim(out, detail);
  pitch(out, detail);
}
export const buildModel = outward((out) => build(out, 'master'), {
  bowl: true,
  maxTriangles: 16000,
});
export const buildDistrict = outward((out) => build(out, 'district'), {
  bowl: true,
  maxTriangles: 4000,
});
export const buildSkyline = outward((out) => build(out, 'skyline'), {
  bowl: true,
  maxTriangles: 1000,
});
