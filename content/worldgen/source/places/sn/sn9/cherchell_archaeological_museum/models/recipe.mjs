// Archaeological Museum of Cherchell: The Archaeological Museum of Cherchell: low pink-rendered galleries under red tile eaves round a square courtyard, with large white-framed windows between pink pilasters and antique column shafts and altars in the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cherchell_archaeological_museum',
  title: 'Archaeological Museum of Cherchell',
  anchor: [2.19132833,36.60833333],
  heading: -23,
  description: 'The Archaeological Museum of Cherchell: low pink-rendered galleries under red tile eaves round a square courtyard, with large white-framed windows between pink pilasters and antique column shafts and altars in the court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'd29c94', trim: 'ecdcd2', roof: 'a9583c', base: '9a6a60', glass: '34444e', door: '6a4634' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [0.5,-13,30.9,8.5,0] },
      y: 0,
      h: 5.4,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 2.2,
        h: 0.68,
        sillAt: 0.16,
        lights: [4,5],
        frame: 'f4efe8',
        surround: 'flat',
        trim: 'ecdcd2'
      },
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      pilasters: { bay: 3.2, w: 0.4, d: 0.18, color: 'c4847c' },
      roof: { type: 'hip', pitch: 17, over: 0.7 }
    },
    {
      of: { rect: [0.8,12,30.8,9.1,0] },
      y: 0.02,
      h: 5.4,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 2.2,
        h: 0.68,
        sillAt: 0.16,
        lights: [4,5],
        frame: 'f4efe8',
        surround: 'flat',
        trim: 'ecdcd2'
      },
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      pilasters: { bay: 3.2, w: 0.4, d: 0.18, color: 'c4847c' },
      roof: { type: 'hip', pitch: 17, over: 0.7 }
    },
    {
      of: { rect: [-11,-0.65,7.4,16,0] },
      y: 0.02,
      h: 5.45,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 2.2,
        h: 0.68,
        sillAt: 0.16,
        lights: [4,5],
        frame: 'f4efe8',
        surround: 'flat',
        trim: 'ecdcd2'
      },
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      pilasters: { bay: 3.2, w: 0.4, d: 0.18, color: 'c4847c' },
      roof: { type: 'hip', pitch: 17, over: 0.7 }
    },
    {
      of: { rect: [12,-0.65,7.9,16,0] },
      y: 0.02,
      h: 5.45,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 2.2,
        h: 0.68,
        sillAt: 0.16,
        lights: [4,5],
        frame: 'f4efe8',
        surround: 'flat',
        trim: 'ecdcd2'
      },
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      pilasters: { bay: 3.2, w: 0.4, d: 0.18, color: 'c4847c' },
      roof: { type: 'hip', pitch: 17, over: 0.7 }
    },
    {
      of: { rect: [-10.8,-12.6,7.6,7.6,0] },
      y: 0.02,
      h: 7.6,
      floors: [5.4,2.2],
      face: { style: 'georgian', bay: 1.9, w: 1.1, h: 0.6, frame: 'f4efe8', surround: 'flat', rows: { "0": 'blank' } },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 19, over: 0.8 }
    }
  ],
  parts: [
    { t: 'box', at: [0.35,0,-0.65], size: [15.1,0.08,15.9], color: '9c5446' },
    { t: 'box', at: [-3.5,0.08,-4], size: [1,0.45,1], color: 'b9a892' },
    { t: 'turned', at: [-3.5,-4], layers: [[0.5,0.36],[0.8,0.28],[3.8,0.25],[3.95,0.3]], color: '8d8076' },
    { t: 'box', at: [4,0.08,3.2], size: [1,0.45,1], color: 'b9a892' },
    { t: 'turned', at: [4,3.2], layers: [[0.5,0.36],[0.8,0.28],[3.8,0.25],[3.95,0.3]], color: '8d8076' },
    { t: 'box', at: [1.5,0.08,-5.2], size: [1,1.3,0.7], color: 'b98a68' },
    { t: 'box', at: [-4.5,0.08,2], size: [1,1.3,0.7], color: 'b98a68' },
    { t: 'box', at: [3.5,0.08,-1.5], size: [1,1.3,0.7], color: 'b98a68' },
    { t: 'door', mass: 3, edge: 1, u: 0.5, w: 2.2, h: 3.4, hood: true }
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
