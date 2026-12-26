import { readFileSync } from 'node:fs';
import {
  box,
  gable,
  tube,
} from '../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const steel = [0.42, 0.47, 0.49];
const foot = [0.55, 0.55, 0.52];
const cabin = [0.84, 0.83, 0.76];
const window = [0.21, 0.34, 0.42];
const roof = [0.25, 0.29, 0.3];

export function buildFireLookout(out, spec, { skyline = false } = {}) {
  const height = spec.size[1];
  const deck = height - 4.4;
  const deckRadius = 3.2;
  const postRadius = (y) => 6.2 + (2.04 - 6.2) * (y / deck);
  const corner = ([x, z], y) => [x * postRadius(y), y, z * postRadius(y)];
  const frame = [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ];
  const tiers = Array.from({ length: 8 }, (_, i) => 0.42 + ((deck - 0.62) * i) / 7);
  const beam = (a, b, radius = 0.08) => tube(out, 'trim', a, b, radius, steel, 3);
  const flights = 14;
  const treads = 12;
  const stairs = Array.from({ length: flights + 1 }, (_, i) => {
    const y = (deck * i) / flights;
    const z = (i % 2 ? -1 : 1) * Math.min(2.58, postRadius(y) - 0.31);
    return { y, z: i === flights ? deckRadius - 0.14 : z };
  });

  for (const [i, here] of frame.entries()) {
    const next = frame[(i + 1) % frame.length];
    const [x, , z] = corner(here, 0);
    box(out, 'foundation', [x - 0.47, 0, z - 0.47], [x + 0.47, 0.47, z + 0.47], foot);
    tube(out, 'trim', corner(here, 0.38), corner(here, deck - 0.18), 0.18, steel, 4);
    for (const [bay, bottom] of tiers.entries()) {
      beam(corner(here, bottom), corner(next, bottom));
      const top = tiers[bay + 1];
      if (top === undefined) continue;
      const braceRadius = skyline ? 0.12 : 0.067;
      beam(corner(here, bottom), corner(next, top), braceRadius);
      beam(corner(next, bottom + 0.06), corner(here, top - 0.06), braceRadius);
    }
  }

  box(out, 'trim', [-deckRadius, deck - 0.23, -deckRadius], [deckRadius, deck, deckRadius], steel);
  box(out, 'wall', [-2.08, deck - 0.04, -2.08], [2.08, deck + 1.02, 2.08], cabin);
  box(out, 'window', [-2.09, deck + 0.92, -2.09], [2.09, deck + 2.7, 2.09], window);
  box(out, 'wall', [-2.14, deck + 2.62, -2.14], [2.14, deck + 3.08, 2.14], cabin);
  gable(out, -2.44, 2.44, -2.44, 2.44, deck + 3.04, height - (deck + 3.04), roof);
  if (skyline) {
    for (let i = 1; i < stairs.length; i++) {
      const bottom = stairs[i - 1];
      const top = stairs[i];
      beam([0, bottom.y, bottom.z], [0, top.y, top.z], 0.21);
    }
    return;
  }

  for (const width of [-0.68, 0.68]) {
    for (const face of [-2.1, 2.1]) {
      box(
        out,
        'wall',
        [width - 0.055, deck + 0.99, face - 0.038],
        [width + 0.055, deck + 2.63, face + 0.038],
        cabin,
      );
      box(
        out,
        'wall',
        [face - 0.04, deck + 0.99, width - 0.055],
        [face + 0.04, deck + 2.63, width + 0.055],
        cabin,
      );
    }
  }
  box(out, 'window', [0.74, deck + 0.08, 2.068], [1.54, deck + 0.89, 2.11], window);

  const limit = deckRadius - 0.14;
  const perimeter = [
    [-limit, limit],
    [-limit, -limit],
    [limit, -limit],
    [limit, limit],
  ];
  const railing = (a, b) => {
    beam([a[0], deck + 1.02, a[1]], [b[0], deck + 1.02, b[1]], 0.064);
  };
  for (let i = 0; i < perimeter.length - 1; i++) railing(perimeter[i], perimeter[i + 1]);
  railing(perimeter[0], [-0.02, limit]);
  railing([1.05, limit], perimeter[3]);
  for (const [x, z] of [...perimeter, [-0.02, limit], [1.05, limit]]) {
    beam([x, deck - 0.06, z], [x, deck + 1.01, z], 0.055);
  }

  for (const [i, bottom] of stairs.slice(0, -1).entries()) {
    const top = stairs[i + 1];
    const center = i % 2 ? 0.51 : -0.53;
    const half = 0.48;
    const sign = Math.sign(top.z - bottom.z);
    const pitch = (top.z - bottom.z) / treads;
    for (let step = 1; step <= treads; step++) {
      const y = bottom.y + ((top.y - bottom.y) * step) / treads;
      const front = bottom.z + (step - 1) * pitch - sign * 0.04;
      const back = bottom.z + step * pitch + sign * 0.04;
      box(
        out,
        'trim',
        [center - half, y - 0.11, Math.min(front, back)],
        [center + half, y, Math.max(front, back)],
        steel,
      );
    }
    for (const x of [center - half, center + half]) {
      beam([x, bottom.y - 0.03, bottom.z], [x, top.y - 0.03, top.z], 0.082);
      beam([x, bottom.y + 0.95, bottom.z], [x, top.y + 0.95, top.z], 0.043);
      beam([x, bottom.y - 0.06, bottom.z], [x, bottom.y + 0.93, bottom.z], 0.039);
      if (i === flights - 1) beam([x, top.y - 0.06, top.z], [x, top.y + 0.93, top.z], 0.039);
    }
    if (i < flights - 1) {
      box(
        out,
        'trim',
        [-1.04, top.y - 0.15, top.z - 0.39],
        [1.02, top.y + 0.025, top.z + 0.39],
        steel,
      );
      const end = top.z + sign * 0.34;
      beam([-1.02, top.y + 0.97, end], [1.0, top.y + 0.97, end], 0.048);
      beam([-1.02, top.y - 0.09, end], [-1.02, top.y + 0.96, end], 0.039);
      beam([1.0, top.y - 0.09, end], [1.0, top.y + 0.96, end], 0.039);
    }
  }
}

export function buildSkyline(out) {
  const spec = JSON.parse(readFileSync(new URL('../spec.json', import.meta.url), 'utf8'));
  buildFireLookout(out, spec, { skyline: true });
}
