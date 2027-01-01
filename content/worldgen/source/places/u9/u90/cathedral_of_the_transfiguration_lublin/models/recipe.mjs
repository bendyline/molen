// Cathedral of the Transfiguration, Lublin: The Orthodox Cathedral of the Transfiguration in Lublin: a cream plastered nave with a green metal roof, baroque gables and arched windows, and a tall square tower capped by a dark bell-shaped dome with a thin spire and cross.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cathedral_of_the_transfiguration_lublin',
  title: 'Cathedral of the Transfiguration, Lublin',
  anchor: [22.57385493,51.25223872],
  heading: 96.70983681,
  description: 'The Orthodox Cathedral of the Transfiguration in Lublin: a cream plastered nave with a green metal roof, baroque gables and arched windows, and a tall square tower capped by a dark bell-shaped dome with a thin spire and cross.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -11.2,
    z: -19.9,
    step: 6,
    nx: 5,
    h: [0.1,-0.2,-0.5,-0.7,-1,0.3,0,-0.3,-0.6,-0.8,0.5,0.2,-0.2,-0.5,-0.7,0.6,0.3,-0.1,-0.4,-0.6,0.8,0.4,0,-0.3,-0.5,1,0.6,0.1,-0.1,-0.4,1.2,0.7,0.3,0,-0.4,1.2,0.8,0.4,0,-0.3]
  }
};

const design = {
  front: 0,
  tone: { wall: 'e0d4b4', trim: 'ece4cc', roof: '6c7c62', base: 'b4a98e', door: '4e3424' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0.1,-2.8,13.4,17.4,0] },
      h: 9.4,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.55, sillAt: 0.3, surround: 'arch' },
      cornice: 'classical',
      pilasters: { bay: 4.6, w: 0.5, d: 0.15 },
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.45, gableColor: 'e0d4b4' }
    },
    {
      of: { apse: [0.05,-11.4,3.9,-90,8] },
      y: 0.02,
      h: 7.4,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.5, h: 0.55, sillAt: 0.3, surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'cone', rise: 2.4 }
    },
    {
      of: { rect: [1.35,9.4,9,7.6,0] },
      y: 0.04,
      h: 19.5,
      floors: 4,
      face: { style: 'georgian', bay: 4, w: 0.9, h: 0.36, sillAt: 0.36, n: 1 },
      courses: [2],
      cornice: 'classical',
      roof: { type: 'bell', rise: 5.4, over: 0.4, color: '44474c' }
    }
  ],
  parts: [
    { t: 'turned', at: [1.35,9.4], layers: [[24.6,1.1],[26.6,0.9],[27,1.3],[27.7,0.8],[33,0.07]], color: '44474c', n: 8 },
    { t: 'box', at: [1.35,33,9.4], size: [0.14,1.5,0.14], color: 'b89a4c', near: 1 },
    { t: 'box', at: [1.35,33.9,9.4], size: [0.8,0.14,0.18000000000000002], color: 'b89a4c', near: 1 },
    { t: 'front', mass: 0, edge: 1, shape: 'baroque', w: 6, h: 3.4, finial: 'cross' },
    { t: 'front', mass: 0, edge: 2, shape: 'baroque', w: 12, h: 5.6 },
    { t: 'door', mass: 2, edge: 0, w: 2, h: 3.6, head: 'round', surround: 'pediment' },
    { t: 'window', mass: 0, edge: 1, y: 6.4, w: 1, h: 1.6, head: 'round' }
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
