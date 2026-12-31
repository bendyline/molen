// Samuel Johnson Birthplace Museum: The house on the corner of Breadmarket Street in Lichfield where Samuel Johnson was born in 1709: three plastered storeys whose two upper floors stand forward over the pavement on columns, under a steep hipped roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'samuel_johnson_birthplace_museum',
  title: 'Samuel Johnson Birthplace Museum',
  anchor: [-1.82799373,52.68347305],
  heading: 45,
  description: 'The house on the corner of Breadmarket Street in Lichfield where Samuel Johnson was born in 1709: three plastered storeys whose two upper floors stand forward over the pavement on columns, under a steep hipped roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'eee8da', trim: 'd9cfba', roof: '6e5145', base: '9c9384', glass: '34404a', door: '3c2f28', wall2: 'eee8da' },
  mat: { wall: 'stucco', roof: 'tile_flat', trim: 'stone_sandstone', wall2: 'stucco' },
  masses: [
    {
      of: { ring: [[-4.24,-2.7],[5.2,-1.57],[4.6,4.7],[-4.37,3.65]] },
      h: 3.5,
      floors: 1,
      face: { style: 'georgian', bay: 2.5, w: 1.25, h: 0.52, sillAt: 0.28, lights: [4,4], surround: 'flat' },
      faces: { "0": 'blank', "1": 'blank' },
      base: { h: 0.6 }
    },
    {
      of: { ring: [[-4.34,-4.2],[5.3,-3.05],[4.6,4.75],[-4.37,3.7]] },
      y: 3.5,
      h: 6.3,
      floors: [3.15,3.15],
      face: { style: 'georgian', n: 4, bay: 99, w: 1.2, h: 0.62, lights: [4,5], surround: 'flat', sill: true },
      faces: {
        "0": 'blank',
        "1": 'blank',
        "3": { style: 'georgian', n: 3, bay: 99, w: 1.2, h: 0.62, lights: [4,5], surround: 'flat' }
      },
      base: false,
      quoins: 'd9cfba',
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.9,
      dentils: 0.7,
      roof: { type: 'hip', pitch: 47, over: 0.35 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'trim', at: [[-3.95,-0.4,-3.8,0.78,1.2,0.78,6.8]] },
    { t: 'column', at: [-3.95,-3.8], y: 0.8, h: 2.7, r: 0.27, order: 'doric', color: 'd9cfba' },
    { t: 'boxes', slot: 'trim', at: [[0.55,-0.4,-3.27,0.78,1.2,0.78,6.8]] },
    { t: 'column', at: [0.55,-3.27], y: 0.8, h: 2.7, r: 0.27, order: 'doric', color: 'd9cfba' },
    { t: 'boxes', slot: 'trim', at: [[4.85,-0.4,-2.76,0.78,1.2,0.78,6.8]] },
    { t: 'column', at: [4.85,-2.76], y: 0.8, h: 2.7, r: 0.27, order: 'doric', color: 'd9cfba' },
    { t: 'door', mass: 0, edge: 2, x: 7.9, w: 1.05, h: 2.3, steps: 2, surround: 'flat' },
    { t: 'chimneys', at: [[-2.4,0.6,15.6,1,1.5,6.8],[3.2,2.4,15.3,1.5,0.9,6.8]], color: '8d5a48', pots: 3 }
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
