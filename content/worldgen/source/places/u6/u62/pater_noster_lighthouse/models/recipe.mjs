// Pater Noster Lighthouse: Pater Noster Lighthouse off Marstrand: a red iron skeleton tower round a central tube, carrying a solid red drum, a railed gallery and a dark lantern with a pale green cap, with a small red house with white windows beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pater_noster_lighthouse',
  title: 'Pater Noster Lighthouse',
  anchor: [11.465779,57.896041],
  heading: 5,
  description: 'Pater Noster Lighthouse off Marstrand: a red iron skeleton tower round a central tube, carrying a solid red drum, a railed gallery and a dark lantern with a pale green cap, with a small red house with white windows beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24.7,
    z: -9.6,
    step: 6,
    nx: 7,
    h: [-1.4,-1,-1,-0.9,-0.9,-0.3,0.1,-0.9,-0.5,-0.5,-0.4,-0.4,0.3,0.7,-0.6,-0.2,0,0.2,0.2,0.6,0.8,-0.7,-0.1,0.5,0.8,0.8,0.6,0.5,-1.4,-1.2,-1,-1,-1.1,-1.3,-1.4]
  }
};

const design = {
  tone: { wall: 'b3241f', trim: 'e8e6de', roof: '807d76', base: '9a968c', glass: '303c45', door: 'e8e6de' },
  mat: { wall: 'metal_painted', trim: 'wood_painted_lap', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-20.5,-3],[-12,-3],[-12,3.6],[-20.5,3.6]] },
      h: 4.2,
      floors: 1,
      color: '9c3a30',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'eeede8' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, over: 0.3, color: '807d76', maxGable: 20, dir: 0 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 22,
      r: 5.4,
      top: 2.5,
      legs: 8,
      stages: 5,
      leg: 0.22,
      tube: 0.95,
      tubeColor: 'b3241f',
      color: 'b3241f',
      gallery: false,
      lantern: false
    },
    {
      t: 'turned',
      at: [0,0],
      n: 20,
      slot: 'wall',
      color: 'b3241f',
      layers: [[21.4,0.9],[22,2.75],[26.6,2.75],[26.62,0]]
    },
    {
      t: 'beacon',
      at: [0,0],
      y: 26.6,
      h: 0.3,
      r: 2.6,
      top: 2.6,
      color: 'b3241f',
      door: false,
      windows: false,
      gallery: { out: 0.75, style: 'plain', color: '23262a', deck: '23262a' },
      lantern: {
        r: 1.7,
        h: 2.6,
        sill: 0.6,
        n: 10,
        color: '2f3a3a',
        sillColor: '23262a',
        roof: '6d9a8c',
        top: 'dome',
        rise: 1.15,
        vane: true,
        ball: 0.28
      }
    },
    { t: 'chimneys', at: [[-18.6,0.3,7.4,1,1,0]], color: '9c3a30' }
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
