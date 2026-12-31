// Nativity of the Theotokos Monastery: Byzantine monastery on Koronisia: a low dark stone church with a broad round drum under a shallow tiled cap, behind a white wall with an arched gate and a stone bell gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nativity_of_the_theotokos_monastery',
  title: 'Nativity of the Theotokos Monastery',
  anchor: [20.9156254,39.0159049],
  heading: 82,
  description: 'Byzantine monastery on Koronisia: a low dark stone church with a broad round drum under a shallow tiled cap, behind a white wall with an arched gate and a stone bell gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[5.01,-6.24],[4.19,-7.07],[1.93,-7.62],[-0.3,-6.76],[-0.93,-5.67],[-0.92,-4.04],[-4.93,-3.89],[-4.93,7.82],[5.14,7.83]]
    }
  ],
  parts: []
};

const design = {
  front: 8,
  tone: { wall: '7f7466', wall2: 'f0ede6', trim: 'd8d0c0', roof: 'a4563c', base: '6c6358', glass: '2a2a2a', door: '2e2a26' },
  mat: { wall: 'stone_drywall', wall2: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      face: { style: 'slits', bay: 3.6, w: 0.6, h: 0.3, sillAt: 0.45 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 20, over: 0.35, dir: 90 }
    },
    {
      of: { circle: [0.1,-1.6,2.9,14] },
      y: 4.4,
      h: 3.8,
      floors: 1,
      color: '8d8170',
      face: { style: 'slits', bay: 3, w: 0.4, h: 0.35, sillAt: 0.45 },
      cornice: 'band',
      roof: { type: 'cone', rise: 0.9, over: 0.25 }
    }
  ],
  parts: [
    { t: 'wall', path: [[8.2,9.6],[8.2,6.2]], h: 2.2, thick: 0.45, color: 'f0ede6' },
    { t: 'wall', path: [[8.2,2.6],[8.2,-8.5],[3,-9.6]], h: 2.2, thick: 0.45, color: 'f0ede6' },
    { t: 'wall', path: [[8.2,9.6],[5.2,9.6]], h: 2.2, thick: 0.45, color: 'f0ede6' },
    { t: 'box', at: [8.2,0,5.75], size: [0.8,3.7,0.9], color: 'f2efe8', deg: 0 },
    { t: 'box', at: [8.2,0,3.05], size: [0.8,3.7,0.9], color: 'f2efe8', deg: 0 },
    { t: 'box', at: [8.2,2.85,4.4], size: [0.7,0.85,1.8], color: 'f2efe8', deg: 0 },
    {
      t: 'sheet',
      color: 'f2efe8',
      faces: [[[8.56,3.7,6.3],[8.56,3.7,2.5],[8.56,4.6,4.4]],[[7.84,3.7,2.5],[7.84,3.7,6.3],[7.84,4.6,4.4]]]
    },
    { t: 'box', at: [8.05,0,4.4], size: [0.08,2.8,1.75], color: '33302c', deg: 0 },
    { t: 'box', at: [6.6,0,4.4], size: [1,5.6,3.2], color: '8a7c68', deg: 0 },
    { t: 'box', at: [6.6,5.6,3.1500000000000004], size: [0.9,1.5,0.45], color: '98896f', deg: 0 },
    { t: 'box', at: [6.6,5.6,4.4], size: [0.9,1.5,0.45], color: '98896f', deg: 0 },
    { t: 'box', at: [6.6,5.6,5.65], size: [0.9,1.5,0.45], color: '98896f', deg: 0 },
    { t: 'box', at: [6.6,7.1,4.4], size: [1.05,0.35,3.2], color: 'a89a80', deg: 0 },
    { t: 'box', at: [6.6,7.45,4.4], size: [0.9,1.1,0.35], color: '98896f', deg: 0 },
    { t: 'box', at: [6.6,7.45,5.2], size: [0.9,0.9,0.35], color: '98896f', deg: 0 },
    { t: 'box', at: [6.6,7.45,3.6], size: [0.9,0.9,0.35], color: '98896f', deg: 0 },
    { t: 'box', at: [6.6,8.55,4.4], size: [1,0.3,2.2], color: 'a89a80', deg: 0 },
    { t: 'finial', at: [6.6,4.4], y: 8.85, kind: 'cross', h: 0.9 },
    { t: 'box', at: [6.6,6.1,3.8], size: [0.4,0.55,0.4], color: '4a3a20', deg: 0 },
    { t: 'box', at: [6.6,6.1,5], size: [0.4,0.55,0.4], color: '4a3a20', deg: 0 },
    {
      t: 'sheet',
      color: 'a4503a',
      faces: [
        [[7.4,2.5,1.6],[7.4,2.5,-7],[5.15,3.3,-7],[5.15,3.3,1.6]],
        [[7.4,2.44,-7],[7.4,2.44,1.6],[5.15,3.24,1.6],[5.15,3.24,-7]]
      ]
    },
    { t: 'box', at: [7.2,0,1.4], size: [0.14,2.5,0.14], color: '7a3a2a', deg: 0 },
    { t: 'box', at: [7.2,0,-1.4], size: [0.14,2.5,0.14], color: '7a3a2a', deg: 0 },
    { t: 'box', at: [7.2,0,-4.2], size: [0.14,2.5,0.14], color: '7a3a2a', deg: 0 },
    { t: 'box', at: [7.2,0,-6.8], size: [0.14,2.5,0.14], color: '7a3a2a', deg: 0 }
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
