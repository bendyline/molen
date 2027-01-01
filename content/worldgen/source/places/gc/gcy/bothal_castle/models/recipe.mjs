// Bothal Castle: Bothal Castle: a tall battlemented sandstone gatehouse with two polygonal turrets and a flagpole, a lower crenellated wing and curtain wall to one side and a broken curtain wall to the other, above the Wansbeck.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bothal_castle',
  title: 'Bothal Castle',
  anchor: [-1.6250566,55.1724406],
  heading: 0.210231,
  description: 'Bothal Castle: a tall battlemented sandstone gatehouse with two polygonal turrets and a flagpole, a lower crenellated wing and curtain wall to one side and a broken curtain wall to the other, above the Wansbeck.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17.8,
    z: -25.2,
    step: 6,
    nx: 18,
    h: [-2.1,-1.5,-1.1,-0.8,-0.8,-0.9,-1.3,-1.7,-2.2,-2.7,-3.3,-3.8,-4.4,-4.8,-5.2,-5.6,-5.8,-6.1,-2,-1.3,-0.9,-0.6,-0.6,-0.7,-1.1,-1.6,-2.1,-2.7,-3.3,-3.9,-4.5,-4.9,-5.3,-5.6,-5.9,-6.1,-1.9,-1.1,-0.7,-0.4,-0.4,-0.6,-0.9,-1.4,-2,-2.7,-3.3,-3.9,-4.5,-5,-5.4,-5.7,-6,-6.2,-1.7,-1,-0.5,-0.2,-0.2,-0.4,-0.7,-1.3,-1.9,-2.6,-3.2,-3.9,-4.6,-5,-5.5,-5.8,-6.1,-6.3,-1.6,-0.9,-0.3,0,0.1,-0.1,-0.4,-1,-1.7,-2.5,-3.2,-3.9,-4.6,-5.1,-5.6,-5.9,-6.2,-6.4,-1.6,-0.8,-0.1,0.2,0.3,0.1,-0.2,-0.8,-1.5,-2.3,-3.2,-4,-4.7,-5.2,-5.7,-6,-6.3,-6.6,-1.6,-0.8,0,0.3,0.4,0.3,0,-0.6,-1.4,-2.2,-3.1,-4,-4.7,-5.3,-5.8,-6.2,-6.5,-6.8,-1.6,-0.8,0,0.4,0.5,0.5,0.1,-0.4,-1.2,-2.1,-3,-4,-4.7,-5.5,-6,-6.5,-6.8,-7.1,-1.7,-0.8,-0.2,0.3,0.5,0.6,0.2,-0.3,-1.2,-2.1,-3.1,-4.1,-4.9,-5.7,-6.3,-6.8,-7.1,-7.4]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a5957a', trim: 'b9a98e', base: '857862', roof: '66655e' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'membrane' },
  masses: [
    {
      of: { rect: [4.3,11.8,5.6,11.6,0] },
      h: 5,
      floors: 1,
      face: 'blank',
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [11.9,11.8,4.6,11.6,0] },
      h: 5,
      floors: 1,
      face: 'blank',
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [7.85,11.8,12.7,11.64,0] },
      y: 5,
      h: 10.6,
      floors: 3,
      face: { style: 'tudor', bay: 3.4, w: 1.2, h: 0.5, head: 'flat', surround: 'hood', trim: 'b9a98e', frame: 'd8d2c2' },
      courses: [1,2],
      cornice: 'corbel',
      corniceColor: 'b9a98e',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.8, h: 0.9 } }
    },
    {
      of: { rect: [-6.2,12.6,14.6,9.4,0] },
      y: 0.02,
      h: 8,
      floors: 2,
      face: { style: 'tudor', bay: 3.4, w: 1.2, h: 0.5, head: 'flat', surround: 'hood', trim: 'b9a98e', frame: 'd8d2c2' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.8, h: 0.9 } }
    },
    {
      of: { rect: [-10.8,-4,5.6,24.4,0] },
      y: 0.02,
      h: 6.6,
      floors: 2,
      face: { style: 'tudor', bay: 3.4, w: 1.2, h: 0.5, head: 'flat', surround: 'hood', trim: 'b9a98e', frame: 'd8d2c2' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.8, h: 0.9 } }
    },
    {
      of: { rect: [-7.8,-18.8,9,4.4,0] },
      y: 0.02,
      h: 7.6,
      floors: 2,
      face: { style: 'tudor', bay: 3.4, w: 1.2, h: 0.5, head: 'flat', surround: 'hood', trim: 'b9a98e', frame: 'd8d2c2' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.8, h: 0.9 } }
    },
    {
      of: { circle: [2.2,5.6,2.2,8,22.5] },
      y: 0.02,
      h: 18.4,
      floors: 4,
      face: { style: 'slits', bay: 2, w: 0.45, h: 0.35 },
      cornice: 'corbel',
      corniceColor: 'b9a98e',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.8, h: 0.9 } }
    },
    {
      of: { circle: [13.6,5.4,2,8,22.5] },
      y: 0.02,
      h: 17.8,
      floors: 4,
      face: { style: 'slits', bay: 2, w: 0.45, h: 0.35 },
      cornice: 'corbel',
      corniceColor: 'b9a98e',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.8, h: 0.9 } }
    },
    {
      of: { circle: [13,16.4,1.9,8,22.5] },
      y: 0.02,
      h: 17.4,
      floors: 4,
      face: { style: 'slits', bay: 2, w: 0.45, h: 0.35 },
      cornice: 'corbel',
      corniceColor: 'b9a98e',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.8, h: 0.9 } }
    },
    {
      of: { circle: [2.4,16.8,1.7,8,22.5] },
      y: 0.02,
      h: 17,
      floors: 4,
      face: { style: 'slits', bay: 2, w: 0.45, h: 0.35 },
      cornice: 'corbel',
      corniceColor: 'b9a98e',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.8, h: 0.9 } }
    }
  ],
  parts: [
    { t: 'flag', at: [8,11.8], y: 16, h: 7 },
    {
      t: 'wall',
      path: [[14.6,15.6],[30,15],[44,13]],
      h: [6,4.4,3.6],
      thick: 1.6,
      ragged: 0.3,
      step: 1.8,
      color: 'a5957a'
    },
    { t: 'wall', path: [[44,13],[58,10],[66,6]], h: [2.6,3.4,2.4], thick: 1.4, ragged: 0.35, step: 1.8, color: 'a5957a' },
    {
      t: 'wall',
      path: [[66,2],[78,2],[78,12],[66,12]],
      h: [6.5,7.5,6,4.5],
      thick: 1.4,
      ragged: 0.25,
      step: 1.8,
      closed: true,
      color: 'a5957a'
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
