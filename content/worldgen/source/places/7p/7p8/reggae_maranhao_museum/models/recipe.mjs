// Reggae Maranhão Museum: The Museu do Reggae do Maranhão in a white colonial townhouse of São Luís, with dark red arched doors, a row of iron balconies, a set-back top storey under a tile roof and a green, yellow and red flag.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'reggae_maranhao_museum',
  title: 'Reggae Maranhão Museum',
  anchor: [-44.30560788,-2.52886534],
  heading: 93.814,
  description: 'The Museu do Reggae do Maranhão in a white colonial townhouse of São Luís, with dark red arched doors, a row of iron balconies, a set-back top storey under a tile roof and a green, yellow and red flag.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[5.32,-7.19],[-5.47,-7.66],[-4.12,8.09],[5.42,7.76]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e6e3dc', trim: 'd5d0c6', roof: '96604c', base: 'b4aca0', glass: '40282a', door: '5a2a28' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 11.6,
      floors: [4.2,3.7,3.7],
      face: {
        bay: 2.6,
        w: 1.3,
        h: 0.72,
        head: 'segment',
        surround: 'flat',
        frame: '6a2e2c',
        trim: 'd5d0c6',
        rows: { "0": { head: 'round', w: 1.5, h: 0.82, sillAt: 0, glass: '4e2422' }, "2": { h: 0.78, sillAt: 0.03 } }
      },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 0.3 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.6, top: 12.4 }
    },
    {
      of: { ring: [[-3.4,2.5],[3.4,2.5],[3.4,-4.6],[-3.4,-4.6]] },
      y: 11.6,
      h: 3.8,
      floors: 1,
      face: { bay: 2.2, w: 1.1, h: 0.68, head: 'segment', frame: '6a2e2c', surround: 'flat' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    }
  ],
  parts: [
    { t: 'balcony', mass: 0, edge: 0, x: 1.4, w: 2, depth: 0.6, y: 7.9, color: '3a3836' },
    { t: 'balcony', mass: 0, edge: 0, x: 4, w: 2, depth: 0.6, y: 7.9, color: '3a3836' },
    { t: 'balcony', mass: 0, edge: 0, x: 6.7, w: 2, depth: 0.6, y: 7.9, color: '3a3836' },
    { t: 'balcony', mass: 0, edge: 0, x: 9.4, w: 2, depth: 0.6, y: 7.9, color: '3a3836' },
    { t: 'box', at: [0.05,3.85,-7.62], size: [5,0.4,0.06], color: '2c2a2a', near: 1 },
    { t: 'balustrade', mass: 1, edges: [2], y: 0, h: 1, kind: 'iron' },
    { t: 'rods', color: '55504c', near: 1, lines: [[[2.4,6.4,-7.5],[2.4,8.2,-9.4],0.05]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: '3f7a3a',
      near: 1,
      faces: [
        [[2.4,6.6,-7.8],[2.4,7,-8.25],[2.4,5.2,-8.25],[2.4,4.8,-7.8]],
        [[2.4,4.8,-7.8],[2.4,5.2,-8.25],[2.4,7,-8.25],[2.4,6.6,-7.8]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd2b23c',
      near: 1,
      faces: [
        [[2.4,6.5,-8.25],[2.4,6.9,-8.7],[2.4,5.1000000000000005,-8.7],[2.4,4.7,-8.25]],
        [[2.4,4.7,-8.25],[2.4,5.1000000000000005,-8.7],[2.4,6.9,-8.7],[2.4,6.5,-8.25]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'a83a30',
      near: 1,
      faces: [
        [[2.4,6.3999999999999995,-8.7],[2.4,6.8,-9.15],[2.4,5,-9.15],[2.4,4.6,-8.7]],
        [[2.4,4.6,-8.7],[2.4,5,-9.15],[2.4,6.8,-9.15],[2.4,6.3999999999999995,-8.7]]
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
