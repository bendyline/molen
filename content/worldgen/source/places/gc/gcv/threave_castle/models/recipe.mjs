// Threave Castle: Threave Castle on an island in the River Dee: a tall roofless grey tower house with small irregular openings and a row of square holes below the broken top, inside the remains of a low wall with round corner towers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'threave_castle',
  title: 'Threave Castle',
  anchor: [-3.9696029,54.9391898],
  heading: 51.34,
  description: 'Threave Castle on an island in the River Dee: a tall roofless grey tower house with small irregular openings and a row of square holes below the broken top, inside the remains of a low wall with round corner towers.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -27.7,
    z: -18.9,
    step: 6,
    nx: 10,
    h: [-0.2,-0.1,0.1,0.2,0.3,0.3,0.3,0.3,0.4,0.3,-0.5,-0.2,-0.1,0.2,0.3,0.4,0.4,0.4,0.4,0.4,-1,-0.6,-0.2,0,0.2,0.4,0.4,0.3,0.4,0.3,-1.4,-1.1,-0.7,-0.2,-0.1,0.1,0.3,0.3,0.2,0.2,-1.8,-1.5,-1.2,-0.8,-0.4,-0.2,-0.1,0.1,0.1,0.1,-2.2,-1.9,-1.6,-1.3,-0.9,-0.6,-0.4,-0.3,-0.3,-0.2,-2.3,-2.2,-2,-1.7,-1.4,-1.1,-1,-0.8,-0.7,-0.6,-2.4,-2.3,-2.3,-2.1,-1.8,-1.7,-1.5,-1.3,-1.2,-1.1,-2.4,-2.4,-2.3,-2.3,-2.2,-2,-1.9,-1.8,-1.7,-1.6]
  }
};

const design = {
  front: 0,
  tone: { wall: '8c8a80', trim: 'a39f94', roof: '6a685f', base: '77756b', glass: '151412' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-9.2,4.8],[9,5.2],[9.6,-5.8],[-9,-6.4]],
      closed: true,
      h: [21,20,22,21],
      thick: 1.8,
      ragged: 0.07,
      step: 1.7,
      color: '8c8a80',
      holes: [
        { edge: 0, at: 4, sill: 6, w: 1.08, h: 1.6900000000000002, head: 'flat' },
        { edge: 0, at: 12.6, sill: 10.5, w: 1.62, h: 2.4699999999999998, head: 'round' },
        { edge: 0, at: 5, sill: 13.5, w: 1.35, h: 1.9500000000000002, head: 'flat' },
        { edge: 0, at: 13, sill: 5.5, w: 1.08, h: 1.6900000000000002, head: 'flat' },
        { edge: 0, at: 9, sill: 17, w: 0.945, h: 1.1700000000000002, head: 'flat' },
        { edge: 0, at: 3, sill: 18.6, w: 0.81, h: 0.78, head: 'flat' },
        { edge: 0, at: 7, sill: 18.6, w: 0.81, h: 0.78, head: 'flat' },
        { edge: 0, at: 11, sill: 18.6, w: 0.81, h: 0.78, head: 'flat' },
        { edge: 0, at: 15, sill: 18.6, w: 0.81, h: 0.78, head: 'flat' },
        { edge: 1, at: 5.5, sill: 9, w: 1.89, h: 5.2, head: 'round' },
        { edge: 1, at: 5.5, sill: 15.5, w: 1.08, h: 1.6900000000000002, head: 'flat' },
        { edge: 2, at: 5, sill: 8, w: 1.08, h: 1.6900000000000002, head: 'flat' },
        { edge: 2, at: 13, sill: 11.5, w: 1.62, h: 2.3400000000000003, head: 'round' },
        { edge: 2, at: 9, sill: 16, w: 1.08, h: 1.6900000000000002, head: 'flat' },
        { edge: 2, at: 4, sill: 18.6, w: 0.81, h: 0.78, head: 'flat' },
        { edge: 2, at: 9, sill: 18.6, w: 0.81, h: 0.78, head: 'flat' },
        { edge: 2, at: 14, sill: 18.6, w: 0.81, h: 0.78, head: 'flat' },
        { edge: 3, at: 5.5, sill: 7, w: 1.08, h: 1.6900000000000002, head: 'flat' },
        { edge: 3, at: 5.5, sill: 13, w: 1.35, h: 2.08, head: 'flat' },
        { edge: 3, at: 5.5, sill: 18.6, w: 0.81, h: 0.78, head: 'flat' }
      ]
    },
    { t: 'wall', path: [[-19,-11.8],[13.5,-12]], h: [3.4], thick: 1.4, ragged: 0.4, color: '8c8a80' },
    { t: 'wall', path: [[15,-9.6],[12.4,5],[12,16]], h: [3.6,3.4], thick: 1.4, ragged: 0.4, color: '8c8a80' },
    { t: 'wall', path: [[-16.6,7.5],[-9,17.5],[-2,19]], h: [2.4,2.6], thick: 1.2, ragged: 0.5, color: '8c8a80' },
    {
      t: 'wall',
      path: [[-18.8,-12.2],[-19.444365081389595,-10.644365081389594],[-21,-10],[-22.555634918610405,-10.644365081389594],[-23.2,-12.2],[-22.555634918610405,-13.755634918610404],[-21,-14.399999999999999],[-19.444365081389595,-13.755634918610404]],
      closed: true,
      h: 5,
      thick: 0.8,
      ragged: 0.3,
      step: 1.4,
      color: '8c8a80',
      holes: [{"edge":1,"at":0.85,"sill":2,"w":0.5,"h":0.9,"head":"flat"}]
    },
    {
      t: 'wall',
      path: [[17.2,-11.8],[16.555634918610405,-10.244365081389596],[15,-9.600000000000001],[13.444365081389595,-10.244365081389596],[12.8,-11.8],[13.444365081389595,-13.355634918610406],[15,-14],[16.555634918610405,-13.355634918610406]],
      closed: true,
      h: 5.4,
      thick: 0.8,
      ragged: 0.3,
      step: 1.4,
      color: '8c8a80',
      holes: [{"edge":1,"at":0.85,"sill":2,"w":0.5,"h":0.9,"head":"flat"}]
    },
    {
      t: 'wall',
      path: [[15.399999999999999,17.6],[14.755634918610404,19.155634918610406],[13.2,19.8],[11.644365081389594,19.155634918610406],[11,17.6],[11.644365081389594,16.044365081389596],[13.2,15.400000000000002],[14.755634918610404,16.044365081389596]],
      closed: true,
      h: 4.4,
      thick: 0.8,
      ragged: 0.3,
      step: 1.4,
      color: '8c8a80',
      holes: [{"edge":1,"at":0.85,"sill":2,"w":0.5,"h":0.9,"head":"flat"}]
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
