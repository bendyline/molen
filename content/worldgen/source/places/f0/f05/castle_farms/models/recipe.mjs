// Castle Farms: Castle Farms near Charlevoix, a 1918 model dairy farm in the manner of a French castle: fieldstone round towers with dark conical roofs, a long middle range, two long barn wings round a garden court, a second small court to the north, a gable with a tall white window and a hip-roofed entrance canopy on stone piers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_farms',
  title: 'Castle Farms',
  anchor: [-85.2301977,45.2805155],
  heading: 0,
  description: 'Castle Farms near Charlevoix, a 1918 model dairy farm in the manner of a French castle: fieldstone round towers with dark conical roofs, a long middle range, two long barn wings round a garden court, a second small court to the north, a gable with a tall white window and a hip-roofed entrance canopy on stone piers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '928779', trim: 'd8d2c6', roof: '454a50', base: '7a7066', glass: '343e48', door: 'd8d4ca' },
  mat: { wall: 'stone_drywall', roof: 'shingle_asphalt', base: 'stone_drywall', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-1,-4.3,68,13.4,0] },
      h: 4.8,
      floors: 1,
      face: { bay: 3.4, w: 1.1, h: 0.45, lights: [2,2], surround: 'flat', trim: 'cfc8ba', frame: 'eeeae0' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.5, gableColor: '928779' }
    },
    {
      of: { rect: [-27.4,28,15,51,0] },
      h: 3.6,
      floors: 1,
      face: { bay: 3.4, w: 1.1, h: 0.45, lights: [2,2], surround: 'flat', trim: 'cfc8ba', frame: 'eeeae0' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.6 }
    },
    {
      of: { rect: [27.2,26,15,49,0] },
      h: 3.6,
      floors: 1,
      face: { bay: 3.4, w: 1.1, h: 0.45, lights: [2,2], surround: 'flat', trim: 'cfc8ba', frame: 'eeeae0' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.6 }
    },
    {
      of: { rect: [-10.5,-24,9,26,0] },
      h: 4.4,
      floors: 1,
      face: { bay: 3.4, w: 1.1, h: 0.45, lights: [2,2], surround: 'flat', trim: 'cfc8ba', frame: 'eeeae0' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.5, gableColor: '928779' }
    },
    {
      of: { rect: [15,-23.5,7.6,25,0] },
      h: 4.4,
      floors: 1,
      face: { bay: 3.4, w: 1.1, h: 0.45, lights: [2,2], surround: 'flat', trim: 'cfc8ba', frame: 'eeeae0' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.5, gableColor: '928779' }
    },
    {
      of: { rect: [-44.3,-24.5,15,15,0] },
      h: 3.8,
      floors: 1,
      face: { bay: 3.4, w: 1.1, h: 0.45, lights: [2,2], surround: 'flat', trim: 'cfc8ba', frame: 'eeeae0' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 32, over: 0.6 }
    },
    {
      of: { rect: [34.6,22,11,15,0] },
      h: 3.4,
      floors: 1,
      face: { bay: 3.4, w: 1.1, h: 0.45, lights: [2,2], surround: 'flat', trim: 'cfc8ba', frame: 'eeeae0' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [35.2,-4.3,4.4,9,0] },
      h: 3.6,
      floors: 1,
      face: { bay: 3.4, w: 1.1, h: 0.45, lights: [2,2], surround: 'flat', trim: 'cfc8ba', frame: 'eeeae0' },
      cornice: 'simple',
      corniceColor: 'd8d2c6',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'turned', at: [31,-11], n: 8, slot: 'wall', color: '928779', layers: [[-1,4],[11.4,4]], far: 0 },
    { t: 'turned', at: [31,-11], n: 16, slot: 'wall', color: '928779', layers: [[-1,4.16],[1,4],[11.4,4]], near: 1 },
    { t: 'turned', at: [31,-11], n: 8, color: '454a50', layers: [[11.3,4.75],[16,0.08]], far: 0 },
    {
      t: 'turned',
      at: [31,-11],
      n: 16,
      color: '454a50',
      layers: [[11.200000000000001,4],[11.450000000000001,4.75],[11.9,4.55],[13.93,2.2],[16,0.08]],
      near: 1
    },
    { t: 'box', at: [31,3.9899999999999998,-7.08], size: [0.7,1.2,0.2], deg: 0, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [31,8.208,-7.08], size: [0.7,1.2,0.2], deg: 0, slot: 'glass', color: '343e48', near: 1 },
    {
      t: 'box',
      at: [34.92,3.9899999999999998,-11],
      size: [0.7,1.2,0.2],
      deg: -90,
      slot: 'glass',
      color: '343e48',
      near: 1
    },
    { t: 'box', at: [34.92,8.208,-11], size: [0.7,1.2,0.2], deg: -90, slot: 'glass', color: '343e48', near: 1 },
    {
      t: 'box',
      at: [31,3.9899999999999998,-14.92],
      size: [0.7,1.2,0.2],
      deg: -180,
      slot: 'glass',
      color: '343e48',
      near: 1
    },
    { t: 'box', at: [31,8.208,-14.92], size: [0.7,1.2,0.2], deg: -180, slot: 'glass', color: '343e48', near: 1 },
    {
      t: 'box',
      at: [27.08,3.9899999999999998,-11],
      size: [0.7,1.2,0.2],
      deg: -270,
      slot: 'glass',
      color: '343e48',
      near: 1
    },
    { t: 'box', at: [27.08,8.208,-11], size: [0.7,1.2,0.2], deg: -270, slot: 'glass', color: '343e48', near: 1 },
    { t: 'turned', at: [21,-17], n: 8, slot: 'wall', color: '928779', layers: [[-1,3.5],[13,3.5]], far: 0 },
    { t: 'turned', at: [21,-17], n: 16, slot: 'wall', color: '928779', layers: [[-1,3.64],[1,3.5],[13,3.5]], near: 1 },
    { t: 'turned', at: [21,-17], n: 8, color: '454a50', layers: [[12.9,4.25],[18.4,0.08]], far: 0 },
    {
      t: 'turned',
      at: [21,-17],
      n: 16,
      color: '454a50',
      layers: [[12.8,3.5],[13.05,4.25],[13.5,4.05],[15.97,1.9250000000000003],[18.4,0.08]],
      near: 1
    },
    { t: 'box', at: [21,4.55,-13.57], size: [0.7,1.2,0.2], deg: 0, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [21,9.36,-13.57], size: [0.7,1.2,0.2], deg: 0, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [24.43,4.55,-17], size: [0.7,1.2,0.2], deg: -90, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [24.43,9.36,-17], size: [0.7,1.2,0.2], deg: -90, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [21,4.55,-20.43], size: [0.7,1.2,0.2], deg: -180, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [21,9.36,-20.43], size: [0.7,1.2,0.2], deg: -180, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [17.57,4.55,-17], size: [0.7,1.2,0.2], deg: -270, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [17.57,9.36,-17], size: [0.7,1.2,0.2], deg: -270, slot: 'glass', color: '343e48', near: 1 },
    { t: 'turned', at: [-7.4,-36], n: 8, slot: 'wall', color: '928779', layers: [[-1,4],[9.4,4]], far: 0 },
    { t: 'turned', at: [-7.4,-36], n: 16, slot: 'wall', color: '928779', layers: [[-1,4.16],[1,4],[9.4,4]], near: 1 },
    { t: 'turned', at: [-7.4,-36], n: 8, color: '454a50', layers: [[9.3,4.75],[14,0.08]], far: 0 },
    {
      t: 'turned',
      at: [-7.4,-36],
      n: 16,
      color: '454a50',
      layers: [[9.200000000000001,4],[9.450000000000001,4.75],[9.9,4.55],[11.93,2.2],[14,0.08]],
      near: 1
    },
    { t: 'box', at: [-7.4,3.29,-32.08], size: [0.7,1.2,0.2], deg: 0, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [-7.4,6.768,-32.08], size: [0.7,1.2,0.2], deg: 0, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [-3.48,3.29,-36], size: [0.7,1.2,0.2], deg: -90, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [-3.48,6.768,-36], size: [0.7,1.2,0.2], deg: -90, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [-7.4,3.29,-39.92], size: [0.7,1.2,0.2], deg: -180, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [-7.4,6.768,-39.92], size: [0.7,1.2,0.2], deg: -180, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [-11.32,3.29,-36], size: [0.7,1.2,0.2], deg: -270, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [-11.32,6.768,-36], size: [0.7,1.2,0.2], deg: -270, slot: 'glass', color: '343e48', near: 1 },
    { t: 'turned', at: [9,-37], n: 8, slot: 'wall', color: '928779', layers: [[-1,3.6],[9.4,3.6]], far: 0 },
    { t: 'turned', at: [9,-37], n: 16, slot: 'wall', color: '928779', layers: [[-1,3.744],[1,3.6],[9.4,3.6]], near: 1 },
    { t: 'turned', at: [9,-37], n: 8, color: '454a50', layers: [[9.3,4.35],[13.8,0.08]], far: 0 },
    {
      t: 'turned',
      at: [9,-37],
      n: 16,
      color: '454a50',
      layers: [[9.200000000000001,3.6],[9.450000000000001,4.35],[9.9,4.15],[11.82,1.9800000000000002],[13.8,0.08]],
      near: 1
    },
    { t: 'box', at: [9,3.29,-33.47], size: [0.7,1.2,0.2], deg: 0, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [9,6.768,-33.47], size: [0.7,1.2,0.2], deg: 0, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [12.53,3.29,-37], size: [0.7,1.2,0.2], deg: -90, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [12.53,6.768,-37], size: [0.7,1.2,0.2], deg: -90, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [9,3.29,-40.53], size: [0.7,1.2,0.2], deg: -180, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [9,6.768,-40.53], size: [0.7,1.2,0.2], deg: -180, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [5.47,3.29,-37], size: [0.7,1.2,0.2], deg: -270, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [5.47,6.768,-37], size: [0.7,1.2,0.2], deg: -270, slot: 'glass', color: '343e48', near: 1 },
    { t: 'turned', at: [-35.7,-8.5], n: 8, slot: 'wall', color: '928779', layers: [[-1,4.5],[10,4.5]], far: 0 },
    {
      t: 'turned',
      at: [-35.7,-8.5],
      n: 16,
      slot: 'wall',
      color: '928779',
      layers: [[-1,4.68],[1,4.5],[10,4.5]],
      near: 1
    },
    { t: 'turned', at: [-35.7,-8.5], n: 8, color: '454a50', layers: [[9.9,5.25],[15,0.08]], far: 0 },
    {
      t: 'turned',
      at: [-35.7,-8.5],
      n: 16,
      color: '454a50',
      layers: [[9.8,4.5],[10.05,5.25],[10.5,5.05],[12.75,2.475],[15,0.08]],
      near: 1
    },
    { t: 'box', at: [-35.7,3.5,-4.09], size: [0.7,1.2,0.2], deg: 0, slot: 'glass', color: '343e48', near: 1 },
    {
      t: 'box',
      at: [-35.7,7.199999999999999,-4.09],
      size: [0.7,1.2,0.2],
      deg: 0,
      slot: 'glass',
      color: '343e48',
      near: 1
    },
    { t: 'box', at: [-31.29,3.5,-8.5], size: [0.7,1.2,0.2], deg: -90, slot: 'glass', color: '343e48', near: 1 },
    {
      t: 'box',
      at: [-31.29,7.199999999999999,-8.5],
      size: [0.7,1.2,0.2],
      deg: -90,
      slot: 'glass',
      color: '343e48',
      near: 1
    },
    { t: 'box', at: [-35.7,3.5,-12.91], size: [0.7,1.2,0.2], deg: -180, slot: 'glass', color: '343e48', near: 1 },
    {
      t: 'box',
      at: [-35.7,7.199999999999999,-12.91],
      size: [0.7,1.2,0.2],
      deg: -180,
      slot: 'glass',
      color: '343e48',
      near: 1
    },
    { t: 'box', at: [-40.11,3.5,-8.5], size: [0.7,1.2,0.2], deg: -270, slot: 'glass', color: '343e48', near: 1 },
    {
      t: 'box',
      at: [-40.11,7.199999999999999,-8.5],
      size: [0.7,1.2,0.2],
      deg: -270,
      slot: 'glass',
      color: '343e48',
      near: 1
    },
    { t: 'turned', at: [-24.5,-10.4], n: 8, slot: 'wall', color: '928779', layers: [[-1,4],[12,4]], far: 0 },
    { t: 'turned', at: [-24.5,-10.4], n: 16, slot: 'wall', color: '928779', layers: [[-1,4.16],[1,4],[12,4]], near: 1 },
    { t: 'turned', at: [-24.5,-10.4], n: 8, color: '454a50', layers: [[11.9,4.75],[17,0.08]], far: 0 },
    {
      t: 'turned',
      at: [-24.5,-10.4],
      n: 16,
      color: '454a50',
      layers: [[11.8,4],[12.05,4.75],[12.5,4.55],[14.75,2.2],[17,0.08]],
      near: 1
    },
    {
      t: 'box',
      at: [-24.5,4.199999999999999,-6.48],
      size: [0.7,1.2,0.2],
      deg: 0,
      slot: 'glass',
      color: '343e48',
      near: 1
    },
    { t: 'box', at: [-24.5,8.64,-6.48], size: [0.7,1.2,0.2], deg: 0, slot: 'glass', color: '343e48', near: 1 },
    {
      t: 'box',
      at: [-20.58,4.199999999999999,-10.4],
      size: [0.7,1.2,0.2],
      deg: -90,
      slot: 'glass',
      color: '343e48',
      near: 1
    },
    { t: 'box', at: [-20.58,8.64,-10.4], size: [0.7,1.2,0.2], deg: -90, slot: 'glass', color: '343e48', near: 1 },
    {
      t: 'box',
      at: [-24.5,4.199999999999999,-14.32],
      size: [0.7,1.2,0.2],
      deg: -180,
      slot: 'glass',
      color: '343e48',
      near: 1
    },
    { t: 'box', at: [-24.5,8.64,-14.32], size: [0.7,1.2,0.2], deg: -180, slot: 'glass', color: '343e48', near: 1 },
    {
      t: 'box',
      at: [-28.42,4.199999999999999,-10.4],
      size: [0.7,1.2,0.2],
      deg: -270,
      slot: 'glass',
      color: '343e48',
      near: 1
    },
    { t: 'box', at: [-28.42,8.64,-10.4], size: [0.7,1.2,0.2], deg: -270, slot: 'glass', color: '343e48', near: 1 },
    { t: 'box', at: [31,12.2,-6.9], size: [1.8,1.6,1.2], color: 'e4e0d6', deg: 0, near: 1 },
    { t: 'box', at: [31,12.45,-6.27], size: [1.1,1.1,0.06], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [33.1,4.1,-4.3], size: [0.25,3.8,2.6], color: 'eeeae0', deg: 0, near: 1 },
    { t: 'box', at: [33.2,4.4,-4.3], size: [0.1,3.2,2], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [33.27,4.4,-4.3], size: [0.06,3.2,0.14], color: 'eeeae0', deg: 0, near: 1 },
    { t: 'box', at: [42.6,0,-5.6], size: [1.3,5.2,1.3], color: '8d8274', deg: 0, near: 1 },
    { t: 'box', at: [49.8,0,-5.6], size: [1.3,5.2,1.3], color: '8d8274', deg: 0, near: 1 },
    { t: 'box', at: [42.6,0,1], size: [1.3,5.2,1.3], color: '8d8274', deg: 0, near: 1 },
    { t: 'box', at: [49.8,0,1], size: [1.3,5.2,1.3], color: '8d8274', deg: 0, near: 1 },
    { t: 'box', at: [46.2,5.2,-2.3], size: [9.4,0.35,8.8], color: '3a3f45', deg: 0 },
    { t: 'turned', at: [46.2,-2.3], n: 4, color: '50565e', layers: [[5.55,6.4],[8.8,0.15]] },
    { t: 'wall', path: [[-4,-35.4],[6,-36]], h: 3.2, thick: 0.8, color: '928779', slot: 'trim' },
    { t: 'dormers', mass: 0, edge: 0, n: 2, w: 1.6, h: 1.4, roof: 'gable', near: 1 },
    { t: 'dormers', mass: 0, edge: 2, n: 2, w: 1.6, h: 1.4, roof: 'gable', near: 1 },
    { t: 'chimneys', at: [[15,-27,11,1.2,1.2]], color: '928779', pots: false, near: 1 },
    { t: 'door', mass: 7, edge: 1, w: 1.5, h: 2.5, near: 1 }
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
