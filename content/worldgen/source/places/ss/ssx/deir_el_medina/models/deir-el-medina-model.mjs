import {
  extrude,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.99 },
  adobe: { slot: 'wall', graph: 'earth_adobe', roughness: 0.98 },
  sandstone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.95 },
  dressed: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
};

const rubble = rgb('afa38d');
const adobe = rgb('ad997b');
const stone = rgb('c9bda4');
const trim = rgb('cfc2a8');
const paving = rgb('a99d85');
const muted = rgb('98886f');
const shade = (color, factor) => color.map((c, i) => (i === 3 ? c : Math.min(1, c * factor)));
const blend = (a, b, t) => a + (b - a) * t;

function ruinWall(out, wall, index, level) {
  if (wall.minLevel > level) return;
  const f = wallFace(wall.a, wall.b);
  const { length } = f;
  const count = level < 2 ? 1 : Math.min(13, Math.ceil(length / (level === 2 ? 5.6 : 3.05)));
  const wide = wall.width / 2;
  const color = wall.material === 'adobe' ? adobe : rubble;
  const vary = (i) => ((index * 19 + i * 23 + i * i * 11) % 31) / 30;
  function section(i) {
    const u = (length * i) / count;
    const grade = blend(...wall.bases, i / count);
    const irregularity = vary(i);
    const crest = grade + wall.height * (0.81 + irregularity * 0.23);
    const narrower = wide * (0.67 + irregularity * 0.23);
    return {
      f0: f.P(u, grade - 0.52, wide),
      b0: f.P(u, grade - 0.52, -wide),
      f1: f.P(u, crest, narrower),
      b1: f.P(u, crest - (level < 3 ? 0 : 0.085 * irregularity), -narrower),
    };
  }
  let a = section(0);
  if (level > 0) quad4(out, wall.material, a.b0, a.f0, a.f1, a.b1, color);
  for (let i = 1; i <= count; i++) {
    const b = section(i);
    const wallColor = shade(color, 0.91 + 0.14 * vary(i + 1));
    quad4(out, wall.material, a.f0, b.f0, b.f1, a.f1, wallColor);
    quad4(out, wall.material, b.b0, a.b0, a.b1, b.b1, wallColor);
    quad4(out, wall.material, a.f1, b.f1, b.b1, a.b1, shade(color, 1.13 - 0.11 * vary(i)));
    a = b;
  }
  if (level > 0) quad4(out, wall.material, a.f0, a.b0, a.b1, a.f1, color);
}

function templePortal(out, front, doorway, floor, height, level) {
  const { length, P } = front;
  const center = length * 0.5;
  const left = center - doorway.width * 0.5;
  const right = center + doorway.width * 0.5;
  const top = floor + height;
  const openingTop = floor + doorway.height;
  const panelOutline = [
    [0, left, 0.17, left, floor - 0.05, top - 0.48],
    [right, length, right, length - 0.17, floor - 0.05, top - 0.48],
    [left, right, left, right, openingTop, top - 0.48],
  ];
  const inset = (y) => (-0.27 * (y - floor)) / height;
  for (const [a, b, c, d, low, high] of panelOutline) {
    quad4(
      out,
      'sandstone',
      P(a, low, inset(low)),
      P(b, low, inset(low)),
      P(d, high, inset(high)),
      P(c, high, inset(high)),
      stone,
    );
  }
  for (const [a, b] of [
    [left - 0.69, left],
    [right, right + 0.69],
  ]) {
    fbox(out, 'dressed', front, a, b, floor - 0.018, openingTop + 0.08, -0.68, 0.15, trim);
  }
  fbox(
    out,
    'dressed',
    front,
    left - 0.69,
    right + 0.69,
    openingTop,
    openingTop + 0.64,
    -0.67,
    0.22,
    trim,
  );
  fbox(
    out,
    'dressed',
    front,
    left - 0.96,
    right + 0.96,
    openingTop + 0.64,
    openingTop + 0.78,
    -0.59,
    0.34,
    trim,
  );
  fbox(
    out,
    'sandstone',
    front,
    left - 1.16,
    right + 1.16,
    openingTop + 0.78,
    openingTop + 1.09,
    -0.56,
    0.46,
    stone,
  );
  fbox(out, 'dressed', front, -0.15, length + 0.15, top - 0.53, top - 0.4, -0.69, 0.17, trim);
  quad4(
    out,
    'sandstone',
    P(-0.15, top - 0.4, 0.17),
    P(length + 0.15, top - 0.4, 0.17),
    P(length + 0.29, top - 0.13, 0.47),
    P(-0.29, top - 0.13, 0.47),
    stone,
  );
  fbox(out, 'dressed', front, -0.29, length + 0.29, top - 0.13, top + 0.015, -0.68, 0.51, trim);
  fbox(
    out,
    'dressed',
    front,
    center - 1.33,
    center + 1.33,
    floor - 0.58,
    floor - 0.12,
    0,
    0.98,
    paving,
  );
  fbox(
    out,
    'dressed',
    front,
    center - 1.14,
    center + 1.14,
    floor - 0.16,
    floor + 0.015,
    0,
    0.57,
    trim,
  );

  if (level < 2) return;
  // Shallow joints retain the weathered courses in the facade without baking their color.
  for (let row = 0; row < 7; row++) {
    const y = floor + 0.69 + row * 0.745;
    const bays =
      y < openingTop + 1.14
        ? [
            [0.24, left - 0.73],
            [right + 0.73, length - 0.24],
          ]
        : [[0.24, length - 0.24]];
    for (const [a, b] of bays) {
      const d = inset(y) + 0.014;
      quad4(
        out,
        'sandstone',
        P(a, y, d),
        P(b, y, d),
        P(b, y + 0.034, d),
        P(a, y + 0.034, d),
        muted,
      );
      if (level < 3) continue;
      for (let u = a + 0.68 + (row % 3) * 0.38; u < b - 0.48; u += 1.56) {
        quad4(
          out,
          'sandstone',
          P(u, y, d),
          P(u + 0.031, y, d),
          P(u + 0.11, y + 0.7, d - 0.026),
          P(u + 0.076, y + 0.7, d - 0.026),
          muted,
        );
      }
    }
  }
}

function hathorTemple(out, level) {
  const { ring, floor, height, doorway } = site.temple;
  const front = wallFace(ring[0], ring.at(-1));
  const top = floor + height;
  const cap = (slot, y, color) => {
    const atHeight = ([x, z]) => [x, y, z];
    quad4(out, slot, ...[ring[4], ring[3], ring[2], ring[1]].map(atHeight), color);
    quad4(out, slot, ...[ring[0], ring[5], ring[4], ring[1]].map(atHeight), color);
  };
  extrude(out, 'dressed', ring, floor - 2.37, floor, paving, { top: false });
  extrude(out, 'sandstone', ring, top - 0.5, top, stone, { top: false });
  cap('dressed', floor, paving);
  cap('sandstone', top, trim);
  for (let i = 1; i < ring.length; i++) {
    const edge = wallFace(ring[i], ring[i - 1]);
    fbox(out, 'sandstone', edge, 0, edge.length, floor - 0.025, top - 0.46, -0.62, 0, stone);
    if (level >= 2) {
      fbox(out, 'dressed', edge, 0, edge.length, top - 0.52, top - 0.41, -0.36, 0.09, trim);
    }
  }
  const center = front.length * 0.5;
  // The opening leads into a shallow vestibule with a dark inner partition.
  fbox(
    out,
    'sandstone',
    front,
    center - 1.45,
    center + 1.45,
    floor,
    top - 0.5,
    -2.55,
    -2.32,
    muted,
  );
  fbox(
    out,
    'sandstone',
    front,
    center - 1.16,
    center - 0.95,
    floor,
    floor + doorway.height,
    -2.32,
    -0.62,
    muted,
  );
  fbox(
    out,
    'sandstone',
    front,
    center + 0.95,
    center + 1.16,
    floor,
    floor + doorway.height,
    -2.32,
    -0.62,
    muted,
  );
  templePortal(out, front, doorway, floor, height, level);
}

function build(out, level) {
  const walls = [
    ...site.village,
    ...site.lane,
    ...site.roomWalls,
    ...site.temple.enclosureWalls,
    ...site.temple.court,
  ];
  walls.forEach((wall, index) => {
    ruinWall(out, wall, index, level);
  });
  hathorTemple(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
