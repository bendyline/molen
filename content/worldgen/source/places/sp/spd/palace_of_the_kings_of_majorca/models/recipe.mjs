// Palace of the Kings of Majorca: The palace of the kings of Majorca in Perpignan: a square fortress palace of brick and pebble walls round a court with a two-storey loggia and a tall grey stone tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palace_of_the_kings_of_majorca',
  title: 'Palace of the Kings of Majorca',
  anchor: [2.89576417,42.69388734],
  heading: -21.80140949,
  description: 'The palace of the kings of Majorca in Perpignan: a square fortress palace of brick and pebble walls round a court with a two-storey loggia and a tall grey stone tower.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-43.59,2.54],[-43.96,17.05],[-34.18,17.42],[-34.34,22.55],[-37.11,22.39],[-37.56,39.46],[-34.31,39.59],[-28.71,34.49],[-28.76,31.64],[28.13,32.42],[28.98,34.41],[29.96,34.33],[36.93,41.14],[42.43,40.97],[41.98,21.41],[39.13,21.46],[38.8,9.26],[43.53,9.27],[43.37,-8.05],[38.36,-7.93],[38.39,-22.8],[41.66,-22.68],[41.98,-41.23],[23.16,-41.42],[23.03,-38.17],[11.99,-38.33],[11.95,-41.19],[-4.02,-41.43],[-4.06,-38.37],[-18.65,-38.53],[-18.7,-41.38],[-36.42,-41.39],[-36.58,-22.06],[-34.71,-22.03],[-34.87,-9.8],[-43.35,-9.89],[-43.51,-2.39],[-41.35,-2.46],[-41.52,2.66]],
      holes: [[[-20.13,14.77],[7.59,15.22],[8.16,-19.3],[-19.56,-19.74]]]
    }
  ],
  parts: [],
  ground: {
    x: -53.5,
    z: -48,
    step: 6,
    nx: 19,
    h: [-3.4,-3.3,-3.3,-3.2,-3.3,-3.3,-3.4,-3.4,-3.6,-3.8,-3.9,-4.1,-4.3,-4.5,-4.7,-5,-5.3,-5.6,-6,-3.2,-3,-2.9,-2.9,-2.9,-2.9,-2.9,-3,-3.1,-3.3,-3.4,-3.5,-3.7,-3.9,-4.1,-4.5,-4.8,-5.2,-5.6,-2.9,-2.7,-2.6,-2.6,-2.5,-2.5,-2.5,-2.6,-2.6,-2.8,-2.8,-3,-3.1,-3.4,-3.6,-4,-4.3,-4.7,-5.1,-2.7,-2.5,-2.3,-2.2,-2.2,-2.2,-2.2,-2.2,-2.2,-2.2,-2.3,-2.4,-2.6,-2.8,-3.1,-3.4,-3.8,-4.2,-4.6,-2.4,-2.2,-2,-1.9,-1.9,-1.8,-1.8,-1.7,-1.7,-1.7,-1.8,-1.9,-2,-2.1,-2.5,-2.9,-3.3,-3.7,-4.1,-2.2,-2,-1.8,-1.6,-1.5,-1.5,-1.4,-1.4,-1.3,-1.2,-1.2,-1.4,-1.5,-1.7,-2,-2.3,-2.7,-3.2,-3.6,-2,-1.8,-1.5,-1.4,-1.2,-1.1,-1,-1,-0.9,-0.8,-0.8,-0.9,-1,-1.2,-1.5,-1.9,-2.3,-2.7,-3.1,-1.8,-1.6,-1.3,-1.1,-1,-0.8,-0.7,-0.6,-0.5,-0.4,-0.4,-0.4,-0.6,-0.8,-1,-1.4,-1.9,-2.3,-2.7,-1.7,-1.4,-1.1,-0.9,-0.7,-0.5,-0.4,-0.3,-0.1,0,0,0,-0.2,-0.4,-0.7,-1,-1.5,-1.9,-2.3,-1.5,-1.2,-1,-0.8,-0.5,-0.3,-0.1,0.1,0.2,0.3,0.4,0.4,0.2,0,-0.3,-0.7,-1.1,-1.5,-1.9,-1.4,-1.1,-0.9,-0.6,-0.3,-0.1,0.1,0.3,0.5,0.6,0.7,0.6,0.5,0.3,0,-0.3,-0.7,-1.1,-1.6,-1.2,-1,-0.8,-0.5,-0.2,0.1,0.4,0.6,0.8,0.9,1,0.9,0.7,0.5,0.2,-0.1,-0.4,-0.8,-1.1,-1.2,-0.9,-0.7,-0.4,-0.1,0.2,0.5,0.8,1,1.1,1.1,1,0.9,0.7,0.4,0.1,-0.2,-0.6,-0.9,-1.2,-1,-0.6,-0.3,0.1,0.4,0.7,0.9,1.1,1.2,1.2,1.1,0.9,0.7,0.5,0.2,-0.1,-0.4,-0.6,-1.3,-1,-0.6,-0.3,0.1,0.4,0.7,1,1.1,1.2,1.1,1.1,1,0.8,0.5,0.3,0,-0.2,-0.4,-1.4,-1.1,-0.7,-0.3,0,0.3,0.7,0.9,1.1,1.2,1.1,1.1,0.9,0.7,0.6,0.3,0.1,-0.1,-0.3,-1.6,-1.2,-0.8,-0.5,-0.1,0.3,0.6,0.7,0.9,1,1,1,0.9,0.7,0.5,0.3,0.1,0,-0.2,-1.8,-1.4,-1,-0.7,-0.3,0,0.3,0.6,0.8,0.8,0.9,0.8,0.7,0.7,0.5,0.3,0.2,0,-0.1]
  }
};

const design = {
  tone: { wall: 'b58a6c', wall2: 'b9b0a0', trim: 'd4bf9c', roof: '9a7663', base: '9c7c62', glass: '2e3033', door: '3a2a20' },
  mat: { wall: 'stone_drywall', wall2: 'stone_ashlar', roof: 'gravel', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 14,
      floors: [5,5,4],
      face: { style: 'gothic', bay: 6, w: 1.3, h: 0.45, trim: 'd4bf9c', rows: { "0": { style: 'slits' } } },
      courtFace: { style: 'romanesque', bay: 4.8, w: 1.4, h: 0.45 },
      courses: [1],
      base: { h: 1.6, out: 0.5 },
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.9, h: 0.8, style: 'pointed' } }
    },
    {
      of: { rect: [36,-7,14,30,0] },
      y: 0.02,
      h: 19,
      floors: 2,
      face: { style: 'lancet', bay: 6, w: 1.6, h: 0.6, rows: { "0": 'blank' } },
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.9, h: 0.8 } }
    },
    {
      of: { rect: [-32,-3,13,14,0] },
      y: 0.02,
      h: 31,
      floors: 4,
      slot: 'wall2',
      face: { style: 'arched', bay: 6, w: 1, h: 0.35, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [-20.7,-2,3.4,32,0] },
      y: 0.03,
      h: 13.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'window', mass: 3, edge: 1, x: 7, y: 0.2, w: 8, h: 5.8, head: 'round', glass: '34281f', frame: 'b9b0a0' },
    { t: 'window', mass: 3, edge: 1, x: 16, y: 0.2, w: 8, h: 5.8, head: 'round', glass: '34281f', frame: 'b9b0a0' },
    { t: 'window', mass: 3, edge: 1, x: 25, y: 0.2, w: 8, h: 5.8, head: 'round', glass: '34281f', frame: 'b9b0a0' },
    { t: 'window', mass: 3, edge: 1, x: 5.8, y: 7, w: 2.5, h: 5, head: 'pointed', glass: '6a4a34', frame: 'd4bf9c' },
    { t: 'window', mass: 3, edge: 1, x: 9.2, y: 7, w: 2.5, h: 5, head: 'pointed', glass: '6a4a34', frame: 'd4bf9c' },
    { t: 'window', mass: 3, edge: 1, x: 12.6, y: 7, w: 2.5, h: 5, head: 'pointed', glass: '6a4a34', frame: 'd4bf9c' },
    { t: 'window', mass: 3, edge: 1, x: 16, y: 7, w: 2.5, h: 5, head: 'pointed', glass: '6a4a34', frame: 'd4bf9c' },
    { t: 'window', mass: 3, edge: 1, x: 19.4, y: 7, w: 2.5, h: 5, head: 'pointed', glass: '6a4a34', frame: 'd4bf9c' },
    { t: 'window', mass: 3, edge: 1, x: 22.8, y: 7, w: 2.5, h: 5, head: 'pointed', glass: '6a4a34', frame: 'd4bf9c' },
    { t: 'window', mass: 3, edge: 1, x: 26.2, y: 7, w: 2.5, h: 5, head: 'pointed', glass: '6a4a34', frame: 'd4bf9c' },
    { t: 'door', mass: 2, edge: 3, w: 3.4, h: 5, head: 'pointed', surround: 'arch' },
    {
      t: 'wall',
      path: [[-49,-44],[-49,46],[49,46]],
      h: 4.2,
      thick: 1,
      crenel: { w: 1.2, gap: 1, h: 1, style: 'pointed' },
      color: 'c6a988'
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
