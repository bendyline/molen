// Castle of San Servando: The Castle of San Servando above the Tagus in Toledo: rubble walls with pointed merlons, a tall keep with a rounded end on the north, a tall round tower at the south east corner, smaller round turrets and a horseshoe arched gate of brick.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_san_servando',
  title: 'Castle of San Servando',
  anchor: [-4.0156314,39.86046239],
  heading: -16.69924423,
  description: 'The Castle of San Servando above the Tagus in Toledo: rubble walls with pointed merlons, a tall keep with a rounded end on the north, a tall round tower at the south east corner, smaller round turrets and a horseshoe arched gate of brick.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -30.3,
    z: -28.9,
    step: 6,
    nx: 12,
    h: [-10.4,-8.8,-7.3,-5.8,-4.6,-3.4,-2.4,-1.5,-0.7,0.1,0.8,1.5,-9.9,-8.3,-6.8,-5.2,-4,-2.8,-1.6,-0.6,0.3,1.1,1.9,2.6,-9.6,-7.9,-6.3,-4.7,-3.4,-2,-0.8,0.3,1.4,2.2,3.1,3.7,-9.2,-7.5,-5.8,-4.2,-2.8,-1.4,0,1.3,2.4,3.3,4.2,4.8,-8.8,-7,-5.2,-3.6,-2.1,-0.7,0.8,2.2,3.3,4.3,5.2,5.9,-8.3,-6.5,-4.7,-3.1,-1.5,0,1.6,3.1,4.2,5.2,6,6.7,-7.9,-6,-4.2,-2.5,-0.9,0.7,2.3,3.7,4.9,6.1,6.9,7.6,-7.6,-5.6,-3.8,-2,-0.2,1.4,2.9,4.3,5.6,6.7,7.5,8.3,-7.3,-5.2,-3.4,-1.6,0.1,1.8,3.4,4.9,6.2,7.3,8.2,9,-7.1,-5,-3.1,-1.2,0.5,2.1,3.7,5.2,6.7,7.7,8.7,9.6,-7,-4.9,-3,-1,0.7,2.5,4.1,5.6,7.1,8.1,9.1,10]
  }
};

const design = {
  front: 0,
  tone: { wall: '8f8064', base: '7f715a', roof: '80705a', glass: '1c150f' },
  mat: { wall: 'stone_drywall' },
  masses: [
    {
      of: {
        ring: [[-23.3,-2.9],[-18.2,-3.1],[-18.4,-9],[-14.1,-8.8],[16.4,-9.4],[19.4,-8.8],[19.8,14.6],[21,21],[-23.4,21],[-22.4,1.9]]
      },
      h: 9.6,
      floors: 2,
      face: { style: 'slits', bay: 4.4, rows: { "0": 'blank' } },
      base: { h: 1.4, out: 0.3, color: '7f715a' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.75, gap: 0.65, h: 0.95, style: 'pointed' } }
    },
    {
      of: { ring: [[-4.2,-5],[-4.2,-21.3],[-3.3,-23.2],[-1.8,-24.4],[0.9,-23.9],[2.1,-22.4],[2.7,-20],[2.7,-5]] },
      h: 22,
      floors: 5,
      face: { style: 'slits', bay: 4, rows: { "0": 'blank', "4": { style: 'arched', bay: 4, w: 0.9, h: 0.5, head: 'round' } } },
      base: { h: 1.6, out: 0.4, color: '7f715a' },
      cornice: 'corbel',
      corniceColor: '7f715a',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.75, gap: 0.65, h: 0.95, style: 'pointed' } }
    },
    {
      of: { circle: [21,19.4,5,14] },
      h: 18,
      face: { style: 'slits', bay: 4.2, near: 1 },
      floors: 3,
      base: { h: 1.6, out: 0.35, color: '7f715a' },
      cornice: 'corbel',
      corniceColor: '7f715a',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.75, gap: 0.65, h: 0.95, style: 'pointed' } }
    },
    {
      of: { circle: [-16.2,-8.6,2.7,14] },
      h: 13,
      face: { style: 'slits', bay: 4.2, near: 1 },
      floors: 3,
      base: { h: 1.6, out: 0.35, color: '7f715a' },
      cornice: 'corbel',
      corniceColor: '7f715a',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.75, gap: 0.65, h: 0.95, style: 'pointed' } }
    },
    {
      of: { circle: [18.7,-10.4,2,10] },
      h: 11.6,
      face: { style: 'slits', bay: 4.2, near: 1 },
      floors: 3,
      base: { h: 1.6, out: 0.35, color: '7f715a' },
      cornice: 'corbel',
      corniceColor: '7f715a',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.75, gap: 0.65, h: 0.95, style: 'pointed' } }
    },
    {
      of: { circle: [-23.4,22.2,2.3,10] },
      h: 12,
      face: { style: 'slits', bay: 4.2, near: 1 },
      floors: 3,
      base: { h: 1.6, out: 0.35, color: '7f715a' },
      cornice: 'corbel',
      corniceColor: '7f715a',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.75, gap: 0.65, h: 0.95, style: 'pointed' } }
    },
    {
      of: { circle: [-0.2,21.6,1.8,10] },
      h: 11.6,
      face: { style: 'slits', bay: 4.2, near: 1 },
      floors: 3,
      base: { h: 1.6, out: 0.35, color: '7f715a' },
      cornice: 'corbel',
      corniceColor: '7f715a',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.75, gap: 0.65, h: 0.95, style: 'pointed' } }
    },
    {
      of: { circle: [-23,-0.6,1.9,10] },
      h: 11.4,
      face: { style: 'slits', bay: 4.2, near: 1 },
      floors: 3,
      base: { h: 1.6, out: 0.35, color: '7f715a' },
      cornice: 'corbel',
      corniceColor: '7f715a',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.75, gap: 0.65, h: 0.95, style: 'pointed' } }
    }
  ],
  parts: [
    { t: 'box', at: [10.4,0,21.2], size: [5.2,7,0.8], color: 'a5694a', deg: 0 },
    {
      t: 'door',
      at: [10.4,21.62],
      deg: 0,
      w: 3,
      h: 5.2,
      head: 'round',
      surround: 'arch',
      color: '241a14',
      trim: 'b98a66'
    },
    {
      t: 'boxes',
      at: [[8.15,7,21.2,0.7,0.8,0.6,0],[9.4,7,21.2,0.7,0.8,0.6,0],[10.65,7,21.2,0.7,0.8,0.6,0],[11.9,7,21.2,0.7,0.8,0.6,0]],
      color: '8f8064',
      near: 1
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
