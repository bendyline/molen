// Evita Museum: Museo Evita in Palermo, a mansion in cream plaster cut like stone: a low wing with an ornate Spanish window at the left, a four-storey tower with a small arched gallery under a tiled roof, and a classical part with balconies at the right. No building is mapped here; the size is an estimate behind the pavement of Lafinur street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'evita_museum',
  title: 'Evita Museum',
  anchor: [-58.4148425,-34.580696],
  heading: 0.7853981633974483,
  description: 'Museo Evita in Palermo, a mansion in cream plaster cut like stone: a low wing with an ornate Spanish window at the left, a four-storey tower with a small arched gallery under a tiled roof, and a classical part with balconies at the right. No building is mapped here; the size is an estimate behind the pavement of Lafinur street.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17.2,
    z: -17.1,
    step: 6,
    nx: 7,
    h: [-1.8,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.2,-1,-1,-1,-1,-1,-1,-0.6,-0.5,-0.4,-0.5,-0.5,-0.4,-0.4,-0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.4,0.6,0.6,0.5,0.5,0.6,0.6,0.9,1.1,1,0.8,0.7,0.8,0.5,1.6,1.5,1.2,1,0.8,0.7,0.4]
  }
};

const design = {
  deg: -17.6,
  front: 0,
  tone: {
    wall: 'dfd4b4',
    wall2: 'd8cba8',
    trim: 'e6dcc2',
    roof: 'a4604a',
    roof2: '9c9686',
    base: 'b9ae94',
    glass: '3c4244',
    door: '33271f',
    metal: '2b2c2c'
  },
  mat: {
    wall: 'stone_limestone',
    wall2: 'stone_limestone',
    trim: 'stone_limestone',
    roof: 'tile_ceramic',
    roof2: 'membrane',
    base: 'stone_granite'
  },
  masses: [
    {
      of: { rect: [4.84,-2.59,8.2,18,-17.6] },
      h: 14.6,
      floors: [4.6,4.4,4,1.6],
      face: {
        style: 'classical',
        n: 2,
        w: 1.3,
        h: 0.68,
        lights: [2,3],
        surround: 'flat',
        glass: '3c4244',
        frame: '5a4a3c',
        rows: { "0": { head: 'round', h: 0.7 }, "3": { none: true } }
      },
      base: { h: 0.9, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat', parapet: 1, slot: 'roof2' }
    },
    {
      of: { rect: [-2.05,-0.19,6.6,17.6,-17.6] },
      h: 12.6,
      floors: [4.6,4.2,3.8],
      face: {
        style: 'classical',
        n: 1,
        w: 1.1,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        glass: '3c4244',
        frame: '5a4a3c',
        rows: { "0": { none: true } }
      },
      base: { h: 0.9, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4, slot: 'roof2' }
    },
    {
      of: { rect: [-0.72,4.01,6.6,8.8,-17.6] },
      y: 12.6,
      h: 3.7,
      floors: 1,
      face: { style: 'blank' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 20, over: 0.9 }
    },
    {
      of: { rect: [-7.54,0.71,4.6,16,-17.6] },
      h: 8.4,
      floors: [4.2,4.2],
      face: 'blank',
      base: { h: 0.9, out: 0.08 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 20, over: 0.7 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 2.2, h: 3.7, head: 'round', surround: 'arch', color: '2a2320', steps: 1 },
    {
      t: 'window',
      near: 1,
      mass: 2,
      edge: 0,
      u: 0.33,
      y: 0.9,
      w: 1.3,
      h: 2.2,
      head: 'round',
      surround: 'arch',
      lights: [1,2]
    },
    {
      t: 'window',
      near: 1,
      mass: 2,
      edge: 0,
      u: 0.67,
      y: 0.9,
      w: 1.3,
      h: 2.2,
      head: 'round',
      surround: 'arch',
      lights: [1,2]
    },
    { t: 'balcony', near: 1, mass: 2, edge: 0, w: 4.4, depth: 0.7, y: 0.55 },
    { t: 'relief', near: 1, mass: 2, edge: 0, w: 5.4, y: 0.2, h: 0.3, d: 0.18 },
    { t: 'window', near: 1, mass: 3, edge: 0, y: 4.9, w: 1.3, h: 2.3, lights: [2,3], surround: 'pediment' },
    { t: 'relief', near: 1, mass: 3, edge: 0, w: 2.9, y: 4.5, h: 3.6, d: 0.12, color: 'd2c29a' },
    { t: 'balcony', near: 1, mass: 3, edge: 0, w: 2.8, depth: 0.7, y: 4.5 },
    { t: 'door', near: 1, mass: 3, edge: 0, w: 2.4, h: 3, head: 'segment', color: '26282a' },
    { t: 'balcony', near: 1, mass: 0, edge: 0, u: 0.27, w: 2, depth: 0.8, y: 9.1 },
    { t: 'balcony', near: 1, mass: 0, edge: 0, u: 0.73, w: 2, depth: 0.8, y: 9.1 },
    { t: 'balcony', near: 1, mass: 0, edge: 0, w: 6.4, depth: 0.8, y: 4.7 },
    { t: 'wall', near: 1, path: [[-6.86,10.78],[-2.67,9.45]], h: 1.2, thick: 0.35, slot: 'trim' }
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
