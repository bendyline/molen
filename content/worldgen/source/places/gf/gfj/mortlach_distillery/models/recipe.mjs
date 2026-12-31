// Mortlach distillery: Malt whisky distillery of 1823 in Dufftown: stone ranges with slate roofs set at right angles along the lane, shown with a kiln roof and a stack as is usual for the type.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mortlach_distillery',
  title: 'Mortlach distillery',
  anchor: [-3.1225781,57.443037],
  heading: -0.551935,
  description: 'Malt whisky distillery of 1823 in Dufftown: stone ranges with slate roofs set at right angles along the lane, shown with a kiln roof and a stack as is usual for the type.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -26.3,
    z: -54.6,
    step: 6,
    nx: 13,
    h: [3.8,3.2,2.7,2.3,1.9,1.4,0.9,0.3,-0.2,-0.8,-1.3,-1.7,-2,3.5,3,2.4,2,1.5,1,0.5,0,-0.5,-1.1,-1.6,-2,-2.3,3.3,2.7,2.2,1.7,1.2,0.7,0.3,-0.2,-0.7,-1.3,-1.8,-2.2,-2.4,3.1,2.5,1.9,1.4,1,0.5,0,-0.4,-0.9,-1.4,-1.9,-2.2,-2.5,2.9,2.3,1.7,1.2,0.7,0.3,-0.2,-0.7,-1,-1.5,-1.9,-2.2,-2.4,2.7,2.1,1.6,1.1,0.6,0.1,-0.3,-0.8,-1.1,-1.5,-1.9,-2.1,-2.3,2.5,1.9,1.4,0.9,0.4,0,-0.4,-0.8,-1.2,-1.5,-1.8,-2.1,-2.2,2.3,1.8,1.2,0.7,0.3,-0.1,-0.5,-0.9,-1.2,-1.5,-1.8,-2,-2.1,2.1,1.6,1.1,0.6,0.2,-0.2,-0.5,-0.9,-1.2,-1.5,-1.7,-1.9,-2,2,1.5,1,0.5,0.2,-0.2,-0.6,-0.9,-1.2,-1.5,-1.7,-1.8,-1.9,2,1.4,0.9,0.5,0.1,-0.3,-0.6,-0.9,-1.2,-1.4,-1.6,-1.7,-1.8,1.9,1.4,0.9,0.5,0.1,-0.3,-0.6,-0.9,-1.1,-1.3,-1.5,-1.6,-1.6,2,1.4,0.9,0.4,0,-0.3,-0.6,-0.9,-1.1,-1.3,-1.4,-1.5,-1.5,1.9,1.4,0.9,0.4,0,-0.3,-0.6,-0.9,-1.1,-1.3,-1.4,-1.4,-1.4,2,1.4,0.9,0.4,0,-0.3,-0.6,-0.9,-1.1,-1.2,-1.3,-1.3,-1.3,2,1.4,0.9,0.5,0.1,-0.3,-0.6,-0.9,-1.1,-1.2,-1.3,-1.3,-1.2,2.1,1.5,1,0.5,0.1,-0.3,-0.6,-0.8,-1,-1.2,-1.2,-1.2,-1,2.2,1.6,1.1,0.6,0.1,-0.3,-0.6,-0.9,-1,-1.1,-1.2,-1.1,-0.9,2.4,1.7,1.1,0.6,0.1,-0.3,-0.7,-0.9,-1,-1.1,-1.1,-1,-0.8,2.6,1.9,1.3,0.6,0.1,-0.3,-0.7,-0.9,-1.1,-1.2,-1,-0.9,-0.6]
  }
};

const design = {
  front: 1,
  tone: {
    wall: 'a59c8c',
    wall2: 'd8d3c6',
    roof: '555b60',
    trim: 'c5bda9',
    base: '867e70',
    glass: '35424a',
    door: '5b2f2a',
    metal: 'a9adaf'
  },
  mat: { wall: 'stone_ashlar', wall2: 'plaster_lime', roof: 'slate', trim: 'stone_sandstone', base: 'stone_ashlar' },
  masses: [
    {
      of: { ring: [[-22.1,1],[17.75,1],[17.7,-13.4],[-22.1,-13.3]] },
      h: 8.2,
      floors: 2,
      face: { style: 'mill', bay: 4.6, w: 1.4, h: 0.46, lights: [3,3] },
      roof: { type: 'gable', dir: 0, pitch: 36, over: 0.15, verge: 'coped', maxGable: 18 }
    },
    {
      of: { ring: [[-22.1,15.1],[17.8,15],[17.75,1],[-22.1,1]] },
      h: 8.2,
      floors: 2,
      face: { style: 'mill', bay: 4.6, w: 1.4, h: 0.46, lights: [3,3] },
      roof: { type: 'gable', dir: 0, pitch: 36, over: 0.15, verge: 'coped', maxGable: 18 }
    },
    {
      of: { ring: [[-22.1,-12.5],[-10.2,-12.5],[-10.2,-50.4],[-22.1,-50.2]] },
      h: 7.2,
      floors: 2,
      face: { style: 'mill', bay: 4.2, w: 1.1, h: 0.4, lights: [2,3] },
      roof: { type: 'gable', dir: 90, pitch: 40, over: 0.15, verge: 'coped' }
    },
    {
      of: { ring: [[11.4,49.4],[23.2,49.5],[23.3,14.5],[11.4,14.5]] },
      h: 6.4,
      floors: 2,
      face: { style: 'mill', bay: 4.2, w: 1.1, h: 0.4, lights: [2,3] },
      roof: { type: 'gable', dir: 90, pitch: 38, over: 0.15, verge: 'coped' }
    },
    {
      of: { ring: [[17,16.8],[36.5,16.8],[36.5,8.3],[17,8.3]] },
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'mill', bay: 4.4, w: 1.4, h: 0.4, lights: [3,3] },
      roof: { type: 'gable', dir: 0, pitch: 36, over: 0.15 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-16.15,-44.2],
      w: 11,
      d: 11,
      deg: 0,
      h: 9.4,
      stages: 1,
      belfry: false,
      slits: false,
      top: 'none',
      cornice: 'none',
      faces: { "0": null }
    },
    {
      t: 'turned',
      at: [-16.15,-44.2],
      slot: 'roof',
      color: '555b60',
      n: 4,
      deg: 45,
      layers: [[9.4,7.95],[16,1.9],[16.05,1.7]]
    },
    { t: 'box', at: [-16.15,16,-44.2], size: [2.1,1.3,2.1], color: '6a5a4a', slot: 'trim', deg: 0 },
    {
      t: 'turned',
      at: [-16.15,-44.2],
      slot: 'roof',
      color: '555b60',
      n: 4,
      deg: 45,
      layers: [[17.25,2.3],[17.45,2.3],[18.2,1.2],[19.4,0.5],[20.4,0.1]]
    },
    { t: 'finial', at: [-16.15,20.3,-44.2], h: 1.1, kind: 'ball' },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      y: 1.4,
      w: 7.4,
      h: 5.6,
      head: 'flat',
      lights: [7,4],
      surround: 'none',
      trim: '8b3a30'
    },
    { t: 'door', mass: 0, edge: 3, u: 0.5, w: 3, h: 3.2, surround: 'flat', lights: [2,3] },
    { t: 'door', mass: 2, edge: 3, u: 0.8, w: 2.6, h: 2.9, surround: 'flat', lights: [2,3] },
    { t: 'door', mass: 3, edge: 0, w: 2.4, h: 2.8, surround: 'flat', lights: [2,2] },
    { t: 'boxes', near: 1, slot: 'trim', color: 'c9ccce', at: [[-13,11.6,8,1.4,1.9,6],[2,11.6,8,1.4,1.9,6]] },
    {
      t: 'turned',
      at: [23.8,1.2],
      slot: 'trim',
      color: 'b5a48e',
      n: 12,
      layers: [[0,1.35],[2,1.2],[19,0.85],[19.1,1],[19.6,1]]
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
