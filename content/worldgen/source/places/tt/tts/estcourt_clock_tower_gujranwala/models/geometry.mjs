import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { graph: 'brick_longformat', slot: 'wall', roughness: 0.87, metallic: 0 },
  plaster: { graph: 'plaster_lime', slot: 'trim', roughness: 0.9, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.86, metallic: 0 },
  iron: { graph: 'metal_painted', slot: 'trim', roughness: 0.74, metallic: 0.15 },
};

const red = [0.68, 0.41, 0.33];
const darkRed = [0.53, 0.35, 0.3];
const plaster = [0.86, 0.83, 0.72];
const cream = [0.9, 0.87, 0.77];
const bone = [0.71, 0.69, 0.6];
const soot = [0.25, 0.29, 0.29];

function point(orientation, p) {
  const [x, y, z] = p;
  if (orientation === 0) return [x, y, z];
  if (orientation === 1) return [z, y, -x];
  if (orientation === 2) return [-x, y, -z];
  return [-z, y, x];
}

function panel(out, slot, orientation, coords, tint) {
  quad(
    out,
    slot,
    coords.map((p) => point(orientation, p)),
    point(orientation, [0, 0, 1]),
    tint,
  );
}

function dial(out, orientation, detail) {
  const sides = [12, 18, 28][detail];
  const clockY = 12.86;
  for (const [slot, radius, z, tint] of [
    ['plaster', 0.97, 1.77, bone],
    ['plaster', 0.81, 1.81, cream],
    ['plaster', 0.73, 1.84, plaster],
  ]) {
    const ring = Array.from({ length: sides }, (_, i) => {
      const radians = (2 * Math.PI * i) / sides;
      return point(orientation, [
        Math.cos(radians) * radius,
        clockY + Math.sin(radians) * radius,
        z,
      ]);
    });
    out.addConvexPolygon(
      slot,
      'palette:#ffffff',
      ring,
      point(orientation, [0, 0, 1]),
      (p) => [p[0], p[1]],
      tint,
    );
  }
  const z = 1.856;
  for (const [x, y, w] of [
    [0.16, 0.54, 0.052],
    [-0.34, -0.18, 0.06],
  ]) {
    panel(
      out,
      'iron',
      orientation,
      [
        [-w, clockY - w, z],
        [w, clockY + w, z],
        [x + w, clockY + y + w, z],
        [x - w, clockY + y - w, z],
      ],
      soot,
    );
  }
  if (detail)
    for (let i = 0; i < 12; i++) {
      const radians = (i * 2 * Math.PI) / 12;
      const q = (r, shift) => [
        r * Math.cos(radians) - shift * Math.sin(radians),
        clockY + r * Math.sin(radians) + shift * Math.cos(radians),
        z,
      ];
      panel(
        out,
        'iron',
        orientation,
        [q(0.62, -0.023), q(0.72, -0.023), q(0.72, 0.023), q(0.62, 0.023)],
        soot,
      );
    }
}

function collar(out, lo, hi, w, tint) {
  box(out, 'plaster', [-w, lo, -w], [w, hi, w], tint);
}

function taper(out, lower, upper, halfBase, halfTop) {
  for (let face = 0; face < 4; face++) {
    const p = [
      [-halfBase, lower, halfBase],
      [halfBase, lower, halfBase],
      [halfTop, upper, halfTop],
      [-halfTop, upper, halfTop],
    ].map((v) => point(face, v));
    quad(out, 'plaster', p, normalFor(...p.slice(0, 3)), cream);
  }
}

function tower(out, detail) {
  box(out, 'stone', [-2.05, 0, -2.05], [2.05, 0.39, 2.05], bone);
  box(out, 'brick', [-1.82, 0.34, -1.82], [1.82, 2.46, 1.82], darkRed);
  box(out, 'brick', [-1.49, 2.35, -1.49], [1.49, 11.46, 1.49], red);
  box(out, 'brick', [-1.72, 11.29, -1.72], [1.72, 14.38, 1.72], red);
  for (const [a, b, w, tint] of [
    [0.4, 0.57, 1.98, bone],
    [2.34, 2.63, 1.85, plaster],
    [10.46, 10.65, 1.57, plaster],
    [11.15, 11.48, 1.79, plaster],
    [14.31, 14.5, 1.9, cream],
    [14.52, 14.78, 1.71, plaster],
    [16.49, 16.69, 1.87, plaster],
    [16.68, 17.02, 1.98, cream],
    [17.1, 17.31, 1.42, plaster],
  ])
    collar(out, a, b, w, tint);
  for (const x of [-1.44, 1.44])
    for (const z of [-1.44, 1.44]) {
      box(out, 'brick', [x - 0.15, 2.56, z - 0.15], [x + 0.15, 11.24, z + 0.15], darkRed);
      box(out, 'plaster', [x - 0.215, 14.74, z - 0.215], [x + 0.215, 16.52, z + 0.215], cream);
      if (detail) {
        box(out, 'plaster', [x - 0.28, 15.02, z - 0.28], [x + 0.28, 15.17, z + 0.28], bone);
        profile(
          out,
          [
            [16.97, 0.2, 0.2, 'plaster', cream],
            [17.26, 0.16, 0.16, 'plaster', cream],
            [17.59, 0.045, 0.045, 'plaster', cream],
          ],
          6,
          [x, z],
        );
      }
    }
  taper(out, 17.28, 17.98, 1.12, 0.17);
  profile(
    out,
    [
      [17.94, 0.18, 0.18, 'iron', soot],
      [18.17, 0.15, 0.15, 'iron', soot],
      [18.54, 0.03, 0.03, 'iron', soot],
    ],
    detail ? 8 : 5,
  );
  for (let i = 0; i < 4; i++) {
    dial(out, i, detail);
    panel(
      out,
      'plaster',
      i,
      [
        [-0.76, 6.7, 1.515],
        [0.76, 6.7, 1.515],
        [0.76, 9.42, 1.515],
        [-0.76, 9.42, 1.515],
      ],
      bone,
    );
    panel(
      out,
      'brick',
      i,
      [
        [-0.64, 6.88, 1.531],
        [0.64, 6.88, 1.531],
        [0.64, 9.27, 1.531],
        [-0.64, 9.27, 1.531],
      ],
      darkRed,
    );
    if (detail) {
      panel(
        out,
        'iron',
        i,
        [
          [-0.45, 0.53, 1.84],
          [0.45, 0.53, 1.84],
          [0.45, 1.92, 1.84],
          [-0.45, 1.92, 1.84],
        ],
        soot,
      );
      tube(
        out,
        'plaster',
        point(i, [-1.44, 16.36, 1.46]),
        point(i, [-0.95, 15.82, 1.46]),
        0.08,
        cream,
        4,
      );
      tube(
        out,
        'plaster',
        point(i, [1.44, 16.36, 1.46]),
        point(i, [0.95, 15.82, 1.46]),
        0.08,
        cream,
        4,
      );
    }
  }
}

export const buildSkyline = (out) => tower(out, 0);
export const buildDistrict = (out) => tower(out, 1);
export const buildMaster = (out) => tower(out, 2);
