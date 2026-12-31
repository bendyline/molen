// Moss Beach Distillery: Moss Beach Distillery on the bluff: a white stucco two-storey house with a rounded seaward end ringed by wide windows, a plain parapet with small red tile eaves and a chimney block on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'moss_beach_distillery',
  title: 'Moss Beach Distillery',
  anchor: [-122.5128656,37.5177396],
  heading: -59.036,
  description: 'Moss Beach Distillery on the bluff: a white stucco two-storey house with a rounded seaward end ringed by wide windows, a plain parapet with small red tile eaves and a chimney block on the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-5.35,-4.01],[-9.16,-3.92],[-10.31,-2.14],[-11.04,2.17],[-10.67,4.15],[-9.78,6.1],[-8.27,7.69],[-5.11,7.45],[-4.78,8.91],[-2.14,8.7],[-2.26,7.12],[9.88,6.19],[9.15,-3.32],[9.68,-3.36],[9.56,-4.94],[10.81,-5.15],[10.74,-8.96],[-0.88,-8.07],[-0.8,-7.02],[-5.55,-6.65]]
    }
  ],
  parts: []
};

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'ece9e1', trim: 'f6f4ee', roof: 'a1503c', base: 'd8d4ca', glass: '55676c', door: '5c3a28' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 7.4,
      floors: [3,4],
      face: { style: 'modern', bay: 3.4, w: 2.6, h: 0.55, sillAt: 0.22, frame: 'e9e7e0', rows: { "0": { w: 1.1, h: 0.4 } } },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, color: 'b9b5ac' }
    },
    {
      of: { rect: [-2,0,5,4,0] },
      y: 7.4,
      h: 2,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof',
      color: 'a1503c',
      faces: [[[-9.67,7.5,-4.19],[-10.77,7.5,-2.39],[-10.37,8.35,-2.14],[-9.27,8.35,-3.94]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'a1503c',
      faces: [[[-10.2,7.5,6.48],[-8.7,7.5,8.08],[-8.36,8.35,7.75],[-9.86,8.35,6.15]]]
    },
    { t: 'box', at: [-2,9.6,0], size: [0.6,1.4,3], color: 'd9d5cc', slot: 'wall', deg: 0 },
    { t: 'door', mass: 0, edge: 10, w: 2.2, h: 2.7, hood: true, color: '5c3a28' }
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
