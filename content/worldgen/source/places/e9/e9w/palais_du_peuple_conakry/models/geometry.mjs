import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'concrete_panel', slot: 'wall', roughness: 0.88, metallic: 0 },
  trim: { graph: 'concrete_plain', slot: 'trim', roughness: 0.87, metallic: 0 },
  rail: { graph: 'metal_painted', slot: 'trim', roughness: 0.76, metallic: 0.15 },
  paving: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.9, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.52,
    metallic: 0.12,
    name: 'Blue green recessed glazing',
  },
};

const ivory = [0.84, 0.8, 0.69];
const bone = [0.74, 0.72, 0.64];
const foundation = [0.62, 0.62, 0.55];
const green = [0.29, 0.39, 0.38];
const shadowGreen = [0.23, 0.33, 0.34];
const deep = [0.29, 0.33, 0.32];
const trim = [0.65, 0.66, 0.6];

function face(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function pane(out, x0, x1, y0, y1, z, tint) {
  quad(
    out,
    'glass',
    [
      [x0, y0, z],
      [x1, y0, z],
      [x1, y1, z],
      [x0, y1, z],
    ],
    [0, 0, 1],
    tint,
  );
}

function screen(out, x0, x1, y0, y1, z, detail) {
  const columns = detail === 2 ? 14 : detail === 1 ? 8 : 4;
  const rows = detail === 2 ? 7 : detail === 1 ? 5 : 3;
  const material = detail ? 'trim' : 'wall';
  const w = (x1 - x0) / columns;
  const h = (y1 - y0) / rows;
  pane(out, x0, x1, y0, y1, z, shadowGreen);
  for (let i = 0; i <= columns; i++) {
    const x = x0 + i * w;
    quad(
      out,
      material,
      [
        [x - 0.12, y0, z + 0.062],
        [x + 0.12, y0, z + 0.062],
        [x + 0.12, y1, z + 0.062],
        [x - 0.12, y1, z + 0.062],
      ],
      [0, 0, 1],
      ivory,
    );
  }
  for (let j = 0; j <= rows; j++) {
    const y = y0 + j * h;
    quad(
      out,
      material,
      [
        [x0, y - 0.12, z + 0.091],
        [x1, y - 0.12, z + 0.091],
        [x1, y + 0.12, z + 0.091],
        [x0, y + 0.12, z + 0.091],
      ],
      [0, 0, 1],
      bone,
    );
  }
  if (detail)
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < columns; i++) {
        const x = x0 + (i + 0.5) * w;
        const y = y0 + (j + 0.5) * h;
        const zf = z + 0.092;
        const b = j % 2 === 0 ? 0.33 : 0.27;
        face(
          out,
          'trim',
          [
            [x - w * b, y - 0.18 * h, zf],
            [x, y - 0.36 * h, zf],
            [x + w * b, y + 0.16 * h, zf],
            [x, y + 0.3 * h, zf],
          ],
          j % 2 ? bone : ivory,
        );
      }
}

function stairs(out, side, detail) {
  const steps = detail === 2 ? 16 : detail === 1 ? 10 : 5;
  const top = 4.29;
  const length = 20.5;
  const near = 20.0;
  for (let i = 0; i < steps; i++) {
    const u = (near + (1 - (i + 1) / steps) * length) * side;
    const v = (near + (1 - i / steps) * length) * side;
    const height = 0.25 + ((top - 0.25) * (i + 1)) / steps;
    box(out, 'paving', [Math.min(u, v), 0.24, 24.4], [Math.max(u, v), height, 34.55], foundation);
  }
  const edge = side * near;
  if (detail)
    for (const z of [24.62, 34.3]) {
      tube(out, 'rail', [edge, top + 0.91, z], [side * (near + length), 1.16, z], 0.075, deep, 4);
      for (let i = 0; i <= 5; i++) {
        const x = side * (near + (i * length) / 5);
        const y = top + ((0.25 - top) * i) / 5;
        tube(out, 'rail', [x, y, z], [x, y + 0.91, z], 0.06, deep, 4);
      }
    }
}

function palace(out, detail) {
  box(out, 'paving', [-54.4, 0, -36.8], [54.4, 0.26, 36.85], foundation);
  box(out, 'wall', [-47, 0.22, -31.7], [47, 15.4, 18.65], bone);
  box(out, 'wall', [-32, 14.9, -25.2], [32, 19.6, 15.0], ivory);
  box(out, 'wall', [-20.5, 19.45, -16.45], [20.5, 22.47, 8.2], bone);
  box(out, 'trim', [-47.85, 14.63, -32.05], [47.85, 15.72, 19.1], ivory);
  box(out, 'trim', [-32.65, 19.18, -25.92], [32.65, 19.87, 15.41], ivory);
  box(out, 'trim', [-21.28, 22.19, -16.8], [21.28, 22.79, 8.44], ivory);
  box(out, 'wall', [-51.7, 0.23, -16.8], [-47.29, 11.72, 16.48], bone);
  box(out, 'wall', [47.29, 0.23, -16.8], [51.7, 11.72, 16.48], bone);
  box(out, 'trim', [-20.2, 0.25, 18.6], [20.2, 4.25, 34.54], bone);
  box(out, 'paving', [-20.4, 3.91, 18.42], [20.4, 4.35, 34.75], foundation);
  box(out, 'trim', [-23.02, 15.5, 18.3], [23.02, 17.32, 34.28], ivory);
  box(out, 'trim', [-23.4, 16.49, 18.18], [23.4, 17.52, 34.62], ivory);
  box(out, 'wall', [-12.8, 16.93, 18.31], [12.8, 19.5, 25.4], ivory);
  for (const x of [-18, -6, 6, 18]) {
    box(out, 'trim', [x - 0.45, 4.34, 31.34], [x + 0.45, 16.89, 32.24], ivory);
    if (detail) {
      box(out, 'trim', [x - 0.52, 4.31, 31.27], [x + 0.52, 4.72, 32.31], bone);
      box(out, 'trim', [x - 0.53, 15.61, 31.27], [x + 0.53, 16.25, 32.31], bone);
    }
  }
  for (const side of [-1, 1]) stairs(out, side, detail);
  screen(out, -46, -20.5, 4.08, 13.58, 18.7, detail);
  screen(out, 20.5, 46, 4.08, 13.58, 18.7, detail);
  pane(out, -18.58, 18.58, 4.55, 13.55, 18.71, green);
  pane(out, -42.35, -31.56, 2.05, 3.72, 18.69, shadowGreen);
  pane(out, 31.56, 42.35, 2.05, 3.72, 18.69, shadowGreen);
  box(out, 'glass', [-37.7, 7.2, -31.82], [37.7, 12.3, -31.62], shadowGreen);
  box(out, 'glass', [-18.6, 20.07, -16.58], [18.6, 21.85, -16.41], green);
  box(out, 'paving', [-10.2, 13.74, 18.63], [10.2, 14.16, 18.99], ivory);
  if (detail) {
    for (let i = 0; i <= 16; i++) {
      const x = -18.55 + (37.1 * i) / 16;
      box(out, 'rail', [x - 0.05, 4.53, 18.72], [x + 0.05, 13.56, 18.83], deep);
    }
    for (let i = 0; i <= 24; i++) {
      const x = -37.8 + (75.6 * i) / 24;
      box(out, 'trim', [x - 0.15, 7.16, -31.9], [x + 0.15, 12.32, -31.75], bone);
    }
    for (const y of [6.24, 10.72]) {
      box(out, 'rail', [-18.6, y - 0.05, 18.73], [18.6, y + 0.05, 18.82], deep);
    }
    for (const x of [-19.7, 19.7]) {
      tube(out, 'rail', [x, 5.27, 20.12], [x, 5.27, 34.53], 0.055, deep, 4);
      for (let i = 0; i <= 6; i++)
        tube(out, 'rail', [x, 4.35, 20.15 + i * 2.4], [x, 5.27, 20.15 + i * 2.4], 0.05, deep, 4);
    }
  }
}

export const buildSkyline = (out) => palace(out, 0);
export const buildDistrict = (out) => palace(out, 1);
export const buildMaster = (out) => palace(out, 2);
