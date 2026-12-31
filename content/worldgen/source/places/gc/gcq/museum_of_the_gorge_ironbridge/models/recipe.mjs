// Museum of the Gorge, Ironbridge: The Museum of the Gorge in Ironbridge, an 1830s Gothic warehouse of dark red brick by the Severn: battlements, two tall octagonal chimney turrets over a canted end bay with pointed lattice windows, green arched doors and a row of gables along the street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_the_gorge_ironbridge',
  title: 'Museum of the Gorge, Ironbridge',
  anchor: [-2.4922474,52.62949902],
  heading: 36.027,
  description: 'The Museum of the Gorge in Ironbridge, an 1830s Gothic warehouse of dark red brick by the Severn: battlements, two tall octagonal chimney turrets over a canted end bay with pointed lattice windows, green arched doors and a row of gables along the street.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[13.5,8.96],[13.61,-8.14],[-13.76,-8.19],[-13.76,9.07]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '81493c', trim: 'a3705c', roof: '4f5358', base: '6c4b40', glass: '2c363c', door: '1f4436' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 5.4,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 1.3, h: 0.6, sillAt: 0.22, lights: [3,4], head: 'pointed', frame: 'b9b4a6' },
      faces: { "0": 'blank' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.6, h: 0.5 } }
    },
    {
      of: { rect: [-0.8,0,25,13.6,0] },
      y: 5.4,
      h: 0.2,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.1 }
    },
    {
      of: { ring: [[13.4,4.4],[15.8,2.6],[15.8,-1.6],[13.4,-3.4]] },
      y: 0.02,
      h: 5.9,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 2.6,
        w: 1.2,
        h: 0.58,
        sillAt: 0.24,
        lights: [3,4],
        head: 'pointed',
        frame: 'b9b4a6',
        edge: 0.2
      },
      base: { h: 0.6, out: 0.12 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.6, gap: 0.5, h: 0.45 } }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [12.8,3.6],
      w: 1.7,
      n: 8,
      h: 11,
      stages: [3,1],
      shrink: 1,
      belfry: false,
      cornice: 'corbel',
      top: 'crenel'
    },
    {
      t: 'tower',
      at: [12.8,-2.6],
      w: 1.7,
      n: 8,
      h: 11,
      stages: [3,1],
      shrink: 1,
      belfry: false,
      cornice: 'corbel',
      top: 'crenel'
    },
    { t: 'door', mass: 0, edge: 0, u: 0.1, w: 2.3, h: 3.7, head: 'pointed', color: '1f4436' },
    { t: 'door', mass: 0, edge: 0, u: 0.85, w: 2.6, h: 4, head: 'pointed', color: '1f4436' },
    {
      t: 'sign',
      mass: 0,
      edge: 0,
      u: 0.83,
      text: 'MUSEUM OF THE GORGE',
      h: 0.42,
      y: 4.35,
      w: 4.4,
      color: 'eceae0',
      board: '17191a'
    },
    { t: 'gable', mass: 0, edge: 1, u: 0.1, w: 4.4, h: 0.9, rise: 2.8, out: 0.1 },
    { t: 'gable', mass: 0, edge: 1, u: 0.30000000000000004, w: 4.4, h: 0.9, rise: 2.8, out: 0.1 },
    { t: 'gable', mass: 0, edge: 1, u: 0.5, w: 4.4, h: 0.9, rise: 2.8, out: 0.1 },
    { t: 'gable', mass: 0, edge: 1, u: 0.7000000000000001, w: 4.4, h: 0.9, rise: 2.8, out: 0.1 },
    { t: 'gable', mass: 0, edge: 1, u: 0.9, w: 4.4, h: 0.9, rise: 2.8, out: 0.1 },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 5.4, w: 0.7, d: 0.5, h: 4.6 }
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
