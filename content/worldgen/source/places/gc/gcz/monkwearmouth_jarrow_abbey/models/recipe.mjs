// Monkwearmouth-Jarrow Abbey: St Peter's Church at Monkwearmouth, the surviving church of Bede's twin monastery: a slim Anglo-Saxon west tower with an arched porch and twin belfry openings in front of two parallel steep-roofed naves of brown-grey sandstone. Built from general knowledge of the church; no photograph of it was available.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monkwearmouth_jarrow_abbey',
  title: 'Monkwearmouth-Jarrow Abbey',
  anchor: [-1.3749,54.91316737],
  heading: 88.31531568,
  description: 'St Peter\'s Church at Monkwearmouth, the surviving church of Bede\'s twin monastery: a slim Anglo-Saxon west tower with an arched porch and twin belfry openings in front of two parallel steep-roofed naves of brown-grey sandstone. Built from general knowledge of the church; no photograph of it was available.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  tone: { wall: '8c7e6a', trim: 'b3a48a', roof: '5a5e64', base: '6f6456', door: '4a3222' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [3.6,-0.2,7.8,26.4,0] },
      h: 7.2,
      floors: 1,
      face: { style: 'romanesque', bay: 4, w: 1.1, h: 0.5, sillAt: 0.3 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 47, dir: 90, over: 0.4, verge: 'coped' }
    },
    {
      of: { rect: [-4.1,-0.25,7.5,34.6,0] },
      y: 0.02,
      h: 5.8,
      floors: 1,
      face: { style: 'romanesque', bay: 4, w: 1.1, h: 0.5, sillAt: 0.3 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 43, dir: 90, over: 0.4, verge: 'coped' }
    },
    {
      of: { rect: [3.4,-15,6,4.6,0] },
      y: 0.02,
      h: 5.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.4, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [3.6,14.6],
      w: 4.6,
      d: 4.6,
      h: 18.5,
      stages: [1.3,1,1,1.1],
      belfry: { n: 2, w: 0.7, h: 1.7 },
      top: 'pyramid',
      topH: 2.6,
      topColor: '5a5e64',
      quoins: 'b3a48a'
    },
    { t: 'door', at: [3.6,17.02], deg: 0, w: 1.7, h: 3.1, head: 'round', surround: 'arch', color: '4a3222' },
    { t: 'window', at: [3.6,17.02], deg: 0, y: 6.4, w: 0.8, h: 1.6, head: 'round' },
    { t: 'window', mass: 0, edge: 2, y: 3, w: 3, h: 4.2, head: 'pointed', lights: [3,4] },
    { t: 'window', mass: 1, edge: 0, y: 2, w: 2.2, h: 4, head: 'pointed', lights: [3,3] },
    { t: 'buttresses', mass: 1, edges: [3], bay: 5.6, w: 0.6, d: 0.6, h: 4.4 }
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
