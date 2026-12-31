// Ezra's Tomb: Shrine at Al-Uzair on the Tigris, held to be the grave of the prophet Ezra: a low yellow-brick building with a pointed arcade toward the river and a blue-green tiled dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ezra_s_tomb',
  title: 'Ezra\'s Tomb',
  anchor: [47.4159555,31.3244201],
  heading: -0.765324,
  description: 'Shrine at Al-Uzair on the Tigris, held to be the grave of the prophet Ezra: a low yellow-brick building with a pointed arcade toward the river and a blue-green tiled dome.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18.4,
    z: -18.8,
    step: 6,
    nx: 7,
    h: [-1,-1.3,-1.4,-1.6,-2,-2.3,-2.5,-0.8,-0.8,-0.9,-1.1,-1.5,-1.8,-2,-0.4,-0.4,-0.3,-0.5,-0.9,-1.2,-1.4,-0.1,-0.1,0,0,-0.4,-0.7,-0.8,0,0,0,0,0,-0.3,-0.8,0,0,0,0,0,-0.3,-0.8,0,0,0,0,-0.3,-0.6,-0.8]
  }
};

const design = {
  front: 1,
  tone: {
    wall: 'c9ac82',
    wall2: 'bfa078',
    roof: 'c2ab88',
    trim: 'd8c19a',
    base: 'a88d68',
    glass: '39393a',
    door: '4f6f78',
    gold: 'c9a24a'
  },
  mat: { wall: 'brick', wall2: 'brick', roof: 'earth_adobe', trim: 'brick', base: 'brick' },
  masses: [
    {
      of: { ring: [[-4.4,12.5],[8.6,12.4],[8.6,-14.4],[-6.4,-14.6],[-6.4,-5.4],[-4.3,8.6]] },
      h: 6.6,
      floors: 1,
      face: { style: 'islamic', bay: 4.2, w: 1.5, h: 0.46, head: 'pointed', lights: [2,3], sillAt: 0.3 },
      faces: { "1": 'blank' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, coping: 'd8c19a' }
    },
    {
      of: { ring: [[-14.1,8.7],[-4.3,8.6],[-6.3,-5.4],[-14.1,-5.3]] },
      h: 4.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'islamic', bay: 3.6, w: 1.1, h: 0.42, head: 'pointed', lights: [2,2], sillAt: 0.36 },
      base: { h: 0.5, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6, coping: 'd8c19a' }
    },
    {
      of: { rect: [0.9,-2.2,10.4,10.4,0] },
      y: 6.6,
      h: 2.2,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.2 }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [0.9,-2.2],
      y: 8.8,
      r: 4.3,
      n: 'round',
      drum: 2.6,
      wins: 8,
      head: 'pointed',
      rise: 5.6,
      shape: 'pointed',
      swell: 1.04,
      dome: '3f97a0',
      roofSlot: 'trim',
      color: '4a8f98',
      finial: 'ball',
      finialH: 1.8
    },
    {
      t: 'arcade',
      mass: 0,
      edge: 1,
      depth: 2.9,
      thick: 0.6,
      h: 5.2,
      n: 7,
      w: 2.6,
      open: 4.3,
      head: 'pointed',
      rise: 0.25,
      roofColor: 'c2ab88'
    },
    {
      t: 'portal',
      mass: 0,
      edge: 1,
      u: 0.55,
      w: 5,
      h: 7.6,
      d: 3.5,
      doorW: 2.4,
      doorH: 4.6,
      head: 'pointed',
      slot: 'wall',
      doorColor: '4f6f78'
    },
    { t: 'relief', mass: 0, edge: 1, u: 0.55, y: 5.7, w: 3.4, h: 1, d: 3.6, color: '3f97a0' },
    { t: 'door', mass: 0, edge: 1, u: 0.12, w: 1.3, h: 2.5, head: 'pointed', surround: 'none' },
    { t: 'door', mass: 0, edge: 1, u: 0.34, w: 1.3, h: 2.5, head: 'pointed', surround: 'none' },
    { t: 'door', mass: 0, edge: 1, u: 0.78, w: 1.3, h: 2.5, head: 'pointed', surround: 'none' },
    { t: 'door', mass: 0, edge: 1, u: 0.93, w: 1.3, h: 2.5, head: 'pointed', surround: 'none' },
    { t: 'door', mass: 1, edge: 0, w: 1.4, h: 2.5, surround: 'flat' }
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
