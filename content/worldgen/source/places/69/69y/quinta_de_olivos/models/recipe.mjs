// Quinta de Olivos: The presidential house of the Quinta de Olivos: a white villa with an octagonal centre rising in two diminishing storeys, a portico of paired columns, one-storey wings and balustrades on every roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'quinta_de_olivos',
  title: 'Quinta de Olivos',
  anchor: [-58.48144029,-34.51505227],
  heading: -2.726,
  description: 'The presidential house of the Quinta de Olivos: a white villa with an octagonal centre rising in two diminishing storeys, a portico of paired columns, one-storey wings and balustrades on every roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-20.81,8.9],[-7.03,9.31],[-6.71,2.67],[0.67,2.77],[0.44,12.62],[15.2,13.08],[15.34,4.96],[19.77,5.17],[19.96,-4.19],[16.77,-4.34],[16.91,-12.46],[2.15,-12.91],[2.06,-5.78],[-6.31,-5.93],[-6.29,-11.59],[-20.3,-12.01]]
    }
  ],
  parts: [],
  ground: {
    x: -25.6,
    z: -17.7,
    step: 6,
    nx: 10,
    h: [-0.3,-0.7,-1,-1.5,-1.9,-2.3,-2.7,-3.1,-3.2,-3.2,0.2,-0.1,-0.3,-0.8,-1.2,-1.7,-2.2,-2.8,-3,-3.1,0.7,0.6,0.4,0,-0.5,-1,-1.7,-2.4,-2.7,-3,1.1,1.1,1,0.6,0.1,-0.5,-1.2,-2,-2.4,-2.8,1.5,1.5,1.3,0.7,0.1,-0.4,-1,-1.6,-2.2,-2.8,1.8,1.8,1.6,0.9,0.2,-0.4,-0.8,-1.2,-2,-2.7,1.9,1.9,1.7,0.9,0.2,-0.3,-0.7,-1,-1.9,-2.7,1.9,1.9,1.6,0.9,0.1,-0.3,-0.7,-1.1,-1.9,-2.7,1.8,1.9,1.6,0.8,0.1,-0.4,-0.7,-1.1,-1.9,-2.7]
  }
};

const design = {
  tone: { wall: 'e8e4d8', trim: 'f3f0e6', roof: 'a8a59c', base: 'bdb8aa', glass: '353c42', door: '4a4038' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: 1,
      face: { style: 'classical', bay: 3.4, w: 1.3, h: 0.62, surround: 'flat' },
      base: { h: 1 },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { circle: [7,1,8,8,22.5] },
      y: 6.2,
      h: 4.2,
      floors: 1,
      face: { style: 'classical', bay: 2.6, w: 1, h: 0.55, surround: 'flat' },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { circle: [7,1,5.4,8,22.5] },
      y: 10.4,
      h: 3,
      floors: 1,
      face: { style: 'classical', bay: 2.6, w: 1, h: 0.55, surround: 'flat' },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', h: 0.9 },
    { t: 'balustrade', mass: 1, edges: 'all', h: 0.9 },
    { t: 'balustrade', mass: 2, edges: 'all', h: 0.8 },
    { t: 'box', at: [7.5,5.5,15.2], size: [14,0.8,4.4], slot: 'trim' },
    { t: 'column', at: [1.2,16.8], h: 5.8, r: 0.27, order: 'ionic' },
    { t: 'column', at: [2,16.8], h: 5.8, r: 0.27, order: 'ionic' },
    { t: 'column', at: [5,16.8], h: 5.8, r: 0.27, order: 'ionic' },
    { t: 'column', at: [5.8,16.8], h: 5.8, r: 0.27, order: 'ionic' },
    { t: 'column', at: [9.2,16.8], h: 5.8, r: 0.27, order: 'ionic' },
    { t: 'column', at: [10,16.8], h: 5.8, r: 0.27, order: 'ionic' },
    { t: 'column', at: [13,16.8], h: 5.8, r: 0.27, order: 'ionic' },
    { t: 'column', at: [13.8,16.8], h: 5.8, r: 0.27, order: 'ionic' },
    { t: 'box', at: [7.5,0,15.4], size: [14.6,0.5,5.2], slot: 'base' },
    { t: 'box', near: 2, at: [1,6.3,17.2], size: [0.22,0.8,0.22], slot: 'trim' },
    { t: 'box', near: 2, at: [2.08,6.3,17.2], size: [0.22,0.8,0.22], slot: 'trim' },
    { t: 'box', near: 2, at: [3.16,6.3,17.2], size: [0.22,0.8,0.22], slot: 'trim' },
    { t: 'box', near: 2, at: [4.24,6.3,17.2], size: [0.22,0.8,0.22], slot: 'trim' },
    { t: 'box', near: 2, at: [5.32,6.3,17.2], size: [0.22,0.8,0.22], slot: 'trim' },
    { t: 'box', near: 2, at: [6.4,6.3,17.2], size: [0.22,0.8,0.22], slot: 'trim' },
    { t: 'box', near: 2, at: [7.48,6.3,17.2], size: [0.22,0.8,0.22], slot: 'trim' },
    { t: 'box', near: 2, at: [8.56,6.3,17.2], size: [0.22,0.8,0.22], slot: 'trim' },
    { t: 'box', near: 2, at: [9.64,6.3,17.2], size: [0.22,0.8,0.22], slot: 'trim' },
    { t: 'box', near: 2, at: [10.72,6.3,17.2], size: [0.22,0.8,0.22], slot: 'trim' },
    { t: 'box', near: 2, at: [11.8,6.3,17.2], size: [0.22,0.8,0.22], slot: 'trim' },
    { t: 'box', near: 2, at: [12.88,6.3,17.2], size: [0.22,0.8,0.22], slot: 'trim' },
    { t: 'box', near: 2, at: [13.96,6.3,17.2], size: [0.22,0.8,0.22], slot: 'trim' },
    { t: 'box', near: 1, at: [7.5,7.1,17.2], size: [14,0.18,0.3], slot: 'trim' },
    { t: 'door', mass: 0, edge: 4, w: 2, h: 3.8, head: 'round' },
    { t: 'steps', mass: 0, edge: 4, n: 4, w: 8, h: 0.5, out: 6 },
    { t: 'statue', at: [7,1], y: 13.6, h: 1.4, pedestal: [1,0.6] }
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
