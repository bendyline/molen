// Walmer Castle: Walmer Castle: a Tudor artillery fort of grey stone with four low round bastions as a quatrefoil, gun terraces on top, a round central keep with shallow lead roofs, a square battlemented tower and the house rooms built over one side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'walmer_castle',
  title: 'Walmer Castle',
  anchor: [1.4020315,51.20055958],
  heading: -90,
  description: 'Walmer Castle: a Tudor artillery fort of grey stone with four low round bastions as a quatrefoil, gun terraces on top, a round central keep with shallow lead roofs, a square battlemented tower and the house rooms built over one side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[12.34,26.34],[16.08,26.52],[20.01,25.4],[23.38,22.97],[24.69,21.29],[25.81,19.04],[26.56,15.11],[26,11.37],[25.25,9.31],[24.13,7.63],[21.51,5.2],[22.25,1.08],[21.69,-4.16],[23.19,-5.28],[25.06,-7.34],[26.74,-11.27],[26.93,-15.38],[26.56,-17.63],[25.81,-19.31],[24.69,-21],[22.82,-23.06],[19.82,-24.93],[16.64,-25.67],[13.46,-25.49],[10.28,-24.55],[8.22,-23.24],[6.35,-21.18],[1.3,-22.12],[-4.13,-21.56],[-5.62,-23.24],[-8.05,-25.11],[-10.3,-26.24],[-11.98,-26.61],[-15.72,-26.8],[-17.78,-26.24],[-19.84,-25.3],[-22.46,-23.24],[-24.33,-20.44],[-25.45,-16.51],[-25.27,-13.14],[-24.14,-10.15],[-22.46,-7.71],[-20.4,-5.84],[-21.15,-2.48],[-21.15,0.33],[-20.59,4.07],[-22.46,5.38],[-23.77,6.88],[-25.08,8.94],[-26.01,11.18],[-26.2,14.92],[-26.01,16.61],[-25.08,19.23],[-22.27,22.78],[-20.78,23.9],[-17.41,25.4],[-15.16,25.78],[-10.86,25.21],[-7.68,23.53],[-4.87,20.54],[-1.88,21.29],[0.55,21.47],[4.67,20.72],[6.54,23.16],[8.41,24.65],[10.28,25.78]]
    }
  ],
  parts: [],
  ground: {
    x: -30.2,
    z: -30.8,
    step: 6,
    nx: 12,
    h: [1.9,1.5,1.1,0.8,0.6,0.4,0.4,0.5,0.7,1,1.3,1.6,1.7,1.3,0.9,0.5,0.3,0.2,0.2,0.3,0.5,0.8,1.1,1.4,1.6,1.1,0.7,0.3,0.1,-0.1,-0.1,0,0.3,0.5,0.9,1.3,1.5,1,0.6,0.2,0,-0.1,-0.1,0,0.2,0.5,0.8,1.2,1.4,1,0.6,0.2,0,-0.1,-0.1,0,0.2,0.4,0.8,1.1,1.4,1,0.7,0.4,0.1,0,0,0.1,0.3,0.5,0.8,1.1,1.4,1.1,0.8,0.5,0.3,0.1,0.1,0.2,0.4,0.6,0.9,1.2,1.4,1.1,0.9,0.6,0.4,0.3,0.3,0.4,0.5,0.7,1,1.3,1.4,1.2,0.9,0.7,0.6,0.6,0.6,0.6,0.7,0.8,1.1,1.3,1.4,1.2,1.1,0.9,0.8,0.7,0.7,0.8,0.8,1,1.2,1.4,1.5,1.3,1.2,1.1,1,0.9,0.9,0.9,1,1.1,1.3,1.4,1.5,1.4,1.3,1.3,1.2,1.1,1.1,1.1,1.2,1.3,1.4,1.5]
  }
};

const design = {
  tone: { wall: '8f897b', trim: 'aaa390', roof: '8b8d8c', base: '79746a', glass: '303a44', wall2: '9a8a70' },
  mat: {
    wall: 'stone_drywall',
    wall2: 'stone_limestone',
    trim: 'stone_limestone',
    roof: 'metal_standing_seam',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: 'plan',
      h: 7.6,
      floors: 1,
      face: { style: 'slits', bay: 4.2, w: 1.1, h: 0.2, sillAt: 0.6, head: 'segment' },
      base: { h: 1.4, out: 0.5 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 3, gap: 1, h: 0.7 } }
    },
    {
      of: { circle: [0,0,12.8,24,0] },
      h: 12.4,
      floors: [7.6,4.8],
      face: {
        bay: 2.8,
        w: 1.2,
        h: 0.55,
        lights: [3,3],
        surround: 'flat',
        frame: 'f0ede4',
        trim: 'b5ae9c',
        rows: { "0": 'blank' }
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.4, gap: 0.8, h: 0.6 } }
    },
    {
      of: { circle: [0,0,8.6,20,0] },
      y: 12.4,
      h: 1.4,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 16, top: 2 }
    },
    {
      of: { circle: [0,0,2.6,12,0] },
      y: 13.8,
      h: 2,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'cone', rise: 0.9 }
    },
    {
      of: { circle: [16.6,-14.4,8.2,20,0] },
      h: 11.4,
      floors: [7.6,3.8],
      face: {
        bay: 2.8,
        w: 1.2,
        h: 0.55,
        lights: [3,3],
        surround: 'flat',
        frame: 'f0ede4',
        trim: 'b5ae9c',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.9, gap: 0.7, h: 0.6 } }
    },
    {
      of: { rect: [10,-2,14,9.4,-36] },
      h: 11,
      floors: [7.6,3.4],
      face: {
        bay: 2.8,
        w: 1.2,
        h: 0.55,
        lights: [3,3],
        surround: 'flat',
        frame: 'f0ede4',
        trim: 'b5ae9c',
        rows: { "0": 'blank' }
      },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, color: '6c5a50' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [10.5,10],
      w: 6.4,
      h: 17.4,
      stages: [2,1,1],
      shrink: 1,
      belfry: { n: 2, w: 0.9, h: 0.55, head: 'flat', surround: 'flat' },
      top: 'crenel',
      deg: 45,
      y: 0.02
    },
    { t: 'turret', at: [13,13], w: 2.6, h: 19.6, n: 8, stages: 4, top: 'crenel', y: 0.02 },
    { t: 'flag', at: [10.5,10], y: 17.4, h: 6 },
    {
      t: 'chimneys',
      at: [[16,-18,14.6,1.6,0.9,20],[20,-12,14.4,0.9,1.4],[6,-6,15,1.4,0.8,54],[-8,4,15.4,1.2,0.8]],
      color: '9a7a62',
      pots: true
    },
    { t: 'box', at: [-21,7.7,17], size: [2.2,0.55,0.55], color: '2a2a2a', deg: -141.00900595749454, near: 2 },
    { t: 'box', at: [-24.6,7.7,12.4], size: [2.2,0.55,0.55], color: '2a2a2a', deg: -153.24892421841452, near: 2 },
    { t: 'box', at: [-16.6,7.7,20.6], size: [2.2,0.55,0.55], color: '2a2a2a', deg: -128.86274405073803, near: 2 },
    { t: 'box', at: [-21,7.7,-17], size: [2.2,0.55,0.55], color: '2a2a2a', deg: 141.00900595749454, near: 2 },
    { t: 'box', at: [-24,7.7,-12], size: [2.2,0.55,0.55], color: '2a2a2a', deg: 153.43494882292202, near: 2 },
    { t: 'box', at: [-16,7.7,-21.4], size: [2.2,0.55,0.55], color: '2a2a2a', deg: 126.78412558489691, near: 2 },
    { t: 'box', at: [19.6,7.7,17], size: [2.2,0.55,0.55], color: '2a2a2a', deg: -40.93663400706696, near: 2 },
    { t: 'box', at: [23,7.7,12.4], size: [2.2,0.55,0.55], color: '2a2a2a', deg: -28.33045808554007, near: 2 }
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
