// Church of Santo Tomé, Toledo: The church of Santo Tome in Toledo: a tall square Mudejar tower of brick and rubble with tiers of horseshoe and lobed arches, over a low brick church with tiled roofs and an arched chapel entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_santo_tome_toledo',
  title: 'Church of Santo Tomé, Toledo',
  anchor: [-4.02817429,39.85675036],
  heading: 26.56505118,
  description: 'The church of Santo Tome in Toledo: a tall square Mudejar tower of brick and rubble with tiers of horseshoe and lobed arches, over a low brick church with tiled roofs and an arched chapel entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b39570', trim: 'c8a47a', roof: 'a86a48', base: '94866e', glass: '241c18', door: '4a2e1c', wall2: 'a8987c' },
  mat: { wall: 'brick', wall2: 'stone_drywall', roof: 'tile_ceramic', trim: 'brick', base: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-4,-20.6],[6.4,-23.4],[9,-22],[12.6,-16.9],[7.4,3],[-13,1.3],[-13.4,-11],[-4,-11]] },
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 1, h: 0.34, sillAt: 0.5 },
      base: { h: 1.2 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 22, over: 0.4 },
      y: 0.02
    },
    {
      of: { ring: [[-12.6,11.5],[-13,1.3],[7.4,3],[11.1,12.9],[13.2,15.2],[6.6,23.4],[-0.3,16.1]] },
      h: 9.5,
      floors: 1,
      face: 'blank',
      base: { h: 1.2 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 24, over: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [-9.6,-17,7.2,7.2,-8] },
      h: 31,
      floors: [11,4,5.6,3,5,2.4],
      slot: 'wall',
      face: {
        style: 'arched',
        bay: 3,
        w: 1,
        h: 0.6,
        surround: 'arch',
        rows: {
          "0": 'blank',
          "1": { style: 'arched', n: 1, w: 0.7, h: 0.5 },
          "2": { style: 'arched', n: 2, w: 1.6, h: 0.72, surround: 'arch' },
          "3": { style: 'arched', n: 4, w: 0.8, h: 0.6, surround: 'arch' },
          "4": { style: 'arched', n: 3, w: 1.25, h: 0.74, surround: 'arch' },
          "5": 'blank'
        }
      },
      base: { h: 1.6 },
      courses: [2,3,4,5],
      cornice: 'corbel',
      corniceScale: 1.5,
      roof: { type: 'hip', pitch: 24, over: 0.5 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'bands', mass: 2, edges: 'all', ys: [3,5,7,9], h: 0.22, color: 'd0ba94', depth: 0.05 },
    { t: 'door', mass: 1, edge: 5, w: 3.4, h: 5.4, head: 'round', surround: 'arch' },
    { t: 'rose', mass: 1, edge: 5, y: 7.6, r: 0.7, petals: 6 },
    { t: 'door', mass: 0, edge: 4, w: 2, h: 3.6, head: 'pointed', surround: 'arch' },
    { t: 'finial', at: [-9.6,-17], y: 32.4, h: 1.6, kind: 'cross' }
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
