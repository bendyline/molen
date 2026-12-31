// Castle Farms: Castle Farms near Charlevoix, a 1918 model dairy farm in the manner of a French castle: two round mottled fieldstone towers with dark conical roofs, a gabled stone house with a tall white window, a hip-roofed entrance canopy on stone piers and long low dark-roofed barns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_farms',
  title: 'Castle Farms',
  anchor: [-85.2301977,45.2805155],
  heading: 8,
  description: 'Castle Farms near Charlevoix, a 1918 model dairy farm in the manner of a French castle: two round mottled fieldstone towers with dark conical roofs, a gabled stone house with a tall white window, a hip-roofed entrance canopy on stone piers and long low dark-roofed barns.',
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
      of: { rect: [-7.5,-2,8,11,0] },
      h: 5.2,
      floors: 2,
      face: { bay: 3.4, w: 1.1, h: 0.45, lights: [2,2], surround: 'flat', trim: 'cfc8ba', frame: 'eeeae0' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.5, gableColor: '928779' }
    },
    {
      of: { rect: [-4.4,4.6,12,3,0] },
      h: 4,
      floors: 1,
      face: { bay: 3.4, w: 1.1, h: 0.45, lights: [2,2], surround: 'flat', trim: 'cfc8ba', frame: 'eeeae0' },
      cornice: 'simple',
      corniceColor: 'd8d2c6',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [6,-4,19,9,0] },
      h: 4.4,
      floors: 1,
      face: { bay: 3.4, w: 1.1, h: 0.45, lights: [2,2], surround: 'flat', trim: 'cfc8ba', frame: 'eeeae0' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.5 }
    },
    {
      of: { rect: [27,-3,24,9,0] },
      h: 3.4,
      floors: 1,
      face: { bay: 3.4, w: 1.1, h: 0.45, lights: [2,2], surround: 'flat', trim: 'cfc8ba', frame: 'eeeae0' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.6 }
    },
    {
      of: { rect: [-23,-13,24,9,0] },
      h: 3.4,
      floors: 1,
      face: { bay: 3.4, w: 1.1, h: 0.45, lights: [2,2], surround: 'flat', trim: 'cfc8ba', frame: 'eeeae0' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.6 }
    },
    {
      of: { rect: [34.5,-22,9,29,0] },
      h: 3.4,
      floors: 1,
      face: { bay: 3.4, w: 1.1, h: 0.45, lights: [2,2], surround: 'flat', trim: 'cfc8ba', frame: 'eeeae0' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.6 }
    },
    {
      of: { rect: [-31,-28,8,21,0] },
      h: 3.4,
      floors: 1,
      face: { bay: 3.4, w: 1.1, h: 0.45, lights: [2,2], surround: 'flat', trim: 'cfc8ba', frame: 'eeeae0' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.6 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0.2,1.4],
      r: 4,
      n: 'round',
      h: 11.4,
      stages: [1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.7, h: 0.4, surround: 'flat' },
      top: 'none',
      y: 0.02
    },
    {
      t: 'turned',
      at: [0.2,1.4],
      n: 16,
      color: '454a50',
      layers: [[11.200000000000001,4],[11.450000000000001,4.75],[11.9,4.55],[13.93,2.2],[16,0.08]]
    },
    {
      t: 'tower',
      at: [10.6,-4.4],
      r: 3.2,
      n: 'round',
      h: 13,
      stages: [1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.7, h: 0.4, surround: 'flat' },
      top: 'none',
      y: 0.02
    },
    {
      t: 'turned',
      at: [10.6,-4.4],
      n: 16,
      color: '454a50',
      layers: [[12.8,3.2],[13.05,3.95],[13.5,3.75],[15.97,1.7600000000000002],[18.4,0.08]]
    },
    { t: 'box', at: [0.2,12.2,4.6], size: [2,1.6,1.8], color: 'e4e0d6', deg: 0 },
    { t: 'box', at: [0.2,12.45,5.53], size: [1.2,1.1,0.06], deg: 0, slot: 'glass' },
    { t: 'turned', at: [0.2,4.7], n: 4, color: '454a50', layers: [[13.8,1.7],[15.4,0.08]] },
    { t: 'box', at: [-7.5,4,3.6], size: [2.6,3.6,0.25], color: 'eeeae0', deg: 0 },
    { t: 'box', at: [-7.5,4.3,3.75], size: [2,3,0.1], deg: 0, slot: 'glass' },
    { t: 'box', at: [-7.5,4.3,3.82], size: [0.14,3,0.06], color: 'eeeae0', deg: 0 },
    { t: 'box', at: [-20.5,0,5.5], size: [1.3,5.2,1.3], color: '8d8274', deg: 0 },
    { t: 'box', at: [-14,0,5.5], size: [1.3,5.2,1.3], color: '8d8274', deg: 0 },
    { t: 'box', at: [-20.5,0,13], size: [1.3,5.2,1.3], color: '8d8274', deg: 0 },
    { t: 'box', at: [-14,0,13], size: [1.3,5.2,1.3], color: '8d8274', deg: 0 },
    { t: 'box', at: [-17.25,5.2,9.25], size: [8.4,0.35,9.4], color: '3a3f45', deg: 0 },
    { t: 'turned', at: [-17.25,9.25], n: 4, color: '50565e', layers: [[5.55,6.4],[8.8,0.15]] },
    { t: 'chimneys', at: [[20,-3,11,1.2,1.2]], color: '928779', pots: false },
    { t: 'door', mass: 1, edge: 0, u: 0.25, w: 1.5, h: 2.5 }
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
