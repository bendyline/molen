// Orthodox Cathedral of St. Nicholas, Białystok: The Orthodox Cathedral of St. Nicholas in Białystok: a white classical cross-plan church with pediments on its arms, a black dome on a tall round-windowed drum and a white bell tower over the entrance with a black cap and needle spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'orthodox_cathedral_of_st_nicholas_bia_ystok',
  title: 'Orthodox Cathedral of St. Nicholas, Białystok',
  anchor: [23.1544735,53.13272797],
  heading: 105.2551187,
  description: 'The Orthodox Cathedral of St. Nicholas in Białystok: a white classical cross-plan church with pediments on its arms, a black dome on a tall round-windowed drum and a white bell tower over the entrance with a black cap and needle spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e6e4de', trim: 'f4f2ec', roof: '43474b', base: 'b9b6ae', glass: '333a42', door: '5a3524' },
  mat: { wall: 'plaster_lime', roof: 'metal_painted', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0.1,-3.4,14.4,14.1,0] },
      h: 9.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.9, out: 0.18 },
      cornice: 'classical',
      corniceColor: 'f4f2ec',
      corniceScale: 1.3,
      pilasters: { bay: 3.4, w: 0.55, d: 0.2 },
      roof: { type: 'gable', pitch: 24, over: 0.45, dir: 90, verge: 'board' }
    },
    {
      of: { rect: [0.2,6.6,11.3,17.8,0] },
      h: 8.2,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 1.5, h: 0.6, sillAt: 0.22, lights: [2,3], surround: 'arch' },
      base: { h: 0.9, out: 0.18 },
      cornice: 'classical',
      corniceColor: 'f4f2ec',
      corniceScale: 1.3,
      pilasters: { bay: 3.4, w: 0.55, d: 0.2 },
      roof: { type: 'gable', pitch: 24, over: 0.45, dir: 90, verge: 'board' }
    },
    {
      of: { rect: [0.1,-9.9,11.3,12.7,0] },
      h: 8.2,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 1.5, h: 0.6, sillAt: 0.22, lights: [2,3], surround: 'arch' },
      base: { h: 0.9, out: 0.18 },
      cornice: 'classical',
      corniceColor: 'f4f2ec',
      corniceScale: 1.3,
      pilasters: { bay: 3.4, w: 0.55, d: 0.2 },
      roof: { type: 'gable', pitch: 24, over: 0.45, dir: 90, verge: 'board' }
    },
    {
      of: { rect: [-6.4,-3.3,12.3,11.3,0] },
      h: 8.2,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 1.5, h: 0.6, sillAt: 0.22, lights: [2,3], surround: 'arch' },
      base: { h: 0.9, out: 0.18 },
      cornice: 'classical',
      corniceColor: 'f4f2ec',
      corniceScale: 1.3,
      pilasters: { bay: 3.4, w: 0.55, d: 0.2 },
      roof: { type: 'gable', pitch: 24, over: 0.45, dir: 0, verge: 'board' }
    },
    {
      of: { rect: [6.5,-3.6,12.4,11.3,0] },
      h: 8.2,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 1.5, h: 0.6, sillAt: 0.22, lights: [2,3], surround: 'arch' },
      base: { h: 0.9, out: 0.18 },
      cornice: 'classical',
      corniceColor: 'f4f2ec',
      corniceScale: 1.3,
      pilasters: { bay: 3.4, w: 0.55, d: 0.2 },
      roof: { type: 'gable', pitch: 24, over: 0.45, dir: 0, verge: 'board' }
    },
    {
      of: { circle: [-0.2,-3.4,4.8,16,0] },
      y: 9.6,
      h: 7.8,
      floors: [1],
      color: 'f4f2ec',
      face: { style: 'arched', bay: 1.9, w: 0.95, h: 0.62 },
      cornice: 'classical',
      corniceColor: 'f4f2ec',
      roof: { type: 'dome', rise: 5.2, color: '34363a' }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 2.4, h: 4, hood: 'pediment' },
    { t: 'door', mass: 4, edge: 1, w: 2, h: 3.6, hood: 'pediment' },
    { t: 'steps', mass: 1, edge: 0, n: 5, w: 6, h: 0.9, out: 2.4 },
    { t: 'turned', at: [-0.2,-3.4], layers: [[22.3,0.75],[23.4,0.7],[23.6,0.9],[24.4,0.06]], n: 8, color: '34363a' },
    { t: 'finial', at: [-0.2,-3.4], y: 24.2, h: 1.6, kind: 'cross' },
    { t: 'box', at: [0,9.8,11], size: [5.6,2,5.6], color: 'e6e4de', deg: 0 },
    {
      t: 'tower',
      at: [0,11],
      w: 4.6,
      y: 11.4,
      h: 7.4,
      stages: [1],
      belfry: { n: 1, w: 1.8, h: 0.64 },
      top: 'none',
      color: 'e6e4de'
    },
    { t: 'turned', at: [0,11], layers: [[18.8,2.9],[19.3,2.9]], n: 8, deg: 22.5, color: 'f4f2ec' },
    { t: 'turned', at: [0,11], layers: [[19.3,2.35],[20.4,2.45],[21.8,1.75],[22.7,0.7]], n: 12, color: '34363a' },
    { t: 'turned', at: [0,11], layers: [[22.6,0.65],[23.9,0.65]], n: 8, color: 'e6e4de' },
    { t: 'turned', at: [0,11], layers: [[23.9,0.85],[29,0.06]], n: 8, color: '34363a' },
    { t: 'finial', at: [0,11], y: 28.8, h: 1.6, kind: 'cross' }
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
