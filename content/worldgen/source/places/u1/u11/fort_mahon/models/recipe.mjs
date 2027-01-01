// Fort Mahon: Small Vauban sea fort: a rounded stone battery toward the sea, a tall round tower behind it, and small buildings with red tile roofs on the land side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_mahon',
  title: 'Fort Mahon',
  anchor: [1.60051599,50.80539243],
  heading: 66.03751103,
  description: 'Small Vauban sea fort: a rounded stone battery toward the sea, a tall round tower behind it, and small buildings with red tile roofs on the land side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-11.32,2.74],[-10.8,4.82],[-9.71,6.55],[-6.74,8.69],[-4.69,9.19],[5.59,8.81],[7.59,8.04],[8.57,7.23],[11.04,4],[11.25,3.06],[11.19,-9.35],[-11.61,-9.16]]
    }
  ],
  parts: []
};

const design = {
  tone: { wall: '9a9486', roof: 'b4573c', trim: 'aaa494', base: '6f6a5e', glass: '26282a', door: '3d3128', wall2: 'b7a077' },
  mat: {
    wall: 'stone_drywall',
    roof: 'tile_ceramic',
    trim: 'stone_granite',
    base: 'stone_drywall',
    wall2: 'stone_sandstone'
  },
  masses: [
    {
      of: 'plan',
      h: 5.6,
      floors: 1,
      face: { style: 'slits', bay: 5, w: 0.7, h: 0.3 },
      courses: [1],
      cornice: 'band',
      base: { h: 1.4, out: 0.5 },
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 2.6, gap: 0.9, h: 0.5 }, color: 'aaa494' }
    },
    {
      of: { circle: [0.6,-0.8,6.6,24] },
      y: 0.02,
      h: 12,
      floors: [5.6,3.6,2.8],
      face: { style: 'slits', bay: 5, w: 1, h: 0.4 },
      courses: [2],
      cornice: 'band',
      base: false,
      roof: { type: 'flat', parapet: 0.8, color: '8a857a' }
    },
    {
      of: { rect: [-1,-3.6,6.4,5,0] },
      y: 12,
      h: 2.2,
      floors: 1,
      face: 'cottage',
      base: false,
      roof: { type: 'hip', pitch: 40, over: 0.3 }
    },
    {
      of: { rect: [-8.4,-5,6.2,8.4,0] },
      y: 0.04,
      h: 8,
      floors: 2,
      slot: 'wall2',
      face: 'cottage',
      roof: { type: 'hip', pitch: 38, over: 0.3 }
    },
    { of: { rect: [-14.6,-6.4,6,9,0] }, h: 4.6, floors: 1, face: 'cottage', roof: { type: 'gable', pitch: 36, dir: 90 } }
  ],
  parts: [
    { t: 'door', mass: 4, edge: 3, w: 1.6, h: 2.6, head: 'round' },
    { t: 'chimneys', at: [[1,-5,17,0.7,0.7],[-8,-7.5,12.4,0.7,0.7]] },
    { t: 'flag', at: [2.5,2], y: 12, h: 4, color: '8a8a8a' }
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
