import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_sandstone', slot: 'wall', roughness: 0.82, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.78, metallic: 0 },
  base: { graph: 'stone_granite', slot: 'foundation', roughness: 0.92, metallic: 0 },
  slate: { graph: 'metal_painted', slot: 'roof', roughness: 0.68, metallic: 0.3 },
  iron: { graph: 'metal_bronze_cast', slot: 'trim', roughness: 0.68, metallic: 0.18 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.22, metallic: 0.2 },
  clock: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.68, metallic: 0 },
};
const stone = [0.79, 0.66, 0.45];
const trim = [0.87, 0.77, 0.56];
const granite = [0.46, 0.41, 0.34];
const slate = [0.32, 0.39, 0.34];
const iron = [0.16, 0.19, 0.15];
const glazing = [0.24, 0.32, 0.29];
const clock = [0.94, 0.9, 0.77];
const dial = [0.13, 0.14, 0.11];

function ring(y, r, trimCorner = 0.04) {
  return [
    [-r + trimCorner, y, r],
    [r - trimCorner, y, r],
    [r, y, r - trimCorner],
    [r, y, -r + trimCorner],
    [r - trimCorner, y, -r],
    [-r + trimCorner, y, -r],
    [-r, y, -r + trimCorner],
    [-r, y, r - trimCorner],
  ];
}

function moulding(out, r, y, h, color, slot = 'trim') {
  box(out, slot, [-r, y, -r], [r, y + h, r], color);
}

function local(face, x, y, z) {
  if (face === 0) return [x, y, z];
  if (face === 1) return [z, y, -x];
  if (face === 2) return [-x, y, -z];
  return [-z, y, x];
}

function disk(out, face, y, radius, depth, color, segments) {
  const center = local(face, 0, y, depth);
  const p = (i) =>
    local(
      face,
      Math.cos((i * 2 * Math.PI) / segments) * radius,
      y + Math.sin((i * 2 * Math.PI) / segments) * radius,
      depth,
    );
  for (let i = 0; i < segments; i++) {
    const face = [center, p(i), p(i + 1)];
    out.addTriangle(
      'clock',
      'palette:#ffffff',
      face,
      normalFor(...face),
      [
        [0.5, 0.5],
        [0, 0],
        [1, 0],
      ],
      color,
    );
  }
}

function dialFace(out, side, detail) {
  const y = 19.91;
  disk(out, side, y, 1.23, 1.92, dial, detail === 2 ? 32 : 12);
  disk(out, side, y, 1.14, 1.95, clock, detail === 2 ? 32 : 12);
  const dot = (a, r) => local(side, r * Math.sin(a), y + r * Math.cos(a), 1.97);
  for (let i = 0; i < 12; i += detail === 0 ? 3 : 1) {
    const a = (i * Math.PI) / 6;
    beam(out, 'clock', dot(a, 0.98), dot(a, 1.08), 0.035, 0.028, dial);
  }
  beam(out, 'clock', dot(Math.PI * 0.33, 0), dot(Math.PI * 0.33, 0.89), 0.051, 0.034, dial);
  beam(out, 'clock', dot(-Math.PI * 0.34, 0), dot(-Math.PI * 0.34, 0.66), 0.065, 0.033, dial);
}

function archPanel(out, side, width, baseY, height, plane, detail) {
  const point = (x, y, offset = 0) => local(side, x, y, plane + offset);
  const rect = [
    point(-width, baseY),
    point(width, baseY),
    point(width, baseY + height),
    point(-width, baseY + height),
  ];
  quad(out, 'glass', rect, normalFor(...rect.slice(0, 3)), glazing);
  const steps = detail === 2 ? 10 : 6;
  const spring = baseY + height;
  const rim = (i) =>
    point(
      width * Math.cos((i * Math.PI) / steps),
      spring + width * Math.sin((i * Math.PI) / steps),
      0.005,
    );
  for (let i = 0; i < steps; i++) {
    const p = [point(0, spring), rim(i), rim(i + 1)];
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      glazing,
    );
    if (detail === 2) beam(out, 'trim', rim(i), rim(i + 1), 0.14, 0.07, trim);
  }
}

function body(out, detail) {
  moulding(out, 3.12, 0, 0.28, granite, 'base');
  moulding(out, 2.88, 0.28, 0.62, granite, 'base');
  loft(
    out,
    'stone',
    [ring(0.89, 2.59), ring(4.54, 2.45), ring(5.03, 2.16), ring(15.05, 1.88), ring(18.39, 1.89)],
    stone,
  );
  moulding(out, 2.71, 4.04, 0.35, trim);
  moulding(out, 2.56, 4.39, 0.16, trim);
  moulding(out, 2.07, 15.06, 0.28, trim);
  moulding(out, 2.25, 17.93, 0.42, trim);
  moulding(out, 1.9, 18.32, 3.24, stone, 'stone');
  moulding(out, 2.27, 21.49, 0.35, trim);
  moulding(out, 2.56, 21.81, 0.38, trim);
  moulding(out, 2.45, 22.19, 0.17, trim);
  for (let i = 0; i < 4; i++) {
    dialFace(out, i, detail);
    if (detail > 0) {
      archPanel(out, i, 0.5, 1.01, 1.83, 2.61, detail);
      archPanel(out, i, 0.39, 11.02, 1.61, 2.04, detail);
    }
  }
}

function gallery(out, detail) {
  moulding(out, 2.39, 22.32, 0.16, granite, 'base');
  moulding(out, 1.66, 22.44, 0.45, trim);
  moulding(out, 2.32, 23.49, 0.19, trim);
  for (let face = 0; face < 4; face++) {
    const count = detail === 0 ? 3 : 9;
    for (let i = 0; i < count; i++) {
      const x = -2.09 + (4.18 * i) / count;
      const a = local(face, x, 22.48, 2.21),
        b = local(face, x, 23.49, 2.21);
      tube(out, 'trim', a, b, i === 0 ? 0.115 : 0.072, trim, detail === 2 ? 8 : 4);
    }
  }
  profile(
    out,
    [
      [22.84, 1.37, 1.37],
      [23.07, 1.5, 1.5, 'slate', slate],
      [23.34, 1.3, 1.3, 'iron', iron],
      [25.7, 1.3, 1.3, 'glass', glazing],
      [25.95, 1.6, 1.6, 'iron', iron],
      [26.27, 1.51, 1.51, 'slate', slate],
      [27.97, 0.29, 0.29, 'slate', slate],
      [28.4, 0.071, 0.071, 'slate', slate],
    ],
    detail === 2 ? 16 : 8,
  );
  tube(out, 'iron', [0, 28.37, 0], [0, 29, 0], 0.025, iron, 5);
  if (detail > 0)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const p = (y) => [1.3 * Math.sin(a), y, 1.3 * Math.cos(a)];
      tube(out, 'iron', p(23.34), p(25.68), 0.062, iron, 6);
    }
}

function build(out, detail) {
  body(out, detail);
  gallery(out, detail);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
