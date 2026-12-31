// Old Gildeskål Church: Old Gildeskål Church in Nordland: a whitewashed medieval stone church with steep red tile roofs, several white gables edged in dark boards, small round-headed windows and a brown wooden lean-to.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_gildeskal_church',
  title: 'Old Gildeskål Church',
  anchor: [14.0453691,67.0591641],
  heading: 93,
  description: 'Old Gildeskål Church in Nordland: a whitewashed medieval stone church with steep red tile roofs, several white gables edged in dark boards, small round-headed windows and a brown wooden lean-to.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e6e4dc', trim: '2e221e', roof: '90503c', base: '8a867c', glass: '25282a', door: '3a2a20' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [1.3,4.6,19.3,11.6,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 0.85, h: 1.5, sillAt: 0.3, surround: 'arch', frame: '5a4a3a' },
      base: { h: 0.3, color: '8a867c' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: 0, over: 0.3, gableColor: 'e6e4dc', verge: 'board' },
      y: 0
    },
    {
      of: { rect: [-3,-2.2,10,9,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 0.85, h: 1.5, sillAt: 0.3, surround: 'arch', frame: '5a4a3a' },
      base: { h: 0.3, color: '8a867c' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.3, gableColor: 'e6e4dc', verge: 'board' },
      y: 0.02
    },
    {
      of: { rect: [-3.1,-8,8,6,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 0.85, h: 1.5, sillAt: 0.3, surround: 'arch', frame: '5a4a3a' },
      base: { h: 0.3, color: '8a867c' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.3, gableColor: 'e6e4dc', verge: 'board' },
      y: 0.02
    },
    {
      of: { rect: [-9.6,6.2,2.6,4.3,0] },
      h: 2.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.3, color: '8a867c' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.3, gableColor: 'e6e4dc', verge: 'board' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'sheet', slot: 'roof2', color: '5a3424', faces: [[[2,2.9,-1.3],[9,2.9,-1.3],[9,2,-4],[2,2,-4]]] },
    { t: 'box', at: [5.5,0,-3.7], size: [6.6,2.1,0.2], color: '6a4028', slot: 'wall', deg: 0 },
    { t: 'box', at: [2.3,0,-2.5], size: [0.2,2.2,2.3], color: '6a4028', slot: 'wall', deg: 0 },
    { t: 'box', at: [8.7,0,-2.5], size: [0.2,2.2,2.3], color: '6a4028', slot: 'wall', deg: 0 },
    { t: 'window', mass: 0, edge: 1, y: 5.6, w: 0.7, h: 1, head: 'round' },
    { t: 'window', mass: 1, edge: 2, y: 6, w: 0.6, h: 0.9 },
    { t: 'door', mass: 3, edge: 3, w: 1.2, h: 2, head: 'round' }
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
