// Chichu Art Museum: Chichu Art Museum: Tadao Ando built it into the hill, so only cut-out shapes show: concrete rims round a square and a triangular court, the slit of the ramp between them, the skylights of the rooms, and the concrete frame of the café that looks out to the sea. The planted hill itself is the live terrain.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chichu_art_museum',
  title: 'Chichu Art Museum',
  anchor: [133.98474188,34.44773834],
  heading: -62.176,
  description: 'Chichu Art Museum: Tadao Ando built it into the hill, so only cut-out shapes show: concrete rims round a square and a triangular court, the slit of the ramp between them, the skylights of the rooms, and the concrete frame of the café that looks out to the sea. The planted hill itself is the live terrain.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -55.4,
    z: -61.3,
    step: 7,
    nx: 24,
    h: [-13.9,-13.7,-13.4,-12.7,-11.6,-10.4,-8.9,-7.6,-6.6,-5.6,-4.6,-3.2,-2,-1.2,-0.5,0,0.6,1.4,2.2,3,3.7,4.2,4.5,4.6,-12.6,-12,-11.6,-11.1,-9.9,-8.7,-7.7,-6.7,-5.7,-4.7,-3.7,-2.8,-1.8,-1,-0.4,0.2,0.9,1.7,2.7,3.6,4.3,5,5.2,5.2,-11.3,-10.3,-9.8,-9.3,-8.5,-7.5,-6.7,-5.7,-4.8,-4,-3.1,-2.3,-1.5,-0.7,-0.2,0.4,1,1.9,3.1,4.2,4.9,5.7,6,6.2,-10.4,-9,-8.2,-7.7,-7.1,-6.2,-5.5,-4.7,-3.9,-3.3,-2.5,-1.7,-1,-0.4,0,0.6,1.3,2.3,3.4,4.6,5.5,6.4,7.3,7.6,-9.6,-8.2,-6.8,-6.3,-5.6,-4.9,-4.3,-3.7,-3,-2.4,-1.7,-0.9,-0.3,0.1,0.5,1,1.9,2.7,3.8,5.1,6.5,7.5,8.4,9,-8.8,-7.4,-6,-5.2,-4.6,-3.8,-3.1,-2.5,-1.9,-1.3,-0.7,0,0.5,0.9,1.3,1.7,2.4,3.4,4.5,5.9,7.3,8.5,9.5,10.3,-8.3,-6.8,-5.6,-4.5,-3.7,-2.8,-2.1,-1.5,-0.8,-0.1,0.4,0.8,1.2,1.7,2.1,2.6,3.3,4.3,5.3,6.6,8.2,9.8,10.7,11.6,-8.1,-6.5,-5.3,-4.1,-3.2,-2.4,-1.4,-0.7,0.1,0.6,1,1.6,2,2.5,3.1,3.8,4.4,5.3,6.4,7.7,9.3,11,12.1,12.8,-7.9,-6.3,-5.2,-4.2,-3.1,-2.1,-1.1,-0.4,0.2,0.9,1.5,2.1,2.6,3.3,4.2,5,5.5,6.3,7.5,8.9,10.5,12,13.3,13.9,-8.2,-7,-5.7,-4.6,-3.3,-2.4,-1.7,-0.7,0,0.9,1.5,2.1,2.8,3.7,4.8,5.7,6.3,7.2,8.5,9.9,11.4,12.7,14.1,15.1,-9.2,-8,-6.5,-5.4,-4.5,-3.4,-2.4,-1.4,-0.5,0.2,1.2,1.9,2.8,3.6,4.5,5.6,6.6,7.8,9.1,10.5,12,13.5,14.8,16.2,-10.5,-9.1,-7.9,-6.9,-5.8,-4.6,-3.4,-2.4,-1.5,-0.6,0.5,1.4,2.1,3.1,4.1,5.4,6.7,7.9,9.3,10.8,12.4,13.9,15.3,16.9,-11.7,-10.3,-9.2,-8.3,-7.2,-5.9,-4.5,-3.5,-2.5,-1.7,-0.7,0.4,1.3,2.4,3.6,4.9,6.4,7.9,9.4,10.8,12.3,14,15.7,17.3,-12.9,-11.6,-10.5,-9.5,-8.4,-7.1,-5.8,-4.7,-3.9,-3.1,-2.1,-0.9,0.6,1.8,3,4.3,6,7.7,9.1,10.5,12,13.9,15.9,17.5,-14.2,-13,-11.9,-10.9,-9.7,-8.5,-7.4,-6.2,-5.3,-4.5,-3.5,-2,-0.3,1.1,2.3,3.8,5.6,7.4,8.9,10.3,11.9,13.9,15.9,17.7,-15.4,-14.3,-13.3,-12.4,-11.3,-10.1,-9,-7.8,-6.7,-5.8,-4.7,-3.2,-1.4,0.3,1.7,3.3,5.1,6.9,8.7,10.2,11.9,13.8,15.9,17.9,-16.6,-15.6,-14.8,-14,-12.9,-11.7,-10.7,-9.6,-8.3,-7.2,-6,-4.6,-2.8,-1,0.7,2.5,4.2,6,8,10,11.8,13.8,15.8,17.8]
  }
};

const design = {
  front: 0,
  tone: { wall: 'b4b1a9', trim: 'c1beb6', roof: 'aaa79f', base: 'a19e96', glass: '7d8f96', door: '3f4548', wall2: '8a8880' },
  mat: {
    wall: 'concrete_plain',
    trim: 'concrete_plain',
    roof: 'concrete_plain',
    base: 'concrete_plain',
    wall2: 'concrete_panel'
  },
  masses: [
    {
      of: {
        ring: [[33.7,-14.61],[47.39,-11.7],[50.3,-25.39],[36.61,-28.3]],
        holes: [[[34.41,-15.07],[46.93,-12.41],[49.59,-24.93],[37.07,-27.59]]]
      },
      h: 3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[7.48,-0.28],[-1.11,23.32],[23.63,18.96]], holes: [[[7.69,0.9],[-0.19,22.55],[22.5,18.55]]] },
      h: 3.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[-28.48,-8.5],[-20.5,-3.52],[-15.52,-11.5],[-23.5,-16.48]],
        holes: [[[-27.52,-8.72],[-20.72,-4.48],[-16.48,-11.28],[-23.28,-15.52]]]
      },
      h: 2.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[33.66,-11.29],[17.66,9.2],[20.34,11.29],[36.34,-9.2]],
        holes: [[[33.74,-10.66],[18.29,9.12],[20.26,10.66],[35.71,-9.12]]]
      },
      h: 2.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[34.41,-15.07],[46.93,-12.41],[49.59,-24.93],[37.07,-27.59]] },
      h: 1.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      slot: 'wall2',
      color: '5f7046',
      roof: { type: 'flat', color: '5f7046', slot: 'roof2' }
    },
    {
      of: { ring: [[7.69,0.9],[-0.19,22.55],[22.5,18.55]] },
      h: 1.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      slot: 'wall2',
      color: '8f8d86',
      roof: { type: 'flat', color: '8f8d86', slot: 'roof2' }
    },
    {
      of: { ring: [[-27.52,-8.72],[-20.72,-4.48],[-16.48,-11.28],[-23.28,-15.52]] },
      h: 1.9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      slot: 'wall2',
      color: 'b9c7cf',
      roof: { type: 'flat', color: 'b9c7cf', slot: 'roof2' }
    },
    {
      of: { ring: [[33.74,-10.66],[18.29,9.12],[20.26,10.66],[35.71,-9.12]] },
      h: 1,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      slot: 'wall2',
      color: '77756e',
      roof: { type: 'flat', color: '77756e', slot: 'roof2' }
    },
    {
      of: { rect: [-2,-18,13,13,12] },
      h: 1.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', rise: 1.6, top: 1, over: 0, color: '7d8f96', slot: 'glass' }
    },
    {
      of: { rect: [-38,12,24,10.5,-14] },
      h: 2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-31.5,31,13,11,118] },
      h: 7.6,
      floors: 2,
      face: 'blank',
      faces: { "0": { ribbon: true, h: 0.8, sillAt: 0.06, mullion: 2.8, surround: 'none' } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [58,-26,16,9,0] },
      h: 3.6,
      floors: 1,
      face: 'blank',
      faces: { "2": { ribbon: true, h: 0.7, sillAt: 0.05, mullion: 2, surround: 'none' } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'glass', color: '7d8f96', at: [[-38,2.02,12,20,0.25,1.6,-14]] },
    { t: 'boxes', slot: 'wall', at: [[-29.67,0,24.16,0.6,8,14,118]] },
    { t: 'boxes', slot: 'wall', at: [[-36.15,0,36.34,0.6,8,14,118]] },
    {
      t: 'boxes',
      slot: 'wall',
      at: [[-32.91,7.65,30.25,14.4,0.5,14,118],[-37.33,3.7,27.9,13.2,0.5,2.6,118],[-37.33,0,27.9,13.2,0.35,5,118]]
    },
    { t: 'wall', path: [[66,-33],[82,-41],[100,-47.5]], h: 1.8, thick: 0.45 },
    { t: 'wall', path: [[66,-39],[80,-46.4]], h: 2.8, thick: 0.45 },
    { t: 'wall', path: [[98,-53],[86,-56.5],[76,-57]], h: 2.4, thick: 0.5 },
    {
      near: 2,
      t: 'boxes',
      slot: 'door',
      color: '55534e',
      at: [[94,1.5,-54.75,0.5,0.5,0.06,16],[92.5,1.5,-55.19,0.5,0.5,0.06,16],[91,1.5,-55.63,0.5,0.5,0.06,16],[89.5,1.5,-56.07,0.5,0.5,0.06,16],[88,1.5,-56.51,0.5,0.5,0.06,16],[86.5,1.5,-56.95,0.5,0.5,0.06,16],[85,1.5,-57.39,0.5,0.5,0.06,16]]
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
