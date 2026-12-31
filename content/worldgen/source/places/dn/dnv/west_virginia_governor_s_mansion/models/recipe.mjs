// West Virginia Governor's Mansion: The West Virginia Governor's Mansion in Charleston: a Georgian Revival house of red brick with white trim, a two-storey portico of tall white columns, a white-columned side porch with a railed deck and tall brick chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'west_virginia_governor_s_mansion',
  title: 'West Virginia Governor\'s Mansion',
  anchor: [-81.6147708,38.33637462],
  heading: -57.529,
  description: 'The West Virginia Governor\'s Mansion in Charleston: a Georgian Revival house of red brick with white trim, a two-storey portico of tall white columns, a white-columned side porch with a railed deck and tall brick chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '8e4a3c', trim: 'eceae2', roof: '6c6a68', base: 'a39a8a', glass: '333c44', door: '2e3a34' },
  mat: { wall: 'brick', roof: 'slate', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [-9.1,-1.5,26.599999999999998,27.4,0] },
      h: 11,
      floors: [4.2,4,2.7],
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.25,
        h: 0.62,
        surround: 'lintel',
        trim: 'eceae2',
        frame: 'eceae2',
        rows: { "2": { h: 0.55, w: 1.1 } }
      },
      base: { h: 0.8, out: 0.2 },
      courses: [2],
      cornice: 'classical',
      corniceColor: 'eceae2',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: { rect: [9.8,-9.7,12.4,12.6,0] },
      h: 8.6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.25,
        h: 0.62,
        surround: 'lintel',
        trim: 'eceae2',
        frame: 'eceae2',
        rows: { "2": { h: 0.55, w: 1.1 } }
      },
      cornice: 'classical',
      corniceColor: 'eceae2',
      roof: { type: 'hip', pitch: 24 },
      y: 0.02
    },
    {
      of: { rect: [19.9,-9.2,8.999999999999998,12.4,0] },
      h: 5.6,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.25,
        h: 0.62,
        surround: 'lintel',
        trim: 'eceae2',
        frame: 'eceae2',
        rows: { "2": { h: 0.55, w: 1.1 } }
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 3,
      x: 15.2,
      w: 12,
      depth: 4.2,
      h: 8.4,
      n: 4,
      r: 0.48,
      order: 'corinthian',
      ped: 2.4,
      color: 'eceae2',
      y: 0.8
    },
    { t: 'door', mass: 0, edge: 3, x: 15.2, y: 0.8, w: 2, h: 3.2, head: 'round', color: 'eceae2' },
    { t: 'steps', mass: 0, edge: 3, x: 15.2, w: 8, h: 0.8, out: 5 },
    { t: 'box', at: [-15,0,14], size: [13.6,0.6,3.6], color: 'b9b2a4' },
    { t: 'box', at: [-15,4.05,14.05], size: [14,0.55,3.9], color: 'eceae2' },
    { t: 'column', at: [-21.4,15.4], h: 3.5, r: 0.2, order: 'doric', color: 'eceae2' },
    { t: 'column', at: [-17.2,15.4], h: 3.5, r: 0.2, order: 'doric', color: 'eceae2' },
    { t: 'column', at: [-12.8,15.4], h: 3.5, r: 0.2, order: 'doric', color: 'eceae2' },
    { t: 'column', at: [-8.6,15.4], h: 3.5, r: 0.2, order: 'doric', color: 'eceae2' },
    { t: 'wall', path: [[-21.9,12.3],[-21.9,15.85],[-8.1,15.85],[-8.1,12.3]], thick: 0.08, h: 0.02 },
    {
      t: 'rods',
      lines: [
        [[-21.9,4.6,15.9],[-21.9,5.5,15.9],0.06],
        [[-21.407,4.6,15.9],[-21.407,5.5,15.9],0.06],
        [[-20.913999999999998,4.6,15.9],[-20.913999999999998,5.5,15.9],0.06],
        [[-20.421,4.6,15.9],[-20.421,5.5,15.9],0.06],
        [[-19.927999999999997,4.6,15.9],[-19.927999999999997,5.5,15.9],0.06],
        [[-19.435,4.6,15.9],[-19.435,5.5,15.9],0.06],
        [[-18.942,4.6,15.9],[-18.942,5.5,15.9],0.06],
        [[-18.448999999999998,4.6,15.9],[-18.448999999999998,5.5,15.9],0.06],
        [[-17.956,4.6,15.9],[-17.956,5.5,15.9],0.06],
        [[-17.462999999999997,4.6,15.9],[-17.462999999999997,5.5,15.9],0.06],
        [[-16.97,4.6,15.9],[-16.97,5.5,15.9],0.06],
        [[-16.476999999999997,4.6,15.9],[-16.476999999999997,5.5,15.9],0.06],
        [[-15.983999999999998,4.6,15.9],[-15.983999999999998,5.5,15.9],0.06],
        [[-15.491,4.6,15.9],[-15.491,5.5,15.9],0.06],
        [[-14.997999999999998,4.6,15.9],[-14.997999999999998,5.5,15.9],0.06],
        [[-14.504999999999999,4.6,15.9],[-14.504999999999999,5.5,15.9],0.06],
        [[-14.011999999999999,4.6,15.9],[-14.011999999999999,5.5,15.9],0.06],
        [[-13.518999999999998,4.6,15.9],[-13.518999999999998,5.5,15.9],0.06],
        [[-13.025999999999998,4.6,15.9],[-13.025999999999998,5.5,15.9],0.06],
        [[-12.533,4.6,15.9],[-12.533,5.5,15.9],0.06],
        [[-12.04,4.6,15.9],[-12.04,5.5,15.9],0.06],
        [[-11.546999999999999,4.6,15.9],[-11.546999999999999,5.5,15.9],0.06],
        [[-11.053999999999998,4.6,15.9],[-11.053999999999998,5.5,15.9],0.06],
        [[-10.560999999999998,4.6,15.9],[-10.560999999999998,5.5,15.9],0.06],
        [[-10.067999999999998,4.6,15.9],[-10.067999999999998,5.5,15.9],0.06],
        [[-9.575,4.6,15.9],[-9.575,5.5,15.9],0.06],
        [[-9.081999999999999,4.6,15.9],[-9.081999999999999,5.5,15.9],0.06],
        [[-8.588999999999999,4.6,15.9],[-8.588999999999999,5.5,15.9],0.06],
        [[-8.095999999999998,4.6,15.9],[-8.095999999999998,5.5,15.9],0.06],
        [[-21.9,5.5,15.9],[-8.1,5.5,15.9],0.06]
      ],
      color: 'eceae2',
      near: 1
    },
    { t: 'door', at: [-17.88,12.35], deg: 0, y: 0.6, w: 1.6, h: 2.8, color: 'eceae2' },
    { t: 'door', at: [-12.12,12.35], deg: 0, y: 0.6, w: 1.6, h: 2.8, color: 'eceae2' },
    {
      t: 'chimneys',
      at: [[-18,-10,17,1.8,1.2],[-18,7,17,1.8,1.2],[0,-10,16.4,1.8,1.2],[0,7,16.4,1.8,1.2],[13,-9.5,13,1.4,1]]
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
