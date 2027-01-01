// Nordnorsk Kunstmuseum: Nordnorsk Kunstmuseum in Tromsø, a former post and telegraph building: pale yellow plaster over a gray stone ground floor, chamfered corners, a dark mansard with dormers, a small roof lantern and a red banner on the side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nordnorsk_kunstmuseum',
  title: 'Nordnorsk Kunstmuseum',
  anchor: [18.95944121,69.64836513],
  heading: 12.995,
  description: 'Nordnorsk Kunstmuseum in Tromsø, a former post and telegraph building: pale yellow plaster over a gray stone ground floor, chamfered corners, a dark mansard with dormers, a small roof lantern and a red banner on the side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-15.33,7.47],[-13.03,10.03],[13.31,10.56],[15.82,8.06],[13.78,-10.45],[13.36,-10.45],[13.53,-9.74],[3.6,-9.37],[-15.52,-9.54]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'd2bc88', trim: 'b9b5aa', roof: '464b52', base: '8f908c', glass: '344048', door: '4a3a30' },
  mat: { wall: 'stucco', wall2: 'stone_granite', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 4,
      floors: 1,
      slot: 'wall2',
      color: '96978f',
      face: { style: 'arched', bay: 3.1, w: 1.5, h: 0.62, frame: 'ddd9cc' },
      base: { h: 0.6, out: 0.1 },
      cornice: 'band',
      corniceColor: 'b9b5aa',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 4,
      h: 6.8,
      floors: 2,
      face: { style: 'georgian', bay: 3.1, w: 1.35, h: 0.66, lights: [2,3], surround: 'lintel', frame: 'ece9df' },
      base: false,
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      pilasters: { bay: 6.2, w: 0.5, d: 0.14, color: 'b9b5aa' },
      roof: { type: 'mansard', lower: 1.7, lowerRise: 3.1, upper: 16, over: 0.3 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 1, edges: [1,3,8], bay: 3.1, w: 1.2, h: 1.3, in: 0.5, roof: 'gable' },
    { t: 'portal', mass: 0, edge: 1, u: 0.74, w: 3.2, h: 3.4, d: 0.5, rise: 0.9, doorW: 1.8, doorH: 2.8 },
    {
      t: 'turned',
      at: [0,0.4],
      layers: [[14,1.3],[16.2,1.3],[16.5,1.6],[17.4,0.9],[18,0.25],[18.8,0.1]],
      color: '50555c'
    },
    { t: 'relief', mass: 1, edge: 3, u: 0.42, w: 2.3, y: 0.6, h: 6, d: 0.3, color: 'b5343c' },
    { t: 'relief', mass: 1, edge: 3, u: 0.42, w: 1.2, y: 1.6, h: 1.2, d: 0.36, color: 'e8e4da' }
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
