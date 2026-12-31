// Space Place at Carter Observatory: The observatory on Wellington’s Kelburn hill: a red brick block with tall white windows carrying a small ribbed white dome, a large white drum dome at the south end and a dark glass entrance canopy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'space_place_at_carter_observatory',
  title: 'Space Place at Carter Observatory',
  anchor: [174.76706564,-41.28427119],
  heading: 0,
  description: 'The observatory on Wellington’s Kelburn hill: a red brick block with tall white windows carrying a small ribbed white dome, a large white drum dome at the south end and a dark glass entrance canopy.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -19.7,
    z: -23.7,
    step: 6,
    nx: 9,
    h: [-4,-2.1,-0.9,0.3,1,1.5,1.8,1.7,1.6,-4,-2,-0.7,0.5,1.4,1.9,2.3,2.3,2.3,-4.4,-2.3,-1,0.3,1.2,1.9,2.4,2.5,2.6,-4.9,-2.9,-1.4,0,1,1.7,2.3,2.5,2.8,-5.5,-3.4,-1.9,-0.4,0.6,1.4,2.1,2.5,2.9,-6.1,-4,-2.5,-1,0.1,1,1.8,2.3,2.8,-6.7,-4.7,-3.1,-1.6,-0.4,0.6,1.6,2.2,2.8,-7.1,-5.2,-3.7,-2.2,-0.9,0.1,1.1,1.9,2.6,-7.5,-5.7,-4.2,-2.7,-1.5,-0.4,0.7,1.6,2.4]
  }
};

const design = {
  front: 0,
  tone: { wall: '7c4038', wall2: 'e6e4de', trim: 'e8e6e0', roof: '8a8a86', base: '5c3a34', glass: '33424e', door: '2a2e32' },
  mat: { wall: 'brick', wall2: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: {
        ring: [[-15.4,2.8],[-6.7,2.6],[-6.7,15.2],[-1.3,17.2],[9.3,17],[9.3,-17.1],[4.3,-17.1],[4.3,-19.6],[-5.7,-19.6],[-6.4,-10.2],[-15.6,-10.2]]
      },
      h: 5,
      floors: 1,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.6 },
      base: { h: 0.5 },
      cornice: 'band',
      corniceColor: 'e8e6e0',
      roof: { type: 'flat', parapet: 0.5, coping: 'e8e6e0' }
    },
    {
      of: { rect: [4.7,-8,11.4,9.2,0] },
      y: 0.02,
      h: 7.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.5 },
      cornice: 'band',
      corniceColor: 'e8e6e0',
      roof: { type: 'flat', parapet: 0.25, coping: 'e8e6e0' }
    },
    {
      of: { circle: [11.2,13.6,6.3,24,0] },
      y: 0.02,
      h: 6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'dome', rise: 3.9, color: 'e4e4e0', finial: 'ball' }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 1, w: 2.3, y: 1.3, h: 5, head: 'flat' },
    { t: 'boxes', slot: 'trim', color: 'e8e6e0', at: [[9.9,8,-8,1.2,1.3,5]] },
    { t: 'turned', slot: 'trim', at: [4.7,-8], n: 18, color: 'd8d8d4', layers: [[7.6,4.1],[9,4.1],[9.05,4.3],[9.3,4.3]] },
    {
      t: 'turned',
      slot: 'trim',
      at: [4.7,-8],
      n: 18,
      color: 'e6e6e2',
      layers: [[9.3,4],[10.6,3.8],[11.8,3.1],[12.7,2],[13.2,0.8],[13.3,0.1]]
    },
    {
      t: 'rods',
      color: '6e7276',
      lines: [
        [[8.85,9.3,-8.55],[8.6,10.6,-8.55],0.09],
        [[8.6,10.6,-8.55],[7.9,11.85,-8.55],0.09],
        [[7.9,11.85,-8.55],[6.7,12.8,-8.55],0.09],
        [[6.7,12.8,-8.55],[4.7,13.45,-8.55],0.09],
        [[8.85,9.3,-7.45],[8.6,10.6,-7.45],0.09],
        [[8.6,10.6,-7.45],[7.9,11.85,-7.45],0.09],
        [[7.9,11.85,-7.45],[6.7,12.8,-7.45],0.09],
        [[6.7,12.8,-7.45],[4.7,13.45,-7.45],0.09]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '6e5c48',
      at: [[13.406,0.4,19.661,0.5,4.6,0.14,-20],[14.522,0.4,19.129,0.5,4.6,0.14,-31],[15.516,0.4,18.393,0.5,4.6,0.14,-42],[16.351,0.4,17.482,0.5,4.6,0.14,-53],[16.997,0.4,16.427,0.5,4.6,0.14,-64],[17.43,0.4,15.269,0.5,4.6,0.14,-75],[17.634,0.4,14.05,0.5,4.6,0.14,-86],[17.602,0.4,12.814,0.5,4.6,0.14,-97],[17.334,0.4,11.607,0.5,4.6,0.14,-108]]
    },
    { t: 'boxes', slot: 'trim', color: '4a3a8a', at: [[17.525,0.9,15.655,1.9,4.4,0.12,-72]] },
    { t: 'boxes', slot: 'trim', color: '24282c', at: [[14.2,4.1,4.6,8.6,0.35,6.2]] },
    { t: 'rods', color: '24282c', lines: [[[18.2,0,2],[18.2,4.2,2],0.12],[[18.2,0,7],[18.2,4.2,7],0.12]] },
    { t: 'boxes', slot: 'trim', color: '2e3a44', at: [[10.6,0,4.6,2.8,3.8,5]] },
    { t: 'door', mass: 0, edge: 9, u: 0.3, w: 1.4, h: 2.4 }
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
