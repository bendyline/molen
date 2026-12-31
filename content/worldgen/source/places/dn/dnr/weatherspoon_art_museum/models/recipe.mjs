// Weatherspoon Art Museum: The Weatherspoon Art Museum: broad windowless red brick volumes parted by a tall glass entrance slot, white round columns, a white angular window bay at one corner and pale lettering high on the brick.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'weatherspoon_art_museum',
  title: 'Weatherspoon Art Museum',
  anchor: [-79.80589018,36.0660735],
  heading: -7.125,
  description: 'The Weatherspoon Art Museum: broad windowless red brick volumes parted by a tall glass entrance slot, white round columns, a white angular window bay at one corner and pale lettering high on the brick.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-10.12,25.31],[-10.04,7.08],[26.7,7.05],[26.61,-25.32],[-11.08,-25.4],[-11.05,-10.08],[-23.93,-10.23],[-25.69,-9.71],[-26.56,-8.61],[-25.83,-6.58],[-23.98,-5.85],[-22.52,-5.91],[-22.54,25.46]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: '8e4a3c', trim: 'd8d6d0', roof: '6a645e', base: '75463a', glass: '48606c', door: '2a3034' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 11.5,
      floors: 2,
      face: 'blank',
      base: false,
      courses: false,
      roof: { type: 'flat', parapet: 0.8, coping: '9c6a58' }
    },
    {
      of: { ring: [[-3,8.4],[3.5,8.4],[3.5,4],[-3,4]] },
      h: 13.2,
      floors: 4,
      y: 0.02,
      face: { style: 'curtain', bay: 1.6 },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-25,27.5],[-19,27.5],[-19,22],[-25,22]] },
      h: 11.8,
      floors: 3,
      y: 0.02,
      color: 'dcdad3',
      face: { style: 'ribbon', h: 0.66 },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-17,-6,5.5,20,0] },
      y: 11.3,
      h: 2.6,
      floors: 1,
      face: 'blank',
      color: 'a86a56',
      base: false,
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'column', at: [-12,8.2], h: 4.2, r: 0.35, order: 'square' },
    { t: 'column', at: [-6,8.2], h: 4.2, r: 0.35, order: 'square' },
    { t: 'column', at: [6,8.2], h: 4.2, r: 0.35, order: 'square' },
    { t: 'column', at: [12,8.2], h: 4.2, r: 0.35, order: 'square' },
    { t: 'box', at: [0,4.2,8.3], size: [26,0.4,2], color: '8e4a3c' },
    { t: 'box', at: [15,9,7.2], size: [13,0.7,0.12], color: 'd8d6d0', near: 1 },
    { t: 'door', mass: 1, edge: 0, w: 2.6, h: 3 },
    { t: 'wall', path: [[-9,17],[-3,17]], thick: 0.6, h: 3.6, color: '8e4a3c' },
    { t: 'wall', path: [[5,15],[24,15]], thick: 0.6, h: 3.6, color: '8e4a3c' },
    { t: 'column', at: [-4.5,16], h: 5.5, r: 0.3 },
    { t: 'column', at: [6,16], h: 5.5, r: 0.3 }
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
