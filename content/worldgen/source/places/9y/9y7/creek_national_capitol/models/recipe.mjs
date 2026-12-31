// Creek National Capitol: The Muscogee (Creek) Council House: a two-storey brown sandstone block with tall white windows, a bracketed white cornice, a balcony porch at the middle and a square white cupola with a weathervane.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'creek_national_capitol',
  title: 'Creek National Capitol',
  anchor: [-95.97223359,35.62286739],
  heading: 0,
  description: 'The Muscogee (Creek) Council House: a two-storey brown sandstone block with tall white windows, a bracketed white cornice, a balcony porch at the middle and a square white cupola with a weathervane.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '93805f', roof: '4a4946', trim: 'f0ede4', base: '7f6e54', glass: '39444e', door: 'eeeae0' },
  mat: { wall: 'stone_sandstone', roof: 'shingle_asphalt', trim: 'wood_painted_lap', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0.1,-0.3,24.5,16.5,0.6] },
      h: 9,
      floors: 2,
      face: {
        style: 'classical',
        bay: 2.7,
        w: 1.15,
        h: 0.66,
        lights: [2,4],
        surround: 'lintel',
        frame: 'f2efe8',
        trim: 'c9b998'
      },
      base: { h: 0.7, out: 0.14 },
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'hip', pitch: 22, over: 0.6 }
    },
    {
      of: { rect: [0.8,-9.3,3.6,3.4,0] },
      h: 4,
      floors: 1,
      face: {
        style: 'classical',
        bay: 2.7,
        w: 1.15,
        h: 0.66,
        lights: [2,4],
        surround: 'lintel',
        frame: 'f2efe8',
        trim: 'c9b998'
      },
      roof: { type: 'hip', pitch: 22 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', edge: 0, w: 2, h: 3.2, steps: 2 },
    { t: 'door', edge: 0, y: 4.6, w: 1.7, h: 2.9 },
    { t: 'portico', edge: 0, w: 4.6, depth: 2.2, h: 3.9, n: 4, r: 0.13, order: 'square', ped: 0 },
    {
      t: 'tower',
      at: [0,-0.3],
      w: 3.8,
      y: 11,
      h: 4.2,
      stages: [1],
      belfry: { n: 2, w: 0.9, h: 0.6 },
      top: 'none',
      color: 'f0ede4',
      slot: 'trim'
    },
    { t: 'turned', at: [0,-0.3], slot: 'roof', n: 4, layers: [[15.1,3.1],[15.5,3.1],[16.6,0.3]] },
    { t: 'finial', at: [0,16.4,-0.3], h: 2.2, style: 'spire' },
    { t: 'chimneys', at: [[-8,-0.3,13.2,0.9,0.9],[8,-0.3,13.2,0.9,0.9]] },
    {
      t: 'rods',
      color: 'f0ede4',
      lines: [
        [[-2.3,3.9,10.05],[-2.3,5,10.05],0.07],
        [[-1.15,3.9,10.05],[-1.15,5,10.05],0.07],
        [[0,3.9,10.05],[0,5,10.05],0.07],
        [[1.15,3.9,10.05],[1.15,5,10.05],0.07],
        [[2.3,3.9,10.05],[2.3,5,10.05],0.07],
        [[-2.3,5,10.05],[2.3,5,10.05],0.08],
        [[-2.3,5,10.05],[-2.3,5,8],0.08],
        [[2.3,5,10.05],[2.3,5,8],0.08]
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
