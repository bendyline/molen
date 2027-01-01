// Miramont Castle: Miramont Castle — asymmetrical Victorian facade with a steep tower, a stepped gable and projecting bays.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'miramont_castle',
  title: 'Miramont Castle',
  anchor: [-104.9224866,38.8593104],
  heading: 21,
  description: 'Miramont Castle — asymmetrical Victorian facade with a steep tower, a stepped gable and projecting bays.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-24.65,-1.42],[-20.65,9],[-13.39,6.46],[-12.85,7.25],[-12.11,7.21],[-10.61,7.88],[-6.51,7.55],[-4.15,5.9],[-2.4,7.22],[-1.65,12.41],[2.54,12.3],[2.14,6.72],[3.5,5.71],[3.76,5.1],[7.11,6.05],[12.31,5.31],[14.7,4.39],[17.33,4.12],[18.75,4.57],[20.82,4.77],[24.16,3.75],[26.8,3.48],[27.4,0.51],[27.22,-8.38],[-4.48,-7.92],[-16.21,-11.89],[-19.68,-10.56],[-17.81,-5.04],[-24.41,-2.77],[-26.35,-3.26],[-25.87,-2.7],[-26.49,-1.71]]
    }
  ],
  parts: [],
  ground: {
    x: -30.7,
    z: -16,
    step: 6,
    nx: 12,
    h: [6.9,7.3,7.6,7.7,7.1,6,4.9,4.1,3.2,2.5,2.2,2,5.2,5.5,5.5,5.4,5.1,4.1,3.1,2.2,1.3,0.5,0.2,0.1,3.1,3.3,3.3,3.1,2.9,1.9,0.9,-0.1,-0.8,-1.5,-1.9,-1.9,1.3,1.3,1.1,0.6,0,-0.8,-1.7,-2.4,-3.1,-3.5,-3.9,-3.7,-0.6,-0.9,-1.5,-2.2,-2.9,-3.7,-4.5,-4.7,-5,-5.3,-5.7,-5.6,-2.4,-3.1,-3.9,-4.9,-5.4,-5.9,-6.2,-6.5,-6.8,-7.2,-7.5,-7.5,-4,-4.9,-5.7,-6.5,-7,-7.5,-8,-8.3,-8.6,-8.8,-8.9,-9]
  }
};

const design = {
  front: 9,
  tone: { wall: 'a9644a', wall2: '5d7365', trim: 'c98a66', roof: '5a5350', base: '8c5742', glass: '34404a', door: '4a3226' },
  mat: { wall: 'stone_sandstone', wall2: 'wood_painted_shingle', roof: 'shingle_asphalt', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 7.4,
      floors: 2,
      face: { style: 'victorian', bay: 3, w: 1.2, head: 'flat', surround: 'lintel' },
      base: { h: 1 },
      courses: true,
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[-10,-7.9],[27.1,-8.2],[26.6,2.6],[18.5,4],[7,5.4],[2,5.2],[-3,6],[-12,6.4],[-19,8]] },
      y: 7.4,
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      color: '5d7365',
      face: { style: 'victorian', bay: 2.6, w: 1.2, head: 'flat', surround: 'flat', trim: 'cfc3a4' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, top: 2.4, over: 0.5 }
    },
    {
      of: { rect: [12.6,0.8,6.2,9.6,0] },
      h: 13.4,
      floors: 4,
      face: { style: 'victorian', bay: 2.8, w: 1.1, head: 'flat', surround: 'lintel' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.7 } }
    },
    {
      of: { rect: [21.6,0.6,7.6,8.4,-8] },
      h: 12.4,
      floors: 4,
      face: { style: 'victorian', bay: 2.6, w: 1.1, head: 'round', surround: 'lintel' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.7 } }
    },
    {
      of: { rect: [-0.4,2,7.4,9,0] },
      y: 7.4,
      h: 4,
      floors: 1,
      slot: 'wall2',
      color: '5d7365',
      face: { style: 'victorian', bay: 2.4, w: 1.2, head: 'flat', trim: 'cfc3a4' },
      roof: { type: 'gable', dir: 90, pitch: 52, over: 0.5, verge: 'board', trim: '8a3a2c', gableColor: '5d7365' }
    },
    {
      of: { apse: [0.45,9.4,3.1,0,16,3] },
      h: 8.4,
      floors: 2,
      face: { style: 'arched', bay: 2.4, w: 1.1 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [-17,-2.6,9,10.4,-28] },
      h: 11.4,
      floors: 3,
      face: { style: 'victorian', bay: 2.6, w: 1.2, head: 'flat', surround: 'lintel' },
      roof: { type: 'hip', pitch: 42, over: 0.5 }
    }
  ],
  parts: [
    { t: 'chimneys', at: [[-7,-4,16.5,1.4,1],[5,-5,16.5,1.4,1],[17,-5.5,17,1.4,1]], color: '9a5b44' },
    {
      t: 'turret',
      at: [25.2,3],
      w: 4.4,
      h: 14.4,
      n: 8,
      stages: 3,
      top: 'cone',
      topH: 3.4,
      slot: 'wall2',
      color: '7e9690',
      faces: {  },
      belfry: { n: 1, w: 1.1, h: 0.62, surround: 'flat', head: 'flat' }
    },
    { t: 'door', mass: 5, edge: 7, w: 1.6, h: 2.8, head: 'round', steps: 4 }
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
