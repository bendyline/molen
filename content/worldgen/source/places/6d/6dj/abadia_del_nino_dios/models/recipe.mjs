// Abadía del Niño Dios: A large flat-roofed monastery of pale ochre rendered ranges around two courtyards, with plain rows of small rectangular windows in deeper ochre surrounds and water tanks on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'abadia_del_nino_dios',
  title: 'Abadía del Niño Dios',
  anchor: [-60.1746993,-32.5990985],
  heading: 32,
  description: 'A large flat-roofed monastery of pale ochre rendered ranges around two courtyards, with plain rows of small rectangular windows in deeper ochre surrounds and water tanks on the roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[24.16,14],[49.23,13.77],[49.02,-35.93],[-48.57,-35.46],[-48.31,14.8],[1.95,14.54],[2.08,36.11],[24.22,35.93]],
      holes: [
        [[-4.76,-25.17],[-31.75,-23.73],[-30.04,6.06],[-3.06,4.62]],
        [[32.75,4.49],[31.37,-29.06],[14.6,-28.37],[15.82,-1.24],[24.48,-1.62],[24.78,5.02]]
      ]
    }
  ],
  parts: [],
  ground: {
    x: -52.7,
    z: -40,
    step: 6,
    nx: 19,
    h: [-0.1,0.2,0.4,0.4,0.4,0.3,0,-0.3,-0.6,-0.9,-1.2,-1.6,-1.6,-1.6,-1.6,-1.9,-2.2,-2.5,-2.8,-0.2,0.1,0.4,0.4,0.4,0.4,0.2,-0.1,-0.4,-0.7,-1,-1.4,-1.6,-1.6,-1.6,-1.7,-2,-2.3,-2.7,-0.2,0.1,0.3,0.4,0.4,0.4,0.4,0.1,-0.2,-0.5,-0.8,-1.2,-1.5,-1.6,-1.6,-1.6,-1.8,-2.1,-2.5,-0.1,0.2,0.4,0.4,0.4,0.4,0.4,0.3,0,-0.3,-0.6,-1,-1.3,-1.6,-1.6,-1.6,-1.6,-1.9,-2.2,0,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.2,-0.1,-0.4,-0.7,-1.1,-1.4,-1.6,-1.6,-1.6,-1.7,-2,0,0.3,0.4,0.4,0.4,0.4,0.4,0.4,0.3,0,-0.3,-0.5,-0.9,-1.2,-1.5,-1.6,-1.6,-1.6,-1.8,0.1,0.3,0.4,0.5,0.5,0.4,0.4,0.4,0.3,0,-0.3,-0.5,-0.7,-1,-1.3,-1.6,-1.6,-1.6,-1.6,0.2,0.4,0.6,0.8,0.8,0.6,0.4,0.3,0.2,-0.1,-0.4,-0.5,-0.5,-0.8,-1.1,-1.5,-1.6,-1.5,-1.5,0.5,0.7,0.9,1.1,1.2,0.9,0.6,0.3,0.1,-0.3,-0.5,-0.5,-0.5,-0.6,-0.9,-1.2,-1.3,-1.2,-1.3,0.9,1.1,1.3,1.5,1.5,1.1,0.8,0.4,0.1,-0.2,-0.5,-0.5,-0.5,-0.5,-0.7,-0.8,-0.9,-0.8,-1,1.2,1.4,1.5,1.5,1.5,1.3,1,0.5,0,-0.3,-0.5,-0.5,-0.5,-0.5,-0.5,-0.6,-0.6,-0.6,-1,1.5,1.5,1.5,1.5,1.5,1.4,0.9,0.4,-0.1,-0.4,-0.5,-0.5,-0.5,-0.5,-0.5,-0.6,-0.8,-1,-1.2,1.5,1.5,1.5,1.5,1.3,1.1,0.8,0.3,-0.2,-0.5,-0.5,-0.5,-0.5,-0.5,-0.7,-0.9,-1.1,-1.3,-1.5,1.4,1.5,1.4,1.1,0.9,0.7,0.5,0.2,-0.2,-0.4,-0.5,-0.5,-0.6,-0.8,-1,-1.2,-1.4,-1.6,-1.8,1.2,1.2,1,0.8,0.6,0.4,0.3,0,-0.3,-0.5,-0.5,-0.7,-0.9,-1.2,-1.4,-1.6,-1.6,-1.6,-1.9]
  }
};

const design = {
  front: 0,
  tone: { wall: 'dcc690', trim: 'c9a45c', roof: 'a8a49a', base: 'bc9e68', glass: '2f3438', door: '5a4030', wall2: 'dcc690' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 8.4,
      floors: 2,
      face: { style: 'modern', bay: 3.8, w: 1.1, h: 0.52, lights: [2,2], surround: 'flat', trim: 'c9a45c' },
      courtFace: { style: 'modern', bay: 3.8, w: 1.1, h: 0.52, surround: 'flat', trim: 'c9a45c' },
      base: { h: 0.9, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, coping: 'c9a45c' }
    },
    {
      of: { rect: [2.5,-28,9,14,0] },
      y: 9,
      h: 2.8,
      floors: 1,
      face: { style: 'modern', bay: 3, w: 1 },
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 6, w: 2.4, h: 3.6, head: 'round' },
    { t: 'turned', at: [-41,-26], layers: [[9,1.1],[11.2,1.1],[11.5,0.4]], n: 10, color: 'b9b6ae' },
    { t: 'turned', at: [-38.2,-26], layers: [[9,1.1],[11.2,1.1],[11.5,0.4]], n: 10, color: 'b9b6ae' },
    { t: 'front', mass: 0, edge: 6, shape: 'triangle', w: 9, h: 2.6, thick: 0.6 },
    {
      t: 'rods',
      color: '5a4a3a',
      lines: [[[13.1,11.2,36.2],[13.1,13.4,36.2],0.12],[[12.4,12.7,36.2],[13.8,12.7,36.2],0.12]]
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
