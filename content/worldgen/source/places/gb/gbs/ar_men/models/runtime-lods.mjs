/**
 * Ar Men's skyline, district and street levels, from its master's dimensions (buildArMen in
 * lighthouse-final-coastal-models.mjs). Simplification ran the dark lower shaft into the white upper
 * one; here each is a ring of its own. Up close the master itself is light enough.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facadeBlock,
  shell,
} from '../../../../../../../../packages/worldgen/scripts/lighthouse-expansion-models.mjs';
import { strokes } from '../../../../../../../../packages/worldgen/scripts/lighthouse-final-coastal-models.mjs';
import { transformed } from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  band,
  box,
  ellipse,
  glassDrum,
  openBox,
  plate,
  railing,
  ribbon,
  rod,
  shaft,
  sheet,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.9, metallic: 0 },
  granite: { slot: 'trim', graph: 'stone_granite', roughness: 0.88, metallic: 0 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94, metallic: 0 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.86, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.14 },
};

const stone = [0.32, 0.315, 0.26],
  darkStone = [0.18, 0.175, 0.15],
  wash = [0.79, 0.79, 0.73],
  black = [0.065, 0.075, 0.074],
  dark = [0.085, 0.105, 0.11],
  drum = [0.45, 0.43, 0.36],
  batten = [0.69, 0.66, 0.53],
  bars = [0.62, 0.6, 0.49],
  pane = [0.23, 0.31, 0.32],
  solar = [0.07, 0.13, 0.18],
  shelter = [0.49, 0.5, 0.46];
const mix = (a, b, t) => a.map((value, axis) => value + (b[axis] - value) * t);
// The white paint starts at 19.7 m.
const SHAFT = [
  [10.9, 3.58],
  [19.7, 3.1636],
  [31.4, 2.61],
];
const radius = (y) => 3.58 - ((y - 10.9) * 0.97) / 20.5;
const quarters = [0, 1, 2, 3].map((side) => (side * Math.PI) / 2);
const WINDOWS = quarters.flatMap((angle, side) =>
  [12.1, 16, 19.9, 23.8, 27.7].slice(side === 1 ? 1 : 0).map((y) => ({ angle, y })),
);
/** The two shelters: angle, foot, height. */
const SHELTERS = [
  [(3 * Math.PI) / 4, 12.1, 4.7],
  [Math.PI / 2, 11.2, 3.1],
];

const details = [
  { round: 16, belt: 16, rail: { posts: 10, width: 0.18, flat: true }, dome: 3 },
  { round: 48, belt: 40, rail: { posts: 24, width: 0.08, flat: true }, dome: 5, letters: 1 },
  { round: 88, belt: 96, rail: { posts: 48, width: 0.055 }, dome: 8, letters: 3 },
];

/** The irregular strengthening belt round the foot. */
function belt(out, { belt: cuts }) {
  const ring = (y, rx, rz) => (s) => {
    const a = s * Math.PI * 2;
    return [
      Math.sin(a) * rx * (1 + 0.035 * Math.cos(a * 3)),
      y,
      Math.cos(a) * rz * (1 + 0.03 * Math.sin(a * 2)),
    ];
  };
  const rings = [
    ring(0, 6.1, 5.7),
    ring(3.8, 6.1, 5.7),
    ring(6.2, 5.95, 5.6),
    ring(8.8, 5.1, 4.85),
    ring(10.9, 4.38, 4.19),
    ring(11.2, 4.32, 4.12),
  ];
  sheet(out, 'ashlar', cuts, rings, stone, 'out');
  band(out, 'ashlar', cuts, ellipse(3.4, 3.4, 11.2), rings.at(-1), stone, 'up');
}

function tower(out, { round }, level) {
  if (level < 2) {
    for (const [i, color] of [darkStone, wash].entries())
      shaft(out, 'ashlar', [0, 0], round, SHAFT.slice(i, i + 2), color);
    for (const { angle, y } of WINDOWS) {
      // White frames round dark panes; from far off one tone between the two.
      const frame = level ? wash : mix(wash, dark, 0.35);
      plate(out, 'ashlar', angle, radius, [y - 0.08, y + 1.11], 0.68, 0.06, frame);
      if (level)
        plate(out, 'glass', angle, radius, [y + 0.08, y + 0.95], 0.36, 0.12, mix(dark, wash, 0.12));
    }
    return;
  }
  const hole = { trimSlot: 'ashlar', trimColor: wash };
  const holes = WINDOWS.map((at) => ({
    ...hole,
    ...at,
    w: 0.54,
    h: 1.03,
    depth: 0.24,
    grid: true,
  }));
  holes.push({
    ...hole,
    angle: Math.PI / 2,
    y: 11.2,
    w: 0.95,
    h: 1.97,
    depth: 0.32,
    trimColor: stone,
  });
  // As on the master, the courses keep their number of stones all the way up the taper.
  const courses = Object.create(out);
  courses.addQuad = (slot, ref, ps, n, uv, color) => {
    const r = (Math.hypot(ps[0][0], ps[0][2]) + Math.hypot(ps[2][0], ps[2][2])) / 2;
    const scaled = ref === 'metric:uv' ? uv.map(([u, v]) => [(u * 3) / r, v]) : uv;
    out.addQuad(slot, ref, ps, n, scaled, color);
  };
  const color = (y) => (y < 19.7 ? darkStone : wash);
  shell(courses, { profile: SHAFT, holes, slot: 'ashlar', color, segments: round });
}

/** AR-MEN twice round the white shaft, between two thin black lines. */
function name(out, { round, letters }, level) {
  if (!letters) {
    // From kilometers away the letters are a shade on the white.
    for (const start of [-0.82, Math.PI - 0.82])
      for (let i = 0; i < 6; i++) {
        const angle = start + (i * 0.95 + 0.41) / radius(23.3);
        plate(out, 'ashlar', angle, radius, [22.5, 24.2], 0.8, 0.06, mix(wash, black, 0.2));
      }
    return;
  }
  const thick = level === 1 ? 0.08 : 0.07;
  for (const y of [22.42, 24.23]) {
    const at = (rise) => ellipse(radius(y) + 0.03, radius(y) + 0.03, y + rise);
    band(out, 'metal', round, at(0), at(level === 1 ? 0.08 : 0.055), black, 'out');
  }
  const r = radius(23.3) + 0.05,
    w = 0.82;
  for (const start of [-0.82, Math.PI - 0.82])
    for (const [i, letter] of [...'AR-MEN'].entries())
      for (const line of strokes[letter])
        for (let k = 1; k < line.length; k++) {
          const [a, b] = [line[k - 1], line[k]];
          const point = (t) => {
            const [x, y] = [0, 1].map((axis) => a[axis] + (b[axis] - a[axis]) * t);
            const turn = start + (i * 0.95 + x * w) / r;
            return [r * Math.sin(turn), 22.66 + y * 1.38, r * Math.cos(turn)];
          };
          // An upright stroke needs no steps round the curve.
          const steps = a[0] === b[0] ? 1 : letters;
          for (let j = 0; j < steps; j++) {
            const [p, q] = [point(j / steps), point((j + 1) / steps)];
            ribbon(out, 'metal', p, q, thick, black, [p[0] + q[0], 0, p[2] + q[2]]);
          }
        }
}

/** Black gallery with its railing and solar panels, stone watchroom, lantern and ribbed dome. */
function head(out, { round, rail, dome }, level) {
  const ring = (slot, profile, color) => shaft(out, slot, [0, 0], round, profile, color);
  const disc = (slot, y, inner, reach, color, facing = 'up') =>
    band(out, slot, round, ellipse(inner, inner, y), ellipse(reach, reach, y), color, facing);
  const flare = [
    [31.3, 2.615],
    [31.5, 2.73],
    [31.72, 2.98],
    [31.93, 3.05],
  ];
  ring('ashlar', level ? flare : [flare[0], flare[2]], wash);
  ring(
    'metal',
    [
      [31.9, 3.11],
      [32.08, 3.11],
    ],
    black,
  );
  disc('metal', 31.9, 2.9, 3.11, black, 'down');
  disc('metal', 32.08, 1.7, 3.11, black);
  railing(out, 'metal', 32.08, 2.98, 1.02, rail, black);
  for (let k = -3; k <= 3; k++) {
    const side = transformed(out, k * 0.22);
    const [wide, front] = level === 2 ? [0.27, 3.04] : [0.3, 3.1];
    openBox(
      side,
      'glass',
      [-wide, 32.17, front - 0.03],
      [wide, 32.98, front],
      solar,
      '-x +x -y +y',
    );
    if (level < 2) continue;
    for (const x of [-0.285, 0.285])
      box(side, 'metal', [x - 0.015, 32.15, 3.018], [x + 0.015, 33, 3.06], [0.54, 0.56, 0.55]);
    beam(
      side,
      'metal',
      [-0.28, 32.59, 3.057],
      [0.28, 32.59, 3.057],
      0.019,
      0.024,
      [0.45, 0.48, 0.47],
    );
  }
  ring(
    'granite',
    [
      [32.06, 1.76],
      [33.18, 1.76],
    ],
    mix(drum, batten, level === 2 ? 0 : 0.2),
  );
  if (level === 2) {
    for (let k = 0; k < 16; k++) {
      const at = ellipse(1.79, 1.79, 32.08)(k / 16);
      rod(out, 'metal', at, [at[0], 33.19, at[2]], 0.055, batten);
    }
    for (const y of [32.4, 32.83])
      band(
        out,
        'metal',
        round,
        ellipse(1.81, 1.81, y),
        ellipse(1.81, 1.81, y + 0.045),
        batten,
        'out',
      );
  }
  ring(
    'metal',
    [
      [33.16, 1.79],
      [33.27, 1.79],
    ],
    black,
  );
  if (level) disc('metal', 33.27, 1.4, 1.79, black);
  if (level) {
    const glass = { panes: 16, bar: 0.06, hoops: [0, 0.32, 0.67, 1] };
    glassDrum(out, [33.27, 35.17], 1.5, glass, pane, bars);
  } else
    shaft(
      out,
      'glass',
      [0, 0],
      16,
      [
        [33.27, 1.5],
        [35.17, 1.5],
      ],
      mix(pane, bars, 0.2),
    );
  if (level === 2)
    for (let k = 0; k < 16; k++)
      rod(
        out,
        'metal',
        ellipse(1.53, 1.53, 33.29)(k / 16),
        ellipse(1.53, 1.53, 35.15)((k + 1) / 16),
        0.03,
        bars,
      );
  ring(
    'metal',
    [
      [35.12, 1.7],
      [35.27, 1.7],
    ],
    black,
  );
  if (level) disc('metal', 35.12, 1.45, 1.7, black, 'down');
  const arc = Array.from({ length: dome + 1 }, (_, i) => {
    const a = (i * Math.PI) / 2 / (dome + 0.4);
    return [35.25 + 0.98 * Math.sin(a), 1.69 * Math.cos(a)];
  });
  ring('metal', [...arc, [36.24, 0.05]], black);
  if (level === 2)
    for (let k = 0; k < 16; k++)
      for (let i = 1; i < arc.length; i++) {
        const [a, b] = [arc[i - 1], arc[i]].map(([y, r]) =>
          ellipse(r + 0.015, r + 0.015, y)(k / 16),
        );
        rod(out, 'metal', a, b, 0.045, black);
      }
  sphere(
    out,
    'metal',
    [0, 36.38, 0],
    [0.21, 0.2, 0.21],
    black,
    level ? 12 * level : 6,
    level ? 4 + 2 * level : 4,
  );
  rod(out, 'metal', [0, 36.5, 0], [0, 37, 0], level === 2 ? 0.05 : 0.08, black);
}

/** Two small shelters above the belt and the landing steps and ladder under the eastern one. */
function shelters(out, level) {
  for (const [angle, y, h] of SHELTERS) {
    const side = transformed(out, angle);
    if (level === 2) {
      const door = { face: 0, x: 0, y: y + 0.12, w: 0.57, h: 1.74, trim: 0.08 };
      const walls = { cx: 0, cz: 3.44, rx: 0.7, rz: 1.05, y0: y, y1: y + h };
      facadeBlock(side, { ...walls, slot: 'plaster', color: shelter, windows: [door] });
    } else {
      openBox(side, 'plaster', [-0.7, y, 2.6], [0.7, y + h, 4.49], shelter, '+y -z');
      plate(side, 'glass', 0, () => 4.49, [y + 0.12, y + 1.86], 0.57, 0.06, dark);
    }
    box(side, 'concrete', [-0.8, y + h, 2.3], [0.8, y + h + 0.18, 4.61], stone);
  }
  if (!level) return;
  const east = transformed(out, Math.PI / 2);
  for (let i = 0; i < 7; i++) {
    const y = 7.4 + i * 0.53,
      z = 5.56 - i * 0.2;
    openBox(east, 'ashlar', [-1.1, y, z - 0.17], [1.1, y + 0.23, z + 0.17], stone, '-z');
  }
  if (level < 2) return;
  for (const x of [-0.38, 0.38]) rod(east, 'metal', [x, 3.7, 5.9], [x, 11.35, 4.38], 0.066, black);
  for (let y = 3.9; y < 11.35; y += 0.32) {
    const z = 5.9 - ((y - 3.7) * 1.52) / 7.65;
    rod(east, 'metal', [-0.4, y, z], [0.4, y, z], 0.054, black);
  }
}

function build(out, level) {
  const detail = details[level];
  belt(out, detail);
  tower(out, detail, level);
  name(out, detail, level);
  head(out, detail, level);
  shelters(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
