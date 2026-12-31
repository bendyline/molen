// Orpheum Theatre (Memphis): The Orpheum Theatre in Memphis: a buff brick and stone house of 1928 at Main and Beale Streets, with shopfronts, arched upper windows, a tall plain stage house behind, a marquee over the doors and a tall red sign spelling Orpheum in gold.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'orpheum_theatre_memphis',
  title: 'Orpheum Theatre (Memphis)',
  anchor: [-90.055539,35.1402228],
  heading: 287.676,
  description: 'The Orpheum Theatre in Memphis: a buff brick and stone house of 1928 at Main and Beale Streets, with shopfronts, arched upper windows, a tall plain stage house behind, a marquee over the doors and a tall red sign spelling Orpheum in gold.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-20.16,-29.08],[-14.3,-29.16],[-14.95,20.25],[-16.87,19.84],[-16.82,39.3],[20.14,47.51],[20.38,-47.39],[-20.61,-47.39]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 4,
  tone: { wall: 'c2ad88', trim: 'd6c9ac', base: '8a7c66', roof: '706a60', glass: '2c343a', door: '33281f' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 13.4,
      floors: [5,5,3.4],
      face: {
        style: 'arched',
        bay: 4.2,
        w: 1.8,
        h: 0.66,
        frame: '5a4634',
        trim: 'd6c9ac',
        surround: 'arch',
        rows: { "0": { style: 'shop', w: 2.8, bay: 4.2 }, "2": { head: 'flat', h: 0.45, w: 1.2, surround: 'flat' } }
      },
      faces: { "0": 'blank', "1": 'blank', "2": 'blank', "3": 'blank', "7": 'blank' },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [1.75,5,30.5,38,0] },
      y: 13.42,
      h: 5.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [1.75,-30,30.5,32,0] },
      y: 13.44,
      h: 15.5,
      floors: 1,
      face: 'blank',
      faces: { "2": { style: 'slits', bay: 6, w: 1, h: 0.14 } },
      base: false,
      cornice: 'classical',
      courses: true,
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    { t: 'box', at: [-4.52,4.1,43.97], size: [13,2.4,3.8], color: '33281f', deg: 12.5 },
    { t: 'box', at: [-4.53,3.95,44.02], size: [13.3,0.15,3.9], color: 'e4bc52', deg: 12.5 },
    { t: 'box', at: [-4.53,6.5,44.02], size: [13.3,0.18,3.9], color: 'e4bc52', deg: 12.5 },
    { t: 'box', at: [-4.8,6.7,45.24], size: [8,0.9,0.5], color: '7e1f24', deg: 12.5 },
    { t: 'box', at: [-4.8,7.6,45.24], size: [4.4,0.7,0.45], color: '7e1f24', deg: 12.5 },
    {
      t: 'sign',
      at: [-4.94,45.88],
      deg: 12.5,
      y: 4.5,
      h: 0.75,
      text: 'ORPHEUM THEATRE\nBROADWAY IN MEMPHIS',
      color: 'f6e7b0',
      w: 12
    },
    { t: 'door', at: [-8.44,41.31], deg: 12.5, w: 2.2, h: 3.4, lights: [2,3], color: '33281f' },
    { t: 'door', at: [-5.61,41.94], deg: 12.5, w: 2.2, h: 3.4, lights: [2,3], color: '33281f' },
    { t: 'door', at: [-2.68,42.58], deg: 12.5, w: 2.2, h: 3.4, lights: [2,3], color: '33281f' },
    { t: 'door', at: [0.16,43.21], deg: 12.5, w: 2.2, h: 3.4, lights: [2,3], color: '33281f' },
    { t: 'box', at: [9,8.2,47.68], size: [0.7,17.6,3.4], color: '7e1f24', deg: 12.5 },
    { t: 'box', at: [9,25.8,47.68], size: [0.8,1,2.4], color: 'e4bc52', deg: 12.5 },
    { t: 'box', at: [9,7.6,47.68], size: [0.8,0.6,3.6], color: 'e4bc52', deg: 12.5 },
    {
      t: 'sign',
      at: [8.59,47.59],
      deg: 102.5,
      y: 9.4,
      h: 1.65,
      text: 'O\nR\nP\nH\nE\nU\nM',
      color: 'f0c85a',
      weight: 0.2
    },
    {
      t: 'sign',
      at: [9.41,47.77],
      deg: -77.5,
      y: 9.4,
      h: 1.65,
      text: 'O\nR\nP\nH\nE\nU\nM',
      color: 'f0c85a',
      weight: 0.2
    },
    { t: 'rods', color: '2c2a28', lines: [[[9.52,15,45.34],[8.91,24,48.07],0.18],[[9.52,9,45.34],[8.91,9,48.07],0.18]] }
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
