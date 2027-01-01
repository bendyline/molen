// Näsilinna: Pale cream neo-Renaissance palace with arched windows in two storeys, taller end pavilions with balustrades and urns, and a lower middle range.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nasilinna',
  title: 'Näsilinna',
  anchor: [23.75265988,61.50412331],
  heading: -5.71059314,
  description: 'Pale cream neo-Renaissance palace with arched windows in two storeys, taller end pavilions with balustrades and urns, and a lower middle range.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24,
    z: -17.6,
    step: 6,
    nx: 9,
    h: [1.1,1,0.9,0.7,0.4,0.1,-0.4,-0.8,-1.3,1.3,1.2,1.1,0.8,0.5,0.1,-0.3,-0.8,-1.3,1.2,1.1,1,0.7,0.4,0.1,-0.3,-0.8,-1.3,0.8,0.7,0.6,0.3,0,-0.3,-0.8,-1.2,-1.7,0.5,0.3,0.2,-0.2,-0.5,-0.8,-1.2,-1.7,-2.2,-0.1,-0.2,-0.4,-0.7,-1,-1.3,-1.7,-2.1,-2.6,-0.7,-0.9,-1.1,-1.4,-1.7,-2,-2.4,-2.8,-3.2,-1.3,-1.5,-1.8,-2.1,-2.3,-2.7,-3.1,-3.5,-3.9]
  }
};

const design = {
  tone: { wall: 'f0dfb4', roof: '6e7274', trim: 'f4eee0', base: '9d978a', glass: '333e49', door: '574130' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-12.1,0.4,10.2,25,0] },
      h: 13.2,
      floors: [5,4.6],
      face: { style: 'arched', bay: 2.7, w: 1.25, h: 0.62, surround: 'hood' },
      base: { h: 0.8, out: 0.18 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [11.6,-0.3,10,25,0] },
      h: 13.2,
      floors: [5,4.6],
      face: { style: 'arched', bay: 2.7, w: 1.25, h: 0.62, surround: 'hood' },
      base: { h: 0.8, out: 0.18 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [0,0,14.2,18,0] },
      h: 10.6,
      floors: [5,4.6],
      face: { style: 'arched', bay: 2.7, w: 1.25, h: 0.62, surround: 'hood' },
      base: { h: 0.8, out: 0.18 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [1,12.4,4.6,3.6,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'arched', bay: 2.7, w: 1.25, h: 0.62, surround: 'hood' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [-18.2,1.2,2.4,13,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 2.7, w: 1.25, h: 0.62, surround: 'hood' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [0,1,2,3], y: 13.5, h: 1 },
    { t: 'balustrade', mass: 1, edges: [0,1,2,3], y: 13.5, h: 1 },
    { t: 'balustrade', mass: 2, edges: [0,2], y: 10.9, h: 1 },
    {
      t: 'turned',
      at: [-17,12.8],
      slot: 'trim',
      layers: [[13.4,0.35],[13.700000000000001,0.2],[14.200000000000001,0.55],[14.8,0.25],[15.200000000000001,0.05]]
    },
    {
      t: 'turned',
      at: [-7.2,12.8],
      slot: 'trim',
      layers: [[13.4,0.35],[13.700000000000001,0.2],[14.200000000000001,0.55],[14.8,0.25],[15.200000000000001,0.05]]
    },
    {
      t: 'turned',
      at: [6.8,12.1],
      slot: 'trim',
      layers: [[13.4,0.35],[13.700000000000001,0.2],[14.200000000000001,0.55],[14.8,0.25],[15.200000000000001,0.05]]
    },
    {
      t: 'turned',
      at: [16.4,12.1],
      slot: 'trim',
      layers: [[13.4,0.35],[13.700000000000001,0.2],[14.200000000000001,0.55],[14.8,0.25],[15.200000000000001,0.05]]
    },
    {
      t: 'turned',
      at: [-17,-12],
      slot: 'trim',
      layers: [[13.4,0.35],[13.700000000000001,0.2],[14.200000000000001,0.55],[14.8,0.25],[15.200000000000001,0.05]]
    },
    {
      t: 'turned',
      at: [-7.2,-12],
      slot: 'trim',
      layers: [[13.4,0.35],[13.700000000000001,0.2],[14.200000000000001,0.55],[14.8,0.25],[15.200000000000001,0.05]]
    },
    {
      t: 'turned',
      at: [6.8,-12.7],
      slot: 'trim',
      layers: [[13.4,0.35],[13.700000000000001,0.2],[14.200000000000001,0.55],[14.8,0.25],[15.200000000000001,0.05]]
    },
    {
      t: 'turned',
      at: [16.4,-12.7],
      slot: 'trim',
      layers: [[13.4,0.35],[13.700000000000001,0.2],[14.200000000000001,0.55],[14.8,0.25],[15.200000000000001,0.05]]
    },
    { t: 'door', mass: 3, edge: 0, w: 1.8, h: 3, head: 'round', steps: 3 }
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
