// Dore Abbey: Dore Abbey in the Golden Valley: the surviving east end of a Cistercian church in mottled red sandstone, with tall lancets, steep stone-slate gables, a low ambulatory round the presbytery and a plain square battlemented tower in the angle of the south transept.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dore_abbey',
  title: 'Dore Abbey',
  anchor: [-2.8934759,51.9686873],
  heading: 129,
  description: 'Dore Abbey in the Golden Valley: the surviving east end of a Cistercian church in mottled red sandstone, with tall lancets, steep stone-slate gables, a low ambulatory round the presbytery and a plain square battlemented tower in the angle of the south transept.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '98786c', trim: 'a89080', roof: '6e6a5c', base: '7a5f56', glass: '2b3036', door: '3a2a22' },
  mat: { wall: 'stone_drywall', trim: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-0.1,12.4,33,10.6,0] },
      h: 11.4,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 1.1, h: 0.4, sillAt: 0.48, surround: 'arch', trim: 'a89080' },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, over: 0.4, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [0,-3,10.8,21,0] },
      h: 12,
      floors: [6,6],
      face: {
        style: 'lancet',
        bay: 3.5,
        w: 0.95,
        h: 0.6,
        sillAt: 0.18,
        surround: 'arch',
        trim: 'a89080',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 43, over: 0.4, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [8.4,-6.6,6,13,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.1, h: 0.58, surround: 'arch', trim: 'a89080' },
      cornice: 'eaves',
      roof: { type: 'shed', down: 0, rise: 2.2 }
    },
    {
      of: { rect: [-8.2,-6.6,5.6,13,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.1, h: 0.58, surround: 'arch', trim: 'a89080' },
      cornice: 'eaves',
      roof: { type: 'shed', down: 180, rise: 2.2 }
    },
    {
      of: { rect: [0.1,-15.4,22.4,4.6,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.1, h: 0.58, surround: 'arch', trim: 'a89080' },
      cornice: 'eaves',
      roof: { type: 'shed', down: 270, rise: 2.2 },
      y: 0.02
    },
    {
      of: { rect: [-11,3.5,11,7.4,0] },
      h: 6,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.1, h: 0.58, surround: 'arch', trim: 'a89080' },
      cornice: 'eaves',
      roof: { type: 'shed', down: 270, rise: 2.6 }
    },
    {
      of: { rect: [12.6,4.4,6.6,5.6,0] },
      h: 6,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.1, h: 0.58, surround: 'arch', trim: 'a89080' },
      cornice: 'eaves',
      roof: { type: 'shed', down: 270, rise: 2.4 }
    },
    {
      of: { rect: [17.6,13,2.6,3.4,0] },
      h: 2.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, over: 0.4, dir: 0 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [8.6,5],
      w: 5.8,
      d: 5.8,
      h: 22.2,
      stages: [11,6,5.2],
      shrink: 0.975,
      belfry: { n: 1, w: 0.6, h: 0.5, head: 'round' },
      faces: { "0": { style: 'slits', n: 1 }, "1": { style: 'slits', n: 1 } },
      top: 'crenel',
      crenel: { w: 0.7, gap: 0.5, h: 0.7 },
      y: 0.02
    },
    { t: 'window', mass: 0, edge: 1, u: 0.3, y: 3, w: 1.5, h: 7, head: 'pointed', trim: 'a89080' },
    { t: 'window', mass: 0, edge: 1, u: 0.7, y: 3, w: 1.5, h: 7, head: 'pointed', trim: 'a89080' },
    { t: 'window', mass: 0, edge: 1, u: 0.38, y: 12, w: 0.7, h: 1.7, head: 'pointed', trim: 'a89080' },
    { t: 'window', mass: 0, edge: 1, u: 0.62, y: 12, w: 0.7, h: 1.7, head: 'pointed', trim: 'a89080' },
    { t: 'window', mass: 0, edge: 3, u: 0.3, y: 3, w: 1.5, h: 7, head: 'pointed', trim: 'a89080' },
    { t: 'window', mass: 0, edge: 3, u: 0.7, y: 3, w: 1.5, h: 7, head: 'pointed', trim: 'a89080' },
    { t: 'window', mass: 0, edge: 3, u: 0.5, y: 11.8, w: 1, h: 2.2, head: 'pointed', trim: 'a89080' },
    { t: 'window', mass: 1, edge: 2, u: 0.28, y: 8.2, w: 1, h: 3.6, head: 'pointed', trim: 'a89080' },
    { t: 'window', mass: 1, edge: 2, u: 0.5, y: 8.4, w: 1, h: 4.6, head: 'pointed', trim: 'a89080' },
    { t: 'window', mass: 1, edge: 2, u: 0.72, y: 8.2, w: 1, h: 3.6, head: 'pointed', trim: 'a89080' },
    { t: 'door', mass: 7, edge: 1, w: 1.6, h: 2.6, head: 'pointed' },
    { t: 'buttresses', mass: 0, edges: [1,3], n: 2, w: 0.9, d: 0.7, h: 10 },
    { t: 'buttresses', mass: 4, edges: [2], bay: 5.5, w: 0.7, d: 0.6, h: 4.6 }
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
