// Church of the Good Shepherd: Cruciform grey granite church with steep dark red roofs, pale stone bands, round gable windows, a square flat-topped tower and an arched porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_the_good_shepherd_raleigh_north_carolina',
  title: 'Church of the Good Shepherd',
  anchor: [-78.64108182,35.78002586],
  heading: 2.54480438,
  description: 'Cruciform grey granite church with steep dark red roofs, pale stone bands, round gable windows, a square flat-topped tower and an arched porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8b8984', trim: 'c6c1b4', roof: '9a4a3a', base: '74726e', glass: '2c3038', door: '5a2e24' },
  mat: { wall: 'stone_granite', roof: 'tile_flat', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [2.5,6.3,12.4,44.4,0] },
      h: 10,
      floors: [6,4],
      face: { style: 'romanesque', bay: 3.2, w: 1, h: 0.5, sillAt: 0.35, surround: 'arch', trim: 'c9c4b6' },
      courses: true,
      cornice: 'band',
      roof: { type: 'gable', pitch: 50, over: 0.35, verge: 'coped', gableColor: '8b8984' }
    },
    {
      of: { rect: [-5.9,1.3,4.3,34,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'romanesque', bay: 3.4, w: 1, h: 0.45, sillAt: 0.35, surround: 'arch', trim: 'c9c4b6' },
      base: { h: 0.8, out: 0.2 },
      roof: { type: 'shed', pitch: 28, down: 180, over: 0.3 }
    },
    {
      of: { rect: [10.8,6.3,4.3,44,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'romanesque', bay: 3.4, w: 1, h: 0.45, sillAt: 0.35, surround: 'arch', trim: 'c9c4b6' },
      base: { h: 0.8, out: 0.2 },
      roof: { type: 'shed', pitch: 28, down: 0, over: 0.3 }
    },
    {
      of: { rect: [0.1,-9.9,25.4,10.4,0] },
      y: 0.02,
      h: 10,
      floors: [6,4],
      face: { style: 'romanesque', bay: 3.2, w: 1, h: 0.45, sillAt: 0.35, surround: 'arch', trim: 'c9c4b6' },
      base: { h: 0.8, out: 0.2 },
      courses: true,
      roof: { type: 'gable', pitch: 50, over: 0.35, dir: 0, verge: 'coped', gableColor: '8b8984' }
    },
    {
      of: { rect: [3.2,-21.2,7.1,10.8,0] },
      y: 0.03,
      h: 7.5,
      floors: 1,
      face: { style: 'romanesque', bay: 3.2, w: 1, h: 0.55, sillAt: 0.35, surround: 'arch', trim: 'c9c4b6' },
      roof: { type: 'gable', pitch: 50, over: 0.35, verge: 'coped' }
    },
    {
      of: { rect: [-6,23.4,7.4,8,0] },
      y: 0.04,
      h: 15.5,
      floors: [6,5,4.5],
      face: { style: 'romanesque', bay: 2, w: 0.7, h: 0.6, sillAt: 0.35, surround: 'arch', trim: 'c9c4b6', head: 'pointed' },
      base: { h: 1, out: 0.3 },
      courses: true,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    { t: 'rose', mass: 0, edge: 2, y: 8.6, r: 2, petals: 8 },
    { t: 'window', mass: 0, edge: 0, u: 0.62, y: 5.4, w: 4, h: 5.8, head: 'pointed', lights: [4,3] },
    { t: 'rose', mass: 0, edge: 0, u: 0.62, y: 13, r: 0.8 },
    { t: 'window', mass: 3, edge: 3, y: 3, w: 3.4, h: 6, head: 'pointed', lights: [3,3] },
    { t: 'window', mass: 3, edge: 1, y: 3, w: 3.4, h: 6, head: 'pointed', lights: [3,3] },
    { t: 'arcade', mass: 1, edge: 3, x: 24.5, w: 10, depth: 2.4, h: 4.2, bay: 3.3, head: 'pointed', thick: 0.5 },
    { t: 'door', mass: 5, edge: 3, w: 1.8, h: 3.4, head: 'pointed' },
    { t: 'finial', at: [2.5,28.4], y: 17.4, kind: 'cross', h: 1.4 },
    { t: 'finial', at: [2.5,-15.8], y: 17.4, kind: 'cross', h: 1.4 }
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
