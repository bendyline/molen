// Nc'nean distillery: Organic whisky distillery in a converted farm steading on the Morvern coast: three low stone ranges with slate roofs round a yard that is open to the west, and two small timber-clad additions.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nc_nean_distillery',
  title: 'Nc\'nean distillery',
  anchor: [-5.9899468,56.6236399],
  heading: 0.687018,
  description: 'Organic whisky distillery in a converted farm steading on the Morvern coast: three low stone ranges with slate roofs round a yard that is open to the west, and two small timber-clad additions.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.7,
    z: -26.6,
    step: 6,
    nx: 8,
    h: [-4.4,-3.4,-2.4,-1.4,-0.4,0.6,1.8,3,-4.3,-3.3,-2.3,-1.3,-0.3,0.8,2,3.2,-4.1,-3.2,-2.2,-1.2,-0.1,1,2.2,3.3,-4.1,-3.1,-2.1,-1.1,0,1.2,2.3,3.4,-4.1,-3,-2,-0.9,0.2,1.3,2.4,3.6,-4,-2.9,-1.9,-0.8,0.3,1.4,2.6,3.7,-3.9,-2.8,-1.8,-0.7,0.5,1.6,2.7,3.8,-3.8,-2.7,-1.7,-0.6,0.5,1.7,2.8,3.9,-3.8,-2.7,-1.6,-0.5,0.6,1.7,2.8,4]
  }
};

const design = {
  front: 1,
  tone: {
    wall: 'a89f90',
    wall2: '7d6a55',
    roof: '59605f',
    trim: 'c9c2b3',
    base: '8b8478',
    glass: '35424a',
    door: '4c5a55',
    metal: 'b9bdbb'
  },
  mat: { wall: 'stone_ashlar', wall2: 'wood_vertical', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-12,3.4],[7.6,3.4],[7.6,-9.4],[-9.5,-9.4],[-9.5,-16.1],[14.1,-16.1],[14.1,10.5],[-12,10.5]] },
      h: 3.9,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.1, h: 0.4, sillAt: 0.3, surround: 'lintel' },
      base: { h: 0.4, out: 0.06 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [-15.2,9.4,6.5,6.4,0] },
      h: 2.9,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 2.6, w: 1.1, h: 0.42 },
      base: { h: 0.3, out: 0.05 },
      roof: { type: 'gable', dir: 0, pitch: 34, over: 0.25 }
    },
    {
      of: { rect: [3.7,-19.2,4.1,6.2,0] },
      h: 2.9,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.3, out: 0.05 },
      roof: { type: 'gable', dir: 90, pitch: 34, over: 0.2 }
    }
  ],
  parts: [
    { t: 'door', edge: 0, x: 6, w: 2.8, h: 3, head: 'segment', surround: 'none', lights: [3,2], color: '35424a' },
    { t: 'door', edge: 0, x: 14, w: 1.5, h: 2.4, surround: 'none' },
    { t: 'door', edge: 1, x: 6.4, w: 3, h: 3, head: 'segment', surround: 'none', lights: [3,2], color: '35424a' },
    { t: 'door', edge: 2, x: 5, w: 1.4, h: 2.4, surround: 'none' },
    { t: 'window', edge: 3, y: 1, w: 2.6, h: 4.2, head: 'flat', lights: [3,4], surround: 'none', trim: '6d6a62' },
    {
      t: 'turned',
      at: [10.8,1.6],
      slot: 'trim',
      color: 'b9bdbb',
      layers: [[5.6,0.28],[9.6,0.28],[9.6,0.4],[9.9,0.4]],
      n: 10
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
