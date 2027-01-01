// Tutbury Castle: Tutbury Castle: round a wide grassed bailey, the south range with a battlemented red brick lodging and a stone ruin with tall pointed windows, the narrow stump of the North Tower with its flag, and a small ruined folly on the motte.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tutbury_castle',
  title: 'Tutbury Castle',
  anchor: [-1.690341,52.8597629],
  heading: -20,
  description: 'Tutbury Castle: round a wide grassed bailey, the south range with a battlemented red brick lodging and a stone ruin with tall pointed windows, the narrow stump of the North Tower with its flag, and a small ruined folly on the motte.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -77,
    z: -78.4,
    step: 7,
    nx: 14,
    h: [-27.3,-25.3,-22.9,-20.5,-17.8,-15.1,-12.4,-9.9,-7.5,-5.9,-4.4,-3.5,-2.8,-2.4,-24.7,-22.4,-20.1,-17.6,-15,-12.5,-9.9,-7.6,-5.7,-4.2,-3.2,-2.4,-2.1,-1.9,-21.8,-19.5,-17.2,-14.7,-12.3,-9.9,-7.7,-5.5,-4.1,-2.7,-2.1,-1.6,-1.5,-1.6,-18.8,-16.5,-14.2,-11.9,-9.8,-7.6,-5.7,-3.9,-2.7,-1.7,-1.1,-1,-1,-1.3,-15.7,-13.4,-11.3,-9.2,-7.4,-5.6,-4,-2.6,-1.5,-0.9,-0.4,-0.4,-0.6,-1,-12.7,-10.5,-8.7,-6.9,-5.3,-3.9,-2.6,-1.7,-0.7,-0.3,0.1,0,-0.3,-0.7,-9.9,-8,-6.3,-4.9,-3.6,-2.7,-1.7,-0.9,-0.2,0.1,0.3,0.3,-0.1,-0.5,-7.4,-5.8,-4.3,-3.4,-2.5,-1.8,-1.1,-0.4,-0.1,0.3,0.4,0.4,0,-0.5,-5.4,-4.2,-3.1,-2.3,-1.7,-1.2,-0.8,-0.3,0,0.2,0.3,0.2,0,-0.4,-3.8,-2.8,-2.1,-1.5,-1.2,-0.8,-0.6,-0.3,0,0.2,0.3,0.1,-0.1,-0.5,-2.5,-1.8,-1.4,-1.1,-0.8,-0.6,-0.5,-0.2,0,0.1,0.1,0.1,-0.2,-0.5,-1.5,-1.1,-0.9,-0.8,-0.6,-0.5,-0.4,-0.2,-0.1,0,0.1,0,-0.2,-0.6,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.3,-0.2,-0.1,0,0,-0.1,-0.3,-0.7,0.2,0,-0.1,-0.3,-0.3,-0.3,-0.2,-0.1,0,0,0,-0.1,-0.3,-0.8,0.6,0.5,0.2,0,-0.1,-0.2,-0.2,-0.1,-0.1,-0.1,-0.1,-0.3,-0.6,-1.1,0.8,0.6,0.3,0.1,0,-0.1,-0.1,-0.2,-0.2,-0.2,-0.3,-0.5,-0.9,-1.4,0.6,0.5,0.4,0.1,-0.1,-0.2,-0.2,-0.2,-0.4,-0.5,-0.7,-0.9,-1.4,-2,0.2,-0.1,-0.3,-0.3,-0.4,-0.4,-0.6,-0.7,-0.8,-0.9,-1.2,-1.6,-2.1,-2.7,-0.9,-1,-1,-1.1,-1.2,-1.2,-1.3,-1.3,-1.5,-1.7,-2,-2.4,-2.8,-3.5,-2.1,-2.2,-2.4,-2.4,-2.4,-2.3,-2.4,-2.5,-2.5,-2.7,-2.9,-3.3,-3.8,-4.4,-3.7,-3.8,-3.9,-3.9,-3.8,-3.8,-3.8,-3.7,-3.7,-3.9,-4.2,-4.5,-4.9,-5.3,-5.2,-5.4,-5.5,-5.5,-5.4,-5.4,-5.4,-5.3,-5.3,-5.3,-5.5,-5.7,-6,-6.3,-6.5,-6.7,-6.9,-7,-7.1,-7,-6.9,-6.8,-6.7,-6.7,-6.8,-6.9,-7,-7.2]
  }
};

const design = {
  tone: { wall: 'ab9a80', base: '877a64', trim: 'c4b8a0', roof: '54585e' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-31.6,59.8],[-51.6,58.8],[-51.6,50.6],[-31.2,51.4]] },
      h: 8.4,
      floors: 2,
      color: '99503c',
      face: { style: 'tudor', bay: 4, w: 1.4, h: 0.55, head: 'flat', surround: 'flat', trim: 'c4b8a0', frame: 'd8d2c2' },
      cornice: 'simple',
      corniceColor: 'c4b8a0',
      roof: { type: 'gable', pitch: 38, verge: 'coped' }
    },
    {
      of: { rect: [-58,54,13,10,0] },
      y: 0.02,
      h: 12.4,
      floors: 3,
      color: '99503c',
      face: { style: 'tudor', bay: 4, w: 1.4, h: 0.55, head: 'flat', surround: 'flat', trim: 'c4b8a0', frame: 'd8d2c2' },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.8, h: 0.9 } }
    },
    {
      of: { rect: [-44,49.6,5,4,0] },
      y: 0.02,
      h: 11.4,
      floors: 3,
      color: '99503c',
      face: { style: 'tudor', bay: 4, w: 1.4, h: 0.55, head: 'flat', surround: 'flat', trim: 'c4b8a0', frame: 'd8d2c2' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.8, h: 0.9 } }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[4.4,62.4],[-5.8,66.8],[-19.4,62.4],[-18.6,53.8],[-2.2,48.2]],
      h: [12,9,10,13,11],
      thick: 1.6,
      ragged: 0.2,
      step: 1.8,
      closed: true,
      color: 'ab9a80',
      holes: [
        { edge: 4, at: 4.4, w: 2.2, h: 5.4, sill: 3.4, head: 'pointed' },
        { edge: 4, at: 11.6, w: 2.2, h: 5.4, sill: 3.4, head: 'pointed' },
        { edge: 3, w: 2.4, h: 5, sill: 3.6, head: 'pointed' },
        { edge: 0, w: 1.2, h: 2, sill: 5 },
        { edge: 2, w: 1.4, h: 2.6, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[-31,-45],[-24.5,-46],[-23.8,-40],[-30,-39]],
      h: [18,17,12,15],
      thick: 1.6,
      ragged: 0.12,
      step: 1.8,
      closed: true,
      color: '9e8a70',
      holes: [
        { edge: 0, w: 0.9, h: 1.4, sill: 6 },
        { edge: 0, w: 1, h: 1.6, sill: 11 },
        { edge: 2, w: 1.4, h: 2.4, sill: 5, head: 'pointed' },
        { edge: 3, w: 0.8, h: 1.2, sill: 9 }
      ]
    },
    { t: 'flag', at: [-30,-44.4], y: 17, h: 5, color: 'e8e4e0' },
    { t: 'wall', path: [[-24,-42],[-12,-55],[2,-74]], h: [6,3,3.6], thick: 1.4, ragged: 0.3, step: 1.8, color: '8d6e58' },
    {
      t: 'wall',
      path: [[-31,-41],[-48,-24],[-52,-2]],
      h: [4,2.4,2],
      thick: 1.3,
      ragged: 0.35,
      step: 1.8,
      color: '8d6e58'
    },
    {
      t: 'turned',
      at: [-58,18],
      slot: 'roof2',
      color: '6c7c48',
      n: 14,
      layers: [[-3,15],[2.5,11],[6,6.6],[6.6,5],[6.65,0.3]]
    },
    {
      t: 'wall',
      path: [[-54.6,18],[-55.6,20.4],[-58,21.4],[-60.4,20.4],[-61.4,18],[-60.4,15.6],[-58,14.6],[-55.6,15.6]],
      h: [13,14.5,10,8,11,12,9,13],
      thick: 1,
      ragged: 0.2,
      step: 1.8,
      closed: true,
      color: 'ab9a80',
      y: 6.4,
      holes: [{"edge":0,"w":1,"h":2,"sill":1.6,"head":"pointed"},{"edge":4,"w":1,"h":2,"sill":1.6,"head":"pointed"}]
    }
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
