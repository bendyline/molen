// Anrakuju-in: Dark timber temple halls under grey tiled hip-and-gable roofs with a porch facing south, a bell tower on a stone plinth, and to the south-east the black two-storey tahoto pagoda of the Emperor Konoe behind its fence.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'anrakuju_in',
  title: 'Anrakuju-in',
  anchor: [135.75478439,34.95258983],
  heading: -90,
  description: 'Dark timber temple halls under grey tiled hip-and-gable roofs with a porch facing south, a bell tower on a stone plinth, and to the south-east the black two-storey tahoto pagoda of the Emperor Konoe behind its fence.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: '5e4535', wall2: 'd9d3c4', trim: '43322a', roof: '6f767d', base: '8f897f', door: '4a3426', glass: '2e2a26' },
  mat: { wall: 'wood_vertical', wall2: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-1.5,-1.5,19,13,0] },
      y: 0,
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.7 },
      base: { h: 0.6, out: 1 },
      roof: { type: 'irimoya', pitch: 34, over: 1.4, lift: 0.5, gablet: 0.55 }
    },
    {
      of: { rect: [-10,10,10,11.6,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.5 },
      base: { h: 0.5 },
      roof: { type: 'irimoya', pitch: 30, dir: 90, over: 1, gablet: 0.55 }
    },
    {
      of: { rect: [14.2,-5,5.2,21,0] },
      h: 3.5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.6, w: 1.6 },
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.7 }
    },
    {
      of: { rect: [-5.6,-12.2,4.6,8,0] },
      h: 3.3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.4, w: 1.4 },
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.6 }
    }
  ],
  parts: [
    { t: 'column', at: [-14,-2.6], h: 3, r: 0.18, color: '4a3428' },
    { t: 'column', at: [-14,2.6], h: 3, r: 0.18, color: '4a3428' },
    { t: 'box', at: [-12.8,3,0], size: [4.4,0.25,6.6], color: '5a626a', deg: 0 },
    { t: 'box', at: [-12.6,3.25,0], size: [3.6,0.45,5.4], color: '656d74', deg: 0 },
    { t: 'box', at: [-12.2,3.7,0], size: [2.6,0.35,3.6], color: '6f767d', deg: 0 },
    { t: 'box', at: [-11.6,0,0], size: [1.6,0.35,4], color: '9a948a', deg: 0 },
    { t: 'ridge', at: [-1.5,-1.5], w: 9, y: 8.5, h: 0.6, tail: 1.2, color: '565d64', deg: 0 },
    { t: 'box', at: [-18,0,-10], size: [4.4,1.2,4.4], color: '8a857a', deg: 0 },
    { t: 'column', at: [-19.4,-11.4], y: 1.2, h: 3, r: 0.17, color: '4a3428' },
    { t: 'column', at: [-16.6,-11.4], y: 1.2, h: 3, r: 0.17, color: '4a3428' },
    { t: 'column', at: [-19.4,-8.6], y: 1.2, h: 3, r: 0.17, color: '4a3428' },
    { t: 'column', at: [-16.6,-8.6], y: 1.2, h: 3, r: 0.17, color: '4a3428' },
    { t: 'box', at: [-18,4.2,-10], size: [3.4,0.3,3.4], color: '43322a', deg: 0 },
    { t: 'turned', at: [-18,-10], layers: [[2.2,0.62],[3.3,0.5],[3.6,0.15]], n: 10, color: '4a5048' },
    { t: 'turned', at: [-18,-10], layers: [[4.5,3.3],[5,2.2],[6.1,0.3]], n: 4, color: '656d74' },
    { t: 'box', at: [-69,0,-24], size: [8,0.6,8], color: '9a958a', deg: 0 },
    { t: 'box', at: [-69,0.6,-24], size: [5.4,3.4,5.4], color: '3a2c24', deg: 0 },
    { t: 'turned', at: [-69,-24], layers: [[4,5.4],[4.35,4.6],[5.6,2.2]], n: 4, color: '5d646c' },
    { t: 'turned', at: [-69,-24], layers: [[5.5,1.9],[6.1,2.2],[6.8,1.7],[6.9,1.4]], n: 12, color: 'e2ded2' },
    { t: 'turned', at: [-69,-24], layers: [[6.8,1.55],[8.4,1.55]], n: 8, color: '3a2c24' },
    { t: 'turned', at: [-69,-24], layers: [[8.3,4.4],[8.6,3.6],[10.8,0.4]], n: 4, color: '5d646c' },
    { t: 'rods', color: '3c4246', lines: [[[-69,10.6,-24],[-69,15.4,-24],0.14]] },
    { t: 'turned', at: [-69,-24], layers: [[11.6,0.5],[11.78,0.5]], n: 10, color: '3c4246' },
    { t: 'turned', at: [-69,-24], layers: [[12.3,0.5],[12.48,0.5]], n: 10, color: '3c4246' },
    { t: 'turned', at: [-69,-24], layers: [[13,0.5],[13.18,0.5]], n: 10, color: '3c4246' },
    { t: 'turned', at: [-69,-24], layers: [[13.7,0.5],[13.879999999999999,0.5]], n: 10, color: '3c4246' },
    { t: 'turned', at: [-69,-24], layers: [[14.4,0.5],[14.58,0.5]], n: 10, color: '3c4246' },
    { t: 'box', at: [-72.6,0.6,-24], size: [0.3,2.4,2.4], color: '4a3428', deg: 0 },
    { t: 'box', at: [-73,3,-24], size: [1.4,0.35,3.4], color: '5d646c', deg: 0 },
    { t: 'wall', path: [[-77,-31],[-61,-31],[-61,-17],[-77,-17],[-77,-22.6]], h: 1.8, thick: 0.25, color: '43322a' },
    { t: 'wall', path: [[-77,-25.4],[-77,-31]], h: 1.8, thick: 0.25, color: '43322a' }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
