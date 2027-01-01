// Camera Obscura, Edinburgh: A stone tenement on Castlehill in Edinburgh raised into a battlemented tower, with a white octagonal chamber and dome on the roof for the camera obscura.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'camera_obscura_edinburgh',
  title: 'Camera Obscura, Edinburgh',
  anchor: [-3.19561105,55.94905152],
  heading: 75.964,
  description: 'A stone tenement on Castlehill in Edinburgh raised into a battlemented tower, with a white octagonal chamber and dome on the roof for the camera obscura.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: {
    wall: '93866f',
    trim: 'b3a78e',
    roof: '565b60',
    base: '857962',
    glass: '3a444b',
    door: '3c4a44',
    wall2: 'f0efea',
    gold: 'c9a34a'
  },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'slate', base: 'stone_drywall', wall2: 'plaster_lime' },
  masses: [
    {
      of: { ring: [[3.4,4],[5.3,3.7],[11,4.3],[10.9,5.3],[13.5,5.6],[15,-8.9],[5.7,-9.6],[5.6,-7.6],[1.9,-7.5],[1.9,3.9]] },
      h: 15,
      floors: [3.6,3.1,2.9,2.7,2.7],
      face: {
        style: 'cottage',
        bay: 3.1,
        w: 1.05,
        h: 0.52,
        lights: [2,4],
        frame: 'ece8de',
        surround: 'flat',
        trim: 'b3a78e',
        rows: { "0": { style: 'shop', bay: 3.6, w: 2.6, h: 0.7 } }
      },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[3.4,4],[5.3,3.7],[11,4.3],[10.9,5.3],[13.5,5.6],[15,-8.9],[5.7,-9.6],[5.6,-7.6],[1.9,-7.5],[1.9,3.9]] },
      y: 15,
      h: 6.4,
      floors: 2,
      color: 'a3957b',
      face: { style: 'cottage', bay: 3.3, w: 1.15, h: 0.56, lights: [2,4], frame: 'ece8de', surround: 'hood', trim: 'b3a78e' },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.55, crenel: { w: 1.1, gap: 0.75, h: 0.9 }, color: '6a6c6a' }
    },
    {
      of: { ring: [[3.4,4],[3.5,9.5],[-9.8,9.2],[-10.1,4],[-13.4,4.2],[-15,2.8],[-15,-1.9],[1.9,-2.1],[1.9,3.9]] },
      h: 12.6,
      floors: 4,
      face: { style: 'cottage', bay: 3.1, w: 1.05, h: 0.52, lights: [2,4], frame: 'ece8de', surround: 'flat', trim: 'b3a78e' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 42, over: 0.2 }
    },
    {
      of: { rect: [-3.6,7,12.8,4.6,1] },
      h: 12.7,
      floors: 4,
      face: { style: 'cottage', bay: 3.1, w: 1.05, h: 0.52, lights: [2,4], frame: 'ece8de', surround: 'flat', trim: 'b3a78e' },
      faces: {  },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 1, pitch: 50, over: 0.2, verge: 'stepped', steps: 5 }
    }
  ],
  parts: [
    { t: 'turned', at: [10.7,-2.1], n: 8, deg: 22.5, slot: 'wall', color: 'a3957b', layers: [[21.2,3.6],[22.6,3.6]] },
    {
      t: 'dome',
      at: [10.7,-2.1],
      y: 22.6,
      r: 2.75,
      n: 8,
      drum: 2.9,
      wins: 8,
      head: 'flat',
      rise: 2.3,
      shape: 'dome',
      color: 'f0efea',
      slot: 'wall2',
      dome: 'e9e8e2',
      roofSlot: 'wall2',
      trim: 'f6f5f0',
      lantern: 1.1,
      lanternR: 0.5,
      finial: 'ball',
      finialH: 0.7
    },
    { t: 'balustrade', mass: 1, edges: [5,3], kind: 1, d: -0.7, y: 7.6, color: 'e8e6df', near: 2 },
    {
      t: 'turret',
      at: [2.6,-6.7],
      w: 2.6,
      h: 24.2,
      n: 8,
      slot: 'wall',
      color: 'a3957b',
      top: 'crenel',
      stages: 5,
      crenel: { w: 0.6, gap: 0.45, h: 0.6 },
      near: 0
    },
    { t: 'door', mass: 0, edge: 4, u: 0.3, w: 1.6, h: 2.8, color: '2f5a86', lights: [1,2] },
    { t: 'relief', mass: 0, edge: 4, u: 0.5, w: 12, y: 3.5, h: 0.75, d: 0.12, color: '2c2f6b' },
    { t: 'dormers', mass: 3, edge: 0, n: 4, w: 1.3, h: 1.2, in: 0.4, near: 1 },
    { t: 'chimneys', at: [[-14,1,18.4,1.6,0.8],[-9.6,6.4,19.6,0.8,2],[2.6,6.6,19.8,0.9,2.2]], color: '93866f' },
    { t: 'flag', at: [5.6,22,-5.6], h: 6 }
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
