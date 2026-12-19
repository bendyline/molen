import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.87, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.8, metallic: 0 },
  cement: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  roof: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.87, metallic: 0 },
  doors: { graph: 'wood_vertical', slot: 'door', roughness: 0.79, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed platform and ticket glazing',
    slot: 'window',
    roughness: 0.47,
    metallic: 0.08,
  },
};
const limestone = [0.83, 0.74, 0.57],
  bulb = [0.88, 0.8, 0.61],
  white = [0.91, 0.87, 0.74],
  green = [0.27, 0.41, 0.34];
const pink = [0.6, 0.4, 0.34],
  path = [0.61, 0.56, 0.47],
  dark = [0.28, 0.3, 0.26],
  roof = [0.54, 0.55, 0.47];
function q(out, slot, p, c) {
  const normal = normalFor(...p.slice(0, 3));
  if (p.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      normal,
      [
        [0.5, 0],
        [1, 1],
        [0, 1],
      ],
      c,
    );
  else quad(out, slot, p, normal, c);
}
function ring(x, z, w, d, y) {
  return [
    [x - w / 2, y, z + d / 2],
    [x + w / 2, y, z + d / 2],
    [x + w / 2, y, z - d / 2],
    [x - w / 2, y, z - d / 2],
  ];
}
function panel(out, slot, x, y, w, h, z, c) {
  q(
    out,
    slot,
    [
      [x - w / 2, y, z],
      [x + w / 2, y, z],
      [x + w / 2, y + h, z],
      [x - w / 2, y + h, z],
    ],
    c,
  );
}
function entry(out, x, w, start, h, z, detail, door = false) {
  const radius = w / 2,
    spring = start + h - radius;
  panel(out, door ? 'doors' : 'glass', x, start, w, h - radius, z, door ? green : dark);
  const n = detail === 2 ? 10 : 5;
  const arc = (i, r, off) => [
    x + r * Math.cos((Math.PI * i) / n),
    spring + r * Math.sin((Math.PI * i) / n),
    z + off,
  ];
  for (let i = 0; i < n; i++) {
    q(
      out,
      door ? 'doors' : 'glass',
      [[x, spring, z], arc(i, radius, 0), arc(i + 1, radius, 0)],
      door ? green : dark,
    );
    q(
      out,
      'stone',
      [
        arc(i, radius, 0.027),
        arc(i, radius + 0.26, 0.035),
        arc(i + 1, radius + 0.26, 0.035),
        arc(i + 1, radius, 0.027),
      ],
      white,
    );
  }
  for (const dx of [-radius - 0.14, radius + 0.14])
    box(
      out,
      'stone',
      [x + dx - 0.1, start, z - 0.12],
      [x + dx + 0.1, spring + 0.05, z + 0.1],
      white,
    );
  if (detail === 2) {
    box(out, 'stone', [x - 0.04, start, z + 0.03], [x + 0.04, spring + 0.3, z + 0.09], bulb);
    box(
      out,
      'stone',
      [x - radius, start + h * 0.55, z + 0.03],
      [x + radius, start + h * 0.55 + 0.065, z + 0.09],
      bulb,
    );
  }
}
function crown(out, detail) {
  const n = detail === 2 ? 22 : 11;
  const width = 31.9,
    z = 16.3,
    bottom = 10.0;
  for (let j = 0; j < n; j++) {
    const a = (j / n - 0.5) * 2,
      b = ((j + 1) / n - 0.5) * 2;
    const yA = bottom + 4.65 * (1 - a * a),
      yB = bottom + 4.65 * (1 - b * b);
    const xA = (a * width) / 2,
      xB = (b * width) / 2;
    q(
      out,
      'wall',
      [
        [xA, bottom - 0.07, z],
        [xB, bottom - 0.07, z],
        [xB, yB, z],
        [xA, yA, z],
      ],
      bulb,
    );
    q(
      out,
      'stone',
      [
        [xA, yA - 0.29, z + 0.03],
        [xB, yB - 0.29, z + 0.03],
        [xB, yB + 0.04, z + 0.06],
        [xA, yA + 0.04, z + 0.06],
      ],
      white,
    );
    q(
      out,
      'stone',
      [
        [xA, yA + 0.04, z + 0.06],
        [xB, yB + 0.04, z + 0.06],
        [xB, yB + 0.04, z - 0.94],
        [xA, yA + 0.04, z - 0.94],
      ],
      white,
    );
  }
  if (detail) {
    box(out, 'stone', [-7.61, 11.03, 16.27], [7.61, 12.85, 16.36], white);
    box(out, 'wall', [-7.08, 11.38, 16.36], [7.08, 12.49, 16.46], pink);
  }
}
function junction(out, detail) {
  box(out, 'cement', [-39, 0, -18.4], [39, 0.54, 17.03], path);
  box(out, 'wall', [-37.85, 0.53, -17.5], [37.85, 8.09, 9.82], limestone);
  box(out, 'wall', [-38, 0.53, 6.2], [-15.6, 8.88, 13.91], limestone);
  box(out, 'wall', [15.6, 0.53, 6.2], [38, 8.88, 13.91], limestone);
  box(out, 'wall', [-16.1, 7.18, 7.1], [16.1, 10.03, 16.36], bulb);
  box(out, 'wall', [-15.5, 0.53, 9.35], [-9.39, 8.2, 16.2], bulb);
  box(out, 'wall', [9.39, 0.53, 9.35], [15.5, 8.2, 16.2], bulb);
  box(out, 'stone', [-16.4, 9.82, 6.8], [16.4, 10.12, 16.42], white);
  box(out, 'stone', [-38.24, 8.65, 13.64], [38.24, 9.02, 14.02], white);
  box(out, 'roof', [-37.5, 8.12, -17.68], [37.5, 8.29, 8.92], roof);
  loft(out, 'roof', [ring(0, -6, 34.6, 20.6, 8.23), ring(0, -6, 29.6, 2.62, 11.48)], roof);
  crown(out, detail);
  box(out, 'stone', [-9.6, 6.92, 13.66], [9.6, 7.44, 16.42], white);
  for (const x of [-7.3, 7.3]) {
    box(out, 'stone', [x - 0.46, 0.54, 14.87], [x + 0.46, 7.17, 15.89], white);
    box(out, 'stone', [x - 0.58, 6.56, 14.73], [x + 0.58, 7.01, 16.02], white);
  }
  if (detail) {
    entry(out, 0, 8.25, 0.56, 5.96, 9.9, detail, true);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const x = side * (18.2 + 4.91 * i);
        entry(out, x, 2.57, 0.72, 5.23, 13.96, detail, i === 0 || i === 3);
      }
    }
    if (detail === 2)
      for (const x of [-29, -21.4, -13.8, -6.2, 6.2, 13.8, 21.4, 29]) {
        box(out, 'stone', [x - 0.82, 0.54, -18.02], [x + 0.82, 7.11, -17.18], white);
      }
  }
}
export const buildMaster = outward(function buildMaster(out) {
  junction(out, 2);
});
export const buildDistrict = outward(function buildDistrict(out) {
  junction(out, 1);
});
export const buildSkyline = outward(function buildSkyline(out) {
  junction(out, 0);
});
