// Fort Scammon: Fort Scammon above Charleston: an oval Union earthwork of mown grass, a rounded bank with a ditch line round a level middle, beside the road on the ridge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_scammon',
  title: 'Fort Scammon',
  anchor: [-81.6556,38.3519],
  heading: 20,
  description: 'Fort Scammon above Charleston: an oval Union earthwork of mown grass, a rounded bank with a ditch line round a level middle, beside the road on the ridge.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -26.9,
    z: -18.8,
    step: 6,
    nx: 10,
    h: [-6.4,-4,-1.7,0.5,2.8,4.2,5.4,6.7,7,7.4,-7.4,-5.1,-2.9,-0.6,1.6,3.4,4.7,6.1,6.9,7.3,-8.4,-6.2,-4,-1.8,0.3,2.5,3.9,5.4,6.7,7.1,-9.3,-7.2,-5.1,-3,-0.9,1.2,2.9,4.4,6,6.5,-10.1,-8.1,-6,-4.1,-2,-0.1,1.7,3.3,4.9,5.9,-10.9,-9,-7.1,-5.1,-3.2,-1.4,0.4,2,3.7,4.9,-12.1,-10.1,-8.1,-6.1,-4.2,-2.5,-0.8,0.8,2.3,3.6]
  }
};

const design = {
  bury: 2,
  tone: { wall: '75863f', roof2: '75863f', trim: 'a9a69c', base: '8d8a80', door: '4a3a2a', glass: '222' },
  mat: { wall: 'gravel', roof2: 'gravel' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'rampart',
      path: [[21.11,-4.66],[18.51,-8.03],[14.41,-10.82],[9.14,-12.83],[3.13,-13.87],[-3.13,-13.87],[-9.14,-12.83],[-14.41,-10.82],[-18.51,-8.03],[-21.11,-4.66],[-22,-1],[-21.11,2.66],[-18.51,6.03],[-14.41,8.82],[-9.14,10.83],[-3.13,11.87],[3.13,11.87],[9.14,10.83],[14.41,8.82],[18.51,6.03],[21.11,2.66],[22,-1]],
      h: 1.8,
      batter: 0.9,
      walk: 1.2,
      slope: 2.3400000000000003,
      parapet: { t: 1, h: 0.3 },
      color: '75863f',
      top: '75863f',
      closed: true
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
