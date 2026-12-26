import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  tile: { graph: 'tile_ceramic', slot: 'foundation', roughness: 0.85, metallic: 0 },
  concrete: { graph: 'concrete_panel', slot: 'wall', roughness: 0.86, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.57, metallic: 0.2 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.9, metallic: 0 },
  glazing: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.25, metallic: 0.21 },
};
const concrete = [0.73, 0.71, 0.65];
const aluminum = [0.61, 0.64, 0.61];
const dark = [0.24, 0.31, 0.31];
const glass = [0.16, 0.25, 0.29];
const lightGlass = [0.21, 0.31, 0.34];
const halfWidth = 21.55;
const halfDepth = 22.85;
const pedestalTop = 121 * 0.3048;
const roof = 514 * 0.3048;

function ring(x, z, y, chamfer) {
  return [
    [-x + chamfer, y, z],
    [x - chamfer, y, z],
    [x, y, z - chamfer],
    [x, y, -z + chamfer],
    [x - chamfer, y, -z],
    [-x + chamfer, y, -z],
    [-x, y, -z + chamfer],
    [-x, y, z - chamfer],
  ];
}

function rectangle(out, slot, side, sign, a, b, lo, hi, offset, color) {
  const plane = sign * ((side === 'x' ? halfWidth : halfDepth) + offset);
  const point = side === 'x' ? (u, y) => [plane, y, u] : (u, y) => [u, y, plane];
  const p = [point(a, lo), point(b, lo), point(b, hi), point(a, hi)];
  if ((side === 'x') === sign > 0) p.reverse();
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function pedestal(out, detail) {
  const bands = [
    [0, 10.76, 10.56],
    [1.55, 10.6, 10.42],
    [5.85, 10.41, 10.26],
    [12.2, 10.62, 10.67],
    [18.35, 10.71, 12.06],
    [23.51, 12.23, 13.59],
    [28.26, 14.37, 15.74],
    [31.92, 16.68, 18.04],
    [34.72, 19.0, 20.36],
    [pedestalTop, halfWidth, halfDepth],
  ];
  const rings = bands
    .filter((_, i) => detail > 0 || i % 2 === 0 || i === bands.length - 1)
    .map(([y, x, z]) =>
      ring(x, z, y, 0.82 + (y / pedestalTop) * 0.33).map(([a, b, c]) => [
        a - 0.84 * (1 - y / pedestalTop),
        b,
        c - 1.16 * (1 - y / pedestalTop),
      ]),
    );
  loft(out, 'tile', rings, concrete);
  loft(
    out,
    'concrete',
    [
      // Extend the existing footing below the retained downhill terrain.
      ring(11.04, 10.84, -1.1, 0.84).map(([x, y, z]) => [x - 0.84, y, z - 1.16]),
      ring(11.04, 10.84, 0, 0.84).map(([x, y, z]) => [x - 0.84, y, z - 1.16]),
      ring(10.89, 10.69, 0.48, 0.84).map(([x, y, z]) => [x - 0.83, y, z - 1.14]),
    ],
    concrete,
  );
  fifthAvenueEntry(out, detail);
}

function fifthAvenueEntry(out, detail) {
  const south = -5.4;
  const north = 3.0;
  const stone = [0.73, 0.72, 0.68];
  const threshold = 3.4;
  const stairStart = 16.67;
  const toe = 20.52;
  const toeHeight = 1.62;
  const rises = 11;
  const profile = [[14.9, threshold], [stairStart, threshold]];
  // The 2022 open street photograph shows a long, railed flight. The bottom
  // few steps are cropped, so eleven rises and their widths are representative.
  // Bare-earth and native paving controls constrain the crossfall at the toe.
  if (detail === 0) {
    profile.push([toe, toeHeight]);
  } else {
    for (let step = 1; step <= rises; step++) {
      const x = stairStart + (toe - stairStart) * (step / rises);
      const y = threshold + (toeHeight - threshold) * (step / rises);
      profile.push([x - 0.12, profile.at(-1)[1]], [x, y + 0.06], [x, y]);
    }
  }
  profile.push([20.82, toeHeight]);
  const point = (x, y, z) => {
    const fall = Math.min(1, Math.max(0, (x - stairStart) / (toe - stairStart)));
    return [x, y + fall * (z + 1.2) * 0.042, z];
  };
  const face = (slot, a, b, c, d, tint) => quad(out, slot, [a, b, c, d], normalFor(a, b, c), tint);
  const foundation = 0.58;
  for (let i = 1; i < profile.length; i++) {
    const [x0, y0] = profile[i - 1];
    const [x1, y1] = profile[i];
    const a = point(x0, y0, north);
    const b = point(x1, y1, north);
    const c = point(x1, y1, south);
    const d = point(x0, y0, south);
    face('concrete', a, b, c, d, stone);
    if (x0 === x1) continue;
    face('concrete', [x0, foundation, north], [x1, foundation, north], b, a, stone);
    face('concrete', [x1, foundation, south], [x0, foundation, south], d, c, stone);
  }
  const end = profile.at(-1)[0];
  face('concrete', [end, foundation, north], [end, foundation, south],
    point(end, toeHeight, south), point(end, toeHeight, north), stone);

  // Confine the modern lobby to its mapped tower parcel. The larger adjacent
  // retail podium remains a separate mapped volume.
  const front = 15.35;
  const head = 7.17;
  const upperHead = 9.1;
  box(out, 'concrete', [9.5, 0.65, south - 1.12], [16.02, upperHead + 0.23, south - 0.04], stone);
  box(out, 'concrete', [9.5, 0.65, north + 0.04], [16.02, upperHead - 0.12, north + 0.96], stone);
  box(out, 'concrete', [9.65, upperHead, south - 0.13], [15.58, upperHead + 0.18, north + 0.13], stone);
  box(out, 'metal', [9.68, threshold - 0.08, south], [front, upperHead - 0.06, north], dark);
  box(out, 'concrete', [14.92, head, south - 0.22], [16.53, head + 0.20, north + 0.22], stone);
  if (detail === 0) return;

  for (let i = 0; i < 6; i++) {
    const left = south + ((north - south) * i) / 6 + 0.045;
    const right = left + (north - south) / 6 - 0.09;
    for (const [bottom, top] of [
      [threshold, head - 0.12],
      [head + 0.27, upperHead - 0.15],
    ]) {
      quad(
        out,
        'glazing',
        [
          [front + 0.02, bottom, right],
          [front + 0.02, bottom, left],
          [front + 0.02, top, left],
          [front + 0.02, top, right],
        ],
        [1, 0, 0],
        i === 2 || i === 3 ? lightGlass : glass,
      );
    }
    if (i === 2 || i === 3) {
      const middle = (left + right) / 2;
      box(
        out,
        'metal',
        [front, threshold + 1.22, middle - 0.018],
        [front + 0.12, threshold + 1.29, middle + 0.018],
        aluminum,
      );
    }
  }
  const stations = [16.83, 17.67, 18.57, 19.47, 20.37];
  for (const z of [south + 0.38, -2.32, 0.30, north - 0.38]) {
    const rail = stations.map(x => {
      const next = profile.findIndex(([station]) => station > x);
      const [a,low] = profile[next - 1], [b,high] = profile[next];
      return point(x, low + (high - low) * ((x - a) / (b - a)), z);
    });
    for (const [x, y, z] of rail) box(out, 'metal', [x - 0.027, y, z - 0.027],
      [x + 0.027, y + 0.94, z + 0.027], aluminum);
    for (let i = 1; i < rail.length; i++) {
      const [x0,y0] = rail[i-1], [x1,y1] = rail[i];
      const beam = (x, y, d) => [x,y+0.94,z+d];
      face('metal', beam(x0,y0,0.026), beam(x1,y1,0.026), beam(x1,y1,-0.026), beam(x0,y0,-0.026), aluminum);
      face('metal', beam(x0,y0-0.042,0.026), beam(x1,y1-0.042,0.026), beam(x1,y1,0.026), beam(x0,y0,0.026), aluminum);
      face('metal', beam(x1,y1-0.042,-0.026), beam(x0,y0-0.042,-0.026), beam(x0,y0,-0.026), beam(x1,y1,-0.026), aluminum);
    }
  }
}

function office(out, detail) {
  const start = pedestalTop + 0.8;
  const crownStart = roof - 8.8;
  const shaftRing = (y) => ring(halfWidth, halfDepth, y, 1.15);
  const shaftConcrete = [0.77, 0.79, 0.8];
  const crownMetal = [0.85, 0.86, 0.88];
  const glazingShadow = [0.102, 0.116, 0.133];
  const glazingTint = [0.12, 0.143, 0.166];
  const glazingLight = [0.151, 0.163, 0.183];
  // The short pale roof band and the pale soffit frame the dark office shaft.
  loft(out, 'concrete', [shaftRing(pedestalTop), shaftRing(start)], shaftConcrete, { cap: false });
  loft(out, 'glazing', [shaftRing(start), shaftRing(crownStart)], glazingShadow, { cap: false });
  loft(out, 'metal', [shaftRing(crownStart), shaftRing(roof - 0.45)], crownMetal, { cap: false });
  loft(
    out,
    'roof',
    [
      ring(halfWidth + 0.04, halfDepth + 0.04, roof - 0.47, 1.15),
      ring(halfWidth + 0.04, halfDepth + 0.04, roof, 1.15),
    ],
    concrete,
  );

  const floors = 29;
  const floorHeight = (crownStart - start) / floors;
  for (const side of ['x', 'z']) {
    const limit = (side === 'x' ? halfDepth : halfWidth) - 1.18;
    const plane = side === 'x' ? halfWidth : halfDepth;
    const fullBays = side === 'x' ? 15 : 14;
    const bays = detail === 0 ? Math.ceil(fullBays / 2) : fullBays;
    const span = (limit * 2) / bays;
    const halfFin = span * 0.169;
    const projection = detail === 2 ? 0.12 : 0.034;
    for (const sign of [-1, 1]) {
      const inner = sign * (plane - 0.025);
      const outer = sign * (plane + projection);
      const [low, high] = [Math.min(inner, outer), Math.max(inner, outer)];
      for (let i = 0; i <= bays; i++) {
        const center = -limit + i * span;
        const left = Math.max(center - halfFin, -limit);
        const right = Math.min(center + halfFin, limit);
        if (side === 'x') {
          box(out, 'concrete', [low, start, left], [high, crownStart, right], shaftConcrete);
        } else {
          box(out, 'concrete', [left, start, low], [right, crownStart, high], shaftConcrete);
        }
      }
      for (let bay = 0; bay < bays; bay++) {
        const left = -limit + bay * span + halfFin;
        const right = left + span - 2 * halfFin;
        if (detail < 2) {
          rectangle(out, 'glazing', side, sign, left, right, start, crownStart, 0.018, glazingTint);
          continue;
        }
        // The subdued floor joints stay in the glass strips instead of interrupting the mullions.
        for (let floor = 0; floor < floors; floor++) {
          const bottom = start + floor * floorHeight;
          const tint = (bay + floor * 3) % 11 === 0 ? glazingLight : glazingTint;
          rectangle(out, 'glazing', side, sign, left, right, bottom + 0.035, bottom + floorHeight - 0.08, 0.018, tint);
        }
      }
    }
  }
  if (detail > 0) box(out, 'roof', [-7.8, roof - 1.3, -6.1], [7.7, roof - 0.08, 6.3], dark);
}

function build(out, detail) {
  pedestal(out, detail);
  office(out, detail);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
