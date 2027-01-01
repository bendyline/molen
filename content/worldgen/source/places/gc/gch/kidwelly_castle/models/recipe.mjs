// Kidwelly Castle: Kidwelly Castle: a concentric Welsh border castle of pale grey limestone above the Gwendraeth, with four round towers round a square inner ward, a half round outer curtain on the land side, the chapel tower towards the river and a massive twin towered gatehouse at the south end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kidwelly_castle',
  title: 'Kidwelly Castle',
  anchor: [-4.305764,51.7394979],
  heading: 34,
  description: 'Kidwelly Castle: a concentric Welsh border castle of pale grey limestone above the Gwendraeth, with four round towers round a square inner ward, a half round outer curtain on the land side, the chapel tower towards the river and a massive twin towered gatehouse at the south end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -39.6,
    z: -57.2,
    step: 6,
    nx: 15,
    h: [0.7,0.5,0.3,0.1,-0.1,-0.3,-0.5,-0.7,-0.8,-1.1,-1.3,-1.5,-1.7,-2,-2.3,0.8,0.5,0.4,0.2,-0.1,-0.3,-0.5,-0.7,-0.9,-1.1,-1.3,-1.5,-1.7,-2,-2.3,0.8,0.6,0.4,0.2,-0.1,-0.3,-0.5,-0.7,-0.9,-1.1,-1.4,-1.6,-1.8,-2,-2.3,0.9,0.6,0.4,0.2,-0.1,-0.3,-0.5,-0.7,-0.9,-1.2,-1.4,-1.6,-1.8,-2,-2.3,0.9,0.7,0.5,0.2,0,-0.2,-0.5,-0.7,-0.9,-1.2,-1.4,-1.6,-1.9,-2.1,-2.3,1,0.8,0.5,0.3,0.1,-0.1,-0.4,-0.6,-0.9,-1.1,-1.3,-1.6,-1.8,-2,-2.3,1,0.8,0.6,0.4,0.2,0,-0.3,-0.6,-0.8,-1,-1.3,-1.5,-1.7,-2,-2.3,1.1,0.9,0.7,0.5,0.3,0.1,-0.2,-0.5,-0.7,-1,-1.2,-1.4,-1.7,-2,-2.3,1.2,1,0.8,0.7,0.4,0.2,-0.1,-0.4,-0.6,-0.9,-1.1,-1.4,-1.7,-2,-2.3,1.2,1,0.9,0.7,0.5,0.3,0.1,-0.2,-0.5,-0.7,-1,-1.3,-1.6,-1.9,-2.2,1.2,1.1,1,0.8,0.6,0.4,0.2,0,-0.3,-0.6,-0.9,-1.2,-1.5,-1.8,-2.1,1.3,1.2,1.1,0.9,0.7,0.5,0.3,0.1,-0.2,-0.5,-0.8,-1,-1.3,-1.6,-2,1.4,1.2,1.1,0.9,0.7,0.6,0.4,0.1,-0.1,-0.3,-0.6,-0.9,-1.1,-1.5,-1.8,1.4,1.3,1.1,0.9,0.8,0.6,0.4,0.2,0,-0.2,-0.4,-0.7,-1,-1.3,-1.7,1.5,1.3,1.2,1,0.9,0.7,0.5,0.4,0.2,0,-0.3,-0.5,-0.8,-1.2,-1.5,1.5,1.3,1.2,1.1,0.9,0.8,0.6,0.4,0.3,0.1,-0.1,-0.4,-0.7,-1,-1.4,1.4,1.3,1.2,1.1,0.9,0.7,0.6,0.4,0.3,0.1,-0.1,-0.3,-0.6,-0.9,-1.3,1.4,1.3,1.2,1,0.8,0.7,0.5,0.4,0.2,0.1,0,-0.2,-0.5,-0.8,-1.1,1.4,1.3,1.2,1,0.9,0.7,0.5,0.3,0.2,0.1,0,-0.3,-0.5,-0.8,-1.1,1.3,1.3,1.2,1,0.9,0.7,0.5,0.3,0.2,0,-0.1,-0.3,-0.5,-0.8,-1.1,1.2,1.2,1.1,1,0.8,0.6,0.4,0.2,0,-0.1,-0.3,-0.4,-0.6,-0.8,-1.1]
  }
};

const design = {
  front: 0,
  tone: { wall: '9c998f', base: '8b887e', roof: '5d6064' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-10.01,-13.13],[-12.93,-10.21],[-17.07,-10.21],[-19.99,-13.13],[-19.99,-17.27],[-17.07,-20.19],[-12.93,-20.19],[-10.01,-17.27]],
      h: 17,
      thick: 1.1,
      ragged: 0.035,
      step: 2,
      closed: true,
      color: '9c998f',
      holes: [
        { edge: 1, n: 1, bay: 2, sill: 4, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 1, n: 1, bay: 2, sill: 9, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 1, n: 1, bay: 2, sill: 13, w: 0.5, h: 0.9, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 4, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 9, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 13, w: 0.5, h: 0.9, head: 'flat' },
        { edge: 5, n: 1, bay: 2, sill: 4, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 5, n: 1, bay: 2, sill: 9, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 5, n: 1, bay: 2, sill: 13, w: 0.5, h: 0.9, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 4, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 9, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 13, w: 0.5, h: 0.9, head: 'flat' }
      ]
    },
    {
      t: 'turned',
      at: [-15,-15.2],
      color: '9c998f',
      layers: [[-3,6.300000000000001],[0.2,6.15],[3,5.3500000000000005]],
      near: 1
    },
    { t: 'turned', at: [-15,-15.2], color: '33322e', layers: [[0,4.4],[14,4.4]], near: 1 },
    {
      t: 'wall',
      path: [[18.22,-20.49],[15.51,-17.78],[11.69,-17.78],[8.98,-20.49],[8.98,-24.31],[11.69,-27.02],[15.51,-27.02],[18.22,-24.31]],
      h: 15.5,
      thick: 1.1,
      ragged: 0.035,
      step: 2,
      closed: true,
      color: '9c998f',
      holes: [
        { edge: 1, n: 1, bay: 2, sill: 4, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 1, n: 1, bay: 2, sill: 9, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 1, n: 1, bay: 2, sill: 13, w: 0.5, h: 0.9, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 4, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 9, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 13, w: 0.5, h: 0.9, head: 'flat' },
        { edge: 5, n: 1, bay: 2, sill: 4, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 5, n: 1, bay: 2, sill: 9, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 5, n: 1, bay: 2, sill: 13, w: 0.5, h: 0.9, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 4, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 9, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 13, w: 0.5, h: 0.9, head: 'flat' }
      ]
    },
    { t: 'turned', at: [13.6,-22.4], color: '9c998f', layers: [[-3,5.9],[0.2,5.75],[3,4.95]], near: 1 },
    { t: 'turned', at: [13.6,-22.4], color: '33322e', layers: [[0,4],[12.5,4]], near: 1 },
    {
      t: 'wall',
      path: [[25.4,15.59],[22.59,18.4],[18.61,18.4],[15.8,15.59],[15.8,11.61],[18.61,8.8],[22.59,8.8],[25.4,11.61]],
      h: 16,
      thick: 1.1,
      ragged: 0.035,
      step: 2,
      closed: true,
      color: '9c998f',
      holes: [
        { edge: 1, n: 1, bay: 2, sill: 4, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 1, n: 1, bay: 2, sill: 9, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 1, n: 1, bay: 2, sill: 13, w: 0.5, h: 0.9, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 4, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 9, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 13, w: 0.5, h: 0.9, head: 'flat' },
        { edge: 5, n: 1, bay: 2, sill: 4, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 5, n: 1, bay: 2, sill: 9, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 5, n: 1, bay: 2, sill: 13, w: 0.5, h: 0.9, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 4, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 9, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 13, w: 0.5, h: 0.9, head: 'flat' }
      ]
    },
    { t: 'turned', at: [20.6,13.6], color: '9c998f', layers: [[-3,6.1000000000000005],[0.2,5.95],[3,5.15]], near: 1 },
    { t: 'turned', at: [20.6,13.6], color: '33322e', layers: [[0,4.2],[13,4.2]], near: 1 },
    {
      t: 'wall',
      path: [[-1.23,19.74],[-4.26,22.77],[-8.54,22.77],[-11.57,19.74],[-11.57,15.46],[-8.54,12.43],[-4.26,12.43],[-1.23,15.46]],
      h: 17.5,
      thick: 1.1,
      ragged: 0.035,
      step: 2,
      closed: true,
      color: '9c998f',
      holes: [
        { edge: 1, n: 1, bay: 2, sill: 4, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 1, n: 1, bay: 2, sill: 9, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 1, n: 1, bay: 2, sill: 13, w: 0.5, h: 0.9, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 4, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 9, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 2, n: 1, bay: 2, sill: 13, w: 0.5, h: 0.9, head: 'flat' },
        { edge: 5, n: 1, bay: 2, sill: 4, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 5, n: 1, bay: 2, sill: 9, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 5, n: 1, bay: 2, sill: 13, w: 0.5, h: 0.9, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 4, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 9, w: 0.4, h: 1.3, head: 'flat' },
        { edge: 7, n: 1, bay: 2, sill: 13, w: 0.5, h: 0.9, head: 'flat' }
      ]
    },
    { t: 'turned', at: [-6.4,17.6], color: '9c998f', layers: [[-3,6.5],[0.2,6.35],[3,5.55]], near: 1 },
    { t: 'turned', at: [-6.4,17.6], color: '33322e', layers: [[0,4.6],[14.5,4.6]], near: 1 },
    {
      t: 'wall',
      path: [[-10.2,-16.6],[9.2,-20.6]],
      h: 10,
      thick: 2,
      ragged: 0.06,
      step: 1.6,
      color: '8b887e',
      holes: [{"edge":0,"n":3,"bay":5,"w":1,"h":1.6,"sill":4.5,"head":"pointed"}]
    },
    { t: 'wall', path: [[15.6,-18],[21.2,9]], h: 10, thick: 2, ragged: 0.08, step: 1.6, color: '8b887e' },
    {
      t: 'wall',
      path: [[15.8,15],[-1.2,18.6]],
      h: 10.5,
      thick: 2,
      ragged: 0.06,
      step: 1.6,
      color: '8b887e',
      holes: [
        { edge: 0, w: 2.6, h: 4, sill: 0, head: 'pointed' },
        { edge: 0, n: 2, bay: 7, w: 0.9, h: 1.8, sill: 5.5, head: 'pointed' }
      ]
    },
    { t: 'wall', path: [[-8.6,13],[-14.4,-10]], h: 10, thick: 2, ragged: 0.08, step: 1.6, color: '8b887e' },
    {
      t: 'wall',
      path: [[9,43],[-9,36],[-20,26],[-29,14],[-32.6,8],[-31.4,-4],[-30.6,-16],[-29,-26],[-20,-36],[-12,-45],[-6,-50],[5,-46.5]],
      h: [8,7,6.5,6,6,6,6,6.5,6,6,6.5,6],
      thick: 1.7,
      ragged: 0.12,
      step: 3,
      color: '8b887e'
    },
    {
      t: 'wall',
      path: [[-30.01,9.67],[-31.53,11.19],[-33.67,11.19],[-35.19,9.67],[-35.19,7.53],[-33.67,6.01],[-31.53,6.01],[-30.01,7.53]],
      h: 8.5,
      thick: 0.8,
      ragged: 0.035,
      step: 2,
      closed: true,
      color: '9c998f',
      holes: [],
      near: 1
    },
    {
      t: 'wall',
      path: [[-26.81,-24.53],[-28.33,-23.01],[-30.47,-23.01],[-31.99,-24.53],[-31.99,-26.67],[-30.47,-28.19],[-28.33,-28.19],[-26.81,-26.67]],
      h: 8.5,
      thick: 0.8,
      ragged: 0.035,
      step: 2,
      closed: true,
      color: '9c998f',
      holes: [],
      near: 1
    },
    {
      t: 'wall',
      path: [[-4.63,-48.85],[-6.25,-47.23],[-8.55,-47.23],[-10.17,-48.85],[-10.17,-51.15],[-8.55,-52.77],[-6.25,-52.77],[-4.63,-51.15]],
      h: 8.5,
      thick: 0.8,
      ragged: 0.035,
      step: 2,
      closed: true,
      color: '9c998f',
      holes: [],
      near: 1
    },
    { t: 'wall', path: [[14.7,-27.8],[5,-45]], h: 6, thick: 1.5, ragged: 0.2, step: 1.6, color: '8b887e' },
    { t: 'wall', path: [[22,-3],[29.5,30]], h: 6, thick: 1.6, ragged: 0.2, step: 1.6, color: '8b887e' },
    {
      t: 'wall',
      path: [[25,-0.6],[33.6,1.4],[31.2,13],[23,11]],
      h: [13,15,13.5,12],
      thick: 1.1,
      ragged: 0.05,
      step: 1.6,
      closed: true,
      color: '9c998f',
      holes: [
        { edge: 0, n: 1, bay: 3, sill: 3, w: 0.6, h: 1.8, head: 'pointed' },
        { edge: 0, n: 1, bay: 3, sill: 8, w: 0.7, h: 2.2, head: 'pointed' },
        { edge: 1, n: 2, bay: 4, sill: 3, w: 0.6, h: 1.8, head: 'pointed' },
        { edge: 1, n: 2, bay: 4, sill: 8, w: 0.7, h: 2.2, head: 'pointed' },
        { edge: 2, n: 1, bay: 3, sill: 3, w: 0.6, h: 1.8, head: 'pointed' },
        { edge: 2, n: 1, bay: 3, sill: 8, w: 0.7, h: 2.2, head: 'pointed' }
      ]
    },
    { t: 'prism', of: { rect: [33.8,1.2,2.6,2.6,-11] }, y: -3, h: 11, inset: 0.6, slot: 'wall', color: '8b887e' },
    { t: 'prism', of: { rect: [31.6,13.2,2.6,2.6,-11] }, y: -3, h: 11, inset: 0.6, slot: 'wall', color: '8b887e' },
    {
      t: 'wall',
      path: [[8,33.5],[31.5,33],[33,45],[8,45.6]],
      h: [18,17,18.5,18],
      thick: 1.6,
      ragged: 0.07,
      step: 1.6,
      closed: true,
      color: '8b887e',
      holes: [
        { edge: 0, n: 4, bay: 5, sill: 5, w: 0.9, h: 1.6, head: 'pointed' },
        { edge: 0, n: 4, bay: 5, sill: 10.5, w: 0.9, h: 1.8, head: 'pointed' },
        { edge: 2, at: 12.5, w: 3.4, h: 5, sill: 0, head: 'pointed' },
        { edge: 2, at: 12.5, w: 0.8, h: 1.4, sill: 8, head: 'pointed' },
        { edge: 2, at: 12.5, w: 0.8, h: 1.4, sill: 12.5, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[17.77,48.54],[14.74,51.57],[10.46,51.57],[7.43,48.54],[7.43,44.26],[10.46,41.23],[14.74,41.23],[17.77,44.26]],
      h: 19,
      thick: 1.1,
      ragged: 0.05,
      step: 2,
      closed: true,
      color: '9c998f',
      holes: [
        { edge: 1, n: 1, bay: 2, sill: 6, w: 0.6, h: 1.5, head: 'round' },
        { edge: 1, n: 1, bay: 2, sill: 12, w: 0.7, h: 1.6, head: 'round' },
        { edge: 2, n: 1, bay: 2, sill: 6, w: 0.6, h: 1.5, head: 'round' },
        { edge: 2, n: 1, bay: 2, sill: 12, w: 0.7, h: 1.6, head: 'round' }
      ]
    },
    { t: 'turned', at: [12.6,46.400000000000006], color: '9c998f', layers: [[-3,6.5],[0.2,6.35],[3,5.55]], near: 1 },
    { t: 'turned', at: [12.6,46.400000000000006], color: '33322e', layers: [[0,4.6],[15,4.6]], near: 1 },
    {
      t: 'wall',
      path: [[33.57,48.34],[30.54,51.37],[26.26,51.37],[23.23,48.34],[23.23,44.06],[26.26,41.03],[30.54,41.03],[33.57,44.06]],
      h: 19,
      thick: 1.1,
      ragged: 0.05,
      step: 2,
      closed: true,
      color: '9c998f',
      holes: [
        { edge: 1, n: 1, bay: 2, sill: 6, w: 0.6, h: 1.5, head: 'round' },
        { edge: 1, n: 1, bay: 2, sill: 12, w: 0.7, h: 1.6, head: 'round' },
        { edge: 2, n: 1, bay: 2, sill: 6, w: 0.6, h: 1.5, head: 'round' },
        { edge: 2, n: 1, bay: 2, sill: 12, w: 0.7, h: 1.6, head: 'round' }
      ]
    },
    { t: 'turned', at: [28.4,46.2], color: '9c998f', layers: [[-3,6.5],[0.2,6.35],[3,5.55]], near: 1 },
    { t: 'turned', at: [28.4,46.2], color: '33322e', layers: [[0,4.6],[15,4.6]], near: 1 },
    { t: 'wall', path: [[9.4,34],[12.6,34]], h: 22, thick: 2.6, ragged: 0.06, step: 1.6, color: '9c998f' }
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
