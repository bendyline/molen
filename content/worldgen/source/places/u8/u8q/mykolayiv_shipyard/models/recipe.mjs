// Mykolayiv Shipyard: The management building of the shipyard on the Inhul at Mykolaiv: a long symmetrical pale block of four storeys with a raised middle, a square tower and a slender spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mykolayiv_shipyard',
  title: 'Mykolayiv Shipyard',
  anchor: [32.0048596,46.9725972],
  heading: -0.428597,
  description: 'The management building of the shipyard on the Inhul at Mykolaiv: a long symmetrical pale block of four storeys with a raised middle, a square tower and a slender spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'c9ba94', trim: 'e6e0cc', roof: '5e625e', base: '8a7a62', glass: '3a4650', door: '4a3828' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-27.2,-0.95,37.8,17.4,0] },
      h: 13.6,
      floors: 4,
      face: { style: 'classical', bay: 3, w: 1.25, h: 0.62, frame: 'e8e6de' },
      base: { h: 1 },
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'hip', rise: 2, over: 0.2 }
    },
    {
      of: { rect: [27.2,-0.95,37.8,17.4,0] },
      h: 13.6,
      floors: 4,
      face: { style: 'classical', bay: 3, w: 1.25, h: 0.62, frame: 'e8e6de' },
      base: { h: 1 },
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'hip', rise: 2, over: 0.2 }
    },
    {
      of: { rect: [-40.5,0.1,11.4,19,0] },
      y: 0.02,
      h: 13.9,
      floors: 4,
      face: { style: 'classical', bay: 3, w: 1.25, h: 0.62, frame: 'e8e6de' },
      base: { h: 1 },
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'hip', rise: 2.2 }
    },
    {
      of: { rect: [40.5,0.1,11.4,19,0] },
      y: 0.02,
      h: 13.9,
      floors: 4,
      face: { style: 'classical', bay: 3, w: 1.25, h: 0.62, frame: 'e8e6de' },
      base: { h: 1 },
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'hip', rise: 2.2 }
    },
    {
      of: { rect: [0,-0.1,17,19,0] },
      y: 0.02,
      h: 16.2,
      floors: 4,
      face: { style: 'classical', bay: 3.2, w: 1.25, h: 0.62, frame: 'e8e6de' },
      base: { h: 1.2 },
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [0,-0.6,12,12,0] },
      y: 16.2,
      h: 6.6,
      floors: 2,
      face: { style: 'classical', bay: 3, w: 1.25, h: 0.62, frame: 'e8e6de' },
      base: false,
      cornice: 'classical',
      roof: { type: 'hip', rise: 1.4, over: 0.2 }
    }
  ],
  parts: [
    { t: 'door', mass: 4, edge: 0, w: 3, h: 3.6, head: 'round', surround: 'arch', steps: 3 },
    { t: 'clock', mass: 5, edge: 0, y: 5.6, r: 0.8 },
    { t: 'tower', at: [0,-0.6], w: 5, d: 5, y: 23.4, h: 3.2, belfry: false, top: 'pyramid', topH: 1.6, color: 'd8ceb0' },
    { t: 'turned', at: [0,-0.6], slot: 'trim', color: 'b89a4a', n: 8, layers: [[28,0.35],[33,0.05]] }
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
