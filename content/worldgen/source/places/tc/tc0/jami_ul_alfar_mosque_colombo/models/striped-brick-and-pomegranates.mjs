import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  redBrick: { graph: 'brick', slot: 'wall', roughness: 0.86, metallic: 0 },
  lightBrick: { graph: 'stucco', slot: 'trim', roughness: 0.79, metallic: 0 },
  stone: { graph: 'stone_granite', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.58, metallic: 0.25 },
  joinery: { graph: 'wood_plain', slot: 'trim', roughness: 0.75, metallic: 0 },
  glazing: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.12 },
};
const red = [0.57, 0.14, 0.13];
const white = [0.95, 0.89, 0.72];
const deepRed = [0.44, 0.105, 0.11];
const cream = [0.83, 0.77, 0.61];
const stone = [0.52, 0.44, 0.37];
const wood = [0.26, 0.16, 0.13];
const glass = [0.14, 0.21, 0.19];

function facePoint(side, u, y, plane) {
  if (side === 0) return [u, y, plane];
  if (side === 1) return [plane, y, -u];
  if (side === 2) return [-u, y, -plane];
  return [-plane, y, u];
}

function rectangle(out, side, slot, u0, u1, y0, y1, plane, tint) {
  const point = (u, y) => facePoint(side, u, y, plane);
  const p = [point(u0, y0), point(u1, y0), point(u1, y1), point(u0, y1)];
  quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
}

function arches(out, side, x, sill, springHeight, span, plane, detail) {
  const spring = sill + springHeight;
  const rimTop = span * 0.91;
  const segments = [4, 8, 12][detail];
  rectangle(
    out,
    side,
    'lightBrick',
    x - span - 0.15,
    x + span + 0.15,
    sill - 0.09,
    spring,
    plane,
    white,
  );
  rectangle(
    out,
    side,
    'glazing',
    x - span + 0.15,
    x + span - 0.15,
    sill + 0.13,
    spring + 0.009,
    plane + 0.034,
    glass,
  );
  const edge = (i, extra) => {
    const t = (i * Math.PI) / segments;
    return facePoint(
      side,
      x + (span + extra) * Math.cos(t),
      spring + (rimTop + extra) * Math.sin(t),
      plane + 0.052,
    );
  };
  for (let i = 0; i < segments; i++) {
    const inner = [facePoint(side, x, spring, plane + 0.046), edge(i, -0.16), edge(i + 1, -0.16)];
    out.addTriangle(
      'glazing',
      'palette:#ffffff',
      inner,
      normalFor(...inner),
      [
        [0.5, 0],
        [0, 1],
        [1, 1],
      ],
      glass,
    );
    const moulding = [edge(i, -0.16), edge(i, 0.108), edge(i + 1, 0.108), edge(i + 1, -0.16)];
    quad(
      out,
      i % 2 === 0 ? 'redBrick' : 'lightBrick',
      moulding,
      normalFor(...moulding.slice(0, 3)),
      i % 2 === 0 ? red : white,
    );
  }
  if (detail === 2) {
    for (const offset of side === 0 ? [-0.39, 0, 0.39] : [0]) {
      const u = x + offset * span;
      beam(
        out,
        'joinery',
        facePoint(side, u, sill + 0.14, plane + 0.067),
        facePoint(side, u, spring + rimTop * 0.59, plane + 0.067),
        0.055,
        0.048,
        wood,
      );
    }
  }
}

function mass(out, detail) {
  box(out, 'stone', [-15.77, 0, -18.4], [15.77, 0.71, 17.03], stone);
  box(out, 'redBrick', [-15.3, 0.68, -18.0], [15.3, 18.54, 9.5], red);
  box(out, 'redBrick', [-10.74, 0.67, 8.92], [10.74, 12.12, 16.62], red);
  for (let i = 0; i < (detail === 0 ? 9 : 31); i++) {
    const divide = detail === 0 ? 1.93 : 0.58;
    const y = 0.85 + i * divide;
    const h = divide * 0.39;
    box(out, 'lightBrick', [-15.32, y, -18.03], [15.32, y + h, 9.531], white);
    if (y < 11.78) box(out, 'lightBrick', [-10.76, y, 8.94], [10.76, y + h, 16.64], white);
  }
  for (const [y, r] of [
    [5.38, 0.2],
    [9.62, 0.22],
    [14.34, 0.32],
    [18.48, 0.38],
  ]) {
    box(out, 'lightBrick', [-15.3 - r, y, -18.0 - r], [15.3 + r, y + 0.37, 9.5 + r], cream);
  }
  box(out, 'roof', [-15.04, 18.56, -17.71], [15.04, 18.74, 9.26], deepRed);
  box(out, 'lightBrick', [-10.93, 11.98, 8.8], [10.93, 12.42, 16.77], cream);
  const bays = detail === 0 ? [-6.0, 0, 6.0] : [-7.35, -3.68, 0, 3.68, 7.35];
  for (const x of bays)
    for (const [y, h] of [
      [0.91, 2.62],
      [6.14, 2.06],
    ]) {
      arches(out, 0, x, y, h, x === 0 ? 1.14 : 0.92, 16.71, detail);
    }
  const sizes = [9.48, 15.31, 18.02, 15.31];
  for (let side = 0; side < 4; side++) {
    if (detail === 0) continue;
    const plane = sizes[side];
    const count = detail === 1 ? 4 : 7;
    for (let i = 0; i < count; i++) {
      const x = -11.2 + (22.4 * (i + 0.5)) / count - (side === 1 ? 3.0 : 0);
      for (const y of detail === 1 ? [6.45, 15.18] : [2.17, 6.45, 10.83, 15.18]) {
        if (side === 0 && y < 12 && Math.abs(x) < 10.8) continue;
        arches(out, side, x, y, 1.75, 0.77, plane + 0.033, detail);
      }
    }
  }
}

function pomegranate(out, center, baseY, radius, height, detail) {
  const profile = [
    [0, 0.47],
    [0.08, 0.77],
    [0.25, 0.98],
    [0.44, 1.0],
    [0.63, 0.82],
    [0.8, 0.52],
    [0.91, 0.21],
    [1, 0.05],
  ];
  const outline = detail === 0 ? [profile[0], profile[2], profile[4], profile[7]] : profile;
  const sides = [6, 8, 24][detail];
  const p = ([y, r], i) => {
    const a = (i * Math.PI * 2) / sides;
    return [
      center[0] + Math.cos(a) * r * radius,
      baseY + y * height,
      center[1] + Math.sin(a) * r * radius,
    ];
  };
  for (let j = 1; j < outline.length; j++)
    for (let i = 0; i < sides; i++) {
      const points = [
        p(outline[j - 1], i + 1),
        p(outline[j - 1], i),
        p(outline[j], i),
        p(outline[j], i + 1),
      ];
      const light = Math.floor(i / Math.max(1, sides / 12)) % 2 === 0;
      quad(
        out,
        light ? 'lightBrick' : 'redBrick',
        points,
        normalFor(...points.slice(0, 3)),
        light ? white : red,
      );
    }
  tube(
    out,
    'roof',
    [center[0], baseY + height - 0.03, center[1]],
    [center[0], baseY + height + 0.62, center[1]],
    0.055,
    cream,
    6,
  );
}

function turret(out, x, z, base, height, radius, detail) {
  const top = base + height;
  if (detail === 0) {
    profile(
      out,
      [
        [base, radius * 0.84, radius * 0.84],
        [top, radius * 0.73, radius * 0.73, 'redBrick', red],
      ],
      6,
      [x, z],
    );
    pomegranate(out, [x, z], top, radius, radius * 1.24, detail);
    return;
  }
  const layers = [[base, radius * 0.87, radius * 0.87]];
  const bands = detail === 2 ? 16 : 8;
  for (let i = 1; i <= bands; i++) {
    const r = radius * (0.88 - (0.24 * i) / bands + (i === bands ? 0.18 : 0));
    layers.push([
      base + (height * i) / bands,
      r,
      r,
      i % 2 === 0 ? 'lightBrick' : 'redBrick',
      i % 2 === 0 ? white : red,
    ]);
  }
  profile(out, layers, detail === 2 ? 16 : 8, [x, z]);
  pomegranate(out, [x, z], top, radius, radius * 1.24, detail);
}

function entranceOrnament(out, detail) {
  const masonryPanel = (left, right, bottom, columns, rows) => {
    const tile = (right - left) / columns;
    const top = bottom + rows * tile;
    rectangle(
      out,
      0,
      'redBrick',
      left - 0.12,
      right + 0.12,
      bottom - 0.12,
      top + 0.12,
      16.755,
      deepRed,
    );
    for (let y = 0; y < rows; y++) {
      for (let x = y % 2; x < columns; x += 2) {
        const u = left + x * tile;
        const v = bottom + y * tile;
        rectangle(out, 0, 'lightBrick', u, u + tile, v, v + tile, 16.76, white);
      }
    }
  };
  masonryPanel(-2.76, 2.76, 4.97, detail === 2 ? 16 : 10, 2);
  for (const x of [-4.6, 4.6]) {
    const left = x - 1.38;
    const right = x + 1.38;
    masonryPanel(left, right, 10.69, detail === 2 ? 8 : 6, 2);
    box(out, 'lightBrick', [left - 0.21, 9.92, 16.49], [right + 0.21, 10.11, 17.36], cream);
    box(out, 'redBrick', [left - 0.16, 10.1, 17.18], [right + 0.16, 10.54, 17.35], red);
    rectangle(out, 0, 'lightBrick', left - 0.16, right + 0.16, 10.24, 10.34, 17.354, white);
  }
  if (detail === 2) {
    for (const x of [-10.27, -2.16, 2.16, 10.27]) {
      tube(out, 'redBrick', [x, 0.7, 16.72], [x, 11.89, 16.72], 0.21, red, 10);
      for (let y = 1.22; y < 11.89; y += 0.53) {
        tube(out, 'lightBrick', [x, y, 16.72], [x, y + 0.2, 16.72], 0.216, white, 10);
      }
    }
  }
}

function build(out, detail) {
  mass(out, detail);
  if (detail > 0) entranceOrnament(out, detail);
  for (const x of [-13.9, 13.9]) {
    turret(out, x, -15.94, 16.81, 5.1, 1.54, detail);
    turret(out, x, 7.86, 16.09, 5.43, 1.63, detail);
  }
  for (const x of [-9.09, 9.09]) turret(out, x, 15.99, 10.71, 4.36, 1.41, detail);
  box(out, 'redBrick', [-2.01, 11.85, 13.53], [2.01, 16.53, 16.68], red);
  box(out, 'lightBrick', [-2.2, 15.88, 13.37], [2.2, 16.5, 16.82], cream);
  rectangle(out, 0, 'lightBrick', -0.87, 0.87, 13.55, 15.29, 16.72, white);
  if (detail > 0) {
    beam(out, 'joinery', [0, 14.42, 16.77], [0.48, 14.64, 16.77], 0.058, 0.05, wood);
    beam(out, 'joinery', [0, 14.42, 16.77], [-0.24, 14.97, 16.77], 0.049, 0.045, wood);
  }
  pomegranate(out, [0, 15.03], 16.49, 1.94, 2.37, detail);
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
