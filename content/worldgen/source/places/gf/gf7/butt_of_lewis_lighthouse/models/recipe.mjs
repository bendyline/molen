// Butt of Lewis Lighthouse: The 1862 Butt of Lewis lighthouse: a tall tower of bare red brick with a yellow band under the black lantern, and white flat-roofed keepers’ houses with yellow window margins and tall chimneys inside a stone wall on the cliff top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'butt_of_lewis_lighthouse',
  title: 'Butt of Lewis Lighthouse',
  anchor: [-6.26091734,58.51558477],
  heading: 18,
  description: 'The 1862 Butt of Lewis lighthouse: a tall tower of bare red brick with a yellow band under the black lantern, and white flat-roofed keepers’ houses with yellow window margins and tall chimneys inside a stone wall on the cliff top.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -37.3,
    z: -7.8,
    step: 6,
    nx: 13,
    h: [-6.6,-5.4,-4.4,-3.7,-2.9,-2,-2.1,-1.9,-1.7,-1.7,-1.9,-2.2,-2.7,-5,-3.9,-3,-2.6,-1.6,-0.8,-0.5,-0.2,-0.2,-0.4,-0.6,-1,-1.7,-4.2,-4.3,-4.5,-2.7,-0.1,0.4,0.8,1.1,1.1,1,0.7,0.2,-0.5,-5.6,-5.9,-6.1,-3.6,0.7,1.5,1.9,2.2,2.2,1.9,1.5,1.1,0.7,-6.1,-6,-6,-4.5,0.2,2.5,2.7,2.9,3,2.6,1.2,-0.5,-2.1,-5.9,-5.8,-5.7,-5.6,-0.8,3.1,3.3,2.2,0.8,-0.8,-2.4,-3.9,-4.9,-5.7,-5.6,-5.5,-5.3,-2.4,0.4,-0.6,-1.7,-3.2,-3.9,-4.1,-4.3,-4.6,-5.4,-5.3,-5.2,-4.9,-4.2,-3.8,-3.8,-3.5,-3.6,-3.7,-3.9,-4.1,-4.3,-5.1,-4.9,-4.8,-4.5,-4.2,-3.9,-3.6,-3.4,-3.3,-3.4,-3.6,-3.7,-3.9,-4.8,-4.5,-4.3,-4.1,-3.8,-3.5,-3.3,-3.1,-3,-3.1,-3.2,-3.3,-3.5,-4.4,-4.1,-3.9,-3.7,-3.4,-3.2,-2.9,-2.8,-2.7,-2.7,-2.8,-2.9,-2.9,-4.1,-3.7,-3.5,-3.2,-3,-2.8,-2.6,-2.4,-2.3,-2.3,-2.3,-2.4,-2.4,-3.7,-3.4,-3.1,-2.8,-2.6,-2.4,-2.2,-2,-1.9,-1.8,-1.9,-1.9,-1.9,-3.3,-3,-2.7,-2.4,-2.2,-1.9,-1.7,-1.5,-1.4,-1.3,-1.3,-1.3,-1.3,-2.9,-2.6,-2.2,-1.9,-1.7,-1.4,-1.2,-1,-0.9,-0.8,-0.7,-0.7,-0.6,-2.4,-2.1,-1.8,-1.4,-1.2,-0.9,-0.7,-0.5,-0.3,-0.2,-0.1,-0.1,0]
  }
};

const design = {
  tone: { wall: 'f1efe8', wall2: 'a2462f', trim: 'eeece4', roof: '6e7274', base: 'd2a23a', glass: '37424a', door: '4a4a44' },
  mat: { wall: 'plaster_lime', wall2: 'brick', trim: 'stucco', roof: 'membrane', base: 'stucco' },
  masses: [
    {
      of: { rect: [-0.2,20.8,21.4,9.9,1.8] },
      h: 6.2,
      floors: 2,
      face: { style: 'cottage', bay: 3.1, w: 1, h: 0.5, sillAt: 0.26, lights: [2,2], surround: 'flat', trim: 'd2a23a' },
      base: { h: 0.35, color: 'd2a23a' },
      cornice: 'simple',
      corniceColor: 'd2a23a',
      roof: { type: 'flat', parapet: 0.45, coping: 'd2a23a' }
    },
    {
      of: { rect: [-22.2,32.2,14.3,9,1.8] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 3.1, w: 1, h: 0.5, sillAt: 0.26, lights: [2,2], surround: 'flat', trim: 'd2a23a' },
      base: { h: 0.35, color: 'd2a23a' },
      cornice: 'simple',
      corniceColor: 'd2a23a',
      roof: { type: 'flat', parapet: 0.45, coping: 'd2a23a' }
    },
    {
      of: { rect: [-23.2,55,9.4,29,-3.5] },
      h: 3.7,
      floors: 1,
      face: { style: 'cottage', bay: 3.1, w: 1, h: 0.5, sillAt: 0.26, lights: [2,2], surround: 'flat', trim: 'd2a23a' },
      base: { h: 0.35, color: 'd2a23a' },
      cornice: 'simple',
      corniceColor: 'd2a23a',
      roof: { type: 'flat', parapet: 0.45, coping: 'd2a23a' }
    },
    {
      of: { rect: [19.8,47,6.1,13.2,-4] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.1, w: 1, h: 0.5, sillAt: 0.26, lights: [2,2], surround: 'flat', trim: 'd2a23a' },
      base: { h: 0.35, color: 'd2a23a' },
      cornice: 'simple',
      corniceColor: 'd2a23a',
      roof: { type: 'flat', parapet: 0.45, coping: 'd2a23a' }
    },
    {
      of: { rect: [22.4,36.5,12,4.4,-14.5] },
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 3.1, w: 1, h: 0.5, sillAt: 0.26, lights: [2,2], surround: 'flat', trim: 'd2a23a' },
      base: { h: 0.35, color: 'd2a23a' },
      cornice: 'simple',
      corniceColor: 'd2a23a',
      roof: { type: 'flat', parapet: 0.45, coping: 'd2a23a' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [-0.25,-0.1],
      h: 30.5,
      r: 3.75,
      top: 2.75,
      color: 'a2462f',
      slot: 'wall2',
      marks: [[28.4,30.5,"d2a23a"]],
      door: { deg: 0, w: 1.1, h: 2.2, color: '4a4a44' },
      windows: { n: 4, from: 5, to: 24, w: 0.6, h: 1, deg: [20], frame: 'd2a23a' },
      gallery: { out: 0.95, style: 'corbel', color: '2c2f33', deck: 'd2a23a' },
      iron: '2c2f33',
      lantern: {
        r: 1.95,
        h: 3.1,
        color: '1f2226',
        sillColor: 'eeece4',
        roof: '1f2226',
        top: 'dome',
        rise: 1.3,
        vane: true,
        bars: 'diamond'
      }
    },
    {
      t: 'chimneys',
      at: [[-8,20.6,9.2,2,0.8,0],[0,20.8,9.2,2,0.8,0],[8,21.2,9.2,2,0.8,0],[-26,32.3,6,1.4,0.8,0],[-18,32.5,6,1.4,0.8,0],[-23,48,6,1.4,0.8,0],[-23.6,64,6,1.4,0.8,0]],
      color: 'f1efe8',
      potColor: 'c9a24a'
    },
    { t: 'door', mass: 0, edge: 2, w: 1.2, h: 2.3, color: '4a4a44' },
    {
      t: 'wall',
      path: [[-12,4],[-32,16],[-33,72],[30,62],[30,25],[12,6]],
      h: 1.3,
      thick: 0.55,
      color: '77736a',
      slot: 'base'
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
