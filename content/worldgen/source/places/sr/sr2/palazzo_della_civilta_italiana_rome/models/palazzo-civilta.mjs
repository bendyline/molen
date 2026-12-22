import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  wall: { graph: 'stone_limestone', slot: 'wall', roughness: 0.89, metallic: 0 },
  white: { graph: 'stone_limestone', slot: 'trim', roughness: 0.79, metallic: 0 },
  step: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  recess: {
    localRef: 'palette:#ffffff',
    name: 'shadowed loggia interior',
    slot: 'window',
    roughness: 0.9,
    metallic: 0,
  },
};

const limestone = [0.82, 0.77, 0.65];
const light = [0.9, 0.85, 0.73];
const pavement = [0.57, 0.54, 0.48];
const shadows = [0.22, 0.2, 0.17];
const returnStone = [0.42, 0.38, 0.31];
const width = 51.6;
const half = width / 2;
const stylobate = 4.8;
const towerTop = 54.8;
const pitch = 5.43;
const bayHeight = 6.87;
const radius = 1.64;

const orient = ([x, y, z], side) =>
  [
    [x, y, z],
    [z, y, -x],
    [-x, y, -z],
    [-z, y, x],
  ][side];
function frontage(out, slot, points, side, color) {
  const pointsWorld = points.map((point) => orient(point, side));
  quad(out, slot, pointsWorld, normalFor(...pointsWorld.slice(0, 3)), color);
}

function rectangle(out, slot, left, right, bottom, top, z, side, color) {
  frontage(
    out,
    slot,
    [
      [left, bottom, z],
      [right, bottom, z],
      [right, top, z],
      [left, top, z],
    ],
    side,
    color,
  );
}

function arcade(out, side, detail) {
  const wallTop = stylobate + 1.2 + 6 * bayHeight;
  rectangle(out, 'wall', -half, half, wallTop, towerTop, half, side, limestone);
  rectangle(out, 'white', -half, half, stylobate, stylobate + 1.2, half, side, light);
  const firstPier = 4.5 * pitch;
  rectangle(out, 'wall', -half, -firstPier, stylobate + 1.2, wallTop, half, side, limestone);
  rectangle(out, 'wall', firstPier, half, stylobate + 1.2, wallTop, half, side, limestone);
  if (detail === 0)
    rectangle(out, 'wall', -firstPier, firstPier, stylobate + 1.2, wallTop, half, side, limestone);
  for (let row = 0; row < 6; row++) {
    const base = stylobate + 1.2 + row * bayHeight;
    for (let column = -4; column <= 4; column++) {
      const x = column * pitch;
      const top = base + bayHeight;
      const sill = base + 0.65;
      const spring = base + 3.74;
      const divisions = detail === 1 ? 3 : 8;
      const arc = (angle) => [
        x + radius * Math.cos(angle),
        spring + radius * Math.sin(angle),
        half,
      ];
      const backing = detail === 0 ? half + 0.025 : half - 2.25;
      const backingTop = detail === 0 ? spring + 0.08 : spring + radius + 0.15;
      rectangle(
        out,
        'recess',
        x - radius - 0.12,
        x + radius + 0.12,
        sill - 0.15,
        backingTop,
        backing,
        side,
        shadows,
      );
      if (detail === 0) {
        const cap = [
          [x - radius, spring + 0.08, backing],
          [x + radius, spring + 0.08, backing],
          [x, spring + radius, backing],
        ].map((point) => orient(point, side));
        out.addTriangle(
          'recess',
          'palette:#ffffff',
          cap,
          normalFor(...cap),
          [
            [0, 0],
            [1, 0],
            [0.5, 1],
          ],
          shadows,
        );
        continue;
      }
      rectangle(out, 'wall', x - pitch / 2, x - radius, sill, top, half, side, limestone);
      rectangle(out, 'wall', x + radius, x + pitch / 2, sill, top, half, side, limestone);
      rectangle(out, 'wall', x - pitch / 2, x + pitch / 2, base, sill, half, side, limestone);
      for (let segment = 0; segment < divisions; segment++) {
        const right = arc((Math.PI * segment) / divisions);
        const left = arc((Math.PI * (segment + 1)) / divisions);
        frontage(
          out,
          'wall',
          [left, right, [right[0], top, half], [left[0], top, half]],
          side,
          limestone,
        );
        if (detail === 2) {
          frontage(
            out,
            'wall',
            [left, [left[0], left[1], backing], [right[0], right[1], backing], right],
            side,
            returnStone,
          );
        }
      }
      if (detail === 2) {
        frontage(
          out,
          'wall',
          [
            [x - radius, sill, half],
            [x - radius, sill, backing],
            [x - radius, spring, backing],
            [x - radius, spring, half],
          ],
          side,
          returnStone,
        );
        frontage(
          out,
          'wall',
          [
            [x + radius, sill, backing],
            [x + radius, sill, half],
            [x + radius, spring, half],
            [x + radius, spring, backing],
          ],
          side,
          returnStone,
        );
        frontage(
          out,
          'wall',
          [
            [x - radius, sill, backing],
            [x - radius, sill, half],
            [x + radius, sill, half],
            [x + radius, sill, backing],
          ],
          side,
          returnStone,
        );
      }
    }
  }
}

function palace(out, detail) {
  box(out, 'step', [-37, 0, -37], [37, 1.02, 37], pavement);
  box(out, 'white', [-35, 1.02, -33], [35, stylobate, 33], light);
  box(
    out,
    'recess',
    [-half + 2.4, stylobate, -half + 2.4],
    [half - 2.4, towerTop - 1, half - 2.4],
    shadows,
  );
  for (let side = 0; side < 4; side++) arcade(out, side, detail);
  box(out, 'white', [-half, towerTop - 0.95, -half], [half, towerTop, half], light);
  const count = detail === 2 ? 14 : 4;
  for (let step = 0; step < count; step++) {
    const inside = 32.99 + (11.4 * step) / count;
    const outside = 32.99 + (11.4 * (step + 1)) / count;
    const height = (stylobate * (count - step)) / count;
    for (const direction of [-1, 1]) {
      const low = Math.min(direction * inside, direction * outside);
      const high = Math.max(direction * inside, direction * outside);
      box(out, 'step', [-23, 0, low], [23, height, high], light);
    }
  }
  if (detail) {
    for (const x of [-29, 29])
      for (const z of [-31, 31]) {
        box(
          out,
          'white',
          [x - 1.65, stylobate, z - 1.65],
          [x + 1.65, stylobate + 1.15, z + 1.65],
          light,
        );
        box(
          out,
          'step',
          [x - 0.8, stylobate + 1.15, z - 0.8],
          [x + 0.8, stylobate + 2.5, z + 0.8],
          pavement,
        );
        tube(out, 'white', [x, stylobate + 2.4, z], [x, stylobate + 4.75, z], 0.56, light, 7);
      }
  }
}

export const buildMaster = layered(
  function buildMaster(out) {
    palace(out, 2);
  },
  { grade: 0 },
);
export const buildDistrict = layered(
  function buildDistrict(out) {
    palace(out, 1);
  },
  { grade: 0 },
);
export const buildSkyline = layered(
  function buildSkyline(out) {
    palace(out, 0);
  },
  { grade: 0 },
);
