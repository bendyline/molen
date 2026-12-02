import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'brick_longformat', slot: 'wall', roughness: 0.91, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.92, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.92, metallic: 0 },
  roof: { graph: 'tile_flat', slot: 'roof', roughness: 0.87, metallic: 0 },
  inset: {
    localRef: 'palette:#ffffff',
    name: 'dark castle recess and clock details',
    slot: 'window',
    roughness: 0.69,
    metallic: 0.05,
  },
};

const brick = [0.54, 0.3, 0.237];
const stone = [0.76, 0.7, 0.6];
const foot = [0.56, 0.53, 0.47];
const tile = [0.32, 0.26, 0.22];
const shade = [0.15, 0.145, 0.127];
const ivory = [0.83, 0.8, 0.67];

function panel(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function gabledRoof(out, x0, x1, z0, z1, y, ridge) {
  const middle = (z0 + z1) / 2;
  panel(
    out,
    'roof',
    [
      [x0, y, z1],
      [x1, y, z1],
      [x1, ridge, middle],
      [x0, ridge, middle],
    ],
    tile,
  );
  panel(
    out,
    'roof',
    [
      [x1, y, z0],
      [x0, y, z0],
      [x0, ridge, middle],
      [x1, ridge, middle],
    ],
    tile,
  );
  const end = (x, reverse) => {
    const points = [
      [x, y, z0],
      [x, y, z1],
      [x, ridge, middle],
    ];
    const order = reverse ? points : points.toReversed();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      order,
      normalFor(...order),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      tile,
    );
  };
  end(x0, true);
  end(x1, false);
}

function battlements(out, x, z, halfWidth, halfDepth, y, count) {
  const offset = (index, half) => -half + ((index + 0.5) * half * 2) / count;
  const block = (centerX, centerZ, dx, dz) =>
    box(
      out,
      'wall',
      [centerX - dx, y, centerZ - dz],
      [centerX + dx, y + 1.46, centerZ + dz],
      brick,
    );
  for (let i = 0; i < count; i++) {
    for (const sign of [-1, 1]) {
      block(
        x + offset(i, halfWidth),
        z + sign * (halfDepth - 0.33),
        (halfWidth * 0.54) / count,
        0.37,
      );
      block(
        x + sign * (halfWidth - 0.33),
        z + offset(i, halfDepth),
        0.37,
        (halfDepth * 0.54) / count,
      );
    }
  }
}

function tower(out, x, z, w, d, h, detail) {
  box(out, 'base', [x - w - 0.19, 0, z - d - 0.19], [x + w + 0.19, 0.84, z + d + 0.19], foot);
  box(out, 'wall', [x - w, 0.84, z - d], [x + w, h, z + d], brick);
  box(
    out,
    'trim',
    [x - w - 0.19, h - 1.15, z - d - 0.19],
    [x + w + 0.19, h - 0.84, z + d + 0.19],
    stone,
  );
  box(out, 'wall', [x - w - 0.19, h - 0.84, z - d - 0.19], [x + w + 0.19, h, z + d + 0.19], brick);
  battlements(out, x, z, w + 0.16, d + 0.16, h, detail > 1 ? 5 : detail ? 4 : 2);
}

function fan(out, slot, x, y, z, radius, height, first, last, steps, tint) {
  for (let i = 0; i < steps; i++) {
    const p = (j) => [
      x + Math.cos(first + ((last - first) * j) / steps) * radius,
      y + Math.sin(first + ((last - first) * j) / steps) * height,
      z,
    ];
    out.addTriangle(
      slot,
      'palette:#ffffff',
      [[x, y, z], p(i), p(i + 1)],
      [0, 0, 1],
      [
        [0.5, 0],
        [0, 1],
        [1, 1],
      ],
      tint,
    );
  }
}

function portal(out, x, z, spring, radius, detail) {
  const trim = 0.58;
  const opening = (slot, width, low, high, front, tint) =>
    panel(
      out,
      slot,
      [
        [x - width, low, front],
        [x + width, low, front],
        [x + width, high, front],
        [x - width, high, front],
      ],
      tint,
    );
  opening('trim', radius + trim, 0.47, spring, z, stone);
  fan(out, 'trim', x, spring, z, radius + trim, radius + trim, 0, Math.PI, detail ? 16 : 8, stone);
  opening('inset', radius, 0.66, spring, z + 0.023, shade);
  fan(out, 'inset', x, spring, z + 0.023, radius, radius, 0, Math.PI, detail ? 16 : 8, shade);
  if (detail) {
    for (const sign of [-1, 1]) {
      const sill = x + sign * (radius + 0.41);
      box(out, 'trim', [sill - 0.22, 0.65, z - 0.06], [sill + 0.22, spring, z + 0.28], stone);
    }
    box(
      out,
      'trim',
      [x - 0.3, spring + radius - 0.1, z - 0.02],
      [x + 0.3, spring + radius + 0.63, z + 0.26],
      ivory,
    );
  }
}

function clock(out, detail) {
  const y = 20.05;
  fan(out, 'trim', 0, y, 15.062, 1.61, 1.61, 0, Math.PI * 2, detail ? 24 : 12, foot);
  fan(out, 'trim', 0, y, 15.084, 1.37, 1.37, 0, Math.PI * 2, detail ? 24 : 12, ivory);
  for (const [a, length] of [
    [1.57, 0.97],
    [0.62, 0.65],
  ]) {
    const c = Math.cos(a),
      s = Math.sin(a),
      w = 0.078;
    panel(
      out,
      'inset',
      [
        [w * s, y - w * c, 15.1],
        [length * c + w * s, y + length * s - w * c, 15.1],
        [length * c - w * s, y + length * s + w * c, 15.1],
        [-w * s, y + w * c, 15.1],
      ],
      shade,
    );
  }
}

function architecture(out, detail) {
  box(out, 'base', [-25.2, 0, -25.2], [25.2, 0.57, 15.8], foot);
  box(out, 'wall', [-24.8, 0.57, -24.8], [24.8, 12.45, 12.1], brick);
  gabledRoof(out, -24.95, 24.95, -25.02, 12.27, 12.45, 15.52);
  tower(out, 0, 7.62, 6.68, 7.38, 24.8, detail);
  tower(out, -21.95, 10.63, 3.36, 3.67, 18.51, detail);
  tower(out, 21.95, 10.63, 3.36, 3.67, 18.51, detail);
  tower(out, -21.1, -20.6, 3.8, 4.1, 16.45, detail);
  tower(out, 21.1, -20.6, 3.8, 4.1, 16.45, detail);
  portal(out, 0, 15.019, 5.87, 2.98, detail);
  clock(out, detail);
  for (const x of [-7.4, 7.4]) {
    box(out, 'wall', [x - 0.75, 0.57, 12.04], [x + 0.75, 16.9, 14.03], brick);
    box(out, 'trim', [x - 0.94, 16.88, 11.96], [x + 0.94, 17.19, 14.14], stone);
  }
  if (detail) {
    for (const x of [-15.5, -11.4, 11.4, 15.5]) {
      box(out, 'trim', [x - 0.87, 5.1, 12.07], [x + 0.87, 8.59, 12.22], stone);
      box(out, 'inset', [x - 0.58, 5.38, 12.13], [x + 0.58, 8.29, 12.25], shade);
    }
    for (const x of [-21.95, 21.95, -3.85, 3.85]) {
      const z = Math.abs(x) > 10 ? 14.3 : 15;
      box(out, 'trim', [x - 0.48, 11.9, z - 0.025], [x + 0.48, 14.93, z + 0.11], stone);
      box(out, 'inset', [x - 0.25, 12.11, z + 0.08], [x + 0.25, 14.64, z + 0.13], shade);
    }
  }
  if (detail > 1) {
    for (const x of [-8.9, 8.9]) {
      box(out, 'base', [x - 1.4, 0, 15.44], [x + 1.4, 1.34, 18.77], foot);
      box(out, 'trim', [x - 1.1, 1.34, 16.02], [x + 1.1, 2.03, 18.38], stone);
      box(out, 'trim', [x - 0.76, 2.03, 16.82], [x + 0.76, 2.51, 18.19], stone);
    }
  }
}

export const buildSkyline = (out) => architecture(out, 0);
export const buildDistrict = (out) => architecture(out, 1);
export const buildMaster = (out) => architecture(out, 2);
