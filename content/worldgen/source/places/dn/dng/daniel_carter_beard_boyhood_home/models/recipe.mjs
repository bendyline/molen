// Daniel Carter Beard Boyhood Home: A two-storey white-painted brick house with arched windows, a square-columned porch and a taller three-storey middle section.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'daniel_carter_beard_boyhood_home',
  title: 'Daniel Carter Beard Boyhood Home',
  anchor: [-84.5055995,39.0893024],
  heading: 0.201013,
  description: 'A two-storey white-painted brick house with arched windows, a square-columned porch and a taller three-storey middle section.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.9,7.23],[7.05,7.23],[6.94,0.82],[1.02,0.8],[1.24,-8.38],[-6.81,-8.37]]}], parts: [] };

const design = {
  front: 0,
  bury: 3.5,
  tone: { wall: 'e9e7e0', trim: 'b9ab8c', roof: '55534f', base: '9a9288', glass: '2f373e', door: '4a362a' },
  mat: { wall: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 7.4,
      floors: 2,
      face: { style: 'arched', bay: 2.7, w: 1.05, h: 0.62, surround: 'hood' },
      base: { h: 0.8, out: 0.1 },
      cornice: 'classical',
      dentils: true,
      roof: { type: 'hip', pitch: 17, over: 0.5 }
    },
    {
      of: { rect: [0.2,4.3,5,5.4,0] },
      y: 0.02,
      h: 10.6,
      floors: 3,
      face: { style: 'arched', bay: 2.4, w: 0.95, h: 0.55, surround: 'hood' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      u: 0.52,
      w: 3.6,
      depth: 1.9,
      h: 3.6,
      n: 2,
      r: 0.2,
      order: 'square',
      ped: 0,
      y: 0.7
    },
    { t: 'door', mass: 0, edge: 0, u: 0.52, y: 0.8, w: 1.5, h: 2.7, head: 'round' },
    { t: 'steps', mass: 0, edge: 0, u: 0.52, n: 4, w: 3, h: 0.7, out: 1.4 },
    { t: 'chimneys', at: [[-4.6,-5,11,0.9,0.7],[5,3.4,11,0.9,0.7]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b9ab8c',
      at: [[-1.9,11.1,6.6,0.35,0.55,0.35],[-0.6,11.1,6.6,0.35,0.55,0.35],[0.7,11.1,6.6,0.35,0.55,0.35],[2.3,11.1,6.6,0.35,0.55,0.35]]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
