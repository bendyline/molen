/** Coastal Montaza palace with contrasting masonry, stacked loggias and a main campanile. */
import {
  beam,
  sphere,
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
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.88, metallic: 0 },
  brick: { slot: 'wall', graph: 'brick_stack', roughness: 0.87, metallic: 0 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.84, metallic: 0 },
  marble: { slot: 'foundation', graph: 'stone_marble', roughness: 0.86, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.73, metallic: 0.12 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.37, metallic: 0.1 },
};

const pale = rgb('d6c9ac');
const warm = rgb('bcaf92');
const trim = rgb('cfc2a7');
const edge = rgb('e0d4bb');
const brown = rgb('a27764');
const darker = rgb('966c5a');
const clay = rgb('ad755c');
const tile = rgb('9d715d');
const dark = rgb('56594d');
const iron = rgb('596359');
const marble = rgb('d5cdb8');
const paving = rgb('a19d8a');

const levels = {
  skyline: { bays: 3, arches: 2, bands: 0, stair: 4, lion: 0, fine: false },
  district: { bays: 5, arches: 6, bands: 2, stair: 7, lion: 0, fine: false },
  street: { bays: 7, arches: 10, bands: 4, stair: 10, lion: 8, fine: true },
  closeup: { bays: 9, arches: 14, bands: 6, stair: 13, lion: 12, fine: true },
};

function elevation(out, F, width, height, options) {
  const count = Math.max(2, Math.round((width * options.bays) / 32));
  const bay = width / count;
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) * bay;
    for (const y of [6.09, 13.2]) {
      if (y + 3.2 >= height) continue;
      opening(out, F, u, y, Math.min(2.29, bay * 0.45), 3.68, {
        head: options.bays >= 9 ? 'round' : 'flat',
        glassSlot: 'glass',
        frameSlot: 'wall',
        glass: dark,
        frame: edge,
        frameWidth: options.fine ? 0.18 : 0,
        frameDepth: 0.21,
        d: 0.05,
        mullions: options.bays >= 9 ? 1 : 0,
      });
    }
  }
  for (let i = 0; i < options.bands; i++) {
    const y = 5.1 + i * 2.83;
    if (y + 0.32 > height) continue;
    fbox(out, 'brick', F, 0, width, y, y + 0.29, 0.02, 0.067, brown);
  }
}

function palaceWing(out, volume, options) {
  const [x0, x1, z0, z1, eaves, peak, tint] = volume;
  abox(out, 'wall', [x0, 1.09, z0], [x1, eaves, z1], tint);
  abox(
    out,
    'wall',
    [x0 - 0.35, eaves - 0.33, z0 - 0.32],
    [x1 + 0.35, eaves + 0.32, z1 + 0.32],
    pale,
  );
  gableRoof(
    out,
    'roof',
    [(x0 + x1) / 2, z0],
    [(x0 + x1) / 2, z1],
    x1 - x0,
    eaves + 0.3,
    peak,
    clay,
    {
      overhang: 0.4,
      endSlot: 'wall',
      endColor: pale,
    },
  );
  const walls = [
    [facade([x0, z1], [1, 0]), x1 - x0],
    [facade([x1, z1], [0, -1]), z1 - z0],
    [facade([x1, z0], [-1, 0]), x1 - x0],
    [facade([x0, z0], [0, 1]), z1 - z0],
  ];
  for (const [F, run] of walls) elevation(out, F, run, eaves, options);
}

function portalArch(out, F, u, half, spring, wallTop, depth, color, options, archTrim = true) {
  const arc = roundArch(half, options.arches);
  for (let i = 0; i < arc.length - 1; i++) {
    const [x0, y0] = arc[i];
    const [x1, y1] = arc[i + 1];
    quad4(
      out,
      'wall',
      F.P(u + x0, spring + y0),
      F.P(u + x1, spring + y1),
      F.P(u + x1, wallTop),
      F.P(u + x0, wallTop),
      color,
    );
    if (options.fine) {
      quad4(
        out,
        'wall',
        F.P(u + x0, spring + y0, -depth),
        F.P(u + x1, spring + y1, -depth),
        F.P(u + x1, spring + y1),
        F.P(u + x0, spring + y0),
        warm,
      );
      if (archTrim)
        quad4(
          out,
          'wall',
          F.P(u + x0, spring + y0, 0.08),
          F.P(u + x1, spring + y1, 0.08),
          F.P(u + 1.12 * x1, spring + 1.12 * y1, 0.08),
          F.P(u + 1.12 * x0, spring + 1.12 * y0, 0.08),
          edge,
        );
    }
  }
}

function loggias(out, options) {
  const F = facade([0, 27.43], [1, 0]);
  const start = -16.9;
  const end = 18.26;
  const count = options.bays > 6 ? 7 : 5;
  const pitch = (end - start) / count;
  const half = pitch * 0.427;
  fbox(out, 'marble', F, start - 0.75, end + 0.65, 0.0, 4.13, -4.35, 2.43, warm);
  for (const [base, spring, top] of [
    [4.09, 9.1, 12.91],
    [13.26, 17.35, 20.91],
  ]) {
    for (let i = 0; i < count; i++) {
      const u = start + (i + 0.5) * pitch;
      const slot = base > 10 ? 'brick' : 'wall';
      const color = base > 10 ? brown : pale;
      const first = u - pitch / 2;
      const last = u + pitch / 2;
      fbox(out, 'wall', F, first + 0.012, u - half, base, top, -0.88, 0.24, pale);
      fbox(out, 'wall', F, u + half, last - 0.012, base, top, -0.88, 0.24, pale);
      portalArch(out, F, u, half, spring, top, 0.88, color, options);
      if (options.fine && base > 10) {
        fbox(out, slot, F, u - half, u + half, base + 0.12, base + 0.62, -1.4, -0.13, color);
        for (let j = 0; j < 5; j++) {
          const x = u - half + ((j + 0.5) * 2 * half) / 5;
          fbox(out, 'trim', F, x - 0.041, x + 0.041, base + 0.62, base + 1.66, -0.05, 0.018, iron);
        }
        fbox(out, 'trim', F, u - half, u + half, base + 1.65, base + 1.73, -0.06, 0.03, iron);
      }
    }
    fbox(out, 'wall', F, start - 0.25, end + 0.23, top - 0.32, top + 0.48, -4.3, 0.49, edge);
  }
  for (let i = 0; i < options.stair; i++) {
    const t = i / options.stair;
    const z = 29.56 + t * 9.84;
    const h = 4.1 - t * 3.71;
    abox(
      out,
      'marble',
      [-6.8 - t * 0.91, 0, z],
      [7.0 + t * 0.72, h, z + 9.91 / options.stair],
      marble,
    );
  }
}

function pyramid(out, x, z, radius, base, top, color) {
  const ring = [
    [x - radius, base, z + radius],
    [x + radius, base, z + radius],
    [x + radius, base, z - radius],
    [x - radius, base, z - radius],
  ];
  for (let i = 0; i < ring.length; i++)
    tri(out, 'roof', ring[i], ring[(i + 1) % ring.length], [x, top, z], color);
}

function campanile(out, x, z, half, y, options, principal) {
  const ring = [
    [x - half, z + half],
    [x + half, z + half],
    [x + half, z - half],
    [x - half, z - half],
  ];
  const shaft = y - 10.36;
  abox(out, 'brick', [x - half, 1.02, z - half], [x + half, shaft, z + half], brown);
  for (const height of options.bands
    ? [6.1, shaft - 12.8, shaft - 6.5, shaft - 0.35]
    : [shaft - 6.5, shaft - 0.35]) {
    abox(
      out,
      'wall',
      [x - half - 0.31, height, z - half - 0.31],
      [x + half + 0.31, height + 0.63, z + half + 0.31],
      pale,
    );
  }
  const bay = half * 0.626;
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    const w = F.length;
    if (options.fine) {
      for (const u of [0.56, w - 0.59]) {
        fbox(out, 'wall', F, u - 0.15, u + 0.15, 2.35, shaft - 0.82, 0.025, 0.31, trim);
      }
      for (const floor of [13.2, shaft - 10.77]) {
        opening(out, F, w / 2, floor, 2.25, 4.89, {
          head: 'round',
          glassSlot: 'glass',
          frameSlot: 'wall',
          glass: dark,
          frame: edge,
          frameWidth: 0.17,
          frameDepth: 0.33,
          d: 0.058,
        });
      }
    }
    const spring = shaft + 3.32;
    const top = y - 3.79;
    fbox(out, 'wall', F, 0.005, w / 2 - bay, shaft - 0.05, top, -0.9, 0.04, pale);
    fbox(out, 'wall', F, w / 2 + bay, w - 0.005, shaft - 0.05, top, -0.9, 0.04, pale);
    portalArch(out, F, w / 2, bay, spring, top, 0.73, pale, options, false);
  }
  abox(
    out,
    'wall',
    [x - half - 0.51, y - 3.89, z - half - 0.51],
    [x + half + 0.51, y - 3.19, z + half + 0.51],
    pale,
  );
  pyramid(out, x, z, half + 0.61, y - 3.24, y - 0.29, principal ? clay : tile);
  abox(out, 'trim', [x - 0.11, y - 0.61, z - 0.11], [x + 0.11, y, z + 0.11], iron);
}

function lions(out, options) {
  for (const side of [-1, 1]) {
    const x = 9.18 * side;
    abox(out, 'marble', [x - 0.74, 0, 32.89], [x + 0.74, 3.34, 36.34], marble);
    if (options.lion) {
      sphere(out, 'marble', [x, 3.62, 34.39], [0.53, 0.52, 1.22], marble, options.lion, 6);
      sphere(out, 'marble', [x, 4.02, 35.21], [0.61, 0.58, 0.54], pale, options.lion, 6);
      sphere(out, 'marble', [x, 3.91, 35.65], [0.31, 0.28, 0.41], marble, options.lion, 4);
      for (const dx of [-0.28, 0.28]) {
        beam(out, 'marble', [x + dx, 3.43, 34.72], [x + dx, 3.43, 36.05], 0.28, 0.36, marble);
      }
    } else {
      abox(out, 'marble', [x - 0.43, 3.31, 33.11], [x + 0.43, 3.82, 35.53], marble);
      abox(out, 'wall', [x - 0.41, 3.61, 34.89], [x + 0.41, 4.27, 36.0], pale);
    }
  }
}

function build(out, options) {
  abox(out, 'paving', [-40.5, 0, -32.8], [39.4, 1.11, 32.1], paving);
  palaceWing(out, [-24.3, 22.5, -25.8, 24.6, 21.4, 27.8, pale], options);
  palaceWing(out, [-38.1, -21.9, -19.6, 18.9, 17.72, 23.4, warm], options);
  palaceWing(out, [20.46, 37.8, -15.1, 20.7, 18.64, 23.35, pale], options);
  loggias(out, options);
  campanile(out, -25.34, 6.94, 4.84, 49.3, options, true);
  campanile(out, 27.61, 4.59, 3.65, 34.2, options, false);
  lions(out, options);
}

export const buildSkyline = (out) => build(out, levels.skyline);
export const buildDistrict = (out) => build(out, levels.district);
export const buildStreet = (out) => build(out, levels.street);
export const buildCloseup = (out) => build(out, levels.closeup);
