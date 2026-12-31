// A. P. Hill Boyhood Home: The Hill family’s Italianate house at Main and Davis Streets in Culpeper: a three-storey ochre block over a grey painted ground floor with arched windows, a deep bracketed cornice, tall chimney stacks and a small roof cupola.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'a_p_hill_boyhood_home',
  title: 'A. P. Hill Boyhood Home',
  anchor: [-77.99646191,38.47325032],
  heading: 16.189,
  description: 'The Hill family’s Italianate house at Main and Davis Streets in Culpeper: a three-storey ochre block over a grey painted ground floor with arched windows, a deep bracketed cornice, tall chimney stacks and a small roof cupola.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[16.74,8.49],[16.52,-4.83],[14.55,-7.42],[-16.28,-7.97],[-16.33,8.6]]}], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'c9ab76', trim: 'e2dccb', roof: '6f6c66', base: '9c968c', glass: '303a40', door: '4a3a30' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      color: '9c968c',
      face: { style: 'arched', bay: 4.6, w: 2, h: 0.68, surround: 'arch', trim: 'b4aea2', frame: '4a4640', lights: [3,3] },
      faces: { "4": 'blank' },
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      corniceColor: 'e2dccb',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.08,
      y: 4.6,
      h: 7.8,
      floors: 2,
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.15,
        h: 0.62,
        lights: [2,2],
        surround: 'lintel',
        trim: 'e2dccb',
        frame: '5a5248'
      },
      faces: { "4": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.08,
      y: 12.4,
      h: 0.8,
      color: 'e2dccb',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 2.6,
      corniceColor: 'e2dccb',
      dentils: true,
      roof: { type: 'hip', pitch: 8, over: 0.3 }
    },
    {
      of: { rect: [-0.5,0.2,4.4,4.4,0] },
      y: 13.4,
      h: 2.4,
      color: 'e2dccb',
      face: { style: 'arched', bay: 1.3, w: 0.75, h: 0.65, edge: 0.2 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, over: 0.6 }
    }
  ],
  parts: [
    {
      t: 'chimneys',
      at: [[-12,-7,17,1.6,0.9,0],[-5,-7,16.6,1.4,0.8,0],[6,-6.8,16.6,1.4,0.8,0],[13,-6,17,1.6,0.9,0],[-12,7.4,16.4,1.4,0.8,0]],
      pots: false
    },
    { t: 'door', mass: 0, edge: 2, u: 0.5, w: 1.6, h: 3 }
  ],
  stack: false,
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
