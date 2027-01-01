// Tantallon Castle: Tantallon Castle on its sea cliff in East Lothian: one immense wall of red sandstone cutting off a headland, with the ruined round Douglas Tower at the west end, a tall gatehouse in the middle and the East Tower at the far end, all with broken tops.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tantallon_castle',
  title: 'Tantallon Castle',
  anchor: [-2.6503464,56.0565416],
  heading: 30,
  description: 'Tantallon Castle on its sea cliff in East Lothian: one immense wall of red sandstone cutting off a headland, with the ruined round Douglas Tower at the west end, a tall gatehouse in the middle and the East Tower at the far end, all with broken tops.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -50.3,
    z: -33.7,
    step: 6,
    nx: 18,
    h: [-6,-4.9,-3.8,-3.2,-2.6,-2.4,-2.6,-3,-3.6,-3.9,-3.5,-4.8,-7.1,-8.5,-10,-11.1,-12.1,-12.7,-4.2,-3,-1.8,-1,-0.3,-0.1,-0.4,-1,-1.9,-2,-1.3,-2,-4.9,-7.2,-8.9,-10.3,-11.3,-12.4,-2.6,-1,0.1,1.3,1.9,2.5,0.9,-0.4,-0.9,-0.8,-0.8,-0.7,-2.9,-5.4,-7.3,-9,-10,-10.9,-0.9,0.7,2.1,3.3,3,1.7,0.4,-0.4,-0.5,-0.6,-0.7,-0.6,-1.1,-3.5,-5.6,-5.5,-4.5,-6.9,0.8,2.4,3.4,2.5,1.5,0.4,0,-0.2,-0.4,-0.5,-0.5,-0.4,-0.3,-1.4,-2.1,-1.3,0.4,-2.7,2.3,2.3,1.9,1.1,0.5,0.3,0.2,0,-0.1,-0.2,-0.2,-0.2,-0.1,0,0.2,0.5,0.5,0.5,1.7,1.5,1,0.8,0.6,0.4,0.3,0.3,0.2,0,0,0.1,0.2,0.3,0.5,0.6,0.7,0.6,1.5,1.4,1.2,1,0.8,0.7,0.6,0.5,0.4,0.3,0.3,0.3,0.5,0.6,0.8,0.9,0.9,0.8,1.7,1.6,1.4,1.2,1.1,1,0.9,0.8,0.7,0.6,0.6,0.6,0.8,0.9,1,1.1,1.1,1,1.9,1.8,1.6,1.4,1.3,1.3,1.2,1.1,1,0.9,0.9,0.9,1,1.1,1.3,1.4,1.3,1.2,2.2,2,1.8,1.6,1.5,1.5,1.4,1.4,1.3,1.2,1.2,1.2,1.2,1.4,1.5,1.6,1.7,1.5,2.5,2.3,2.1,1.9,1.8,1.7,1.7,1.6,1.6,1.5,1.5,1.5,1.5,1.6,1.7,1.8,1.9,1.8,2.8,2.6,2.4,2.2,2.1,2,1.9,1.9,1.9,1.9,1.8,1.8,1.9,1.9,2,2,2.1,2.1]
  }
};

const design = {
  front: 0,
  tone: { wall: '93685a', roof: '5e4c44', base: '82594e', trim: '9e7564', glass: '1a1412', door: '241a16' },
  mat: { wall: 'stone_sandstone', roof: 'gravel' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-33.9,2.3],[-34.97,5.59],[-37.77,7.63],[-41.23,7.63],[-44.03,5.59],[-45.1,2.3],[-44.03,-0.99],[-41.23,-3.03],[-37.77,-3.03],[-34.97,-0.99],[-33.9,2.3]],
      h: [19,21,23,20,14,8,12,17,21,23,19],
      thick: 2.2,
      color: '93685a',
      ragged: 0.16,
      step: 1.3,
      holes: [
        { edge: 2, at: 1.8, w: 0.7, h: 1.4, sill: 6, head: 'flat' },
        { edge: 2, at: 1.8, w: 0.7, h: 1.4, sill: 13, head: 'flat' },
        { edge: 4, at: 1.8, w: 0.7, h: 1.4, sill: 4, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-34,6.8],[-30,8.6],[-22,12.4],[-9,17.6]],
      h: [17,14.5,15,16],
      thick: 4,
      color: '93685a',
      ragged: 0.12,
      step: 1.8,
      holes: [
        { edge: 1, bay: 4, w: 0.6, h: 1.2, sill: 9, head: 'flat' },
        { edge: 2, bay: 6, w: 0.6, h: 1.2, sill: 4, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[4.5,22.2],[14,22.3],[25,22.4],[38,22.6]],
      h: [16,14,14.5,15],
      thick: 4,
      color: '93685a',
      ragged: 0.12,
      step: 1.8,
      holes: [
        { edge: 0, bay: 5, w: 0.6, h: 1.2, sill: 9, head: 'flat' },
        { edge: 1, bay: 6, w: 0.6, h: 1.2, sill: 4, head: 'flat' },
        { edge: 2, bay: 6, w: 0.6, h: 1.2, sill: 9, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-8.8,27.6],[0.3,30],[3.4,28]],
      h: [21,24,23],
      thick: 2.4,
      color: '93685a',
      ragged: 0.08,
      step: 1.8,
      holes: [
        { edge: 0, at: 4.7, w: 2.6, h: 3.8, sill: 0.1, head: 'round' },
        { edge: 0, at: 4.7, w: 0.9, h: 1.6, sill: 9, head: 'flat' },
        { edge: 0, at: 4.7, w: 0.9, h: 1.6, sill: 15, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-8.8,27.6],[-9.6,22],[-8,17],[-6,13]],
      h: [21,19,14,12],
      thick: 2.4,
      color: '93685a',
      ragged: 0.12,
      step: 1.8,
      holes: [{"edge":0,"bay":3,"w":0.6,"h":1.2,"sill":10,"head":"flat"}]
    },
    {
      t: 'wall',
      path: [[3.4,28],[5.8,21],[5.8,15.6],[-6,13]],
      h: [23,20,13,12],
      thick: 2.4,
      color: '93685a',
      ragged: 0.12,
      step: 1.8,
      holes: [
        { edge: 0, bay: 3.4, w: 0.6, h: 1.2, sill: 11, head: 'flat' },
        { edge: 1, bay: 2.6, w: 0.6, h: 1.2, sill: 6, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[38,27],[41,28.3],[45,26.6],[45.2,21],[37.6,21],[38,27]],
      h: [21,19,23,18,15,21],
      thick: 2,
      color: '93685a',
      ragged: 0.12,
      step: 1.8,
      holes: [
        { edge: 0, bay: 2.4, w: 0.6, h: 1.2, sill: 8, head: 'flat' },
        { edge: 2, bay: 2.4, w: 0.6, h: 1.2, sill: 13, head: 'flat' },
        { edge: 1, bay: 2.4, w: 0.6, h: 1.2, sill: 4, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-41,-2],[-33,-10],[-25,-20],[-18,-29]],
      h: [15,9,11,7],
      thick: 2.2,
      color: '93685a',
      ragged: 0.32,
      step: 1.8,
      holes: [
        { edge: 0, bay: 3.6, w: 1.1, h: 1.9, sill: 5, head: 'round' },
        { edge: 1, bay: 3.6, w: 1, h: 1.6, sill: 4, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-34,4],[-27,-5],[-18,-17],[-11,-25]],
      h: [13,7,8,5],
      thick: 1.8,
      color: '93685a',
      ragged: 0.32,
      step: 1.8,
      holes: [
        { edge: 0, bay: 3.6, w: 1.1, h: 1.9, sill: 3, head: 'round' },
        { edge: 1, bay: 3.6, w: 1, h: 1.6, sill: 3, head: 'round' }
      ]
    },
    { t: 'wall', path: [[-18,-29],[-11,-25]], h: [9,6], thick: 1.6, color: '93685a', ragged: 0.3, step: 1.8 }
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
