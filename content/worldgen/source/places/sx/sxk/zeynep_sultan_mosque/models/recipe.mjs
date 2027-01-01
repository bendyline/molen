// Zeynep Sultan Mosque: Zeynep Sultan Mosque beside Gülhane Park: a tall square hall of striped brick and stone courses with three tiers of windows, a lead dome on a windowed octagonal drum, a domed entrance porch and one slim brick minaret with a single balcony.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zeynep_sultan_mosque',
  title: 'Zeynep Sultan Mosque',
  anchor: [28.9784031,41.010074],
  heading: 139,
  description: 'Zeynep Sultan Mosque beside Gülhane Park: a tall square hall of striped brick and stone courses with three tiers of windows, a lead dome on a windowed octagonal drum, a domed entrance porch and one slim brick minaret with a single balcony.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '7e6254', trim: 'c9bda8', roof: '868c90', base: '8b7d6e', glass: '2f3438', door: '2e4a3a' },
  mat: { wall: 'brick', roof: 'metal_painted', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,-2.6,15.6,15.2,0] },
      h: 11.4,
      floors: [3.8,4.2,3.4],
      face: {
        style: 'arched',
        bay: 3.9,
        w: 1.3,
        h: 0.66,
        sillAt: 0.2,
        lights: [3,5],
        surround: 'arch',
        trim: 'c9bda8',
        rows: {
          "0": { style: 'arched', head: 'flat', bay: 3.9, w: 1.3, h: 0.56, sillAt: 0.2, surround: 'flat', trim: 'c9bda8' },
          "1": { style: 'arched', head: 'pointed', bay: 3.9, w: 1.25, h: 0.66, sillAt: 0.18, surround: 'arch', trim: 'c9bda8' },
          "2": 'blank'
        }
      },
      base: { h: 0.6, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [0,8,15.6,6,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'arched', bay: 3.9, w: 2.2, h: 0.66, sillAt: 0.1, surround: 'arch', trim: 'c9bda8' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { circle: [0,-2.6,7,8,22.5] },
      y: 11.4,
      h: 3.2,
      floors: 1,
      face: { style: 'arched', bay: 2.6, w: 1.2, h: 0.68, sillAt: 0.14, n: 1, surround: 'arch', trim: 'c9bda8' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 12, over: 0.2 }
    }
  ],
  parts: [
    {
      t: 'bands',
      mass: 0,
      edges: 'all',
      ys: [0.95,3.35,3.85,4.3,7.55,8.05,8.55,10.05,10.6],
      h: 0.2,
      out: 0.05,
      color: 'c9bda8'
    },
    { t: 'bands', mass: 1, edges: 'all', ys: [1.4,2.6,5.4], h: 0.2, out: 0.05, color: 'c9bda8' },
    { t: 'rose', near: 1, mass: 0, edge: 0, x: 3.6999999999999997, y: 8.95, r: 0.55, petals: 6 },
    { t: 'rose', near: 1, mass: 0, edge: 0, x: 7.6, y: 8.95, r: 0.55, petals: 6 },
    { t: 'rose', near: 1, mass: 0, edge: 0, x: 11.5, y: 8.95, r: 0.55, petals: 6 },
    { t: 'rose', near: 1, mass: 0, edge: 1, x: 3.9, y: 8.95, r: 0.55, petals: 6 },
    { t: 'rose', near: 1, mass: 0, edge: 1, x: 7.8, y: 8.95, r: 0.55, petals: 6 },
    { t: 'rose', near: 1, mass: 0, edge: 1, x: 11.7, y: 8.95, r: 0.55, petals: 6 },
    { t: 'rose', near: 1, mass: 0, edge: 2, x: 3.6999999999999997, y: 8.95, r: 0.55, petals: 6 },
    { t: 'rose', near: 1, mass: 0, edge: 2, x: 7.6, y: 8.95, r: 0.55, petals: 6 },
    { t: 'rose', near: 1, mass: 0, edge: 2, x: 11.5, y: 8.95, r: 0.55, petals: 6 },
    { t: 'rose', near: 1, mass: 0, edge: 3, x: 3.9, y: 8.95, r: 0.55, petals: 6 },
    { t: 'rose', near: 1, mass: 0, edge: 3, x: 7.8, y: 8.95, r: 0.55, petals: 6 },
    { t: 'rose', near: 1, mass: 0, edge: 3, x: 11.7, y: 8.95, r: 0.55, petals: 6 },
    {
      t: 'cupola',
      at: [0,-2.6],
      y: 15.1,
      r: 5.8,
      n: 16,
      drum: 0.6,
      wins: 0,
      rise: 3.9,
      shape: 'dome',
      ribs: 16,
      color: 'c9bda8',
      roofSlot: 'roof',
      finial: 'crescent',
      finialH: 1.6
    },
    {
      t: 'cupola',
      near: 1,
      at: [-4.9,8],
      y: 6.5,
      r: 2.1,
      n: 8,
      drum: 0.3,
      wins: 0,
      rise: 1.2,
      shape: 'dome',
      color: '7e6254',
      roofSlot: 'roof',
      finial: false
    },
    {
      t: 'cupola',
      near: 1,
      at: [0,8],
      y: 6.5,
      r: 2.1,
      n: 8,
      drum: 0.3,
      wins: 0,
      rise: 1.2,
      shape: 'dome',
      color: '7e6254',
      roofSlot: 'roof',
      finial: false
    },
    {
      t: 'cupola',
      near: 1,
      at: [4.9,8],
      y: 6.5,
      r: 2.1,
      n: 8,
      drum: 0.3,
      wins: 0,
      rise: 1.2,
      shape: 'dome',
      color: '7e6254',
      roofSlot: 'roof',
      finial: false
    },
    { t: 'door', mass: 1, edge: 1, w: 2, h: 3.6, head: 'round', y: 0 },
    { t: 'box', at: [9,0,4.4], size: [2.6,6.4,2.6], color: 'c9bda8', deg: 0 },
    { t: 'turned', at: [9,4.4], layers: [[6.4,1.6],[8.6,0.98]], n: 8, color: 'c9bda8' },
    { t: 'minaret', at: [9,4.4], r: 0.9, h: 26, balconies: 1, top: 'cone', topColor: '5c636c', color: '96685a' }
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
