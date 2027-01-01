// Washinomiya Shrine: Washinomiya Shrine in Kuki: the great reddish wooden torii with its upswept roofed lintel, a stone path lined with red post lanterns and behind it the wooden worship hall under a dark gabled roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'washinomiya_shrine',
  title: 'Washinomiya Shrine',
  anchor: [139.6549867,36.0998169],
  heading: 0.314159,
  description: 'Washinomiya Shrine in Kuki: the great reddish wooden torii with its upswept roofed lintel, a stone path lined with red post lanterns and behind it the wooden worship hall under a dark gabled roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  eastern: 'jp',
  ground: false,
  tone: { wall: '7a5236', trim: '3e2c22', roof: '565a60', base: 'a29e92', glass: '30241c', door: '4a3424' },
  mat: { wall: 'wood_vertical', roof: 'metal_painted', trim: 'wood_painted_lap', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0,-9.85,18.54,13.25,0] },
      h: 0.8,
      floors: 1,
      color: 'a29e92',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: 'a29e92' }
    },
    {
      of: { rect: [0,-10.6,13.97,8.75,0] },
      y: 0.8,
      h: 3.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.7, h: 0.72, sillAt: 0.05, frame: '3e2c22', glass: '2e221a' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3.2, over: 1.8, lift: 0.6, gableColor: '7a5236' }
    },
    {
      of: { rect: [0,-4.85,7.62,3.75,0] },
      y: 3.9,
      h: 0.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 1.6, dir: 90, over: 0.7, gableColor: '7a5236' }
    }
  ],
  parts: [
    { t: 'box', at: [-3.56,0.8,-3.48], size: [0.28,3.2,0.28], color: '7a5236' },
    { t: 'box', at: [3.56,0.8,-3.48], size: [0.28,3.2,0.28], color: '7a5236' },
    { t: 'box', at: [0,0,-2.97], size: [4.6,0.8,0.34], color: 'a29e92' },
    { t: 'box', at: [0,0,-2.55], size: [4.6,0.56,0.34], color: 'a29e92' },
    { t: 'box', at: [0,0,-2.12], size: [4.6,0.32000000000000006,0.34], color: 'a29e92' },
    { t: 'torii', at: [0,12], deg: 0, w: 8.2, h: 7.6, r: 0.42, color: '8e4a38', top: '3e2c22', style: 'myojin' },
    { t: 'sheet', slot: 'trim', color: '6f8a78', faces: [[[0,8.25,13],[-4.6,8.35,13],[-4.5,8.85,12],[0,8.75,12]]] },
    { t: 'sheet', slot: 'trim', color: '6f8a78', faces: [[[-4.6,8.35,13],[-6.5,9.2,13],[-6.3,9.55,12],[-4.5,8.85,12]]] },
    { t: 'sheet', slot: 'trim', color: '6f8a78', faces: [[[-4.6,8.35,11],[0,8.25,11],[0,8.75,12],[-4.5,8.85,12]]] },
    { t: 'sheet', slot: 'trim', color: '6f8a78', faces: [[[-6.5,9.2,11],[-4.6,8.35,11],[-4.5,8.85,12],[-6.3,9.55,12]]] },
    { t: 'sheet', slot: 'trim', color: '6f8a78', faces: [[[0,8.25,13],[4.6,8.35,13],[4.5,8.85,12],[0,8.75,12]]] },
    { t: 'sheet', slot: 'trim', color: '6f8a78', faces: [[[4.6,8.35,13],[6.5,9.2,13],[6.3,9.55,12],[4.5,8.85,12]]] },
    { t: 'sheet', slot: 'trim', color: '6f8a78', faces: [[[4.6,8.35,11],[0,8.25,11],[0,8.75,12],[4.5,8.85,12]]] },
    { t: 'sheet', slot: 'trim', color: '6f8a78', faces: [[[6.5,9.2,11],[4.6,8.35,11],[4.5,8.85,12],[6.3,9.55,12]]] },
    {
      t: 'rods',
      lines: [[[-3.9,5.35,12.45],[0,4.9,12.45],0.13],[[0,4.9,12.45],[3.9,5.35,12.45],0.13]],
      color: 'c8b478',
      near: 1
    },
    { t: 'box', at: [-4.1,0,12], size: [1.2,0.7,1.2], color: 'a29e92' },
    { t: 'box', at: [4.1,0,12], size: [1.2,0.7,1.2], color: 'a29e92' },
    { t: 'box', at: [0,0,3.5], size: [2.4,0.06,16], color: 'b4b0a6', near: 1 },
    { near: 1, t: 'box', at: [-2.4,0,-1.5], size: [0.2,2,0.2], color: 'c23a22' },
    { near: 1, t: 'box', at: [-2.4,2,-1.5], size: [0.62,0.62,0.62], color: 'c23a22' },
    { near: 1, t: 'box', at: [-2.4,2.12,-1.5], size: [0.66,0.38,0.42], color: 'f0e6c8' },
    { near: 1, t: 'turned', at: [-2.4,-1.5], layers: [[2.62,0.62],[3,0.08]], color: '4a5258', n: 4 },
    { near: 1, t: 'box', at: [-2.4,0,2], size: [0.2,2,0.2], color: 'c23a22' },
    { near: 1, t: 'box', at: [-2.4,2,2], size: [0.62,0.62,0.62], color: 'c23a22' },
    { near: 1, t: 'box', at: [-2.4,2.12,2], size: [0.66,0.38,0.42], color: 'f0e6c8' },
    { near: 1, t: 'turned', at: [-2.4,2], layers: [[2.62,0.62],[3,0.08]], color: '4a5258', n: 4 },
    { near: 1, t: 'box', at: [-2.4,0,5.5], size: [0.2,2,0.2], color: 'c23a22' },
    { near: 1, t: 'box', at: [-2.4,2,5.5], size: [0.62,0.62,0.62], color: 'c23a22' },
    { near: 1, t: 'box', at: [-2.4,2.12,5.5], size: [0.66,0.38,0.42], color: 'f0e6c8' },
    { near: 1, t: 'turned', at: [-2.4,5.5], layers: [[2.62,0.62],[3,0.08]], color: '4a5258', n: 4 },
    { near: 1, t: 'box', at: [-2.4,0,9], size: [0.2,2,0.2], color: 'c23a22' },
    { near: 1, t: 'box', at: [-2.4,2,9], size: [0.62,0.62,0.62], color: 'c23a22' },
    { near: 1, t: 'box', at: [-2.4,2.12,9], size: [0.66,0.38,0.42], color: 'f0e6c8' },
    { near: 1, t: 'turned', at: [-2.4,9], layers: [[2.62,0.62],[3,0.08]], color: '4a5258', n: 4 },
    { near: 1, t: 'box', at: [2.4,0,-1.5], size: [0.2,2,0.2], color: 'c23a22' },
    { near: 1, t: 'box', at: [2.4,2,-1.5], size: [0.62,0.62,0.62], color: 'c23a22' },
    { near: 1, t: 'box', at: [2.4,2.12,-1.5], size: [0.66,0.38,0.42], color: 'f0e6c8' },
    { near: 1, t: 'turned', at: [2.4,-1.5], layers: [[2.62,0.62],[3,0.08]], color: '4a5258', n: 4 },
    { near: 1, t: 'box', at: [2.4,0,2], size: [0.2,2,0.2], color: 'c23a22' },
    { near: 1, t: 'box', at: [2.4,2,2], size: [0.62,0.62,0.62], color: 'c23a22' },
    { near: 1, t: 'box', at: [2.4,2.12,2], size: [0.66,0.38,0.42], color: 'f0e6c8' },
    { near: 1, t: 'turned', at: [2.4,2], layers: [[2.62,0.62],[3,0.08]], color: '4a5258', n: 4 },
    { near: 1, t: 'box', at: [2.4,0,5.5], size: [0.2,2,0.2], color: 'c23a22' },
    { near: 1, t: 'box', at: [2.4,2,5.5], size: [0.62,0.62,0.62], color: 'c23a22' },
    { near: 1, t: 'box', at: [2.4,2.12,5.5], size: [0.66,0.38,0.42], color: 'f0e6c8' },
    { near: 1, t: 'turned', at: [2.4,5.5], layers: [[2.62,0.62],[3,0.08]], color: '4a5258', n: 4 },
    { near: 1, t: 'box', at: [2.4,0,9], size: [0.2,2,0.2], color: 'c23a22' },
    { near: 1, t: 'box', at: [2.4,2,9], size: [0.62,0.62,0.62], color: 'c23a22' },
    { near: 1, t: 'box', at: [2.4,2.12,9], size: [0.66,0.38,0.42], color: 'f0e6c8' },
    { near: 1, t: 'turned', at: [2.4,9], layers: [[2.62,0.62],[3,0.08]], color: '4a5258', n: 4 }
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
