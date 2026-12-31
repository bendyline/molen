// Oratory of the Borgias: The Oratory of the Borgias in Canals: a small plain stone chapel with a wide dark wooden door and a little upper window, a low tiled hip roof on a corbelled eave and a small square bell turret with a tiled cap at the back.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'oratory_of_the_borgias',
  title: 'Oratory of the Borgias',
  anchor: [-0.58904014,38.95614311],
  heading: 80.53767779,
  description: 'The Oratory of the Borgias in Canals: a small plain stone chapel with a wide dark wooden door and a little upper window, a low tiled hip roof on a corbelled eave and a small square bell turret with a tiled cap at the back.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b9a37f', roof: '8f6049', trim: 'c9b795', base: '9f8b6c', glass: '37332e', door: '4a3425' },
  mat: { wall: 'stone_limestone', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [2.05,0,8.9,12.8,0] },
      h: 7.2,
      floors: 1,
      face: 'blank',
      base: { h: 1.2, out: 0.14, color: '9f8b6c' },
      cornice: 'corbel',
      corniceColor: 'c9b795',
      roof: { type: 'hip', pitch: 20, over: 0.45 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, u: 0.42, w: 2.1, h: 3.4, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 0, u: 0.42, y: 4.5, w: 0.8, h: 1.3, frame: 'c9b795' },
    { t: 'box', at: [6.55,0,2], size: [0.5,5.4,2.4], color: '8f7b60' },
    { t: 'box', at: [-0.6,7.2,-3.6], size: [2.7,1.9,2.7], color: 'b9a37f' },
    { t: 'box', at: [-1.5899999999999999,9.1,-4.59], size: [0.72,1.7,0.72], color: 'b9a37f' },
    { t: 'box', at: [-1.5899999999999999,9.1,-2.6100000000000003], size: [0.72,1.7,0.72], color: 'b9a37f' },
    { t: 'box', at: [0.39,9.1,-4.59], size: [0.72,1.7,0.72], color: 'b9a37f' },
    { t: 'box', at: [0.39,9.1,-2.6100000000000003], size: [0.72,1.7,0.72], color: 'b9a37f' },
    { t: 'box', at: [-0.6,10.8,-3.6], size: [2.75,0.55,2.75], color: 'b9a37f' },
    { t: 'box', at: [-0.6,11.35,-3.6], size: [3,0.2,3], color: 'c9b795' },
    { t: 'turned', at: [-0.6,-3.6], layers: [[11.55,2.1],[12.75,0.08]], color: '8f6049', n: 4 },
    { t: 'turned', at: [-0.6,-3.6], layers: [[9.5,0.36],[9.65,0.3],[10.1,0.18],[10.25,0.06]], color: '4a4238', n: 8 },
    { t: 'finial', at: [-0.6,-3.6], y: 12.7, kind: 'cross', h: 0.8 }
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
