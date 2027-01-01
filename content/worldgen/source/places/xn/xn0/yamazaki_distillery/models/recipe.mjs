// Yamazaki distillery: Brick distillery block with a white parapet bearing the name, a white hexagonal emblem on the end and a tapered kiln tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yamazaki_distillery',
  title: 'Yamazaki distillery',
  anchor: [135.6749964,34.8931469],
  heading: -17.879,
  description: 'Brick distillery block with a white parapet bearing the name, a white hexagonal emblem on the end and a tapered kiln tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[22.22,-12.18],[-18.05,-11.78],[-18,-15.12],[-22.34,-15.22],[-21.96,15.52],[10.56,15.2],[10.7,13.19],[22.31,13.07]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: '80584a', wall2: 'e6e2d8', trim: 'eeeae0', base: '6a5a52', roof: '6c6a68', glass: '2a3038', door: '2c2a28' },
  mat: { wall: 'brick', wall2: 'concrete_panel', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 17,
      floors: 5,
      face: {
        style: 'slits',
        bay: 3.4,
        w: 0.9,
        h: 0.34,
        head: 'flat',
        rows: { "0": { style: 'modern', bay: 4, w: 2.4, h: 0.55 }, "2": { style: 'slits', w: 0.9, h: 0.34, head: 'round' } }
      },
      faces: { "3": { style: 'slits', bay: 7, w: 0.8, h: 0.3, n: 2 } },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: 'plan',
      grow: 0.15,
      y: 17,
      h: 2,
      slot: 'wall2',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'trim',
      color: 'f4f2ec',
      faces: [[[-22.6,11,-6.5],[-22.6,15.6,-2.5],[-22.6,15.6,5.5],[-22.6,11,9.5],[-22.6,6.4,5.5],[-22.6,6.4,-2.5]]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '26262a',
      at: [[-22.75,12,1.5,0.08,2.6,0.35],[-22.75,12,-0.3,0.08,1.6,0.3],[-22.75,12,3.3,0.08,1.6,0.3],[-22.75,11.7,1.5,0.08,0.35,3.9],[-22.75,8.2,-0.5,0.08,2.4,0.3],[-22.75,9,0,0.08,0.3,1.2],[-22.75,10,2.4,0.08,0.3,2.6],[-22.75,9.1,2.4,0.08,0.3,2.2],[-22.75,7.8,2.4,0.08,0.3,2.8],[-22.75,8.1,3.4,0.08,1,0.3],[-22.75,8.1,1.4,0.08,1,0.3]]
    },
    {
      t: 'turned',
      at: [14,-7],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: '72503f',
      layers: [[0,6.2],[19,6.2],[27,3],[27.2,3.4],[28,3.4],[30,0.6]]
    },
    { t: 'canopy', mass: 0, edge: 4, u: 0.25, w: 10, depth: 3, y: 3.4, posts: 3, color: '4a4844' },
    { t: 'door', mass: 0, edge: 4, u: 0.25, w: 3, h: 3, steps: 1 },
    {
      t: 'sign',
      at: [-22.38,0.2],
      deg: 89.3,
      y: 17.55,
      h: 0.85,
      text: 'SUNTORY YAMAZAKI DISTILLERY',
      color: '22242a',
      w: 21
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
