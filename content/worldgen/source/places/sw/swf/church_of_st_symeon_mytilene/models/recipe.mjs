// Church of St. Symeon, Mytilene: Agios Symeon: a salmon-red church with stone quoins and two storeys of round-headed windows, a small stone-framed pediment on the front, a tiled roof and a pale stone bell tower with a domed top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_st_symeon_mytilene',
  title: 'Church of St. Symeon, Mytilene',
  anchor: [26.55622724,39.10844122],
  heading: 30.96375653,
  description: 'Agios Symeon: a salmon-red church with stone quoins and two storeys of round-headed windows, a small stone-framed pediment on the front, a tiled roof and a pale stone bell tower with a domed top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 7,
  tone: { wall: 'bd7258', trim: 'e2cfae', roof: 'a8583c', base: 'a08a74', door: '8a5a36', glass: '34404c' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-2.9,-8],[3.4,-8.3],[4.9,4.6],[4.2,7.5],[2.1,8.5],[-5.1,8.7],[-5.2,2.3],[-1.7,1.8]] },
      h: 8.2,
      floors: [4,4.2],
      face: {
        style: 'arched',
        bay: 3,
        w: 1.15,
        h: 0.66,
        sillAt: 0.18,
        surround: 'arch',
        trim: 'e2cfae',
        frame: '8a5a36',
        lights: [2,3]
      },
      base: { h: 0.6 },
      courses: [1],
      quoins: 'e2cfae',
      pilasters: { bay: 6, w: 0.55, d: 0.16, color: 'e2cfae' },
      cornice: 'classical',
      corniceColor: 'e2cfae',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { circle: [-3.6,-3.8,1.75,8,22.5] },
      y: 0.02,
      h: 8.6,
      floors: 1,
      color: 'e2cfae',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceColor: 'f0e6d0',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-3.6,-3.8,1.55,8,22.5] },
      y: 8.6,
      h: 3.2,
      floors: 1,
      color: 'e2cfae',
      face: { style: 'arched', bay: 1.3, w: 0.62, h: 0.76, sillAt: 0.1, surround: 'arch', trim: 'f0e6d0', glass: '3a2c22' },
      base: false,
      cornice: 'classical',
      corniceColor: 'f0e6d0',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-3.6,-3.8,1.35,8,22.5] },
      y: 11.8,
      h: 2.9,
      floors: 1,
      color: 'e2cfae',
      face: { style: 'arched', bay: 1.3, w: 0.62, h: 0.76, sillAt: 0.1, surround: 'arch', trim: 'f0e6d0', glass: '3a2c22' },
      base: false,
      cornice: 'classical',
      corniceColor: 'f0e6d0',
      roof: { type: 'dome', rise: 2, over: 0.25, color: 'c4b69c', finial: 'cross' }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 2, shape: 'triangle', w: 6, h: 1.9, thick: 0.45, finial: 'cross' },
    { t: 'door', mass: 0, edge: 2, w: 1.8, h: 3, head: 'round' }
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
