// Villa Marina, Isle of Man: Entertainment hall of 1913 on the Douglas seafront: a white octagonal concert hall with a slate roof and a glazed lantern, low arcaded rooms round it and a pedimented portico toward Harris Promenade.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'villa_marina_isle_of_man',
  title: 'Villa Marina, Isle of Man',
  anchor: [-4.4779868,54.1570008],
  heading: -0.280653,
  description: 'Entertainment hall of 1913 on the Douglas seafront: a white octagonal concert hall with a slate roof and a glazed lantern, low arcaded rooms round it and a pedimented portico toward Harris Promenade.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-28.35,1.71],[-25.13,1.51],[-24.98,5.84],[-26.3,6.95],[-26.29,29.68],[-21.34,34.26],[-14.97,34.25],[-11.07,28.21],[-8.19,28.11],[-7.31,33.68],[6.59,33.31],[6.59,29.49],[10.11,29.74],[14.02,34.44],[20.05,34.53],[24.89,29.85],[24.9,6.56],[18.89,0.83],[27.8,0.81],[27.96,-3.05],[30.77,-2.77],[30.6,-14.73],[27.71,-14.63],[27.69,-17.9],[19.32,-17.85],[23.64,-21.82],[13.1,-31.89],[8.95,-27.96],[9.01,-35.98],[7.29,-36.22],[7.19,-37.83],[-9.98,-37.43],[-10.03,-31.95],[-13.95,-32.28],[-25.18,-21.4],[-23.83,-20.51],[-28.3,-17.04]]
    }
  ],
  parts: [],
  ground: {
    x: -32.8,
    z: -42.3,
    step: 6,
    nx: 14,
    h: [2.7,2.9,3.2,3.5,3.9,4.2,4.6,5,5.3,5.5,5.5,5.3,5,4.4,2.1,2.3,2.6,2.9,3.3,3.7,4.1,4.4,4.7,4.9,5,4.9,4.7,4.2,1.6,1.8,2,2.3,2.7,3,3.5,3.8,4.2,4.3,4.3,4.3,4.2,3.7,1,1.2,1.4,1.7,2.1,2.4,2.8,3.1,3.4,3.5,3.6,3.5,3.5,3.2,0.5,0.6,0.8,1.1,1.5,1.8,2.1,2.4,2.6,2.8,2.7,2.7,2.7,2.5,0,0.1,0.4,0.6,0.9,1.2,1.4,1.6,1.7,1.8,1.8,1.8,1.8,1.7,-0.5,-0.3,0,0.2,0.4,0.6,0.7,0.8,0.9,0.9,0.9,0.8,0.8,0.7,-0.9,-0.7,-0.5,-0.3,-0.1,0,0.1,0.1,0.1,0,-0.1,-0.2,-0.2,-0.3,-1.1,-1,-0.8,-0.7,-0.6,-0.5,-0.5,-0.6,-0.7,-0.8,-1,-1.1,-1.2,-1.3,-1.3,-1.3,-1.2,-1.1,-1,-1,-1.1,-1.2,-1.4,-1.6,-1.8,-2,-2.2,-2.2,-1.4,-1.5,-1.5,-1.4,-1.4,-1.5,-1.6,-1.8,-2.1,-2.3,-2.5,-2.8,-3,-3.1,-1.5,-1.6,-1.6,-1.6,-1.7,-1.9,-2.1,-2.4,-2.6,-2.9,-3.2,-3.6,-3.8,-3.9,-1.5,-1.6,-1.7,-1.8,-2,-2.2,-2.5,-2.9,-3.2,-3.5,-3.8,-4.2,-4.4,-4.6,-1.4,-1.6,-1.8,-2,-2.2,-2.5,-2.9,-3.2,-3.6,-4,-4.4,-4.7,-5,-5.2,-1.4,-1.6,-1.9,-2.1,-2.4,-2.7,-3.1,-3.6,-4,-4.4,-4.8,-5.2,-5.5,-5.7]
  }
};

const design = {
  front: 24,
  tone: { wall: 'ece7da', roof: '6d757a', trim: 'f4f1e8', base: 'c4bcab', glass: '3f525c', door: '4e3a2c', wall2: 'ece7da' },
  mat: { wall: 'stucco', roof: 'slate', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 6.6,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.9, h: 0.56, lights: [3,4], sillAt: 0.2 },
      base: { h: 0.7 },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { circle: [0,-8,20.6,8,22.5] },
      h: 11.4,
      floors: [7.4,4],
      face: { style: 'arched', bay: 4.6, w: 1.8, h: 0.6, rows: { "0": { none: true } } },
      pilasters: { bay: 4.6, w: 0.6, d: 0.16, y: 7.4 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 21, top: 5, over: 0.5 }
    },
    {
      of: { circle: [0,-8,7.2,8,22.5] },
      y: 15.2,
      h: 3,
      floors: 1,
      face: { style: 'curtain', h: 0.7, sillAt: 0.14, mullion: 1.2 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: { rect: [24.4,-8.75,12.6,12,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'arched', bay: 3.8, w: 1.9, h: 0.5 },
      base: { h: 0.7 },
      roof: { type: 'gable', dir: 0, rise: 2.9, over: 0.3, verge: 'coped' }
    },
    {
      of: { rect: [0,25.5,14,15.6,0] },
      h: 8.2,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 2.2, h: 0.56, lights: [3,4], sillAt: 0.1 },
      base: { h: 0.7 },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 3,
      edge: 1,
      w: 11,
      depth: 3,
      h: 7.8,
      y: 0.7,
      steps: 4,
      cols: 4,
      r: 0.42,
      order: 'ionic',
      ped: 2.7,
      back: 1
    },
    { t: 'door', mass: 3, edge: 1, x: 2.6, y: 0.7, w: 1.8, h: 3.6, head: 'round', lights: [2,3] },
    { t: 'door', mass: 3, edge: 1, x: 6, y: 0.7, w: 1.8, h: 3.6, head: 'round', lights: [2,3] },
    { t: 'door', mass: 3, edge: 1, x: 9.4, y: 0.7, w: 1.8, h: 3.6, head: 'round', lights: [2,3] },
    {
      t: 'sheet',
      slot: 'glass',
      color: '3f525c',
      faces: [
        [[33.98,9.5,-8.13],[33.98,9.737263728066356,-8.177194689843002],[33.98,9.93840620433566,-8.31159379566434],[33.98,10.072805310156998,-8.512736271933644],[33.98,10.12,-8.75],[33.98,10.072805310156998,-8.987263728066356],[33.98,9.93840620433566,-9.18840620433566],[33.98,9.737263728066356,-9.322805310156998],[33.98,9.5,-9.37],[33.98,9.262736271933644,-9.322805310156998],[33.98,9.06159379566434,-9.18840620433566],[33.98,8.927194689843002,-8.987263728066356],[33.98,8.88,-8.75],[33.98,8.927194689843002,-8.512736271933644],[33.98,9.06159379566434,-8.31159379566434],[33.98,9.262736271933644,-8.177194689843002]]
      ]
    },
    { t: 'finial', at: [0,21.6,-8], h: 2.4, kind: 'spire' }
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
