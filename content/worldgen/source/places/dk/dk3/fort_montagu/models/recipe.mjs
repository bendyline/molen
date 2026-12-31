// Fort Montagu: Low square fort of dark weathered limestone on the shore at Nassau: blank battered walls, a slightly taller arched entrance block and cannons behind wide embrasures.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_montagu',
  title: 'Fort Montagu',
  anchor: [-77.3066174,25.0736583],
  heading: 18,
  description: 'Low square fort of dark weathered limestone on the shore at Nassau: blank battered walls, a slightly taller arched entrance block and cannons behind wide embrasures.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-10.02,9.46],[9.31,9.43],[9.29,-9.89],[-10.04,-9.87]]}], parts: [] };

const design = {
  front: 3,
  tone: { wall: '75726a', trim: '9a968c', base: '5f5c55', roof: '8c887e', glass: '232323', door: '2a2420', metal: '2b2d2f' },
  mat: { wall: 'stone_ashlar', roof: 'gravel', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 4.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.6, out: 0.35 },
      roof: { type: 'flat', parapet: 1, crenel: { w: 3.2, gap: 1, h: 0.55 }, coping: '9a968c' }
    },
    {
      of: { rect: [-9.3,-0.2,2.6,5.6,0] },
      h: 6.3,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [3,0,5.6,5,0] },
      y: 4.2,
      h: 2.6,
      floors: 1,
      color: 'b9b4a8',
      face: { style: 'slits', bay: 2.4, w: 0.8, h: 0.4, sillAt: 0.3 },
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 3, w: 1.9, h: 3.4, head: 'round', surround: 'arch' },
    { t: 'relief', mass: 1, edge: 3, w: 1.6, y: 4.2, h: 1.1, d: 0.1, color: 'b2ada2' },
    {
      t: 'rods',
      color: '2b2d2f',
      lines: [
        [[-4,5.1,-8],[-4,5.3,-11],0.24],
        [[3,5.1,-8],[3,5.3,-11],0.24],
        [[-4,5.1,8],[-4,5.3,11],0.24],
        [[3,5.1,8],[3,5.3,11],0.24],
        [[7.6,5.1,-4],[10.8,5.3,-4],0.24],
        [[7.6,5.1,4],[10.8,5.3,4],0.24]
      ]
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
