// Mississippi Armed Forces Museum: The Mississippi Armed Forces Museum at Camp Shelby: a low white building with a flat roof band, a glazed entrance tower in a white frame, dark window awnings, a lettered sign wall and a flag pole with steps and ramps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mississippi_armed_forces_museum',
  title: 'Mississippi Armed Forces Museum',
  anchor: [-89.22379564,31.19826543],
  heading: 32.471,
  description: 'The Mississippi Armed Forces Museum at Camp Shelby: a low white building with a flat roof band, a glazed entrance tower in a white frame, dark window awnings, a lettered sign wall and a flag pole with steps and ramps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-26.15,2.66],[-22.23,15],[-18.66,13.94],[-13.84,13.9],[-9.58,3.01],[-6.97,3.77],[-7.58,5.68],[-0.03,14.2],[13.07,14.33],[14.71,13.58],[19.57,25.03],[34.66,18.76],[35.42,12.83],[32.93,6.54],[37.65,4.44],[36.71,2.02],[31.85,3.9],[30.63,1.03],[34.93,-0.79],[34.6,-1.79],[35.81,-2.26],[38.26,-24.1],[33.95,-24.69],[25.6,-12.11],[24.47,-15.32],[21.16,-19.57],[16.05,-22.37],[-3.42,-19.67],[-18.9,-21.64],[-25.83,-25.39],[-33.2,-18.89],[-33.52,-14.15],[-38.14,-10]]
    }
  ],
  parts: []
};

const design = {
  front: 20,
  tone: { wall: 'e6e3da', trim: 'f4f2ec', roof: '8f8d86', base: 'b4aea0', glass: '2c3a46' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: 1,
      face: 'blank',
      base: { h: 0.8 },
      cornice: 'band',
      corniceScale: 1.8,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [35.4,3.2,6,7.6,0] },
      h: 9.2,
      floors: 1,
      face: { style: 'curtain', bay: 1.5, glass: '2c3a46', frame: 'f4f2ec' },
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [29,14.4,13,10,0] },
      h: 8,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.03
    }
  ],
  parts: [
    { t: 'box', at: [39,9.2,3.2], size: [0.5,0.55,9], color: 'f4f2ec', deg: 0 },
    { t: 'box', at: [39,0,-1], size: [0.5,9.2,0.5], color: 'f4f2ec', deg: 0 },
    { t: 'box', at: [39,0,7.4], size: [0.5,9.2,0.5], color: 'f4f2ec', deg: 0 },
    { t: 'box', at: [35.6,3.9,14.2], size: [0.1,0.5,6.4], deg: 0, slot: 'glass' },
    { t: 'box', at: [35.6,3,14.2], size: [0.1,0.5,7.4], deg: 0, slot: 'glass' },
    { t: 'box', at: [35.6,2.2,14.2], size: [0.1,0.4,5], deg: 0, slot: 'glass' },
    { t: 'box', at: [35.6,4.9,14.2], size: [0.1,1.2,1.2], deg: 0, slot: 'glass' },
    { t: 'relief', edge: 20, u: 0.1111111111111111, w: 2.2, y: 1.6, h: 1.8, d: 0.06, slot: 'glass' },
    { t: 'canopy', edge: 20, u: 0.1111111111111111, w: 2.8, depth: 1, y: 3.5, thick: 0.6, color: '33373c' },
    { t: 'relief', edge: 20, u: 0.2962962962962963, w: 2.2, y: 1.6, h: 1.8, d: 0.06, slot: 'glass' },
    { t: 'canopy', edge: 20, u: 0.2962962962962963, w: 2.8, depth: 1, y: 3.5, thick: 0.6, color: '33373c' },
    { t: 'relief', edge: 20, u: 0.48148148148148145, w: 2.2, y: 1.6, h: 1.8, d: 0.06, slot: 'glass' },
    { t: 'canopy', edge: 20, u: 0.48148148148148145, w: 2.8, depth: 1, y: 3.5, thick: 0.6, color: '33373c' },
    { t: 'relief', edge: 20, u: 0.6666666666666666, w: 2.2, y: 1.6, h: 1.8, d: 0.06, slot: 'glass' },
    { t: 'canopy', edge: 20, u: 0.6666666666666666, w: 2.8, depth: 1, y: 3.5, thick: 0.6, color: '33373c' },
    { t: 'relief', edge: 20, u: 0.8518518518518517, w: 2.2, y: 1.6, h: 1.8, d: 0.06, slot: 'glass' },
    { t: 'canopy', edge: 20, u: 0.8518518518518517, w: 2.8, depth: 1, y: 3.5, thick: 0.6, color: '33373c' },
    { t: 'steps', edge: 20, u: 0.02, n: 5, w: 3.6, h: 0.8, out: 2.4 },
    { t: 'flag', at: [52,-6], h: 17 },
    {
      t: 'rods',
      color: 'eceae4',
      lines: [
        [[44,1.1,-22],[44,1.1,-6],0.08],
        [[44,0,-22],[44,1.1,-22],0.06],
        [[44,0,-20],[44,1.1,-20],0.06],
        [[44,0,-18],[44,1.1,-18],0.06],
        [[44,0,-16],[44,1.1,-16],0.06],
        [[44,0,-14],[44,1.1,-14],0.06],
        [[44,0,-12],[44,1.1,-12],0.06],
        [[44,0,-10],[44,1.1,-10],0.06],
        [[44,0,-8],[44,1.1,-8],0.06],
        [[44,0,-6],[44,1.1,-6],0.06]
      ]
    }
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
