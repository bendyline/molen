// Bywell Castle: Bywell Castle: the tall square gatehouse of the Nevilles by the Tyne, a long block of weathered grey-buff stone with square corner turrets rising above a battlemented parapet, small windows and a great arched entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bywell_castle',
  title: 'Bywell Castle',
  anchor: [-1.9244609,54.9506667],
  heading: 0.314873,
  description: 'Bywell Castle: the tall square gatehouse of the Nevilles by the Tyne, a long block of weathered grey-buff stone with square corner turrets rising above a battlemented parapet, small windows and a great arched entrance.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-10.8,5.49],[10.83,5.52],[10.81,-5.49],[-10.82,-5.51]]}],
  parts: [],
  ground: {
    x: -15.2,
    z: -9.9,
    step: 6,
    nx: 7,
    h: [1.6,1.5,1.2,1,0.7,0.3,-0.1,1.1,0.9,0.6,0.3,-0.1,-0.5,-0.9,0.5,0.2,0,-0.5,-0.8,-1.3,-1.7,-0.2,-0.5,-0.8,-1.3,-1.7,-2.2,-2.6,-0.9,-1.3,-1.7,-2.2,-2.6,-3.1,-3.5]
  }
};

const design = {
  front: 0,
  tone: { wall: '9c9684', base: '83796a', trim: 'b5ae9c', glass: '1f2224', roof: '77736a', door: '3a2e24' },
  mat: { wall: 'stone_sandstone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 14.5,
      floors: [5,5,4.5],
      face: {
        style: 'mill',
        bay: 5.2,
        w: 1,
        h: 0.42,
        head: 'flat',
        surround: 'hood',
        lights: [2,2],
        trim: 'b5ae9c',
        frame: '5e584e',
        rows: { "0": { style: 'slits', w: 0.5 } }
      },
      base: { h: 1, out: 0.3 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.3, crenel: { w: 1.3, gap: 1.04, h: 0.8 } }
    }
  ],
  parts: [
    { t: 'tower', at: [-9,-3.7], w: 4, h: 19, n: 4, stages: [1], belfry: false, top: 'crenel' },
    { t: 'tower', at: [9,-3.7], w: 4, h: 18.4, n: 4, stages: [1], belfry: false, top: 'crenel' },
    { t: 'tower', at: [-9,3.7], w: 4, h: 17.6, n: 4, stages: [1], belfry: false, top: 'crenel' },
    { t: 'tower', at: [9,3.7], w: 4, h: 19.4, n: 4, stages: [1], belfry: false, top: 'crenel' },
    { t: 'door', mass: 0, edge: 0, w: 3.4, h: 4.6, head: 'pointed', surround: true },
    { t: 'window', mass: 0, edge: 0, y: 6.2, w: 1.8, h: 2.8, head: 'pointed', lights: [2,3], surround: 'hood' }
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
