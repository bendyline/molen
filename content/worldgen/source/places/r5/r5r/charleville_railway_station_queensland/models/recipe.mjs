// Charleville railway station, Queensland: Charleville railway station in Queensland: a long low cream building with red tiled roofs, a taller flat-fronted entrance bearing its name under a canopy, and a covered platform behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'charleville_railway_station_queensland',
  title: 'Charleville railway station, Queensland',
  anchor: [146.24399469,-26.40622695],
  heading: -35,
  description: 'Charleville railway station in Queensland: a long low cream building with red tiled roofs, a taller flat-fronted entrance bearing its name under a canopy, and a covered platform behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'e2cc85', trim: 'ece3c4', roof: '98503c', base: '8d7a62', glass: '29353b', door: '4a3a2a', roof2: '8d9296' },
  mat: { wall: 'stucco', roof: 'tile_flat', roof2: 'metal_standing_seam', trim: 'stucco' },
  masses: [
    {
      of: { rect: [-29.2,0.2,33.6,13.9,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'georgian', bay: 3.4, w: 1.6, h: 0.5, lights: [4,3], surround: 'flat' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.6 }
    },
    {
      of: { rect: [29.3,0.2,33.6,13.9,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'georgian', bay: 3.4, w: 1.6, h: 0.5, lights: [4,3], surround: 'flat' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.6 }
    },
    {
      of: { rect: [0,-0.4,25,14.9,0] },
      y: 0.02,
      h: 6.9,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      base: { h: 0.6, out: 0.08 },
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'box', at: [0,7.7,-7.3], size: [15,0.7,0.9], color: 'e2cc85', deg: 0 },
    { t: 'sign', text: 'CHARLEVILLE\nRAILWAY STATION', mass: 2, edge: 2, h: 0.65, y: 5, color: '4a3b28', w: 14 },
    { t: 'canopy', mass: 2, edge: 2, w: 20, depth: 3, y: 3.8, thick: 0.45, color: '3f7376' },
    { t: 'door', mass: 2, edge: 2, x: 7.9, w: 2.6, h: 3.1, lights: [4,4], color: 'ece3c4' },
    { t: 'door', mass: 2, edge: 2, x: 12.5, w: 2.6, h: 3.1, lights: [4,4], color: 'ece3c4' },
    { t: 'door', mass: 2, edge: 2, x: 17.1, w: 2.6, h: 3.1, lights: [4,4], color: 'ece3c4' },
    { t: 'window', mass: 2, edge: 2, x: 3.0999999999999996, y: 1.3, w: 2, h: 2, lights: [4,3] },
    { t: 'window', mass: 2, edge: 2, x: 21.9, y: 1.3, w: 2, h: 2, lights: [4,3] },
    {
      t: 'rods',
      color: '8d9296',
      lines: [
        [[-10,0,-10.4],[-10,1.1,-10.4],0.05],
        [[-7.5,0,-10.4],[-7.5,1.1,-10.4],0.05],
        [[-5,0,-10.4],[-5,1.1,-10.4],0.05],
        [[-2.5,0,-10.4],[-2.5,1.1,-10.4],0.05],
        [[0,0,-10.4],[0,1.1,-10.4],0.05],
        [[2.5,0,-10.4],[2.5,1.1,-10.4],0.05],
        [[5,0,-10.4],[5,1.1,-10.4],0.05],
        [[7.5,0,-10.4],[7.5,1.1,-10.4],0.05],
        [[10,0,-10.4],[10,1.1,-10.4],0.05],
        [[-10,1.1,-10.4],[10,1.1,-10.4],0.05],
        [[0,6.8,-3],[0,13,-3],0.08]
      ]
    },
    { t: 'chimneys', at: [[3.5,2.5,10.2,1,1]], pots: 1 },
    {
      t: 'sheet',
      slot: 'roof2',
      color: '969b9e',
      faces: [[[-42,4.35,7.15],[42,4.35,7.15],[42,3.95,12.2],[-42,3.95,12.2]]]
    },
    {
      t: 'rods',
      color: '33363a',
      lines: [
        [[-42,0,11.9],[-42,3.95,11.9],0.11],
        [[-36,0,11.9],[-36,3.95,11.9],0.11],
        [[-30,0,11.9],[-30,3.95,11.9],0.11],
        [[-24,0,11.9],[-24,3.95,11.9],0.11],
        [[-18,0,11.9],[-18,3.95,11.9],0.11],
        [[-12,0,11.9],[-12,3.95,11.9],0.11],
        [[-6,0,11.9],[-6,3.95,11.9],0.11],
        [[0,0,11.9],[0,3.95,11.9],0.11],
        [[6,0,11.9],[6,3.95,11.9],0.11],
        [[12,0,11.9],[12,3.95,11.9],0.11],
        [[18,0,11.9],[18,3.95,11.9],0.11],
        [[24,0,11.9],[24,3.95,11.9],0.11],
        [[30,0,11.9],[30,3.95,11.9],0.11],
        [[36,0,11.9],[36,3.95,11.9],0.11],
        [[42,0,11.9],[42,3.95,11.9],0.11]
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
