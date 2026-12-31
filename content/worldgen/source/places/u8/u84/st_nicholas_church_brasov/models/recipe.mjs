// St. Nicholas Church, Brașov: St Nicholas Church in Schei, Brasov: a white church with steep red tile roofs, rounded apses, red-capped octagonal drums and a tall west clock tower with a slim near-black spire and four corner spirelets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_nicholas_church_brasov',
  title: 'St. Nicholas Church, Brașov',
  anchor: [25.5816056,45.6356719],
  heading: 74,
  description: 'St Nicholas Church in Schei, Brasov: a white church with steep red tile roofs, rounded apses, red-capped octagonal drums and a tall west clock tower with a slim near-black spire and four corner spirelets.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e6e1d4', trim: 'f0ece0', roof: 'ab604a', base: 'a9a294', glass: '2f353c', door: '4a3326' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-0.4,2,11.7,33,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 0.9, h: 0.5, sillAt: 0.3, surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 46, over: 0.5, dir: 90 }
    },
    {
      of: {
        ring: [[5.4,-13.9],[7.9,-16.7],[7.8,-18.6],[6.2,-21.3],[4.4,-22],[4.3,-25.3],[1.1,-27.1],[-1.1,-26.2],[-4.4,-26.9],[-6.7,-24.8],[-6.4,-21.4],[-8.7,-17.9],[-7.9,-15.3],[-6.1,-14.2]]
      },
      h: 8.4,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 0.9, h: 0.5, sillAt: 0.3, surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 40, over: 0.5 }
    },
    {
      of: { rect: [-8.6,14.6,7.8,15,0] },
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 0.9, h: 0.5, sillAt: 0.3, surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 44, over: 0.4 }
    },
    {
      of: { rect: [8.6,16.4,7.6,11.2,0] },
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 0.9, h: 0.5, sillAt: 0.3, surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 44, over: 0.4 }
    },
    {
      of: { rect: [-0.4,-14,6.4,6.4,0] },
      h: 14.2,
      floors: 1,
      y: 0.02,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'pyramid', rise: 1.6 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-0.4,-14],
      w: 5,
      n: 8,
      h: 6.6,
      stages: 1,
      y: 14,
      belfry: { n: 1, w: 1, h: 0.55 },
      cornice: 'classical',
      top: 'pyramid',
      topH: 4.4,
      topColor: 'ab604a',
      finial: 'cross',
      finialH: 1.2
    },
    {
      t: 'tower',
      at: [-8.4,12.5],
      w: 3,
      n: 8,
      h: 7,
      stages: 1,
      y: 7,
      belfry: { n: 1, w: 0.6000000000000001, h: 0.55 },
      cornice: 'classical',
      top: 'pyramid',
      topH: 4,
      topColor: 'ab604a',
      finial: 'cross',
      finialH: 1.2
    },
    {
      t: 'tower',
      at: [-8.4,18],
      w: 3,
      n: 8,
      h: 7,
      stages: 1,
      y: 7,
      belfry: { n: 1, w: 0.6000000000000001, h: 0.55 },
      cornice: 'classical',
      top: 'pyramid',
      topH: 4,
      topColor: 'ab604a',
      finial: 'cross',
      finialH: 1.2
    },
    {
      t: 'tower',
      at: [-0.1,23],
      w: 7.2,
      h: 27,
      stages: [10,8,9],
      shrink: 0.94,
      belfry: { n: 2, w: 0.9, h: 0.46 },
      clock: { r: 1.1, at: 0.57 },
      cornice: 'classical',
      top: 'none',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-0.1,23],
      w: 3.8,
      n: 8,
      h: 4.4,
      stages: 1,
      y: 27,
      belfry: { n: 1, w: 0.7, h: 0.6 },
      top: 'spire',
      topH: 15.5,
      topColor: '2e3236',
      finial: 'cross',
      finialH: 2
    },
    { t: 'turret', at: [-2.65,20.45], w: 1.25, h: 2.8, y: 27, stages: 1, top: 'spire', topH: 6.4, topColor: '2e3236' },
    {
      t: 'turret',
      at: [2.4499999999999997,20.45],
      w: 1.25,
      h: 2.8,
      y: 27,
      stages: 1,
      top: 'spire',
      topH: 6.4,
      topColor: '2e3236'
    },
    {
      t: 'turret',
      at: [2.4499999999999997,25.55],
      w: 1.25,
      h: 2.8,
      y: 27,
      stages: 1,
      top: 'spire',
      topH: 6.4,
      topColor: '2e3236'
    },
    { t: 'turret', at: [-2.65,25.55], w: 1.25, h: 2.8, y: 27, stages: 1, top: 'spire', topH: 6.4, topColor: '2e3236' },
    { t: 'door', mass: 3, edge: 0, w: 1.6, h: 2.8, head: 'round', surround: 'arch' },
    { t: 'portal', mass: 0, edge: 0, w: 3.6, h: 5, d: 2.2, doorW: 1.8, doorH: 3.4, rise: 1.3, roofColor: 'ab604a' }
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
