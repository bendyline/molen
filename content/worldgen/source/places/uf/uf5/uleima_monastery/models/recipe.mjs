// Uleima Monastery: The Nikolo-Uleiminsky monastery: whitewashed walls under a grey metal cap, octagonal corner towers with tall grey tent roofs, a gate with a pediment and small dome, a white cathedral with three apses and five grey onion domes, a second church and a tiered bell tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'uleima_monastery',
  title: 'Uleima Monastery',
  anchor: [38.4097588,57.4386488],
  heading: 0.341925,
  description: 'The Nikolo-Uleiminsky monastery: whitewashed walls under a grey metal cap, octagonal corner towers with tall grey tent roofs, a gate with a pediment and small dome, a white cathedral with three apses and five grey onion domes, a second church and a tiered bell tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e6e2d8', trim: 'f2efe8', roof: '7b858c', base: 'b8b2a8', glass: '2f353c', door: '6d757a', gold: 'c9a14a' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [7.7,2.85,16,28.9,0] },
      h: 12.5,
      floors: [6,6.5],
      face: { style: 'arched', bay: 3.4, w: 1, h: 0.5, surround: 'arch', trim: 'f2efe8' },
      faces: { "1": 'blank' },
      courses: [1],
      cornice: 'classical',
      pilasters: { bay: 4, w: 0.55, d: 0.16 },
      base: { h: 0.6 },
      roof: { type: 'hip', pitch: 20, over: 0.45 }
    },
    {
      of: {
        ring: [[15.68,-11.55],[17.6,-11.1],[19.1,-9.9],[19.8,-8.3],[19.8,-6.4],[19.1,-4.8],[17.5,-3.7],[16,-3.2],[17.3,-2.2],[18.6,0],[19.2,2.6],[18.9,5],[17.5,7.3],[15.7,9],[17.7,9.4],[19.1,10.6],[19.9,12.2],[19.9,14.1],[19.1,15.8],[17.5,17],[15.68,17.35]]
      },
      y: 0.02,
      h: 8,
      floors: 1,
      face: { style: 'arched', bay: 2.4, w: 0.8, h: 0.42, surround: 'arch', trim: 'f2efe8', edge: 0.15 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    },
    {
      of: { ring: [[-23.5,-3.7],[-0.28,-3.7],[-0.28,10],[-14.1,10.05],[-14.1,7.05],[-23.5,7]] },
      y: 0.03,
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1, h: 0.5, surround: 'arch', trim: 'f2efe8' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.35 }
    },
    {
      of: { ring: [[-8.8,-38.1],[-7.9,-54.3],[8.9,-56],[8.8,-53.5],[21.6,-52.9],[20.5,-31.1],[-9,-32.6]] },
      y: 0.04,
      h: 8,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1, h: 0.5, surround: 'arch', trim: 'f2efe8' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 26, over: 0.4 }
    },
    {
      of: { ring: [[-39.8,-59.2],[-25.8,-55.9],[-37.5,-4.5],[-49,-7],[-44,-31],[-46.3,-31]] },
      y: 0.05,
      near: 1,
      h: 6.2,
      floors: 2,
      face: { style: 'cottage', bay: 3.2, w: 0.9, h: 0.55 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    },
    {
      of: { rect: [-36,-68,68,1.4,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'slits', bay: 5.5, w: 0.45, h: 0.2, sillAt: 0.62 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.45 }
    },
    {
      of: { rect: [15,-61.5,28.696,1.4,23.429] },
      h: 4.4,
      floors: 1,
      face: { style: 'slits', bay: 5.5, w: 0.45, h: 0.2, sillAt: 0.62 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, dir: 23.429, over: 0.45 }
    },
    {
      of: { rect: [52.5,-37.5,53.009,1.4,37.875] },
      h: 4.4,
      floors: 1,
      face: { style: 'slits', bay: 5.5, w: 0.45, h: 0.2, sillAt: 0.62 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, dir: 37.875, over: 0.45 }
    },
    {
      of: { rect: [75,30,96,1.4,90] },
      h: 4.4,
      floors: 1,
      face: { style: 'slits', bay: 5.5, w: 0.45, h: 0.2, sillAt: 0.62 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.45 }
    },
    {
      of: { rect: [1.5,80,143,1.4,180] },
      h: 4.4,
      floors: 1,
      face: { style: 'slits', bay: 5.5, w: 0.45, h: 0.2, sillAt: 0.62 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, dir: 180, over: 0.45 }
    },
    {
      of: { rect: [-72,6,144,1.4,-90] },
      h: 4.4,
      floors: 1,
      face: { style: 'slits', bay: 5.5, w: 0.45, h: 0.2, sillAt: 0.62 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, dir: -90, over: 0.45 }
    },
    {
      of: { rect: [35,80,6.6,3.4,0] },
      h: 6.4,
      floors: 1,
      face: 'blank',
      pilasters: { bay: 6, w: 0.6, d: 0.2 },
      cornice: 'classical',
      y: 0.02,
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.35, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'door', at: [35,81.75], deg: 0, w: 3.2, h: 4.4, head: 'round', surround: 'arch', color: '6d757a' },
    { t: 'box', at: [34.25,1.9,82], size: [0.45,0.45,0.08], color: 'c9a14a', deg: 0, near: 1 },
    { t: 'box', at: [35.75,1.9,82], size: [0.45,0.45,0.08], color: 'c9a14a', deg: 0, near: 1 },
    { t: 'door', at: [40.5,80.75], deg: 0, w: 1.3, h: 2.4, head: 'round', color: '6b4a32' },
    {
      t: 'dome',
      at: [35,80],
      y: 7.8,
      r: 0.65,
      drum: 0.9,
      rise: 1.3650000000000002,
      shape: 'onion',
      n: 'round',
      wins: 8,
      ribs: 0,
      dome: '8d9aa8',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 0.5850000000000001,
      near: 2
    },
    {
      t: 'dome',
      at: [7.7,2.9],
      y: 14.6,
      r: 2.7,
      drum: 5,
      rise: 5.670000000000001,
      shape: 'onion',
      n: 'round',
      wins: 8,
      ribs: 0,
      dome: '8d9aa8',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 2.43
    },
    {
      t: 'dome',
      at: [3.4,-7],
      y: 13.2,
      r: 1.6,
      drum: 3.6,
      rise: 3.3600000000000003,
      shape: 'onion',
      n: 'round',
      wins: 8,
      ribs: 0,
      dome: '8d9aa8',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 1.4400000000000002
    },
    {
      t: 'dome',
      at: [12.2,-7],
      y: 13.2,
      r: 1.6,
      drum: 3.6,
      rise: 3.3600000000000003,
      shape: 'onion',
      n: 'round',
      wins: 8,
      ribs: 0,
      dome: '8d9aa8',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 1.4400000000000002
    },
    {
      t: 'dome',
      at: [3.4,12.6],
      y: 13.2,
      r: 1.6,
      drum: 3.6,
      rise: 3.3600000000000003,
      shape: 'onion',
      n: 'round',
      wins: 8,
      ribs: 0,
      dome: '8d9aa8',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 1.4400000000000002
    },
    {
      t: 'dome',
      at: [12.2,12.6],
      y: 13.2,
      r: 1.6,
      drum: 3.6,
      rise: 3.3600000000000003,
      shape: 'onion',
      n: 'round',
      wins: 8,
      ribs: 0,
      dome: '8d9aa8',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 1.4400000000000002
    },
    {
      t: 'dome',
      at: [9,-44],
      y: 10.5,
      r: 2,
      drum: 3.4,
      rise: 4.2,
      shape: 'onion',
      n: 'round',
      wins: 8,
      ribs: 0,
      dome: '8d9aa8',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 1.8
    },
    {
      t: 'dome',
      at: [17,-42],
      y: 9.6,
      r: 0.9,
      drum: 1.6,
      rise: 1.8900000000000001,
      shape: 'onion',
      n: 'round',
      wins: 8,
      ribs: 0,
      dome: '8d9aa8',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 0.81,
      near: 2
    },
    {
      t: 'tower',
      at: [-34,-51],
      w: 7,
      h: 24,
      stages: [9,8,7],
      shrink: 0.83,
      belfry: { n: 1, w: 1.8, h: 0.62, head: 'round' },
      cornice: 'classical',
      top: 'none',
      y: 0.02
    },
    {
      t: 'dome',
      at: [-34,-51],
      y: 24,
      r: 2.1,
      drum: 2.2,
      rise: 2.6,
      shape: 'bell',
      n: 8,
      wins: 8,
      dome: '5f7f72',
      roofSlot: 'wall',
      finialH: 0
    },
    {
      t: 'dome',
      at: [-34,-51],
      y: 28.6,
      r: 0.75,
      drum: 1.3,
      rise: 1.5750000000000002,
      shape: 'onion',
      n: 'round',
      wins: 8,
      ribs: 0,
      dome: '5f7f72',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 0.675,
      near: 2
    },
    {
      t: 'tower',
      at: [-72,-68],
      n: 8,
      w: 7.2,
      h: 9.6,
      stages: [1],
      shrink: 0.97,
      belfry: { n: 1, w: 0.6, h: 0.35 },
      top: 'none',
      y: 0.02
    },
    {
      t: 'tower',
      at: [0,-68],
      n: 8,
      w: 7.2,
      h: 9.6,
      stages: [1],
      shrink: 0.97,
      belfry: { n: 1, w: 0.6, h: 0.35 },
      top: 'none',
      y: 0.02
    },
    {
      t: 'tower',
      at: [75,-20],
      n: 8,
      w: 7.2,
      h: 9.6,
      stages: [1],
      shrink: 0.97,
      belfry: { n: 1, w: 0.6, h: 0.35 },
      top: 'none',
      y: 0.02
    },
    {
      t: 'tower',
      at: [75,80],
      n: 8,
      w: 7.2,
      h: 9.6,
      stages: [1],
      shrink: 0.97,
      belfry: { n: 1, w: 0.6, h: 0.35 },
      top: 'none',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-72,80],
      n: 8,
      w: 7.2,
      h: 9.6,
      stages: [1],
      shrink: 0.97,
      belfry: { n: 1, w: 0.6, h: 0.35 },
      top: 'none',
      y: 0.02
    },
    { t: 'turned', at: [-72,-68], slot: 'roof', color: '7b858c', n: 8, layers: [[9.6,4.4],[10.4,3.35],[17.2,0.12]] },
    { t: 'turned', at: [0,-68], slot: 'roof', color: '7b858c', n: 8, layers: [[9.6,4.4],[10.4,3.35],[17.2,0.12]] },
    { t: 'turned', at: [75,-20], slot: 'roof', color: '7b858c', n: 8, layers: [[9.6,4.4],[10.4,3.35],[17.2,0.12]] },
    { t: 'turned', at: [75,80], slot: 'roof', color: '7b858c', n: 8, layers: [[9.6,4.4],[10.4,3.35],[17.2,0.12]] },
    { t: 'turned', at: [-72,80], slot: 'roof', color: '7b858c', n: 8, layers: [[9.6,4.4],[10.4,3.35],[17.2,0.12]] },
    { t: 'finial', near: 1, at: [-72,-68], y: 17.2, h: 1.6, kind: 'spire' },
    { t: 'finial', near: 1, at: [0,-68], y: 17.2, h: 1.6, kind: 'spire' },
    { t: 'finial', near: 1, at: [75,-20], y: 17.2, h: 1.6, kind: 'spire' },
    { t: 'finial', near: 1, at: [75,80], y: 17.2, h: 1.6, kind: 'spire' },
    { t: 'finial', near: 1, at: [-72,80], y: 17.2, h: 1.6, kind: 'spire' }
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
