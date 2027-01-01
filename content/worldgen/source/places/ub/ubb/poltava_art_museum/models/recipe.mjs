// Poltava Art Museum: The Poltava Art Museum (Gallery of Arts): a long two-storey white gallery with arched windows, a salmon ground storey, a red metal roof with round-windowed dormers, and a central pavilion with a tall curved Ukrainian-Baroque gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'poltava_art_museum',
  title: 'Poltava Art Museum',
  anchor: [34.55539266,49.58952798],
  heading: 122.905,
  description: 'The Poltava Art Museum (Gallery of Arts): a long two-storey white gallery with arched windows, a salmon ground storey, a red metal roof with round-windowed dormers, and a central pavilion with a tall curved Ukrainian-Baroque gable.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[30.96,-3.17],[-1.73,-3.45],[-1.68,-14.79],[-19.3,-14.91],[-19.24,-3.43],[-30.66,-3.63],[-31.06,1.46],[-30.77,15.09],[30.75,15.41]]
    }
  ],
  parts: [],
  ground: {
    x: -35.6,
    z: -19.4,
    step: 6,
    nx: 13,
    h: [-1.9,-1.7,-1.4,-1.2,-1.1,-1.2,-1.3,-1.1,-0.9,-0.9,-1.2,-1,-0.8,-1.5,-1.3,-1,-0.7,-0.6,-0.8,-1,-0.7,-0.4,-0.5,-0.7,-0.6,-0.3,-1.3,-1,-0.6,-0.3,-0.3,-0.4,-0.5,-0.2,-0.1,-0.2,-0.3,-0.3,-0.3,-1.3,-0.9,-0.4,-0.3,-0.3,-0.3,-0.1,0.2,0.3,0,-0.3,-0.3,-0.3,-1.3,-0.9,-0.5,-0.3,-0.2,0.1,0.4,0.6,0.8,0.3,-0.1,-0.3,-0.4,-0.9,-0.6,-0.3,0,0.2,0.5,0.8,0.8,0.8,0.6,0.2,-0.3,-0.5,-0.5,-0.1,0.4,0.7,0.8,0.9,0.9,0.8,0.8,0.8,0.5,0,-0.4,0.2,0.7,1.2,1.5,1.4,1.3,1.2,1,1,1,0.7,0.3,-0.1]
  }
};

const design = {
  front: 7,
  tone: { wall: 'ecebe8', wall2: 'bf7a5c', trim: 'f8f7f3', roof: 'a4483a', base: '7c3f34', glass: '39444d', door: '4f2a20' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'metal_standing_seam', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: { bay: 3.6, w: 1.8, h: 0.5, sillAt: 0.28, surround: 'none', frame: '5a3326', head: 'flat' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'band',
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      y: 4.6,
      h: 5.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.6,
        w: 2,
        h: 0.72,
        sillAt: 0.14,
        head: 'round',
        surround: 'arch',
        lights: [2,3],
        frame: '5a3326',
        glass: '2c2e30'
      },
      cornice: 'simple',
      roof: { type: 'mansard', lower: 3.2, lowerRise: 2.6, deck: true, over: 0.5 }
    },
    {
      of: { rect: [0,4.2,52,12,0] },
      y: 11.6,
      h: 2.8,
      floors: 1,
      face: { bay: 2, w: 1.6, h: 0.55, surround: 'none', head: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 12, over: 0.3 }
    },
    {
      of: { rect: [0,15.4,21,2.6,0] },
      h: 12.4,
      floors: [4.8,6],
      face: 'blank',
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'door',
      mass: 3,
      edge: 0,
      x: 6.5,
      w: 2,
      h: 3.7,
      head: 'round',
      surround: 'arch',
      color: '4f2a20',
      lights: [2,2]
    },
    {
      t: 'door',
      mass: 3,
      edge: 0,
      x: 10.5,
      w: 2,
      h: 3.7,
      head: 'round',
      surround: 'arch',
      color: '4f2a20',
      lights: [2,2]
    },
    {
      t: 'door',
      mass: 3,
      edge: 0,
      x: 14.5,
      w: 2,
      h: 3.7,
      head: 'round',
      surround: 'arch',
      color: '4f2a20',
      lights: [2,2]
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 2.5,
      y: 0.7,
      w: 2.4,
      h: 3.4,
      head: 'round',
      surround: 'arch',
      glass: 'c9c7c2',
      frame: 'd8d6d0',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 18.5,
      y: 0.7,
      w: 2.4,
      h: 3.4,
      head: 'round',
      surround: 'arch',
      glass: 'c9c7c2',
      frame: 'd8d6d0',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 6.5,
      y: 5.5,
      w: 2.3,
      h: 3.8,
      head: 'round',
      surround: 'arch',
      glass: '3a2a24',
      frame: '5a3326',
      lights: [3,4]
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 10.5,
      y: 5.5,
      w: 2.3,
      h: 3.8,
      head: 'round',
      surround: 'arch',
      glass: '3a2a24',
      frame: '5a3326',
      lights: [3,4]
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 14.5,
      y: 5.5,
      w: 2.3,
      h: 3.8,
      head: 'round',
      surround: 'arch',
      glass: '3a2a24',
      frame: '5a3326',
      lights: [3,4]
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 2.5,
      y: 5.5,
      w: 2.4,
      h: 3.8,
      head: 'round',
      surround: 'arch',
      glass: 'c9c7c2',
      frame: 'd8d6d0',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 18.5,
      y: 5.5,
      w: 2.4,
      h: 3.8,
      head: 'round',
      surround: 'arch',
      glass: 'c9c7c2',
      frame: 'd8d6d0',
      lights: [1,1]
    },
    {
      t: 'front',
      mass: 3,
      edge: 0,
      w: 19,
      h: 6,
      thick: 0.6,
      out: 0.15,
      shape: [[0,1],[0.07,0.95],[0.2,0.72],[0.34,0.68],[0.42,0.55],[0.45,0.38],[0.62,0.34],[0.7,0.22],[1,0.18]]
    },
    { t: 'rose', mass: 3, edge: 0, y: 15, r: 1, petals: 4 },
    { t: 'box', at: [-24,10.4,14.5], size: [2.8,2,1.6], color: 'ecebe8', slot: 'wall' },
    { t: 'box', at: [-17,10.4,14.5], size: [2.8,2,1.6], color: 'ecebe8', slot: 'wall' },
    { t: 'box', at: [17,10.4,14.5], size: [2.8,2,1.6], color: 'ecebe8', slot: 'wall' },
    { t: 'box', at: [24,10.4,14.5], size: [2.8,2,1.6], color: 'ecebe8', slot: 'wall' },
    { t: 'box', at: [-24,12.4,14.4], size: [3.2,0.3,2], color: 'a4483a', slot: 'roof' },
    { t: 'window', at: [-24,15.34], y: 10.8, w: 1.8, h: 1.2, head: 'round', lights: [3,1] },
    { t: 'box', at: [-17,12.4,14.4], size: [3.2,0.3,2], color: 'a4483a', slot: 'roof' },
    { t: 'window', at: [-17,15.34], y: 10.8, w: 1.8, h: 1.2, head: 'round', lights: [3,1] },
    { t: 'box', at: [17,12.4,14.4], size: [3.2,0.3,2], color: 'a4483a', slot: 'roof' },
    { t: 'window', at: [17,15.34], y: 10.8, w: 1.8, h: 1.2, head: 'round', lights: [3,1] },
    { t: 'box', at: [24,12.4,14.4], size: [3.2,0.3,2], color: 'a4483a', slot: 'roof' },
    { t: 'window', at: [24,15.34], y: 10.8, w: 1.8, h: 1.2, head: 'round', lights: [3,1] }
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
