// Ernesto Bachmann Paleontological Museum: The dinosaur museum of Villa El Chocon: a white angular building with steep gables, green roofs and trim and a tall pointed window wall, with its name sign on two dark posts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ernesto_bachmann_paleontological_museum',
  title: 'Ernesto Bachmann Paleontological Museum',
  anchor: [-68.78372292,-39.26064355],
  heading: -21.801,
  description: 'The dinosaur museum of Villa El Chocon: a white angular building with steep gables, green roofs and trim and a tall pointed window wall, with its name sign on two dark posts.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-30.55,-6.67],[-20.98,-2.6],[-28.83,5.23],[-22.09,11.4],[-15.78,4.96],[-13.5,7.37],[-19.52,13.68],[-16.04,16.81],[-13.55,18.06],[-10.93,18.35],[-1.18,8.32],[1.22,8.52],[9.59,16.86],[16.11,10.5],[11.35,5.61],[17.02,0.15],[30.79,-0.06],[30.58,-11.35],[-5.78,-10.7],[-25.44,-18.81]]
    }
  ],
  parts: [],
  ground: {
    x: -34.7,
    z: -22.9,
    step: 6,
    nx: 13,
    h: [0.7,0.7,0.7,0.7,1,1.3,1.9,2.5,3,3.5,4.1,4.7,5.5,0.2,0,-0.2,0,0.3,0.6,1.3,1.9,2.6,3.3,3.9,4.4,5.2,-0.3,-0.5,-0.6,-0.5,-0.3,0,0.7,1.3,2,2.7,3.4,4.1,4.7,-0.7,-1,-1,-0.9,-0.7,-0.2,0.3,0.8,1.4,2.1,2.9,3.7,4.4,-0.8,-1.2,-1.3,-1.3,-1,-0.4,0.1,0.6,1.1,1.7,2.6,3.5,4.4,-1,-1.4,-1.6,-1.6,-1.3,-0.8,-0.1,0.4,0.9,1.5,2.3,3.2,4.2,-1.2,-1.6,-1.9,-2.1,-1.8,-1.3,-0.7,-0.1,0.6,1.2,1.9,2.7,3.6,-1.3,-1.7,-2.1,-2.3,-2.3,-2,-1.4,-0.7,0,0.7,1.4,2.1,2.8,-1.5,-1.9,-2.3,-2.5,-2.6,-2.4,-1.9,-1.3,-0.6,0.1,0.8,1.5,2.1,-2,-2.3,-2.5,-2.7,-2.9,-2.6,-2.1,-1.6,-1.1,-0.5,0.2,0.9,1.5]
  }
};

const design = {
  tone: { wall: 'e8e5dc', trim: '4c6e5c', roof: '4f6a5a', base: 'b4ada0', glass: '34424a', door: '4a3a30' },
  mat: { wall: 'stucco', roof: 'metal_painted', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 4.2,
      floors: 1,
      face: { style: 'modern', bay: 4.2, w: 1.3, h: 0.45 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [7,-5.4,45,9.6,0] },
      y: 0,
      h: 6.2,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 1.4, h: 0.3, sillAt: 0.55 },
      roof: { type: 'gable', pitch: 26, dir: 0, over: 0.5 }
    },
    {
      of: { rect: [8.2,8.2,9,11,-45] },
      h: 7.2,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 42, dir: 45, over: 0.4 }
    },
    {
      of: { rect: [-12,9.6,8.4,11,45] },
      h: 5.6,
      floors: 1,
      face: { style: 'modern', bay: 3, w: 1.2, h: 0.4 },
      roof: { type: 'gable', pitch: 34, dir: 135, over: 0.4 }
    },
    {
      of: { rect: [-22.4,-8,10,8,23] },
      h: 5,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 28, dir: 23, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'box',
      at: [12.145059999999999,2.4,12.145059999999999],
      size: [0.9600000000000001,6.4,0.16],
      deg: -45,
      slot: 'glass'
    },
    { t: 'box', at: [11.332009999999999,2.4,12.95811], size: [0.9600000000000001,5.4,0.16], deg: -45, slot: 'glass' },
    { t: 'box', at: [12.95811,2.4,11.332009999999999], size: [0.9600000000000001,5.4,0.16], deg: -45, slot: 'glass' },
    { t: 'box', at: [10.51896,2.4,13.771159999999998], size: [0.9600000000000001,4.2,0.16], deg: -45, slot: 'glass' },
    { t: 'box', at: [13.771159999999998,2.4,10.51896], size: [0.9600000000000001,4.2,0.16], deg: -45, slot: 'glass' },
    {
      t: 'box',
      at: [10.137179999999999,2.3,14.237779999999999],
      size: [0.14,4.300000000000001,0.2],
      color: '4c6e5c',
      deg: -45
    },
    { t: 'box', at: [10.97144,2.3,13.403519999999999], size: [0.14,5.48,0.2], color: '4c6e5c', deg: -45 },
    { t: 'box', at: [11.784489999999998,2.3,12.59047], size: [0.14,6.63,0.2], color: '4c6e5c', deg: -45 },
    { t: 'box', at: [12.59047,2.3,11.784489999999998], size: [0.14,6.63,0.2], color: '4c6e5c', deg: -45 },
    { t: 'box', at: [13.403519999999999,2.3,10.97144], size: [0.14,5.48,0.2], color: '4c6e5c', deg: -45 },
    {
      t: 'box',
      at: [14.237779999999999,2.3,10.137179999999999],
      size: [0.14,4.300000000000001,0.2],
      color: '4c6e5c',
      deg: -45
    },
    { t: 'box', at: [12.229899999999999,0,12.229899999999999], size: [2.6,2.3,0.2], color: '4a3a30', deg: -45 },
    { t: 'box', at: [2,0,22], size: [0.6,2.4,0.3], color: '2a2624', deg: 0 },
    { t: 'box', at: [5,0,22], size: [0.6,2.4,0.3], color: '2a2624', deg: 0 },
    { t: 'box', at: [3.5,2.2,22], size: [4.6,2.8,0.25], color: 'f2f1ec', deg: 0 },
    { t: 'box', at: [3.5,3.4,22.16], size: [3.6,0.55,0.06], color: '33302c', deg: 0 },
    { t: 'box', at: [3.5,2.6,22.16], size: [2.8,0.35,0.06], color: '33302c', deg: 0 },
    { t: 'box', at: [2.4,4.2,22.16], size: [1,0.5,0.06], color: '7a9a5a', deg: 0 }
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
