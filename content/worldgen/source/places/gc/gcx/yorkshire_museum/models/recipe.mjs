// Yorkshire Museum: The Yorkshire Museum in the York Museum Gardens: a long low Greek Revival front of yellow sandstone with a four-column Doric portico and pediment, a full entablature, tall sash windows and raised end blocks, with a green door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yorkshire_museum',
  title: 'Yorkshire Museum',
  anchor: [-1.08753223,53.96180272],
  heading: 52.696,
  description: 'The Yorkshire Museum in the York Museum Gardens: a long low Greek Revival front of yellow sandstone with a four-column Doric portico and pediment, a full entablature, tall sash windows and raised end blocks, with a green door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'c6a474', trim: 'd2b88c', roof: '60656a', base: 'a89474', glass: '3a4650', door: '2f7a6a' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [
    {
      of: {
        ring: [[-17.9,15.1],[14.6,14.8],[14.4,7.4],[18.3,7.2],[18.1,0.5],[12.1,0.5],[11.9,-8.2],[14.3,-8.4],[14.1,-17.1],[-18.6,-16.5]]
      },
      h: 8.6,
      floors: 1,
      face: { style: 'georgian', bay: 3.1, w: 1.25, h: 0.46, sillAt: 0.24, lights: [3,4], surround: 'lintel', frame: 'eeeadc' },
      base: { h: 1.1, out: 0.18 },
      courses: false,
      cornice: 'classical',
      corniceScale: 1.7,
      roof: { type: 'flat', parapet: 0.7, coping: true }
    },
    {
      of: { rect: [-2.4,4,13,22,0] },
      y: 8.6,
      h: 0.9,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 19, dir: 90, over: 0.3, gableColor: 'c6a474' }
    },
    {
      of: { rect: [-16.4,13.4,3,3.3,0] },
      y: 8.6,
      h: 2,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { rect: [12.9,13.2,3,3.3,0] },
      y: 8.6,
      h: 2,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { rect: [-2.4,-6,22,14,0] },
      y: 8.6,
      h: 0.5,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 17 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      x: 15.5,
      w: 11.4,
      depth: 3,
      h: 8.9,
      y: 0.9,
      n: 4,
      r: 0.5,
      order: 'doric',
      ped: 2.3,
      color: 'd0b488'
    },
    { t: 'door', mass: 0, edge: 0, x: 15.5, w: 1.9, h: 3.8, y: 1, color: '2f7a6a' },
    { t: 'steps', mass: 0, edge: 0, x: 15.5, w: 6, n: 6, h: 1, out: 0.5 },
    { t: 'bands', mass: 0, ys: [7.2], h: 0.3, out: 0.1, color: 'd2b88c' }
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
