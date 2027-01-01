// Springfield station (Illinois): Springfield station in Illinois: low red brick wings under wide hipped roofs, platform canopies on slender green posts, a two storey octagonal brick tower with a low cap and a tall brick chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'springfield_station_illinois',
  title: 'Springfield station (Illinois)',
  anchor: [-89.6515585,39.8023269],
  heading: -90,
  description: 'Springfield station in Illinois: low red brick wings under wide hipped roofs, platform canopies on slender green posts, a two storey octagonal brick tower with a low cap and a tall brick chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 8,
  ground: false,
  tone: { wall: '915b45', trim: 'c9bda5', roof: '79706a', base: '7d5443', glass: '34423f', door: '42594c' },
  mat: { wall: 'brick', roof: 'shingle_asphalt' },
  masses: [
    {
      of: {
        ring: [[-40.1,-8.1],[-12.5,-9.7],[17.3,-6.9],[39.5,-6.8],[39.3,6.6],[17.3,6.1],[8.8,8.2],[-13.2,7.7],[-15.3,5.4],[-40.1,5]]
      },
      h: 4.4,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.6,
        h: 2.6,
        sillAt: 0.22,
        head: 'flat',
        surround: 'lintel',
        lights: [2,3],
        frame: '557060',
        trim: 'c9bda5'
      },
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 1.3 }
    },
    {
      of: { circle: [1.2,-6.2,6.3,8,22.5] },
      h: 10.2,
      floors: 2,
      y: 0.02,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.1,
        h: 2.2,
        sillAt: 0.22,
        head: 'flat',
        surround: 'lintel',
        lights: [2,3],
        frame: '557060',
        trim: 'c9bda5'
      },
      courses: true,
      cornice: 'corbel',
      base: { h: 0.6, out: 0.1 },
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: { ring: [[-7.5,7],[8.2,7],[8.8,8.2],[5.4,11.8],[-0.8,12.5],[-6.3,10],[-7.5,7.9]] },
      h: 4.4,
      floors: 1,
      y: 0.01,
      face: {
        style: 'georgian',
        bay: 2.4,
        w: 1.3,
        h: 2.6,
        sillAt: 0.22,
        head: 'flat',
        surround: 'lintel',
        lights: [2,3],
        frame: '557060',
        trim: 'c9bda5'
      },
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 1 }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edge: 0,
      depth: 3,
      h: 3.6,
      bay: 4.4,
      r: 0.11,
      order: 'square',
      color: '6f8a78',
      roof: 0.5
    },
    {
      t: 'colonnade',
      mass: 0,
      edge: 2,
      depth: 3,
      h: 3.6,
      bay: 4.4,
      r: 0.11,
      order: 'square',
      color: '6f8a78',
      roof: 0.5
    },
    { t: 'door', mass: 1, edge: 5, w: 1.6, h: 2.8, color: '42594c' },
    { t: 'chimneys', at: [[-9,-3.5,13,1.4,1.4]] },
    { t: 'finial', at: [1.2,-6.2], y: 12.6, kind: 'ball', h: 0.8, color: '565b55' }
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
