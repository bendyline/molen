// Jupiter Inlet Light: Jupiter Inlet Light in Florida: a tall tapering tower of red brick with small dark windows, a black gallery, black watch room and black lantern, with a small oil house at its foot.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jupiter_inlet_light',
  title: 'Jupiter Inlet Light',
  anchor: [-80.08203496,26.94861],
  heading: 3,
  description: 'Jupiter Inlet Light in Florida: a tall tapering tower of red brick with small dark windows, a black gallery, black watch room and black lantern, with a small oil house at its foot.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[4.6,3.19],[8.4,4.6],[10.26,-0.57],[6.73,-1.98]]}], parts: [] };

const design = {
  tone: { wall: 'a84438', trim: 'e6e2d8', roof: '6a6360', base: '7c3a30', glass: '2f3a42', door: '3a2c28' },
  mat: { wall: 'brick', trim: 'stone_limestone', roof: 'slate', base: 'brick' },
  masses: [
    {
      of: 'plan',
      h: 3,
      color: 'b56a52',
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: 'e6e2d8' },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'e6e2d8',
      roof: { type: 'gable', pitch: 30, over: 0.3, color: '6a6360' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 26,
      r: 3.55,
      top: 2.3,
      color: 'a84438',
      door: { deg: 90, w: 1.1, h: 2.3 },
      windows: { n: 4, deg: [0,180], from: 6, to: 22, w: 0.55, h: 1, frame: false },
      gallery: { out: 0.85, style: 'brackets', color: '1f2124' },
      watch: { r: 1.95, h: 2.5, out: 0.55, color: '1f2124' },
      lantern: {
        r: 1.65,
        h: 2.4,
        sill: 0.45,
        n: 12,
        bars: 'diamond',
        color: '1f2124',
        roof: '1f2124',
        top: 'dome',
        rise: 1.1,
        vane: true
      }
    }
  ],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
