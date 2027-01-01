// Shrewsbury Castle: Shrewsbury Castle: a red sandstone hall with a battlemented parapet, a row of tall pointed windows below small square ones, a round battlemented tower at each end and curtain walls with an arched gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shrewsbury_castle',
  title: 'Shrewsbury Castle',
  anchor: [-2.74989819,52.71123225],
  heading: -30.96375653,
  description: 'Shrewsbury Castle: a red sandstone hall with a battlemented parapet, a row of tall pointed windows below small square ones, a round battlemented tower at each end and curtain walls with an arched gate.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -32.6,
    z: -11.7,
    step: 6,
    nx: 13,
    h: [-5,-4.4,-3.8,-3.3,-3,-2.6,-2.5,-2.7,-3.1,-3.6,-4.2,-4.9,-5.6,-3.8,-3.2,-2.6,-2,-1.4,-1.2,-1.2,-1.3,-1.6,-2.1,-2.9,-3.7,-4.7,-2.7,-2.1,-1.4,-0.9,-0.4,-0.1,0.1,-0.1,-0.4,-1,-1.8,-2.8,-4,-1.6,-1,-0.5,0.1,0.6,0.8,1,0.9,0.6,-0.2,-0.9,-2,-3.2,-0.8,-0.2,0.4,0.9,1.3,1.7,1.7,1.6,1.2,0.6,-0.4,-1.5,-2.7,-0.2,0.4,1,1.5,1.9,2.1,2.2,2.1,1.6,1,0.1,-1,-2.4,0.2,0.9,1.4,1.9,2.4,2.6,2.8,2.5,2.1,1.4,0.5,-0.7,-2,0.5,1.1,1.7,2.3,2.7,3,3.1,2.9,2.5,1.8,0.9,-0.4,-1.7]
  }
};

const design = {
  front: 2,
  tone: { wall: '9d6250', trim: 'b48470', roof: '6a6660', base: '805044', door: '3a2a22' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[-12.2,-4],[16.4,-4],[16.4,7.6],[-12.2,7.9]] },
      h: 10.4,
      floors: [6,4],
      face: {
        style: 'lancet',
        bay: 3.6,
        w: 1.5,
        h: 0.72,
        head: 'pointed',
        surround: 'arch',
        trim: 'b48470',
        frame: 'c9c2b4',
        lights: [2,4],
        rows: { "1": { style: 'tudor', w: 1.7, h: 0.45, head: 'flat', surround: 'flat', lights: [3,2], sillAt: 0.2 } }
      },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'b48470',
      base: { h: 0.6 },
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.1, gap: 0.9, h: 0.9 } }
    },
    {
      of: { circle: [-14.8,-3.4,4.3,8,22.5] },
      y: 0.02,
      h: 13.4,
      floors: [5,4,3.4],
      face: { style: 'slits', bay: 3, w: 0.6, h: 0.45, rows: { "2": { style: 'tudor', w: 1, h: 0.45, head: 'flat' } } },
      courses: [2],
      cornice: 'corbel',
      corniceColor: 'b48470',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.1, gap: 0.9, h: 0.9 } }
    },
    {
      of: { circle: [14.7,-3.4,4.3,8,22.5] },
      y: 0.02,
      h: 12,
      floors: [5,4,3.4],
      face: { style: 'slits', bay: 3, w: 0.6, h: 0.45, rows: { "2": { style: 'tudor', w: 1, h: 0.45, head: 'flat' } } },
      courses: [2],
      cornice: 'corbel',
      corniceColor: 'b48470',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1.1, gap: 0.9, h: 0.9 } }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 2, x: 25.4, w: 2, h: 3.6, head: 'pointed', surround: true },
    { t: 'flag', at: [-14.8,-3.4], y: 14.4, h: 5 },
    {
      t: 'wall',
      path: [[-12.2,7.4],[-24,9],[-28,22]],
      h: 4.8,
      thick: 1.2,
      color: '8f5a4a',
      crenel: { w: 1.1, gap: 0.9, h: 0.9 }
    },
    { t: 'wall', path: [[16.6,7.6],[27,9]], h: 4.8, thick: 1.2, color: '8f5a4a', crenel: { w: 1.1, gap: 0.9, h: 0.9 } },
    {
      t: 'gate',
      at: [29.6,9.6],
      deg: 8,
      w: 6.4,
      h: 7.6,
      thick: 3,
      color: '9d6250',
      arches: [{"w":2.8,"h":3.8,"head":"round"}],
      crenel: true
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
