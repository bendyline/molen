// Mabee-Gerrer Museum of Art: The art museum of St. Gregory's in Shawnee, Oklahoma: a low building of buff concrete behind planted earth banks, with a sloping wall beside the entrance and a hipped metal roof that carries a square lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mabee_gerrer_museum_of_art',
  title: 'Mabee-Gerrer Museum of Art',
  anchor: [-96.955082,35.3660728],
  heading: 0,
  description: 'The art museum of St. Gregory\'s in Shawnee, Oklahoma: a low building of buff concrete behind planted earth banks, with a sloping wall beside the entrance and a hipped metal roof that carries a square lantern.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-30.8,1.83],[-26.66,1.83],[-26.66,17.17],[30.8,17.17],[30.8,-17.16],[-14.73,-17.16],[-14.73,-12.05],[-24.22,-12.05],[-24.22,-10.34],[-30.8,-10.34]]
    }
  ],
  parts: [],
  ground: {
    x: -34.9,
    z: -28,
    step: 6,
    nx: 14,
    h: [-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,0,0,0,0,-0.1,-0.2,-0.3,-0.5,-0.3,-0.2,-0.2,-0.2,-0.1,0,0.1,0.1,0.1,0.1,0,-0.1,-0.3,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.1,0.2,0.2,0.2,0.1,-0.1,-0.3,-0.6,-0.8,-0.7,-0.6,-0.4,-0.3,-0.1,0.1,0.2,0.2,0.3,0.1,-0.1,-0.3,-0.7,-1.1,-1,-0.8,-0.6,-0.4,-0.1,0.1,0.2,0.3,0.3,0.1,-0.1,-0.3,-0.7,-1.4,-1.2,-1,-0.7,-0.4,-0.2,0,0.2,0.2,0.3,0.1,-0.1,-0.3,-0.7,-1.6,-1.4,-1.1,-0.8,-0.5,-0.3,0,0.1,0.2,0.2,0.1,-0.1,-0.4,-0.7,-1.8,-1.6,-1.3,-0.9,-0.6,-0.3,-0.1,0,0.1,0.2,0,-0.2,-0.4,-0.8,-1.9,-1.7,-1.3,-1,-0.6,-0.4,-0.3,-0.1,-0.1,-0.1,-0.2,-0.4,-0.6,-0.9,-2.1,-1.7,-1.4,-1,-0.7,-0.5,-0.4,-0.3,-0.3,-0.3,-0.5,-0.6,-0.8,-1.1]
  }
};

const design = {
  front: 4,
  tone: {
    wall: 'c0ab8c',
    trim: 'b39c7c',
    roof: 'a89f90',
    roof2: '54603a',
    base: 'a18c6e',
    glass: '30383c',
    door: 'a08f74',
    metal: '4b3a2e'
  },
  mat: {
    wall: 'concrete_panel',
    trim: 'concrete_plain',
    roof: 'metal_standing_seam',
    roof2: 'gravel',
    base: 'concrete_plain'
  },
  masses: [
    {
      of: 'plan',
      h: 4.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: 'b39c7c' }
    },
    {
      of: { rect: [18,-2,20,22,0] },
      y: 4.8,
      h: 0.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'hip', pitch: 23, over: 0.4, top: 3.1, color: '6f5c4c' }
    },
    {
      of: { rect: [18,-2,6.600000000000001,6.6,0] },
      y: 6.6,
      h: 4.3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, coping: '5a4a3c' }
    },
    {
      of: { rect: [-7.05,-17.2,15.299999999999999,1.6000000000000014,0] },
      h: 5.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof2',
      color: '54603a',
      faces: [
        [[0.3,3.7,-18.2],[-14.7,4.1,-18.2],[-17.5,-1,-24],[0.3,-1,-23.4]],
        [[0.3,3.7,-18.2],[0.3,-1,-23.4],[0.3,-1,-18.2]],
        [[-14.7,4.1,-18.2],[-14.7,-1,-18.2],[-17.5,-1,-24]],
        [[30.8,2.6,-17.4],[9.6,2.9,-17.4],[9.6,-1,-22.5],[35,-1,-22.5]],
        [[30.95,2.6,-17.4],[35,-1,-22.5],[35,-1,17],[30.95,2.6,13]],
        [[9.6,2.9,-17.4],[9.6,-1,-17.4],[9.6,-1,-22.5]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'c0a988',
      faces: [
        [[5.2,-1,-18.4],[5.2,4.9,-18.4],[13.4,0.5,-20.6],[13.4,-1,-20.6]],
        [[5.2,-1,-17.9],[5.2,4.9,-17.9],[13.4,0.5,-20.1],[13.4,-1,-20.1]],
        [[5.2,4.9,-18.4],[5.2,4.9,-17.9],[13.4,0.5,-20.1],[13.4,0.5,-20.6]],
        [[13.4,0.5,-20.6],[13.4,0.5,-20.1],[13.4,-1,-20.1],[13.4,-1,-20.6]],
        [[5.2,-1,-18.4],[5.2,4.9,-18.4],[5.2,4.9,-17.2],[5.2,-1,-17.2]]
      ]
    },
    { t: 'door', edge: 4, x: 27.8, w: 2.2, h: 3, surround: 'flat', trim: 'b39c7c', color: 'a08f74', lights: [2,1] },
    { t: 'relief', edge: 4, x: 27.9, w: 4.2, y: 3.6, h: 1.8, d: 1.2, slot: 'wall', color: 'b7a080' },
    { t: 'relief', mass: 3, edge: 2, x: 2.2, w: 0.38, y: 4.5, h: 0.56, d: 0.07, color: '5a4230' },
    { t: 'relief', mass: 3, edge: 2, x: 2.72, w: 0.34, y: 4.5, h: 0.56, d: 0.07, color: '5a4230' },
    { t: 'relief', mass: 3, edge: 2, x: 3.24, w: 0.36, y: 4.5, h: 0.56, d: 0.07, color: '5a4230' },
    { t: 'relief', mass: 3, edge: 2, x: 3.7600000000000002, w: 0.3, y: 4.5, h: 0.56, d: 0.07, color: '5a4230' },
    { t: 'relief', mass: 3, edge: 2, x: 4.28, w: 0.3, y: 4.5, h: 0.56, d: 0.07, color: '5a4230' },
    { t: 'relief', mass: 3, edge: 2, x: 4.800000000000001, w: 0.24, y: 4.5, h: 0.56, d: 0.07, color: '5a4230' },
    { t: 'relief', mass: 3, edge: 2, x: 5.32, w: 0.38, y: 4.5, h: 0.56, d: 0.07, color: '5a4230' },
    { t: 'relief', mass: 3, edge: 2, x: 5.84, w: 0.32, y: 4.5, h: 0.56, d: 0.07, color: '5a4230' },
    { t: 'relief', mass: 3, edge: 2, x: 6.36, w: 0.36, y: 4.5, h: 0.56, d: 0.07, color: '5a4230' },
    { t: 'relief', mass: 3, edge: 2, x: 6.88, w: 0.36, y: 4.5, h: 0.56, d: 0.07, color: '5a4230' },
    { t: 'relief', mass: 3, edge: 2, x: 7.4, w: 0.3, y: 4.5, h: 0.56, d: 0.07, color: '5a4230' },
    { t: 'relief', mass: 3, edge: 2, x: 7.920000000000001, w: 0.36, y: 4.5, h: 0.56, d: 0.07, color: '5a4230' },
    { t: 'relief', mass: 3, edge: 2, x: 8.96, w: 0.4, y: 4.5, h: 0.56, d: 0.07, color: '5a4230' },
    { t: 'relief', mass: 3, edge: 2, x: 9.48, w: 0.36, y: 4.5, h: 0.56, d: 0.07, color: '5a4230' },
    { t: 'relief', mass: 3, edge: 2, x: 10, w: 0.34, y: 4.5, h: 0.56, d: 0.07, color: '5a4230' },
    { t: 'relief', mass: 3, edge: 2, x: 10.52, w: 0.3, y: 4.5, h: 0.56, d: 0.07, color: '5a4230' },
    { t: 'relief', mass: 3, edge: 2, x: 11.04, w: 0.36, y: 4.5, h: 0.56, d: 0.07, color: '5a4230' },
    { t: 'relief', mass: 3, edge: 2, x: 11.559999999999999, w: 0.4, y: 4.5, h: 0.56, d: 0.07, color: '5a4230' },
    { t: 'door', edge: 2, x: 12, w: 3.6, h: 3.2, surround: 'none', color: '7f7566', lights: [2,1] },
    { t: 'door', edge: 2, x: 44, w: 1.4, h: 2.4, surround: 'none', color: '7f7566' }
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
