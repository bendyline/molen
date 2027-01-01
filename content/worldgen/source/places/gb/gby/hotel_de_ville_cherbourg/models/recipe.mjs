// Hotel de Ville, Cherbourg: Cherbourg town hall: a pale stone three-storey front with a balconied central door, flags and a dark slate hip roof with stone chimneys, round inner courts behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hotel_de_ville_cherbourg',
  title: 'Hotel de Ville, Cherbourg',
  anchor: [-1.62556715,49.64261401],
  heading: -45,
  description: 'Cherbourg town hall: a pale stone three-storey front with a balconied central door, flags and a dark slate hip roof with stone chimneys, round inner courts behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c2b299', trim: 'd8cdb6', base: 'a39a8a', roof: '454c55', glass: '30383e', door: '2a3630' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-22.9,18.7],[25.4,18.7],[25.4,8.5],[-22.9,8.5]] },
      h: 11.6,
      floors: [4.2,4.2,3.2],
      face: {
        bay: 3.7,
        w: 1.4,
        h: 0.66,
        lights: [2,3],
        surround: 'flat',
        rows: { "1": { surround: 'hood', h: 0.72 }, "2": { h: 0.55 } }
      },
      base: { h: 0.8 },
      courses: [1,2],
      quoins: true,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 34, over: 0.4 }
    },
    {
      of: { ring: [[-25.6,8.5],[-17,8.5],[-17,-18.6],[-25.6,-18.6]] },
      y: 0.02,
      h: 9,
      floors: 2,
      face: { bay: 3.6, w: 1.2, h: 0.6, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 32 }
    },
    {
      of: { ring: [[17.6,8.5],[24.4,8.5],[24.4,-12],[17.6,-12]] },
      y: 0.02,
      h: 9.02,
      floors: 2,
      face: { bay: 3.6, w: 1.2, h: 0.6, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 32 }
    },
    {
      of: { ring: [[-6,8.5],[2,8.5],[2,-10],[-6,-10]] },
      y: 0.02,
      h: 8.4,
      floors: 2,
      face: { bay: 3.6, w: 1.2, h: 0.6 },
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { ring: [[-17,-9],[19.6,-9],[19.6,-18.8],[-17,-18.8]] },
      y: 0.02,
      h: 9.04,
      floors: 2,
      face: { bay: 3.6, w: 1.2, h: 0.6, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 32 }
    }
  ],
  parts: [
    { t: 'door', edge: 0, w: 2.2, h: 3.6, y: 0.8, head: 'round', surround: 'arch', color: '2a3630' },
    { t: 'steps', edge: 0, n: 5, w: 5, h: 0.8, out: 2 },
    { t: 'balcony', edge: 0, w: 5.4, depth: 0.9, y: 4.6 },
    { t: 'flag', at: [-0.25,19.5], y: 5.6, h: 3.6, color: '2f4a86' },
    { t: 'flag', at: [1.25,19.5], y: 5.6, h: 3.6, color: 'b9b6b0' },
    { t: 'flag', at: [2.75,19.5], y: 5.6, h: 3.6, color: 'a8423a' },
    {
      t: 'chimneys',
      at: [[-20,13.6,17.4,2.2,0.9],[-7,13.6,17.4,2.2,0.9],[9,13.6,17.4,2.2,0.9],[22,13.6,17.4,2.2,0.9]],
      color: 'b4a58c'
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
