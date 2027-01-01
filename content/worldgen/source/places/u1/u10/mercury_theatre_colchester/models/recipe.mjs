// Mercury Theatre, Colchester: The Mercury Theatre beside Jumbo water tower: a brick ground floor with a long glazed upper storey, a slate-hung stepped roof and fly tower behind, and the winged Mercury figure on the corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mercury_theatre_colchester',
  title: 'Mercury Theatre, Colchester',
  anchor: [0.8945066,51.889217],
  heading: 176.82,
  description: 'The Mercury Theatre beside Jumbo water tower: a brick ground floor with a long glazed upper storey, a slate-hung stepped roof and fly tower behind, and the winged Mercury figure on the corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[18.06,40.98],[17.14,21.17],[19.05,19.99],[18.87,-13.42],[20.53,-13.33],[20.56,-20.53],[19.27,-20.6],[19.21,-32.6],[20.5,-32.53],[20.33,-36.23],[19.59,-36.27],[19.53,-38.49],[17.31,-38.43],[17.27,-41.02],[4.91,-41.15],[5.02,-36.53],[-2.54,-36.4],[-2.43,-21.81],[-20.35,-21.69],[-20.29,23.71],[-1.82,33.41],[0.3,31.87],[16.76,41.27]]
    }
  ],
  parts: []
};

const design = {
  front: 18,
  tone: { wall: 'a3654c', wall2: '6d7076', trim: 'c4c7c8', roof: '76777a', base: '7a6a60', glass: '34464e', door: '23282c' },
  mat: { wall: 'brick', wall2: 'slate', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 4.2,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 1.8, h: 0.5 },
      faces: { "18": 'shop' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    { of: 'plan', grow: 0.6, y: 4.2, h: 0.9, color: 'a7abac', face: 'blank', cornice: 'none', roof: { type: 'flat' } },
    {
      of: 'plan',
      grow: 0.3,
      y: 5.1,
      h: 4,
      floors: 1,
      face: { style: 'modern', bay: 4.5, w: 1.4, h: 0.45 },
      faces: {
        "17": { style: 'curtain', bay: 1.5, frame: 'd3d6d6', glass: '3a5058' },
        "18": { style: 'curtain', bay: 1.5, frame: 'd3d6d6', glass: '3a5058' },
        "19": { style: 'curtain', bay: 1.5, frame: 'd3d6d6', glass: '3a5058' }
      },
      cornice: 'band',
      corniceColor: 'a7abac',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-1,2,29,32,0] },
      y: 9.1,
      h: 0.4,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'mansard', lower: 3, lowerRise: 4.6, deck: true }
    },
    {
      of: { rect: [1,-2,17,19,0] },
      y: 13.7,
      h: 3.4,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'mansard', lower: 1.6, lowerRise: 2, deck: true }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 18, w: 3.6, h: 3, color: '23282c' },
    { t: 'canopy', mass: 0, edge: 18, w: 16, depth: 2, y: 3.4, thick: 0.4, color: '5a5f62' },
    { t: 'box', at: [-21.4,4.3,2], size: [0.15,0.7,7], color: '33383c', deg: 0 },
    { t: 'box', at: [-21.5,4.45,2], size: [0.1,0.4,5.6], color: 'e8e8e4', deg: 0 },
    {
      t: 'rods',
      color: '3f5248',
      lines: [
        [[-21.2,0,-21],[-21.2,11.4,-21],0.16],
        [[-21.2,11.4,-21],[-21.2,12.4,-20.7],0.14],
        [[-21.2,12.4,-20.7],[-21.2,13.4,-21],0.24],
        [[-21.2,12.4,-20.7],[-21.2,11.8,-19.8],0.11],
        [[-21.2,13.2,-21],[-21.2,14.4,-21.6],0.09],
        [[-21.2,13.2,-21],[-21.2,12.8,-20],0.09],
        [[-21.2,13.7,-21],[-21.2,14.1,-20.9],0.2]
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
