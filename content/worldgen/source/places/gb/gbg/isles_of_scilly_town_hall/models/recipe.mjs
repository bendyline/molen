// Isles of Scilly Town Hall: The 1887 Town Hall of Hugh Town on St Mary’s: a granite hall with its gable end to the Parade, round-headed windows in two storeys, two small ones and a date stone in the gable, and a long plain slate roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'isles_of_scilly_town_hall',
  title: 'Isles of Scilly Town Hall',
  anchor: [-6.31534644,49.91435102],
  heading: -65.376,
  description: 'The 1887 Town Hall of Hugh Town on St Mary’s: a granite hall with its gable end to the Parade, round-headed windows in two storeys, two small ones and a date stone in the gable, and a long plain slate roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 6,
  ground: false,
  tone: { wall: 'a08c6e', trim: 'b9a98c', roof: '6d6a62', base: '877862', glass: '2f373d', door: 'e8e5da' },
  mat: { wall: 'stone_granite', roof: 'slate' },
  masses: [
    {
      of: { rect: [1.45,-0.1,26.5,12.2,0] },
      h: 8,
      floors: [4,4],
      face: { style: 'romanesque', bay: 4.4, w: 1.35, h: 0.7, lights: [2,3], surround: 'arch', trim: 'b9a98c', frame: 'e8e5da' },
      faces: {
        "1": {
          style: 'romanesque',
          bay: 4.2,
          w: 1.35,
          h: 0.62,
          lights: [2,3],
          surround: 'arch',
          trim: 'b9a98c',
          frame: 'e8e5da',
          n: 3
        },
        "3": 'blank'
      },
      quoins: 'b9a98c',
      base: { h: 0.6, out: 0.12 },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'b9a98c',
      roof: { type: 'gable', pitch: 31, over: 0.15, dir: 0, verge: 'coped', gableColor: 'a08c6e' }
    },
    {
      of: { rect: [-13,-0.05,2.4,3.7,0] },
      h: 3.4,
      floors: 1,
      face: 'blank',
      roof: { type: 'shed', down: 180, pitch: 20 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 1, w: 1.5, h: 3, head: 'round', surround: 'arch', color: 'e8e5da' },
    { t: 'window', at: [14.72,-1.2000000000000002], deg: -90, y: 8.5, w: 0.7, h: 1.2, head: 'round' },
    { t: 'window', at: [14.72,1], deg: -90, y: 8.5, w: 0.7, h: 1.2, head: 'round' },
    { t: 'box', at: [14.73,10.35,-0.1], size: [0.08,0.75,0.9], color: 'b9a98c' },
    {
      t: 'boxes',
      color: 'b9a98c',
      at: [[14.7,7.9,-5.9,0.9,1.3,0.9,0],[14.7,7.9,5.7,0.9,1.3,0.9,0],[14.6,11.4,-0.1,0.7,1,1,0]]
    },
    { t: 'rods', color: 'dcdcd8', lines: [[[13.8,11,-0.1],[13.8,16,-0.1],0.07]] }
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
