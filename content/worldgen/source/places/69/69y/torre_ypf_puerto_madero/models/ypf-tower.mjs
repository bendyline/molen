/** Pelli's cityward square and river bow with the elevated winter garden. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import fit from './fit-plan.json' with { type: 'json' };

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.5, metallic: 0.19 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.29, metallic: 0.16 },
  winter: {
    localRef: 'palette:#fffffa',
    slot: 'window',
    roughness: 0.27,
    metallic: 0.11,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.6],
  },
  foliage: { localRef: 'palette:#efffee', slot: 'wall', roughness: 0.91, metallic: 0 },
};

const tau = 2 * Math.PI;
const ref = 'palette:#ffffff';
const city = [0.24, 0.352, 0.409];
const bay = [0.37, 0.54, 0.61];
const silver = [0.66, 0.726, 0.738];
const joint = [0.228, 0.383, 0.427];
const dark = [0.18, 0.267, 0.29];
const roof = [0.53, 0.555, 0.56];
const stone = [0.59, 0.598, 0.567];
const olive = [0.32, 0.43, 0.266];
const oliveGlass = [0.37, 0.49, 0.37];
const tint = (color, amount) => color.map((value) => value * amount);
const rounded = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.78);
const controls = fit.footingControls;
const cross = (x, z, otherX, otherZ) => x * otherZ - z * otherX;

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function perimeter(theta) {
  const x = Math.cos(theta);
  const z = Math.sin(theta);
  for (let i = 0; i < controls.length; i++) {
    const a = controls[i];
    const b = controls[(i + 1) % controls.length];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const divisor = cross(x, z, dx, dz);
    if (Math.abs(divisor) < 1e-8) continue;
    const t = cross(a.x, a.z, x, z) / divisor;
    const radius = cross(a.x, a.z, dx, dz) / divisor;
    if (radius > 0 && t >= -1e-7 && t <= 1 + 1e-7)
      return { radius, ground: a.groundY + t * (b.groundY - a.groundY) };
  }
  throw new Error('The center must remain inside the mapped Torre YPF shell');
}

function section(theta, y, shim = 0) {
  const sin = Math.sin(theta);
  const cos = Math.cos(theta);
  const perimeterPoint = perimeter(theta);
  const top = Math.max(0, (y - 139) / 14);
  const radius = perimeterPoint.radius + shim - 0.9 * top;
  return [radius * cos, y + 7 * top * rounded(sin), radius * sin + 0.6 * top];
}

function envelope(out, segments, floors, tier) {
  const step = -tau / segments;
  const interior = tier !== 'skyline';
  const low = 10.4;
  const high = 153;
  const gardenStart = 109;
  const gardenEnd = 130;
  const breaks = [
    ...Array.from({ length: floors }, (_, i) => low + ((gardenStart - low) * i) / floors),
    gardenStart,
    114.25,
    119.5,
    124.75,
    gardenEnd,
    136,
    142,
    148,
    high,
  ];
  for (let i = 0; i < segments; i++) {
    const a = i * step;
    const b = a + step;
    const citySide = Math.sin((a + b) / 2) < 0.11;
    const garden = Math.sin((a + b) / 2) < -0.75;
    const hue = citySide ? city : bay;
    const face = (slot, start, end, offset, rgb) =>
      panel(
        out,
        slot,
        [
          section(a, start, offset),
          section(b, start, offset),
          section(b, end, offset),
          section(a, end, offset),
        ],
        rgb,
      );
    panel(
      out,
      'glass',
      [
        section(a, perimeter(a).ground + 0.042, -0.18),
        section(b, perimeter(b).ground + 0.042, -0.18),
        section(b, low, -0.18),
        section(a, low, -0.18),
      ],
      dark,
    );
    for (let floor = 0; floor < breaks.length - 1; floor++) {
      const y = breaks[floor];
      const next = breaks[floor + 1];
      const opening = garden && y >= gardenStart && next <= gardenEnd;
      const color = opening
        ? tint(oliveGlass, 0.88 + ((i * 29 + floor * 23) % 9) * 0.033)
        : tint(hue, 0.93 + ((i * 13 + floor * 17) % 9) * 0.018);
      if (opening) {
        face('winter', y, next, 0, color);
      } else {
        const seam = next - (next - y) * (citySide ? 0.17 : 0.09);
        face('glass', y, seam, 0, color);
        face(citySide ? 'glass' : 'frame', seam, next, 0, citySide ? joint : tint(silver, 0.79));
      }
    }
    if (citySide && (i % 2 === 0 || (garden && interior))) {
      const w = 0.0095;
      const rail = (y0, y1) =>
        panel(
          out,
          'frame',
          [
            section(a + w, y0, 0.25),
            section(a - w, y0, 0.25),
            section(a - w, y1, 0.25),
            section(a + w, y1, 0.25),
          ],
          silver,
        );
      if (interior) {
        rail(perimeter(a).ground + 0.08, low);
        for (let floor = 0; floor < breaks.length - 1; floor++)
          rail(breaks[floor], breaks[floor + 1]);
      } else {
        rail(perimeter(a).ground + 0.08, 139);
        rail(139, high);
      }
    }
    if (garden) {
      for (const y of [gardenStart, gardenEnd - 0.55]) face('frame', y, y + 0.55, 0.16, silver);
    }
    const points = [section(a, high), section(b, high), [0, high, 0.6]];
    out.addTriangle(
      'roof',
      ref,
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      roof,
    );
  }
}

function winterGarden(out, tier) {
  if (tier === 'skyline') return;
  box(out, 'stone', [-10.8, 108, -17.06], [10.8, 109, -11.2], stone);
  for (const x of [-5.4, 5]) {
    box(out, 'stone', [x - 1.8, 109, -16.32], [x + 1.8, 109.55, -12.28], stone);
    profile(
      out,
      [
        [109.4, 0.23, 0.23, 'stone', stone],
        [118.48, 0.15, 0.14, 'stone', stone],
      ],
      6,
      [x, -14.1],
    );
    const layers = [
      [116.42, 0.7, 0.55, 'foliage', olive],
      [118.1, 2.12, 1.55, 'foliage', olive],
      [121.7, 2.9, 1.9, 'foliage', tint(olive, 1.1)],
      [125.1, 1.86, 1.15, 'foliage', olive],
      [126.1, 0.46, 0.39, 'foliage', tint(olive, 1.1)],
    ];
    profile(out, layers, tier === 'master' ? 10 : 8, [x, -14.1]);
  }
}

function approachPergola(out, tier) {
  if (tier === 'skyline') return;
  const { outer, pool, supports } = fit.pergola;
  const rim = (loop, y) => loop.map(([x, z]) => [x, y, z]);
  const external = rim(outer, 4.55);
  const internal = rim(pool, 4.55);
  const white = [0.76, 0.77, 0.73];
  tubePath(out, 'frame', external, 0.16, white, 4, true);
  tubePath(out, 'frame', internal, 0.11, white, 4, true);
  for (let i = 0; i < external.length; i += tier === 'master' ? 1 : 3) {
    const [x, y, z] = external[i];
    const distance = ([tx, , tz]) => (x - tx) * (x - tx) + (z - tz) * (z - tz);
    const nearest = internal.reduce((a, b) => (distance(a) < distance(b) ? a : b));
    if (distance(nearest) > 0.25) tube(out, 'frame', [x, y, z], nearest, 0.064, white, 4);
  }
  for (const { x, z, groundY } of supports) {
    profile(
      out,
      [
        [groundY - 0.25, 0.29, 0.29],
        [4.54, 0.23, 0.23, 'stone', stone],
      ],
      tier === 'master' ? 10 : 6,
      [x, z],
    );
  }
}

function tower(out, tier) {
  const footing =
    tier === 'skyline'
      ? fit.authoredBoundary.map(([x, z]) =>
          controls.find((point) => point.x === x && point.z === z),
        )
      : controls;
  for (let i = 0; i < footing.length; i++) {
    const a = footing[i];
    const b = footing[(i + 1) % footing.length];
    const upperA = [a.x, a.groundY + 0.08, a.z];
    const upperB = [b.x, b.groundY + 0.08, b.z];
    panel(
      out,
      'stone',
      [[a.x, a.groundY - 0.4, a.z], upperA, upperB, [b.x, b.groundY - 0.4, b.z]],
      stone,
    );
    const floor = [[0, 0.08, 0], upperB, upperA];
    out.addTriangle(
      'stone',
      ref,
      floor,
      normalFor(...floor),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      stone,
    );
  }
  const panels = tier === 'master' ? 48 : tier === 'district' ? 28 : 16;
  const floors = tier === 'master' ? 24 : tier === 'district' ? 13 : 5;
  envelope(out, panels, floors, tier);
  winterGarden(out, tier);
  approachPergola(out, tier);
}

export const buildMaster = (out) => tower(out, 'master');
export const buildDistrict = (out) => tower(out, 'district');
export const buildSkyline = (out) => tower(out, 'skyline');
