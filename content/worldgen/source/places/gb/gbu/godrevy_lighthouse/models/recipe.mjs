// Godrevy Lighthouse: Godrevy Lighthouse off St Ives: a white octagonal stone tower with a white gallery, glazed lantern and pointed white roof, on a green islet inside a low curving stone wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'godrevy_lighthouse',
  title: 'Godrevy Lighthouse',
  anchor: [-5.400219,50.242494],
  heading: -23,
  description: 'Godrevy Lighthouse off St Ives: a white octagonal stone tower with a white gallery, glazed lantern and pointed white roof, on a green islet inside a low curving stone wall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -28.3,
    z: -15.3,
    step: 6,
    nx: 11,
    h: [-7,-6.3,-5.5,-4.8,-4.2,-3.8,-3.6,-3.3,-3.7,-3.9,-5.1,-4.9,-4,-3.3,-2.8,-2.2,-1.8,-1.6,-1.8,-2.3,-2.9,-4.3,-3.3,-2.4,-1.6,-0.9,-0.5,-0.6,-0.5,-0.9,-1.3,-2.4,-4,-1.8,-1.2,-0.7,-0.2,0.1,0.2,0,-0.8,-1.4,-2.8,-4.1,-1.4,-0.7,-0.3,0.1,-0.2,-0.3,-0.7,-1.2,-2.1,-3.5,-5,-1.2,-1,-0.9,-0.7,-0.9,-1.1,-1.9,-2.6,-3.7,-4.8,-6.2,-2,-1.9,-1.7,-2,-2.4,-2.9,-3.5,-4.3,-5.4,-6.6,-7.9]
  }
};

const design = {
  tone: { wall: 'f1f0ea', trim: 'e8e6de', roof: '5f6468', base: '8f897c', glass: '303c45', door: 'd8d4ca' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'slate', base: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 18.4,
      r: 3.5,
      top: 2.8,
      n: 8,
      color: 'f1f0ea',
      door: { deg: 0, w: 1.1, h: 2.3 },
      windows: { n: 4, deg: [0,90], from: 4.5, to: 15.5, w: 0.55, h: 0.9, frame: false },
      gallery: { out: 0.7, style: 'corbel', color: 'e6e4dc' },
      lantern: { r: 2.1, h: 2.9, sill: 0.9, n: 8, color: 'eceae3', roof: 'e6e5df', top: 'cone', rise: 1.5, vane: true }
    },
    { t: 'wall', path: [[-6.5,-2],[-6.5,6.5],[6.5,6.5],[6.5,-2]], h: 1.7, thick: 0.45, color: 'd9d5ca', slot: 'trim' },
    {
      t: 'wall',
      path: [[-22,-8],[-24,2],[-18,11],[-6,15],[8,15],[20,11],[26,3],[24,-7]],
      h: 1.4,
      thick: 0.45,
      color: '8f897c',
      slot: 'trim'
    },
    { t: 'wall', path: [[-22,-8],[-10,-11],[6,-11],[24,-7]], h: 1.4, thick: 0.45, color: '8f897c', slot: 'trim' },
    { t: 'boxes', slot: 'trim', color: '6f6a60', at: [[-19,0,2,5,2.6,3.6,0]] }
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
