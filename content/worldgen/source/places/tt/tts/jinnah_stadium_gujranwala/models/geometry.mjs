import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  wall: { graph: 'concrete_panel', slot: 'wall', roughness: 0.88, metallic: 0 },
  seat: { graph: 'metal_painted', slot: 'trim', roughness: 0.8, metallic: 0.07 },
  cover: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.75, metallic: 0.15 },
  lawn: {
    localRef: 'palette:#ffffff',
    name: 'matte cricket field',
    slot: 'foundation',
    roughness: 0.98,
    metallic: 0,
  },
};

const outer = [0.66, 0.66, 0.62];
const seat = [0.73, 0.74, 0.69];
const shadowSeat = [0.63, 0.65, 0.61];
const red = [0.63, 0.34, 0.31];
const slate = [0.34, 0.44, 0.48];
const cap = [0.83, 0.83, 0.76];
const grass = [0.25, 0.43, 0.145];
const pitch = [0.52, 0.53, 0.3];

function face(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function at(angle, rx, rz, height) {
  return [rx * Math.cos(angle), height, rz * Math.sin(angle)];
}

function band(out, slot, a, b, outerX, outerZ, innerX, innerZ, y, tint) {
  const points = [
    at(b, innerX, innerZ, y),
    at(b, outerX, outerZ, y),
    at(a, outerX, outerZ, y),
    at(a, innerX, innerZ, y),
  ];
  quad(out, slot, points, [0, 1, 0], tint);
}

function field(out, detail) {
  const slices = [24, 43, 66][detail];
  const points = Array.from({ length: slices }, (_, i) =>
    at((-2 * Math.PI * i) / slices, 85, 75, 0.15),
  );
  out.addConvexPolygon('lawn', 'palette:#ffffff', points, [0, 1, 0], (p) => [p[0], p[2]], grass);
  const strips = detail === 0 ? 1 : detail === 1 ? 3 : 5;
  for (let i = 0; i < strips; i++) {
    const x = 3 * (i - (strips - 1) / 2);
    box(out, 'lawn', [x - 1.36, 0.15, -11.1], [x + 1.36, 0.19, 11.1], i % 2 ? grass : pitch);
  }
  if (detail)
    for (const z of [-9.41, 9.41]) {
      box(out, 'lawn', [-1.44, 0.19, z - 0.048], [1.44, 0.202, z + 0.048], cap);
    }
}

function bowl(out, detail) {
  const slices = [24, 43, 64][detail];
  const steps = [2, 5, 8][detail];
  for (let part = 0; part < slices; part++) {
    const a = (part * 2 * Math.PI) / slices;
    const b = ((part + 1) * 2 * Math.PI) / slices;
    const pavilion = part >= Math.floor(slices * 0.055) && part < Math.floor(slices * 0.196);
    const tint = pavilion ? red : part % 5 === 1 ? shadowSeat : seat;
    face(
      out,
      'wall',
      [at(b, 101, 90, 0), at(a, 101, 90, 0), at(a, 101, 90, 7.66), at(b, 101, 90, 7.66)],
      outer,
    );
    face(
      out,
      'concrete',
      [at(a, 84, 74, 0.13), at(b, 84, 74, 0.13), at(b, 84, 74, 1.52), at(a, 84, 74, 1.52)],
      outer,
    );
    for (let row = 0; row < steps; row++) {
      const t = row / steps,
        next = (row + 1) / steps;
      const i = 84 + 17 * t,
        j = 74 + 16 * t;
      const o = 84 + 17 * next,
        p = 74 + 16 * next;
      const y = 1.52 + 6.14 * t,
        top = 1.52 + 6.14 * next;
      band(out, pavilion ? 'seat' : 'concrete', a, b, o, p, i, j, y, tint);
      face(
        out,
        'concrete',
        [at(a, o, p, y), at(b, o, p, y), at(b, o, p, top), at(a, o, p, top)],
        outer,
      );
    }
    if (detail) band(out, 'concrete', a, b, 101.1, 90.1, 99.92, 89.12, 7.72, cap);
  }
}

function pavilion(out, detail) {
  const slices = [3, 6, 10][detail];
  const angle0 = 0.345,
    angle1 = 1.232;
  const close = 88,
    wide = 102;
  for (let i = 0; i < slices; i++) {
    const a = angle0 + ((angle1 - angle0) * i) / slices;
    const b = angle0 + ((angle1 - angle0) * (i + 1)) / slices;
    const start = at(a, close, 77, 12.67),
      end = at(b, close, 77, 12.67);
    const rearStart = at(a, wide, 91.1, 13.98),
      rearEnd = at(b, wide, 91.1, 13.98);
    face(out, 'cover', [rearStart, start, end, rearEnd], slate);
    face(
      out,
      'cover',
      [end, start, rearStart, rearEnd].map(([x, y, z]) => [x, y - 0.45, z]),
      slate,
    );
    face(
      out,
      'cover',
      [start, end, [end[0], end[1] - 0.45, end[2]], [start[0], start[1] - 0.45, start[2]]],
      cap,
    );
    face(
      out,
      'cover',
      [
        rearEnd,
        rearStart,
        [rearStart[0], rearStart[1] - 0.45, rearStart[2]],
        [rearEnd[0], rearEnd[1] - 0.45, rearEnd[2]],
      ],
      cap,
    );
    for (const [x, _, z] of [at(a, 100, 89, 0), at(a, 89, 78, 0)]) {
      const y = Math.hypot(x / 100, z / 89) > 0.97 ? 7.63 : 4.02;
      box(out, 'wall', [x - 0.21, y, z - 0.21], [x + 0.21, 13.68, z + 0.21], cap);
    }
    if (detail) {
      const publicGantry = [
        at(a, 97.9, 87.2, 8.03),
        at(b, 97.9, 87.2, 8.03),
        at(b, 97.9, 87.2, 10.45),
        at(a, 97.9, 87.2, 10.45),
      ];
      face(out, 'wall', publicGantry, shadowSeat);
    }
  }
}

function lights(out, detail) {
  for (let i = 0; i < 6; i++) {
    const angle = ((i + 0.11) * 2 * Math.PI) / 6;
    const [x, _, z] = at(angle, 101.8, 90.8, 0);
    box(out, 'concrete', [x - 0.78, 0, z - 0.78], [x + 0.78, 1.2, z + 0.78], outer);
    tube(out, 'wall', [x, 1.12, z], [x, 33.08, z], 0.34, cap, 4);
    box(out, 'seat', [x - 1.58, 32.52, z - 0.29], [x + 1.58, 34.56, z + 0.29], slate);
    if (detail) {
      for (let w = -1.05; w <= 1.06; w += 0.7)
        for (const y of [33.1, 33.91]) {
          box(
            out,
            'seat',
            [x + w - 0.28, y - 0.27, z + 0.285],
            [x + w + 0.28, y + 0.27, z + 0.353],
            cap,
          );
        }
    }
  }
}

function stadium(out, detail) {
  field(out, detail);
  bowl(out, detail);
  pavilion(out, detail);
  lights(out, detail);
}

export const buildSkyline = outward((out) => stadium(out, 0));
export const buildDistrict = outward((out) => stadium(out, 1));
export const buildMaster = outward((out) => stadium(out, 2));
