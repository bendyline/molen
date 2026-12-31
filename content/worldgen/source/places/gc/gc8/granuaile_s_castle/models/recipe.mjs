// Granuaile's Castle: The square O’Malley tower house above the harbor of Clare Island: rough gray rendered walls, a flat parapet with two chimney stacks, small openings and a slate-covered box jutting out over the door side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'granuaile_s_castle',
  title: 'Granuaile\'s Castle',
  anchor: [-9.9510283,53.799688],
  heading: -33.69,
  description: 'The square O’Malley tower house above the harbor of Clare Island: rough gray rendered walls, a flat parapet with two chimney stacks, small openings and a slate-covered box jutting out over the door side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: '98948a', trim: 'aaa598', roof: '565a5e', base: '7e7a70', glass: '1d1c1a', door: '3a3128', wall2: '6a6c6e' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-5.9,4],[-5.7,-4.4],[4.4,-4],[4.1,4.2]] },
      h: 11.2,
      floors: [3.6,3.6,4],
      face: { n: 1, w: 0.55, h: 0.25, surround: 'flat', lights: [1,1], rows: { "0": 'blank' } },
      base: { h: 1, out: 0.35 },
      courses: [],
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [5,-0.9,1.7,2.6,0] },
      h: 3.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'shed', down: 0, pitch: 20 }
    },
    {
      of: { rect: [4.75,-0.9,1.5,3.3,0] },
      y: 5.4,
      h: 2.6,
      floors: 1,
      slot: 'wall2',
      face: { n: 2, w: 0.35, h: 0.35, surround: 'none' },
      base: false,
      roof: { type: 'hip', rise: 1.6, over: 0.2 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 1, w: 1, h: 2.1, head: 'pointed' },
    { t: 'chimneys', at: [[-4.6,-0.2,14.4,1.1,1.9,0],[3,-0.2,14,1.1,1.7,0]], pots: false },
    { t: 'window', mass: 0, edge: 0, u: 0.5, y: 8, w: 0.7, h: 1.1 }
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
