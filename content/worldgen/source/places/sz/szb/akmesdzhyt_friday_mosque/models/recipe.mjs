// Akmesdzhyt Friday Mosque: Large new mosque in Ottoman style: cream stone, a great lead-covered dome on a ring of windows stepping down through half domes, four tall minarets with two balconies each and an arcaded forecourt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'akmesdzhyt_friday_mosque',
  title: 'Akmesdzhyt Friday Mosque',
  anchor: [34.1381914,44.92879105],
  heading: 167.61924307,
  description: 'Large new mosque in Ottoman style: cream stone, a great lead-covered dome on a ring of windows stepping down through half domes, four tall minarets with two balconies each and an arcaded forecourt.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: {
    wall: 'cdbd9d',
    trim: 'e0d5bb',
    roof: '7b828a',
    base: 'a8997c',
    glass: '3b444d',
    door: '5a3c28',
    gold: 'c2a24e',
    metal: '7b828a'
  },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'metal_standing_seam', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,-19,43,44,0] },
      h: 13,
      floors: [7,6],
      face: { style: 'islamic', bay: 5.4, w: 1.8, h: 0.5, sillAt: 0.24, head: 'pointed', lights: [2,3] },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.8, color: '8d8f90' }
    },
    {
      of: { rect: [0,-19,27,27,0] },
      y: 13,
      h: 7,
      floors: 1,
      face: { style: 'islamic', bay: 3.8, w: 1.8, h: 0.6, sillAt: 0.24, head: 'pointed', lights: [2,3] },
      base: false,
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat', color: '7b828a' }
    },
    {
      of: { rect: [0,6,37,6,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 3.4, h: 0.74, sillAt: 0.04, glass: '3a3128' },
      cornice: 'simple',
      roof: { type: 'flat', color: '7b828a' }
    },
    {
      of: { rect: [-19,25,6,32,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.6, h: 0.45, sillAt: 0.3 },
      cornice: 'simple',
      roof: { type: 'flat', color: '7b828a' }
    },
    {
      of: { rect: [19,25,6,32,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.6, h: 0.45, sillAt: 0.3 },
      cornice: 'simple',
      roof: { type: 'flat', color: '7b828a' }
    },
    {
      of: { rect: [0,40,32,3,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'arched', bay: 5.4, w: 1.6, h: 0.45, sillAt: 0.3 },
      cornice: 'simple',
      roof: { type: 'flat', color: '7b828a' }
    },
    {
      of: { circle: [0,-19,12,16,11.25] },
      y: 20,
      h: 6.5,
      floors: 1,
      base: false,
      face: { style: 'arched', bay: 3.1, w: 1.5, h: 0.62, sillAt: 0.18, edge: 0.2 },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'dome', rise: 10.5, over: 0.2, color: '7b828a', finial: 'crescent' }
    },
    {
      of: { circle: [0,-5.4,8.2,8,22.5] },
      y: 13,
      h: 6.5,
      floors: 1,
      base: false,
      face: { style: 'arched', bay: 5.084, w: 1.3, h: 0.62, sillAt: 0.18, edge: 0.2 },
      cornice: 'simple',
      roof: { type: 'dome', rise: 6, over: 0.25, color: '7b828a', finial: 'crescent' }
    },
    {
      of: { circle: [0,-32.6,8.2,8,22.5] },
      y: 13,
      h: 6.5,
      floors: 1,
      base: false,
      face: { style: 'arched', bay: 5.084, w: 1.3, h: 0.62, sillAt: 0.18, edge: 0.2 },
      cornice: 'simple',
      roof: { type: 'dome', rise: 6, over: 0.25, color: '7b828a', finial: 'crescent' }
    },
    {
      of: { circle: [-13.6,-19,8.2,8,22.5] },
      y: 13,
      h: 6.5,
      floors: 1,
      base: false,
      face: { style: 'arched', bay: 5.084, w: 1.3, h: 0.62, sillAt: 0.18, edge: 0.2 },
      cornice: 'simple',
      roof: { type: 'dome', rise: 6, over: 0.25, color: '7b828a', finial: 'crescent' },
      near: 1
    },
    {
      of: { circle: [13.6,-19,8.2,8,22.5] },
      y: 13,
      h: 6.5,
      floors: 1,
      base: false,
      face: { style: 'arched', bay: 5.084, w: 1.3, h: 0.62, sillAt: 0.18, edge: 0.2 },
      cornice: 'simple',
      roof: { type: 'dome', rise: 6, over: 0.25, color: '7b828a', finial: 'crescent' },
      near: 1
    },
    {
      of: { circle: [-16.5,-3,4,8,22.5] },
      y: 13,
      h: 2.6,
      floors: 1,
      base: false,
      face: { style: 'arched', bay: 2.48, w: 0.8, h: 0.62, sillAt: 0.18, edge: 0.2 },
      cornice: 'simple',
      roof: { type: 'dome', rise: 3.2, over: 0.25, color: '7b828a', finial: 'crescent' },
      near: 1
    },
    {
      of: { circle: [-16.5,-35,4,8,22.5] },
      y: 13,
      h: 2.6,
      floors: 1,
      base: false,
      face: { style: 'arched', bay: 2.48, w: 0.8, h: 0.62, sillAt: 0.18, edge: 0.2 },
      cornice: 'simple',
      roof: { type: 'dome', rise: 3.2, over: 0.25, color: '7b828a', finial: 'crescent' },
      near: 1
    },
    {
      of: { circle: [16.5,-3,4,8,22.5] },
      y: 13,
      h: 2.6,
      floors: 1,
      base: false,
      face: { style: 'arched', bay: 2.48, w: 0.8, h: 0.62, sillAt: 0.18, edge: 0.2 },
      cornice: 'simple',
      roof: { type: 'dome', rise: 3.2, over: 0.25, color: '7b828a', finial: 'crescent' },
      near: 1
    },
    {
      of: { circle: [16.5,-35,4,8,22.5] },
      y: 13,
      h: 2.6,
      floors: 1,
      base: false,
      face: { style: 'arched', bay: 2.48, w: 0.8, h: 0.62, sillAt: 0.18, edge: 0.2 },
      cornice: 'simple',
      roof: { type: 'dome', rise: 3.2, over: 0.25, color: '7b828a', finial: 'crescent' },
      near: 1
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-21,1.5],
      n: 6,
      slot: 'wall',
      color: 'e0d5bb',
      layers: [[0,2.4],[11,2.3],[12,1.6],[30,1.5],[31,2.5],[32.2,2.5],[32.4,1.4],[43,1.3],[44,2.2],[45.4,1.15],[51,1.1]]
    },
    { t: 'turned', at: [-21,1.5], n: 6, slot: 'trim', color: '7b828a', layers: [[51,1.35],[58,0.06]] },
    { t: 'finial', at: [-21,1.5], y: 58, kind: 'crescent', h: 1.6, near: 2 },
    {
      t: 'turned',
      at: [-21,-39.5],
      n: 6,
      slot: 'wall',
      color: 'e0d5bb',
      layers: [[0,2.4],[11,2.3],[12,1.6],[30,1.5],[31,2.5],[32.2,2.5],[32.4,1.4],[43,1.3],[44,2.2],[45.4,1.15],[51,1.1]]
    },
    { t: 'turned', at: [-21,-39.5], n: 6, slot: 'trim', color: '7b828a', layers: [[51,1.35],[58,0.06]] },
    { t: 'finial', at: [-21,-39.5], y: 58, kind: 'crescent', h: 1.6, near: 2 },
    {
      t: 'turned',
      at: [21,1.5],
      n: 6,
      slot: 'wall',
      color: 'e0d5bb',
      layers: [[0,2.4],[11,2.3],[12,1.6],[30,1.5],[31,2.5],[32.2,2.5],[32.4,1.4],[43,1.3],[44,2.2],[45.4,1.15],[51,1.1]]
    },
    { t: 'turned', at: [21,1.5], n: 6, slot: 'trim', color: '7b828a', layers: [[51,1.35],[58,0.06]] },
    { t: 'finial', at: [21,1.5], y: 58, kind: 'crescent', h: 1.6, near: 2 },
    {
      t: 'turned',
      at: [21,-39.5],
      n: 6,
      slot: 'wall',
      color: 'e0d5bb',
      layers: [[0,2.4],[11,2.3],[12,1.6],[30,1.5],[31,2.5],[32.2,2.5],[32.4,1.4],[43,1.3],[44,2.2],[45.4,1.15],[51,1.1]]
    },
    { t: 'turned', at: [21,-39.5], n: 6, slot: 'trim', color: '7b828a', layers: [[51,1.35],[58,0.06]] },
    { t: 'finial', at: [21,-39.5], y: 58, kind: 'crescent', h: 1.6, near: 2 },
    {
      t: 'dome',
      at: [-15,6],
      y: 7.6,
      r: 2.2,
      n: 'round',
      drum: 0.5,
      wins: 0,
      rise: 1.8,
      dome: '7b828a',
      color: 'cdbd9d',
      finial: false,
      near: 1
    },
    {
      t: 'dome',
      at: [-10,6],
      y: 7.6,
      r: 2.2,
      n: 'round',
      drum: 0.5,
      wins: 0,
      rise: 1.8,
      dome: '7b828a',
      color: 'cdbd9d',
      finial: false,
      near: 1
    },
    {
      t: 'dome',
      at: [-5,6],
      y: 7.6,
      r: 2.2,
      n: 'round',
      drum: 0.5,
      wins: 0,
      rise: 1.8,
      dome: '7b828a',
      color: 'cdbd9d',
      finial: false,
      near: 1
    },
    {
      t: 'dome',
      at: [0,6],
      y: 7.6,
      r: 2.2,
      n: 'round',
      drum: 0.5,
      wins: 0,
      rise: 1.8,
      dome: '7b828a',
      color: 'cdbd9d',
      finial: false,
      near: 1
    },
    {
      t: 'dome',
      at: [5,6],
      y: 7.6,
      r: 2.2,
      n: 'round',
      drum: 0.5,
      wins: 0,
      rise: 1.8,
      dome: '7b828a',
      color: 'cdbd9d',
      finial: false,
      near: 1
    },
    {
      t: 'dome',
      at: [10,6],
      y: 7.6,
      r: 2.2,
      n: 'round',
      drum: 0.5,
      wins: 0,
      rise: 1.8,
      dome: '7b828a',
      color: 'cdbd9d',
      finial: false,
      near: 1
    },
    {
      t: 'dome',
      at: [15,6],
      y: 7.6,
      r: 2.2,
      n: 'round',
      drum: 0.5,
      wins: 0,
      rise: 1.8,
      dome: '7b828a',
      color: 'cdbd9d',
      finial: false,
      near: 1
    },
    {
      t: 'dome',
      at: [-19,12.5],
      y: 7.6,
      r: 2.1,
      n: 'round',
      drum: 0.4,
      wins: 0,
      rise: 1.7,
      dome: '7b828a',
      color: 'cdbd9d',
      finial: false,
      near: 1
    },
    {
      t: 'dome',
      at: [19,12.5],
      y: 7.6,
      r: 2.1,
      n: 'round',
      drum: 0.4,
      wins: 0,
      rise: 1.7,
      dome: '7b828a',
      color: 'cdbd9d',
      finial: false,
      near: 1
    },
    {
      t: 'dome',
      at: [-19,17.5],
      y: 7.6,
      r: 2.1,
      n: 'round',
      drum: 0.4,
      wins: 0,
      rise: 1.7,
      dome: '7b828a',
      color: 'cdbd9d',
      finial: false,
      near: 1
    },
    {
      t: 'dome',
      at: [19,17.5],
      y: 7.6,
      r: 2.1,
      n: 'round',
      drum: 0.4,
      wins: 0,
      rise: 1.7,
      dome: '7b828a',
      color: 'cdbd9d',
      finial: false,
      near: 1
    },
    {
      t: 'dome',
      at: [-19,22.5],
      y: 7.6,
      r: 2.1,
      n: 'round',
      drum: 0.4,
      wins: 0,
      rise: 1.7,
      dome: '7b828a',
      color: 'cdbd9d',
      finial: false,
      near: 1
    },
    {
      t: 'dome',
      at: [19,22.5],
      y: 7.6,
      r: 2.1,
      n: 'round',
      drum: 0.4,
      wins: 0,
      rise: 1.7,
      dome: '7b828a',
      color: 'cdbd9d',
      finial: false,
      near: 1
    },
    {
      t: 'dome',
      at: [-19,27.5],
      y: 7.6,
      r: 2.1,
      n: 'round',
      drum: 0.4,
      wins: 0,
      rise: 1.7,
      dome: '7b828a',
      color: 'cdbd9d',
      finial: false,
      near: 1
    },
    {
      t: 'dome',
      at: [19,27.5],
      y: 7.6,
      r: 2.1,
      n: 'round',
      drum: 0.4,
      wins: 0,
      rise: 1.7,
      dome: '7b828a',
      color: 'cdbd9d',
      finial: false,
      near: 1
    },
    {
      t: 'dome',
      at: [-19,32.5],
      y: 7.6,
      r: 2.1,
      n: 'round',
      drum: 0.4,
      wins: 0,
      rise: 1.7,
      dome: '7b828a',
      color: 'cdbd9d',
      finial: false,
      near: 1
    },
    {
      t: 'dome',
      at: [19,32.5],
      y: 7.6,
      r: 2.1,
      n: 'round',
      drum: 0.4,
      wins: 0,
      rise: 1.7,
      dome: '7b828a',
      color: 'cdbd9d',
      finial: false,
      near: 1
    },
    {
      t: 'dome',
      at: [-19,37.5],
      y: 7.6,
      r: 2.1,
      n: 'round',
      drum: 0.4,
      wins: 0,
      rise: 1.7,
      dome: '7b828a',
      color: 'cdbd9d',
      finial: false,
      near: 1
    },
    {
      t: 'dome',
      at: [19,37.5],
      y: 7.6,
      r: 2.1,
      n: 'round',
      drum: 0.4,
      wins: 0,
      rise: 1.7,
      dome: '7b828a',
      color: 'cdbd9d',
      finial: false,
      near: 1
    },
    { t: 'door', at: [0,9.2], deg: 0, w: 3.6, h: 5.6, head: 'pointed', surround: 'arch', near: 1 },
    { t: 'front', mass: 5, edge: 0, shape: 'raised', w: 10, h: 2.4, y: 12, out: 0.2, thick: 0.9, near: 1 },
    { t: 'door', at: [0,41.55], deg: 0, w: 4, h: 6.6, head: 'pointed', surround: 'arch', near: 1 },
    {
      t: 'turned',
      at: [-13.950000000000001,-32.95],
      n: 8,
      slot: 'wall',
      color: 'cdbd9d',
      near: 1,
      layers: [[19,2],[24,1.9],[24.3,2.2],[25,1.5],[27,0.1]]
    },
    {
      t: 'turned',
      at: [-13.950000000000001,-5.05],
      n: 8,
      slot: 'wall',
      color: 'cdbd9d',
      near: 1,
      layers: [[19,2],[24,1.9],[24.3,2.2],[25,1.5],[27,0.1]]
    },
    {
      t: 'turned',
      at: [13.950000000000001,-32.95],
      n: 8,
      slot: 'wall',
      color: 'cdbd9d',
      near: 1,
      layers: [[19,2],[24,1.9],[24.3,2.2],[25,1.5],[27,0.1]]
    },
    {
      t: 'turned',
      at: [13.950000000000001,-5.05],
      n: 8,
      slot: 'wall',
      color: 'cdbd9d',
      near: 1,
      layers: [[19,2],[24,1.9],[24.3,2.2],[25,1.5],[27,0.1]]
    }
  ],
  bury: 0.97
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
