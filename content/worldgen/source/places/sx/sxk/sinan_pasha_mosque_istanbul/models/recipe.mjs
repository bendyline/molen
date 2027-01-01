// Sinan Pasha Mosque (Istanbul): Sinan Pasha Mosque in Besiktas, by Mimar Sinan: a square prayer hall in bands of stone and red brick with rows of arched and round windows, a gray lead dome on a polygonal drum with small domes around it, one minaret and a domed courtyard wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sinan_pasha_mosque_istanbul',
  title: 'Sinan Pasha Mosque (Istanbul)',
  anchor: [29.006245,41.0422891],
  heading: 139,
  description: 'Sinan Pasha Mosque in Besiktas, by Mimar Sinan: a square prayer hall in bands of stone and red brick with rows of arched and round windows, a gray lead dome on a polygonal drum with small domes around it, one minaret and a domed courtyard wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'b5a894',
    wall2: '965e50',
    trim: 'd4ccba',
    roof: '858c94',
    base: '9c9284',
    glass: '2e3640',
    door: '4a3222',
    gold: 'c9a043'
  },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-15.6,14.6],[15.9,14.6],[16.3,-14.3],[-15.3,-14.3]] },
      h: 12,
      floors: [4.4,4.4,3.2],
      face: {
        style: 'arched',
        bay: 4,
        w: 1.3,
        h: 0.66,
        sillAt: 0.18,
        frame: 'd4ccba',
        surround: 'arch',
        trim: 'd4ccba',
        rows: { "0": { head: 'flat', h: 0.6 }, "1": { head: 'pointed' }, "2": { head: 'round', w: 1, h: 0.4 } }
      },
      cornice: 'classical',
      corniceColor: 'd4ccba',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-15.2,24.5,7.6,19.6,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.3, h: 0.55, sillAt: 0.18, frame: 'd4ccba', surround: 'arch', trim: 'd4ccba' },
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [15.4,24.5,7.8,19.6,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.3, h: 0.55, sillAt: 0.18, frame: 'd4ccba', surround: 'arch', trim: 'd4ccba' },
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,32.8,23,3,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.3, h: 0.55, sillAt: 0.18, frame: 'd4ccba', surround: 'arch', trim: 'd4ccba' },
      cornice: 'simple',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'bands',
      mass: 0,
      ys: [0.8,1.75,2.7,3.65,4.6,5.55,6.5,7.45,8.4,9.35,10.3],
      h: 0.3,
      out: 0.04,
      color: '965e50',
      near: 1
    },
    { t: 'bands', mass: 1, ys: [0.8,1.75,2.7,3.65], h: 0.3, out: 0.04, color: '965e50', near: 1 },
    { t: 'bands', mass: 2, ys: [0.8,1.75,2.7,3.65], h: 0.3, out: 0.04, color: '965e50', near: 1 },
    { t: 'bands', mass: 3, ys: [0.8,1.75,2.7,3.65], h: 0.3, out: 0.04, color: '965e50', near: 1 },
    {
      t: 'dome',
      at: [0,-1],
      y: 12,
      r: 7.4,
      n: 12,
      drum: 3.4,
      wins: 12,
      rise: 5.6,
      ribs: 12,
      dome: '858c94',
      finial: 'crescent',
      finialH: 2
    },
    {
      t: 'dome',
      near: 1,
      at: [-10.8,-8.4],
      y: 12,
      r: 3.7,
      n: 8,
      drum: 1.2,
      rise: 2.664,
      dome: '858c94',
      finial: 'crescent',
      finialH: 0.8
    },
    {
      t: 'dome',
      near: 1,
      at: [10.8,-8.4],
      y: 12,
      r: 3.7,
      n: 8,
      drum: 1.2,
      rise: 2.664,
      dome: '858c94',
      finial: 'crescent',
      finialH: 0.8
    },
    {
      t: 'dome',
      near: 1,
      at: [-10.8,6.4],
      y: 12,
      r: 3.7,
      n: 8,
      drum: 1.2,
      rise: 2.664,
      dome: '858c94',
      finial: 'crescent',
      finialH: 0.8
    },
    {
      t: 'dome',
      near: 1,
      at: [10.8,6.4],
      y: 12,
      r: 3.7,
      n: 8,
      drum: 1.2,
      rise: 2.664,
      dome: '858c94',
      finial: 'crescent',
      finialH: 0.8
    },
    {
      t: 'dome',
      near: 1,
      at: [-11.4,12.2],
      y: 12,
      r: 2,
      n: 8,
      drum: 0.4,
      rise: 1.44,
      dome: '858c94',
      finial: 'crescent',
      finialH: 0.8
    },
    {
      t: 'dome',
      near: 1,
      at: [-5.7,12.2],
      y: 12,
      r: 2,
      n: 8,
      drum: 0.4,
      rise: 1.44,
      dome: '858c94',
      finial: 'crescent',
      finialH: 0.8
    },
    {
      t: 'dome',
      near: 1,
      at: [0,12.2],
      y: 12,
      r: 2,
      n: 8,
      drum: 0.4,
      rise: 1.44,
      dome: '858c94',
      finial: 'crescent',
      finialH: 0.8
    },
    {
      t: 'dome',
      near: 1,
      at: [5.7,12.2],
      y: 12,
      r: 2,
      n: 8,
      drum: 0.4,
      rise: 1.44,
      dome: '858c94',
      finial: 'crescent',
      finialH: 0.8
    },
    {
      t: 'dome',
      near: 1,
      at: [11.4,12.2],
      y: 12,
      r: 2,
      n: 8,
      drum: 0.4,
      rise: 1.44,
      dome: '858c94',
      finial: 'crescent',
      finialH: 0.8
    },
    {
      t: 'dome',
      near: 1,
      at: [-15.2,18],
      y: 5.2,
      r: 2.3,
      n: 8,
      drum: 0.3,
      rise: 1.656,
      dome: '858c94',
      finial: 'crescent',
      finialH: 0.8
    },
    {
      t: 'dome',
      near: 1,
      at: [15.4,18],
      y: 5.2,
      r: 2.3,
      n: 8,
      drum: 0.3,
      rise: 1.656,
      dome: '858c94',
      finial: 'crescent',
      finialH: 0.8
    },
    {
      t: 'dome',
      near: 1,
      at: [-15.2,23.4],
      y: 5.2,
      r: 2.3,
      n: 8,
      drum: 0.3,
      rise: 1.656,
      dome: '858c94',
      finial: 'crescent',
      finialH: 0.8
    },
    {
      t: 'dome',
      near: 1,
      at: [15.4,23.4],
      y: 5.2,
      r: 2.3,
      n: 8,
      drum: 0.3,
      rise: 1.656,
      dome: '858c94',
      finial: 'crescent',
      finialH: 0.8
    },
    {
      t: 'dome',
      near: 1,
      at: [-15.2,28.8],
      y: 5.2,
      r: 2.3,
      n: 8,
      drum: 0.3,
      rise: 1.656,
      dome: '858c94',
      finial: 'crescent',
      finialH: 0.8
    },
    {
      t: 'dome',
      near: 1,
      at: [15.4,28.8],
      y: 5.2,
      r: 2.3,
      n: 8,
      drum: 0.3,
      rise: 1.656,
      dome: '858c94',
      finial: 'crescent',
      finialH: 0.8
    },
    { t: 'arcade', mass: 0, edge: 0, depth: 3.6, h: 6.4, bay: 5.2, w: 4, open: 5 },
    { t: 'minaret', at: [17.2,13.6], r: 1.25, h: 30, balconies: 1, top: 'cone', topColor: '5c646e', color: 'd4ccba' },
    { t: 'door', mass: 3, edge: 0, w: 2.6, h: 3.8, head: 'pointed' },
    { t: 'door', mass: 0, edge: 0, w: 2.8, h: 4.6, head: 'pointed' }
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
