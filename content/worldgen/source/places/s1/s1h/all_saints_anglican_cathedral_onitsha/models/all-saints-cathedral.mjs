/** Semi-parabolic nave, ironstone walls, red entrance screen and detached bell tower. */
import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fbox,
  gableRoof,
  opening,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  ironstone: { slot: 'wall', graph: 'brick_stack', roughness: 0.88, metallic: 0 },
  concrete: { slot: 'trim', graph: 'concrete_panel', roughness: 0.87, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  brick: { slot: 'trim', graph: 'clay_fired', roughness: 0.9, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.74, metallic: 0.18 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35, metallic: 0.08 },
};

const ironstone = rgb('795644');
const ironstoneEdge = rgb('8c6353');
const red = rgb('8e4c40');
const pale = rgb('e2dfd0');
const shaded = rgb('c6c3b8');
const paving = rgb('9f9589');
const zinc = rgb('8f9490');
const lowerGlass = rgb('4f524b');
const black = rgb('292d2b');

const levels = {
  skyline: { curve: 6, arch: 4, lattice: 2, rows: 1, stairs: 3, mullions: false },
  district: { curve: 14, arch: 8, lattice: 7, rows: 5, stairs: 6, mullions: false },
  street: { curve: 22, arch: 12, lattice: 12, rows: 8, stairs: 9, mullions: true },
  closeup: { curve: 32, arch: 16, lattice: 16, rows: 10, stairs: 12, mullions: true },
};

function shellProfile(halfWidth, spring, rise, steps, z) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = (2 * i) / steps - 1;
    return [halfWidth * t, spring + rise * (1 - t * t), z];
  });
}

function naveShell(out, options) {
  const front = shellProfile(19.5, 13.15, 14.65, options.curve, 28.8);
  const back = shellProfile(19.5, 13.15, 14.65, options.curve, -34.2);
  const bottom = ([x, , z]) => [x, 12.9, z];
  abox(out, 'ironstone', [-19.5, 1.5, -34.2], [19.5, 12.91, 28.8], ironstone);
  for (let i = 0; i < options.curve; i++) {
    let a = front[i];
    let b = front[i + 1];
    quad4(out, 'concrete', bottom(a), bottom(b), b, a, shaded);
    a = back[i];
    b = back[i + 1];
    quad4(out, 'ironstone', bottom(b), bottom(a), a, b, ironstone);
  }

  const roofFront = shellProfile(20.2, 13.07, 15.03, options.curve, 30.45);
  const roofBack = shellProfile(20.2, 13.07, 15.03, options.curve, -35.05);
  for (let i = 0; i < options.curve; i++) {
    quad4(out, 'roof', roofBack[i + 1], roofBack[i], roofFront[i], roofFront[i + 1], zinc);
    quad4(out, 'concrete', front[i], front[i + 1], roofFront[i + 1], roofFront[i], shaded);
    quad4(out, 'concrete', back[i + 1], back[i], roofBack[i], roofBack[i + 1], shaded);
  }
  beamPath(out, 'concrete', roofFront, 0.92, 0.9, pale);
  beamPath(out, 'concrete', roofBack, 0.62, 0.66, shaded);
  if (options.mullions) {
    for (const j of [1, 2, 3]) {
      const z = -34 + j * 15.65;
      beamPath(out, 'roof', shellProfile(20.2, 13.11, 15.04, options.curve, z), 0.075, 0.15, zinc);
    }
  }

  for (const side of [-1, 1]) {
    const x = side * 20.8;
    const skin = side > 0 ? facade([x, 27.5], [0, -1]) : facade([x, -34.15], [0, 1]);
    fbox(out, 'ironstone', skin, 0, 61.65, 1.5, 9.76, -1.9, 0.01, ironstone);
    fbox(out, 'concrete', skin, 0, 61.65, 9.61, 10.06, -1.47, 0.38, pale);
    fbox(out, 'concrete', skin, 0, 61.65, 1.49, 1.99, -1.29, 0.18, shaded);
    for (let bay = 0; bay <= 4; bay++) {
      const u = 0.45 + (60.72 * bay) / 4;
      fbox(out, 'concrete', skin, u - 0.34, u + 0.34, 1.85, 12.96, -0.49, 0.58, pale);
    }
    for (let bay = 0; bay < 4; bay++) {
      const u = 8.04 + (60.72 * bay) / 4;
      for (const position of options.rows > 1 ? [-3.1, 0, 3.1] : [0]) {
        opening(out, skin, u + position, 3.3, 1.62, 4.61, {
          head: options.rows > 1 ? 'round' : 'flat',
          glassSlot: 'glass',
          frameSlot: 'concrete',
          glass: lowerGlass,
          frame: shaded,
          frameWidth: options.mullions ? 0.115 : 0,
          frameDepth: 0.2,
          d: 0.031,
          mullions: options.mullions ? 1 : 0,
        });
      }
    }
  }
}

function starWindow(out, broadRadius, narrowRadius, z, color, slot) {
  const center = [0, 20.55, z];
  const points = Array.from({ length: 16 }, (_, i) => {
    const angle = Math.PI / 2 + (i * Math.PI) / 8;
    const radius = i % 2 === 0 ? broadRadius : narrowRadius;
    return [radius * Math.cos(angle), center[1] + radius * Math.sin(angle), z];
  });
  for (let i = 0; i < points.length; i++)
    tri(out, slot, center, points[i], points[(i + 1) % points.length], color);
}

function entryLattice(out, options, x0, x1, y0, y1, z, color, slot) {
  const panelWidth = x1 - x0;
  const dz = 0.23;
  const bar = options.mullions ? 0.135 : 0.21;
  for (let row = 0; row <= options.rows; row++) {
    const y = y0 + ((y1 - y0) * row) / options.rows;
    abox(out, slot, [x0, y - bar / 2, z - dz], [x1, y + bar / 2, z], color);
  }
  for (let i = 0; i < options.lattice; i++) {
    const left = x0 + (panelWidth * i) / options.lattice;
    const right = x0 + (panelWidth * (i + 1)) / options.lattice;
    const middle = (left + right) / 2;
    abox(out, slot, [middle - bar / 2, y0, z - dz], [middle + bar / 2, y1, z], color);
    if (options.mullions) {
      for (let row = 0; row < options.rows; row++) {
        const y = y0 + ((y1 - y0) * (row + 0.5)) / options.rows;
        abox(
          out,
          slot,
          [left + bar / 2, y - 0.085, z - dz],
          [right - bar / 2, y + 0.085, z],
          color,
        );
      }
    }
  }
}

function frontEntry(out, options) {
  const front = facade([0, 30.77], [1, 0]);
  starWindow(out, 4.43, 2.63, 29.29, pale, 'concrete');
  starWindow(out, 4.06, 2.39, 29.32, black, 'glass');

  fbox(out, 'ironstone', front, -18.9, 18.9, 1.5, 11.05, -1.99, 0.03, ironstone);
  fbox(out, 'glass', front, -10.6, 10.6, 1.66, 11, 0.046, 0.085, lowerGlass);
  fbox(out, 'concrete', front, -18.08, 18.08, 12.18, 12.95, -0.95, 2.28, pale, {
    bottom: true,
  });
  for (const x of [-18.6, -10.5, 10.5, 18.6]) {
    fbox(out, 'concrete', front, x - 0.46, x + 0.46, 1.5, 12.53, -0.25, 0.64, pale);
  }

  entryLattice(out, options, -17.98, -11.07, 2.27, 11.1, 31.18, pale, 'concrete');
  entryLattice(out, options, 11.07, 17.98, 2.27, 11.1, 31.18, pale, 'concrete');
  const inner = { ...options, lattice: options.lattice + 2 };
  entryLattice(out, inner, -10.07, 10.07, 6.02, 12.09, 31.33, red, 'brick');
  for (const u of [-7.7, -3.91, 0, 3.91, 7.7]) {
    opening(out, front, u, 1.7, 3.19, 4.12, {
      glassSlot: 'glass',
      frameSlot: 'brick',
      glass: black,
      frame: red,
      frameWidth: options.mullions ? 0.15 : 0,
      frameDepth: 0.28,
      d: 0.095,
      mullions: options.mullions ? 1 : 0,
    });
  }
  for (let i = 0; i < options.stairs; i++) {
    const y = 1.62 - (1.53 * i) / options.stairs;
    const z = 30.81 + (8.2 * i) / options.stairs;
    abox(out, 'paving', [-19.35, 0, z], [19.35, y, z + 8.24 / options.stairs], paving);
  }
}

function belfry(out, options) {
  const tx = -28.35;
  const tz = 19.55;
  const rim = [
    [tx - 3.95, tz + 3.95],
    [tx + 3.95, tz + 3.95],
    [tx + 3.95, tz - 3.95],
    [tx - 3.95, tz - 3.95],
  ];
  abox(out, 'paving', [tx - 4.23, 0, tz - 4.24], [tx + 4.24, 0.61, tz + 4.24], paving);
  abox(out, 'ironstone', [tx - 3.95, 0.6, tz - 3.95], [tx + 3.95, 25.28, tz + 3.95], ironstone);
  for (const y of [10.27, 19.23, 24.77, 33.29]) {
    abox(out, 'concrete', [tx - 4.08, y, tz - 4.08], [tx + 4.08, y + 0.41, tz + 4.08], pale);
  }
  for (let i = 0; i < rim.length; i++) {
    const F = wallFace(rim[i], rim[(i + 1) % rim.length]);
    const u = F.length / 2;
    const axis = roundArch(2.6, options.arch);
    for (let j = 0; j < axis.length - 1; j++) {
      const [x0, y0] = axis[j];
      const [x1, y1] = axis[j + 1];
      quad4(
        out,
        'ironstone',
        F.P(u + x0, 29.5 + y0),
        F.P(u + x1, 29.5 + y1),
        F.P(u + x1, 33.3),
        F.P(u + x0, 33.3),
        ironstoneEdge,
      );
      quad4(
        out,
        'concrete',
        F.P(u + x0, 29.5 + y0, -0.42),
        F.P(u + x1, 29.5 + y1, -0.42),
        F.P(u + x1, 29.5 + y1),
        F.P(u + x0, 29.5 + y0),
        shaded,
      );
    }
    fbox(out, 'ironstone', F, 0.015, u - 2.6, 25.22, 33.3, -0.47, 0.01, ironstone);
    fbox(out, 'ironstone', F, u + 2.6, F.length - 0.015, 25.22, 33.3, -0.47, 0.01, ironstone);
    opening(out, F, u, 18.15, 1.2, 4.48, {
      head: options.rows > 1 ? 'round' : 'flat',
      glassSlot: 'glass',
      frameSlot: 'concrete',
      glass: lowerGlass,
      frame: shaded,
      frameWidth: options.mullions ? 0.1 : 0,
      frameDepth: 0.16,
      d: 0.02,
    });
    if (options.mullions) {
      fbox(out, 'brick', F, u - 2.6, u + 2.6, 27.03, 27.18, -0.27, -0.12, red);
      for (const x of [-2.25, -1.5, -0.75, 0, 0.75, 1.5, 2.25]) {
        fbox(out, 'brick', F, u + x - 0.065, u + x + 0.065, 25.23, 27.14, -0.27, -0.12, red);
      }
    }
  }
  gableRoof(out, 'roof', [tx, tz - 3.9], [tx, tz + 3.9], 8.1, 33.72, 36.05, pale, {
    overhang: 0.37,
    endSlot: 'concrete',
    endColor: pale,
  });
  beam(out, 'roof', [tx, 35.86, tz], [tx, 38, tz], 0.12, 0.12, zinc);
  beam(out, 'roof', [tx - 0.62, 37.24, tz], [tx + 0.62, 37.24, tz], 0.12, 0.12, zinc);
}

function build(out, options) {
  abox(out, 'paving', [-21.54, 0, -35.11], [21.54, 1.5, 30.82], paving);
  naveShell(out, options);
  frontEntry(out, options);
  belfry(out, options);
}

export const buildSkyline = (out) => build(out, levels.skyline);
export const buildDistrict = (out) => build(out, levels.district);
export const buildStreet = (out) => build(out, levels.street);
export const buildCloseup = (out) => build(out, levels.closeup);
