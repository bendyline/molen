// Author the airside models: jet bridges in telescoping parts, the control tower, floodlight
// masts, windsocks and the vehicles that serve an aircraft on its stand. Each is a box landmark
// (`builtin:airside.<name>`) placed by worldgen-earth's airside-kit.ts.
//
//   node packages/worldgen/scripts/generate-airside-models.mjs   (then generate-landmark-index.mjs)
//
// Meters, +Y up, base at y = 0, front +Z. White parts take a placement's tint; everything else
// keeps its color. Tier 0 is near, 1 medium, 2 distant: a distant model is its few largest shapes.
// Dimensions are of the common type of each: a two-tunnel apron-drive bridge, a conventional
// pushback tractor, a 20 m³ refueller. Nothing here copies a maker's model.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { biomeFormat } from '../../../scripts/biome-format.mjs';

const content = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../../content/worldgen/source',
);

const WHITE = '#ffffff';
const GLASS = '#26343f';
const STEEL = '#aeb4b8';
const GREY = '#7d8387';
const DARK = '#33373b';
const TYRE = '#1b1c1e';
const RUBBER = '#26282b';
const CONCRETE = '#c9c6be';
const YELLOW = '#e6b422';
const RED = '#c8362e';
const LAMP = '#fff3d6';

const r = (n) => Math.round(n * 1000) / 1000;
const part = (center, size, color, more = {}) => ({
  center: center.map(r),
  size: size.map(r),
  color,
  ...(more.yaw ? { yaw: r(more.yaw) } : {}),
  ...(more.pitch ? { pitch: Math.round(more.pitch * 1e5) / 1e5 } : {}),
  ...(more.sides ? { sides: more.sides } : {}),
  ...(more.axis ? { axis: more.axis } : {}),
  ...(more.top !== undefined ? { top: more.top } : {}),
  ...(more.tiers ? { tiers: more.tiers } : {}),
  ...(more.light ? { light: more.light } : {}),
});
/** A box given by its low corner's x, y, z and its high one's. */
const span = (x0, y0, z0, x1, y1, z1, color, more) =>
  part([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], color, more);
const NEAR = { tiers: [0] };
const MID = { tiers: [0, 1] };
const FAR = { tiers: [2] };
const wheel = (x, z, radius, width = 0.3, more = MID) =>
  part([x, radius, z], [width, radius * 2, radius * 2], TYRE, { sides: 10, axis: 'x', ...more });
const wheels = (half, zs, radius, width) =>
  zs.flatMap((z) => [wheel(-half, z, radius, width), wheel(half, z, radius, width)]);
const beacon = (x, y, z) => part([x, y, z], [0.16, 0.18, 0.16], '#f0932b', { sides: 8, ...NEAR });

const models = {};
const model = (name, title, parts) => {
  models[name] = { title, parts: parts.flat(Infinity) };
};

// ---------------------------------------------------------------- jet bridges
const FLOOR = 4.4; // a gate room's floor over the apron
const DOOR = 3.45; // a narrowbody's sill, where the cab stands
const HIGH_DOOR = 4.85; // a twin-aisle's

/** A tunnel of a bridge from z0 to z1, its floor at y0 and y1 there. */
function tunnel(z0, z1, y0, y1, width, height, { ribs = true, glass = true } = {}) {
  const length = Math.hypot(z1 - z0, y1 - y0);
  const pitch = Math.atan2(y1 - y0, z1 - z0);
  const at = (along, up) => {
    const t = along / length;
    return [
      0,
      y0 + (y1 - y0) * t + up * Math.cos(pitch),
      z0 + (z1 - z0) * t - up * Math.sin(pitch),
    ];
  };
  const parts = [
    part(at(length / 2, height / 2), [width, height, length], WHITE, { pitch, ...MID }),
    part(at(length / 2, -0.16), [width + 0.24, 0.32, length], GREY, { pitch, ...MID }),
    part(at(length / 2, height + 0.05), [width + 0.18, 0.14, length + 0.1], STEEL, {
      pitch,
      ...MID,
    }),
  ];
  if (glass)
    parts.push(
      part(at(length / 2, height * 0.6), [width + 0.06, height * 0.36, length - 0.7], GLASS, {
        pitch,
        ...MID,
      }),
    );
  if (ribs)
    for (let along = 1.4; along < length - 0.4; along += 1.9)
      parts.push(
        part(at(along, height * 0.52), [width + 0.13, height * 0.94, 0.12], STEEL, {
          pitch,
          ...NEAR,
        }),
      );
  return parts;
}

model('jetway_link', 'Jet bridge, fixed walkway', [
  tunnel(0, 10, FLOOR, FLOOR, 3.1, 2.9),
  span(-1.35, 0, 4.7, -0.95, FLOOR - 0.3, 5.1, STEEL, MID),
  span(0.95, 0, 4.7, 1.35, FLOOR - 0.3, 5.1, STEEL, MID),
  span(-1.5, FLOOR - 0.62, 4.65, 1.5, FLOOR - 0.3, 5.15, GREY, MID),
  span(-1.55, FLOOR - 0.3, 0, 1.55, FLOOR + 2.9, 10, WHITE, FAR),
  span(-0.4, 0, 4.7, 0.4, FLOOR - 0.3, 5.1, STEEL, FAR),
]);

model('jetway_rotunda', 'Jet bridge, rotunda', [
  part([0, FLOOR + 1.4, 0], [4.3, 3.4, 4.3], WHITE, { sides: 12 }),
  part([0, FLOOR + 1.55, 0], [4.36, 1, 4.36], GLASS, { sides: 12, ...NEAR }),
  part([0, FLOOR + 3.3, 0], [4.7, 0.5, 4.7], STEEL, { sides: 12, top: 0.55, ...MID }),
  part([0, FLOOR - 0.5, 0], [3.4, 0.45, 3.4], GREY, { sides: 12, ...MID }),
  part([0, (FLOOR - 0.7) / 2, 0], [1.05, FLOOR - 0.7, 1.05], STEEL, { sides: 12 }),
  part([0, 0.2, 0], [2.4, 0.4, 2.4], CONCRETE, { sides: 8, ...MID }),
]);

// Two telescoping tunnels: the one at the rotunda is the narrower, and slides inside the other.
// `_high` reaches a twin-aisle's door, over the gate room's floor rather than under it.
for (const [suffix, sill] of [
  ['', DOOR],
  ['_high', HIGH_DOOR],
])
  for (const [name, length] of [
    ['jetway_tunnel_short', 13],
    ['jetway_tunnel', 21],
    ['jetway_tunnel_long', 33],
  ]) {
    const mid = length * 0.46;
    const y = (z) => FLOOR + ((sill - FLOOR) * z) / length;
    const pitch = Math.atan2(sill - FLOOR, length);
    model(`${name}${suffix}`, 'Jet bridge, telescoping tunnel', [
      tunnel(1.4, mid + 1.2, y(1.4), y(mid + 1.2), 2.7, 2.6),
      tunnel(mid, length, y(mid), y(length), 3.15, 2.95),
      // Conduit and the drive's cable tray along one side.
      part([1.72, y(length / 2) + 0.1, length / 2], [0.16, 0.24, length - 2], DARK, {
        pitch,
        ...NEAR,
      }),
      part([0, y(length / 2) + 1.4, length / 2 + 0.7], [3.1, 3.1, length - 1.4], WHITE, {
        pitch,
        ...FAR,
      }),
    ]);
  }

// The lift columns and the driven wheels under the outer tunnel, at its own place along it.
model('jetway_bogie', 'Jet bridge, lift columns and wheels', [
  span(-2.25, 0.85, -0.3, -1.75, 7.3, 0.3, STEEL, MID),
  span(1.75, 0.85, -0.3, 2.25, 7.3, 0.3, STEEL, MID),
  span(-2.05, 1.2, -0.16, -1.95, 3.1, 0.16, DARK, NEAR),
  span(1.95, 1.2, -0.16, 2.05, 3.1, 0.16, DARK, NEAR),
  span(-2.3, 2.95, -0.4, 2.3, 3.4, 0.4, GREY, MID),
  span(-1.9, 0.72, -0.35, 1.9, 1.12, 0.35, YELLOW, MID),
  span(-0.55, 0.45, -0.6, 0.55, 1, 0.6, DARK, MID),
  wheel(-0.85, 0, 0.55, 0.42),
  wheel(0.85, 0, 0.55, 0.42),
  span(-0.3, 0, -0.3, 0.3, 3.2, 0.3, STEEL, FAR),
]);

// The cab turns to lie square to the aircraft; its bellows close on the fuselage at z = 2.2.
for (const [suffix, sill] of [
  ['', DOOR],
  ['_high', HIGH_DOOR],
])
  model(`jetway_cab${suffix}`, 'Jet bridge, cab', [
    span(-1.95, sill - 0.35, -1.9, 1.95, sill, 1.7, GREY, MID),
    span(-1.9, sill, -1.9, 1.9, sill + 2.95, 1.35, WHITE, MID),
    span(-1.96, sill + 1.05, -1.2, 1.96, sill + 2.1, 1.0, GLASS, MID),
    span(-1.95, sill + 2.95, -2, 1.95, sill + 3.15, 1.9, STEEL, MID),
    // Bellows: three dark folds, each a little wider.
    span(-1.72, sill - 0.1, 1.35, 1.72, sill + 2.75, 1.65, RUBBER, MID),
    span(-1.85, sill - 0.05, 1.65, 1.85, sill + 2.85, 1.95, DARK, MID),
    span(-1.72, sill - 0.02, 1.95, 1.72, sill + 2.7, 2.25, RUBBER, MID),
    // The service stair the ground crew climbs, down the outer side.
    span(1.95, sill - 0.12, -1.9, 2.95, sill, -0.8, STEEL, MID),
    part([2.45, sill / 2, -1.9 - sill * 0.48], [0.85, 0.16, sill * 1.37], STEEL, {
      pitch: Math.atan2(1, 0.94),
      ...MID,
    }),
    part([2.02, sill / 2 + 0.95, -1.9 - sill * 0.48], [0.05, 0.06, sill * 1.37], YELLOW, {
      pitch: Math.atan2(1, 0.94),
      ...NEAR,
    }),
    part([2.88, sill / 2 + 0.95, -1.9 - sill * 0.48], [0.05, 0.06, sill * 1.37], YELLOW, {
      pitch: Math.atan2(1, 0.94),
      ...NEAR,
    }),
    span(2.88, sill + 0.95, -1.9, 2.94, sill + 1.02, -0.8, YELLOW, NEAR),
    span(-1.9, sill - 0.35, -1.9, 1.9, sill + 3.1, 2.2, WHITE, FAR),
  ]);

// ---------------------------------------------------------------- tower, masts, windsock
model('tower_shaft', 'Control tower shaft', [
  // Thirty meters as drawn; a placement stretches it to the tower's height.
  part([0, 15, 0], [7, 30, 7], CONCRETE, { sides: 8, top: 0.86 }),
  span(-0.7, 2.6, 2.6, 0.7, 28, 3.42, GLASS, { tiers: [0, 1] }),
  part([0, 0.05, 0], [8.2, 0.9, 8.2], GREY, { sides: 8, ...MID }),
]);
model('tower_cab', 'Control tower cab', [
  part([0, 1.2, 0], [6, 2.4, 6], CONCRETE, { sides: 8, top: 1.62 }),
  part([0, 2.6, 0], [10.2, 0.4, 10.2], GREY, { sides: 8 }),
  part([0, 3.45, 0], [8.2, 1.3, 8.2], WHITE, { sides: 8 }),
  // Glass that leans out over the field.
  part([0, 5.6, 0], [8.3, 3, 8.3], GLASS, { sides: 8, top: 1.13 }),
  part([0, 7.35, 0], [10.4, 0.5, 10.4], WHITE, { sides: 8 }),
  part([0, 7.75, 0], [8.4, 0.3, 8.4], GREY, { sides: 8, ...MID }),
  part([0, 3.75, 0], [10.1, 0.07, 10.1], STEEL, { sides: 8, ...NEAR }),
  part([0, 3.3, 0], [10.1, 0.05, 10.1], STEEL, { sides: 8, ...NEAR }),
  Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    return part([Math.cos(a) * 4.72, 5.6, Math.sin(a) * 4.72], [0.14, 3.02, 0.14], WHITE, {
      yaw: -a,
      ...NEAR,
    });
  }),
  span(-0.09, 7.9, -0.09, 0.09, 12.2, 0.09, STEEL, MID),
  span(1.7, 7.9, 0.9, 1.8, 10.6, 1, STEEL, NEAR),
  span(-1.9, 7.9, -1.4, -1.8, 10.2, -1.3, STEEL, NEAR),
  part([-1.2, 8.5, 1.4], [1.5, 1.2, 1.5], WHITE, { sides: 10, ...MID }),
  part([0, 12.35, 0], [0.4, 0.4, 0.4], RED, { sides: 8, light: { kind: 'lamp', aim: 'around' } }),
]);
model('mast', 'Apron floodlight mast', [
  part([0, 12.4, 0], [0.62, 24.8, 0.62], STEEL, { sides: 8, top: 0.45, tiers: [0, 1] }),
  part([0, 0.4, 0], [1.3, 0.8, 1.3], CONCRETE, { sides: 8, ...MID }),
  part([0, 24.4, 0], [3.4, 0.22, 3.4], GREY, { sides: 8 }),
  Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return part([Math.sin(a) * 1.65, 24.05, Math.cos(a) * 1.65], [0.6, 0.42, 0.3], DARK, {
      yaw: a,
      ...NEAR,
    });
  }),
  part([0, 24.02, 0], [2.6, 0.12, 2.6], LAMP, { sides: 8, light: { kind: 'lamp' } }),
  span(-0.2, 0, -0.2, 0.2, 24.4, 0.2, STEEL, FAR),
]);
model('windsock', 'Windsock', [
  part([0, 3.1, 0], [0.14, 6.2, 0.14], WHITE, { sides: 6 }),
  part([0, 0.1, 0], [1, 0.2, 1], CONCRETE, { sides: 8, ...MID }),
  [0, 1, 2, 3, 4].map((i) => {
    const wide = 0.86 - i * 0.12;
    return part(
      [0, 5.95 - i * 0.07, 0.42 + i * 0.66],
      [wide, wide, 0.66],
      i % 2 ? WHITE : '#f0641e',
      {
        sides: 8,
        axis: 'z',
        top: 1 - 0.12 / wide,
      },
    );
  }),
]);

// ---------------------------------------------------------------- vehicles and equipment
const cab = (x0, y0, z0, x1, y1, z1, color = WHITE) => [
  span(x0, y0, z0, x1, y1, z1, color, MID),
  span(x0 - 0.02, y0 + (y1 - y0) * 0.42, z0 + 0.14, x1 + 0.02, y1 - 0.16, z1 - 0.14, GLASS, MID),
  span(x0 + 0.12, y0 + (y1 - y0) * 0.42, z1 - 0.1, x1 - 0.12, y1 - 0.14, z1 + 0.02, GLASS, MID),
];

model('tug', 'Pushback tractor', [
  span(-1.35, 0.45, -3.4, 1.35, 1.35, 3.4, WHITE),
  span(-1.36, 0.42, -3.42, 1.36, 0.66, 3.42, DARK, MID),
  cab(-0.95, 1.35, 1.4, 0.95, 2.3, 3.1),
  cab(-0.95, 1.35, -3.1, 0.95, 2.1, -1.8),
  wheels(1.2, [-2.2, 2.2], 0.62, 0.42),
  span(-0.16, 0.5, 3.4, 0.16, 0.66, 6.6, YELLOW, MID),
  beacon(0, 2.4, 2.4),
]);
model('baggage_tractor', 'Baggage tractor', [
  span(-0.72, 0.35, -1.5, 0.72, 1.0, 1.6, WHITE),
  span(-0.74, 0.33, -1.52, 0.74, 0.5, 1.62, DARK, MID),
  span(-0.7, 1.0, -0.65, 0.7, 1.98, -0.55, GLASS, MID),
  span(-0.74, 1.94, -1.1, 0.74, 2.05, 0.75, WHITE),
  span(-0.7, 1.0, 0.58, 0.7, 1.95, 0.66, GLASS, MID),
  span(-0.5, 0.95, -0.5, 0.5, 1.25, 0.1, DARK, NEAR),
  wheels(0.66, [-0.95, 1.05], 0.34, 0.24),
  beacon(0, 2.14, -0.4),
]);
const bags = ['#2f3b4c', '#6b3a34', '#3e4a3c', '#1f2022', '#7a6a4d', '#4d5a6b'];
model('baggage_cart', 'Baggage cart', [
  span(-0.78, 0.42, -1.55, 0.78, 0.56, 1.55, GREY),
  span(-0.8, 2.02, -1.6, 0.8, 2.1, 1.6, WHITE),
  [-0.76, 0.7].flatMap((x) =>
    [-1.55, -0.03, 1.49].map((z) => span(x, 0.56, z, x + 0.06, 2.02, z + 0.06, STEEL, MID)),
  ),
  span(-0.76, 0.56, -1.55, 0.76, 1.95, -1.5, WHITE, MID),
  span(-0.76, 0.56, 1.5, 0.76, 1.95, 1.55, WHITE, MID),
  bags.map((color, i) =>
    span(
      -0.66 + (i % 2) * 0.68,
      0.56,
      -1.4 + Math.floor(i / 2) * 0.96,
      -0.06 + (i % 2) * 0.68,
      1.02 + ((i * 7) % 5) * 0.16,
      -0.56 + Math.floor(i / 2) * 0.96,
      color,
      MID,
    ),
  ),
  span(-0.05, 0.38, 1.55, 0.05, 0.46, 2.35, DARK, NEAR),
  wheels(0.66, [-1.05, 1.05], 0.24, 0.16),
]);
model('belt_loader', 'Belt loader', [
  span(-0.95, 0.4, -3.4, 0.95, 0.95, 2.9, WHITE),
  span(-0.97, 0.38, -3.42, 0.97, 0.55, 2.92, DARK, MID),
  // The belt runs up over the front to the hold's sill.
  part([0.28, 1.75, 0.35], [0.86, 0.22, 7.8], WHITE, { pitch: 0.235 }),
  part([0.28, 1.9, 0.35], [0.64, 0.1, 7.7], RUBBER, { pitch: 0.235, ...MID }),
  part([0.74, 2.2, 0.35], [0.04, 0.05, 7.6], YELLOW, { pitch: 0.235, ...NEAR }),
  span(-0.9, 0.95, -0.2, -0.3, 1.35, 1.1, DARK, MID),
  span(-0.05, 0.9, 1.5, 0.05, 1.9, 1.7, STEEL, NEAR),
  wheels(0.88, [-2.2, 2.0], 0.36, 0.26),
]);
model('cargo_loader', 'Container loader', [
  span(-1.6, 0.35, -4.4, 1.6, 0.8, 4.4, DARK, MID),
  // Bridge platform at the hold's sill, main platform behind it, lower.
  span(-1.65, 2.5, 1.4, 1.65, 2.85, 4.6, WHITE),
  span(-1.65, 1.05, -4.5, 1.65, 1.4, 1.2, WHITE),
  part([-1.35, 1.6, 2.9], [0.16, 0.16, 3.2], STEEL, { pitch: 0.62, ...MID }),
  part([1.35, 1.6, 2.9], [0.16, 0.16, 3.2], STEEL, { pitch: 0.62, ...MID }),
  part([-1.35, 1.6, 2.9], [0.16, 0.16, 3.2], STEEL, { pitch: -0.62, ...NEAR }),
  part([1.35, 1.6, 2.9], [0.16, 0.16, 3.2], STEEL, { pitch: -0.62, ...NEAR }),
  span(-1.4, 1.42, -3.9, 1.4, 3.02, -2.3, STEEL, MID),
  cab(-2.35, 2.5, 2.4, -1.65, 4.3, 3.6),
  span(1.6, 2.85, 1.4, 1.66, 3.75, 4.6, YELLOW, NEAR),
  wheels(1.45, [-3.4, -2.4, 3.2], 0.42, 0.34),
  span(-1.6, 0.35, 1.4, 1.6, 2.6, 4.6, DARK, FAR),
]);
model('uld_dolly', 'Container dolly', [
  span(-1.15, 0.4, -1.75, 1.15, 0.52, 1.75, GREY),
  // A lower-deck container: straight on one side, its foot cut away on the other.
  span(-1.0, 0.52, -0.78, 1.0, 2.12, 0.78, WHITE),
  part([-1.12, 1.5, 0], [0.36, 1.24, 1.56], WHITE, MID),
  span(-0.92, 0.7, 0.77, 0.92, 1.98, 0.81, STEEL, NEAR),
  span(-0.92, 0.7, -0.81, 0.92, 1.98, -0.77, STEEL, NEAR),
  span(-0.05, 0.36, 1.75, 0.05, 0.44, 2.6, DARK, NEAR),
  wheels(0.95, [-1.2, 1.2], 0.22, 0.18),
]);
model('fuel_truck', 'Aircraft refueller', [
  span(-1.15, 0.55, -4.6, 1.15, 0.85, 4.3, DARK, MID),
  cab(-1.2, 0.75, 2.3, 1.2, 2.75, 4.4),
  part([0, 1.95, -1.3], [2.4, 2.1, 6.4], WHITE, { sides: 12, axis: 'z' }),
  part([0, 1.95, -4.52], [2.2, 1.9, 0.12], STEEL, { sides: 12, axis: 'z', ...NEAR }),
  span(-0.4, 2.95, -4.2, 0.4, 3.08, 1.5, STEEL, NEAR),
  span(-1.22, 1.7, -3.6, 1.22, 2.05, 1.0, RED, MID),
  span(-1.22, 0.6, -2.2, -1.0, 1.4, -0.8, STEEL, NEAR),
  span(1.0, 0.6, -2.2, 1.22, 1.4, -0.8, STEEL, NEAR),
  wheels(1.05, [-3.5, -2.3, 3.2], 0.5, 0.36),
  beacon(0, 2.86, 3.6),
]);
model('hydrant_truck', 'Hydrant dispenser', [
  span(-1.05, 0.5, -3.1, 1.05, 0.8, 3.0, DARK, MID),
  cab(-1.05, 0.7, 1.2, 1.05, 2.35, 3.0),
  span(-1.0, 0.8, -1.4, 1.0, 1.9, 0.8, WHITE),
  part([0, 1.25, -2.2], [1.7, 0.9, 0.9], DARK, { sides: 12, axis: 'x', ...MID }),
  span(-0.95, 2.5, -2.9, 0.95, 2.6, -1.1, STEEL, MID),
  part([-0.5, 1.7, -2.3], [0.08, 0.08, 2.4], STEEL, { pitch: 0.9, ...NEAR }),
  part([0.5, 1.7, -2.3], [0.08, 0.08, 2.4], STEEL, { pitch: 0.9, ...NEAR }),
  wheels(0.95, [-2.2, 2.1], 0.44, 0.3),
  beacon(0, 2.45, 2.2),
]);
model('catering_truck', 'Catering high-loader', [
  span(-1.1, 0.55, -3.9, 1.1, 0.85, 3.9, DARK, MID),
  cab(-1.15, 0.75, 2.0, 1.15, 2.6, 3.9),
  // The box raised on its scissors to the galley door, a bridge plate out over the cab.
  span(-1.22, 2.95, -3.9, 1.22, 5.2, 2.0, WHITE),
  span(-1.23, 3.3, -3.4, 1.23, 4.1, 1.5, '#3b6ea5', MID),
  span(-1.0, 2.95, 2.0, 1.0, 3.05, 4.3, STEEL, MID),
  span(-1.0, 3.05, 2.1, -0.95, 3.95, 4.3, YELLOW, NEAR),
  span(0.95, 3.05, 2.1, 1.0, 3.95, 4.3, YELLOW, NEAR),
  part([-0.85, 1.9, -0.9], [0.14, 0.14, 4.4], STEEL, { pitch: 0.46, ...MID }),
  part([0.85, 1.9, -0.9], [0.14, 0.14, 4.4], STEEL, { pitch: 0.46, ...MID }),
  part([-0.85, 1.9, -0.9], [0.14, 0.14, 4.4], STEEL, { pitch: -0.46, ...NEAR }),
  part([0.85, 1.9, -0.9], [0.14, 0.14, 4.4], STEEL, { pitch: -0.46, ...NEAR }),
  wheels(1.0, [-2.7, 2.9], 0.5, 0.36),
]);
model('gpu', 'Ground power unit', [
  span(-0.8, 0.4, -1.35, 0.8, 1.5, 1.35, WHITE),
  span(-0.82, 0.62, -0.9, 0.82, 1.15, 0.2, DARK, MID),
  span(-0.3, 1.5, -0.9, -0.1, 1.85, -0.7, STEEL, NEAR),
  span(-0.05, 0.36, 1.35, 0.05, 0.44, 2.3, DARK, NEAR),
  wheels(0.72, [-0.85, 0.85], 0.28, 0.2),
]);
model('stairs', 'Passenger stairs', [
  span(-1.1, 0.42, -3.3, 1.1, 0.8, 2.6, WHITE),
  cab(-1.1, 0.8, -3.2, 0.1, 2.05, -1.9),
  // Up toward the door at the front, with a landing there.
  part([0, 2.05, 0.35], [1.6, 0.2, 5.6], STEEL, { pitch: 0.52, ...MID }),
  part([-0.82, 2.75, 0.35], [0.06, 1.0, 5.6], WHITE, { pitch: 0.52 }),
  part([0.82, 2.75, 0.35], [0.06, 1.0, 5.6], WHITE, { pitch: 0.52 }),
  span(-0.95, 3.3, 2.6, 0.95, 3.45, 4.1, STEEL),
  span(-0.95, 3.45, 2.6, -0.88, 4.45, 4.1, WHITE, MID),
  span(0.88, 3.45, 2.6, 0.95, 4.45, 4.1, WHITE, MID),
  span(-0.7, 0.8, 2.1, 0.7, 3.3, 2.5, GREY, MID),
  wheels(1.0, [-2.4, 1.8], 0.38, 0.28),
]);
model('apron_bus', 'Apron bus', [
  span(-1.5, 0.35, -6.9, 1.5, 3.05, 6.9, WHITE),
  span(-1.52, 1.25, -6.6, 1.52, 2.45, 6.6, GLASS, MID),
  span(-1.35, 1.2, 6.85, 1.35, 2.6, 6.93, GLASS, MID),
  span(-1.35, 1.2, -6.93, 1.35, 2.6, -6.85, GLASS, MID),
  [-4.4, 0, 4.4].map((z) => span(-1.54, 0.45, z - 0.75, 1.54, 2.6, z + 0.75, DARK, NEAR)),
  span(-0.9, 3.05, -4, 0.9, 3.3, 1, STEEL, MID),
  wheels(1.3, [-5.4, 5.0], 0.45, 0.32),
]);
model('cone', 'Apron cone', [
  part([0, 0.4, 0], [0.42, 0.78, 0.42], '#f0641e', { sides: 8, top: 0.18, tiers: [0, 1] }),
  part([0, 0.44, 0], [0.33, 0.18, 0.33], WHITE, { sides: 8, top: 0.86, ...NEAR }),
  span(-0.24, 0, -0.24, 0.24, 0.05, 0.24, DARK, NEAR),
  part([0, 0.4, 0], [0.3, 0.7, 0.3], '#f0641e', { sides: 3, ...FAR }),
]);

// One leaf of a hangar's sliding doors, six meters by eight, its face at z = 0.2.
model('hangar_door', 'Hangar door leaf', [
  span(-2.98, 0, 0, 2.98, 8, 0.16, WHITE),
  [-2.98, -1.02, 0.94, 2.9].map((x) => span(x, 0, 0.16, x + 0.08, 8, 0.24, STEEL, NEAR)),
  span(-2.9, 5.1, 0.12, 2.9, 6.3, 0.2, GLASS, MID),
  span(-2.98, 0, 0.1, 2.98, 0.22, 0.22, DARK, MID),
]);
model('fuel_tank', 'Airfield fuel tank', [
  part([0, 1.75, 0], [2.4, 2.4, 6], WHITE, { sides: 12, axis: 'z' }),
  span(-0.9, 0, -2.2, 0.9, 0.7, -1.7, CONCRETE, MID),
  span(-0.9, 0, 1.7, 0.9, 0.7, 2.2, CONCRETE, MID),
  span(-1.5, 0, 3.3, -0.7, 1.6, 3.8, RED, MID),
  span(-1.24, 1.55, -1.6, 1.24, 1.95, 1.6, RED, NEAR),
]);

// ---------------------------------------------------------------- write
const root = resolve(content, 'landmarks');
const emit = async (path, value) =>
  writeFile(path, await biomeFormat(JSON.stringify(value, null, 2), basename(path)));
const catalogPath = resolve(content, 'shared/landmark-library/catalog.json');
const catalog = JSON.parse(await readFile(catalogPath, 'utf8'));
for (const [name, { title, parts }] of Object.entries(models)) {
  const id = `airside.${name}`;
  const directory = resolve(root, `airside-${name.replaceAll('_', '-')}`);
  await mkdir(directory, { recursive: true });
  await emit(resolve(directory, 'landmark.json'), {
    format: 'molen/landmark@1',
    id,
    version: 1,
    title,
    generator: 'boxes',
    parts,
  });
  await emit(resolve(directory, 'source.json'), {
    format: 'molen/source-bundle@1',
    id,
    kind: 'landmark',
    title,
    files: {
      definitions: ['landmark.json'],
      models: [],
      scripts: [],
      textures: [],
      sounds: [],
      documents: [],
    },
  });
  catalog.models[id] = `${id}.landmark.json`;
}
await emit(catalogPath, catalog);
console.log(
  Object.entries(models)
    .map(([name, { parts }]) => `${name}: ${parts.length} parts`)
    .join('\n'),
);
