// Palazzo Corpi: Palazzo Corpi in Beyoglu: a free-standing three-storey palazzo of pale stone with a central front of three open arches on columns over three more, a pediment above, arched windows in ornate frames and a broad entrance stair.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palazzo_corpi',
  title: 'Palazzo Corpi',
  anchor: [28.9729925,41.0302888],
  heading: -0.389677,
  description: 'Palazzo Corpi in Beyoglu: a free-standing three-storey palazzo of pale stone with a central front of three open arches on columns over three more, a pediment above, arched windows in ornate frames and a broad entrance stair.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-10.59,11.89],[10.63,11.95],[10.57,-11.9],[-10.64,-11.95]]}], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'd8d0bc', trim: 'e6e0d0', base: 'b4aa96', roof: '8a8478', glass: '2b343a', door: '3a2e26' },
  mat: { wall: 'stone_limestone', roof: 'membrane', trim: 'stone_marble' },
  masses: [
    {
      of: 'plan',
      h: 16.4,
      floors: [6,6,4.4],
      face: {
        style: 'palazzo',
        bay: 3.1,
        w: 1.35,
        h: 0.66,
        sillAt: 0.18,
        surround: 'hood',
        trim: 'e6e0d0',
        frame: 'e4e0d4',
        lights: [2,4],
        rows: { "0": { head: 'round', surround: 'arch', h: 0.62 }, "2": { head: 'round', surround: 'arch', h: 0.6 } }
      },
      base: { h: 1.8, out: 0.18 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      quoins: 'e6e0d0',
      roof: { type: 'flat', parapet: 1.1 }
    },
    { of: { rect: [10.375,0,0.55,11.4,0] }, y: 0.02, h: 16.43, face: 'blank', hidden: true }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 1,
      edge: 1,
      depth: 1.3,
      y: 1.8,
      h: 5.6,
      bay: 3.7,
      w: 2.7,
      open: 4.7,
      thick: 0.45,
      head: 'round',
      color: 'd8d0bc',
      roof: 0.3
    },
    {
      t: 'arcade',
      mass: 1,
      edge: 1,
      depth: 1.3,
      y: 7.9,
      h: 5.6,
      bay: 3.7,
      w: 2.7,
      open: 4.7,
      thick: 0.45,
      head: 'round',
      color: 'd8d0bc',
      roof: 0.3
    },
    { t: 'column', at: [12.25,-5.5], y: 1.8, h: 3.4, r: 0.24, order: 'corinthian', color: 'e6e0d0' },
    { t: 'column', at: [12.25,-5.5], y: 7.9, h: 3.4, r: 0.22, order: 'corinthian', color: 'e6e0d0' },
    { t: 'column', at: [12.25,-1.85], y: 1.8, h: 3.4, r: 0.24, order: 'corinthian', color: 'e6e0d0' },
    { t: 'column', at: [12.25,-1.85], y: 7.9, h: 3.4, r: 0.22, order: 'corinthian', color: 'e6e0d0' },
    { t: 'column', at: [12.25,1.85], y: 1.8, h: 3.4, r: 0.24, order: 'corinthian', color: 'e6e0d0' },
    { t: 'column', at: [12.25,1.85], y: 7.9, h: 3.4, r: 0.22, order: 'corinthian', color: 'e6e0d0' },
    { t: 'column', at: [12.25,5.5], y: 1.8, h: 3.4, r: 0.24, order: 'corinthian', color: 'e6e0d0' },
    { t: 'column', at: [12.25,5.5], y: 7.9, h: 3.4, r: 0.22, order: 'corinthian', color: 'e6e0d0' },
    { t: 'box', at: [11.3,13.5,0], size: [2.1,2.9,11.9], color: 'd8d0bc', deg: 0, slot: 'wall' },
    { t: 'box', at: [11.4,16.4,0], size: [2.5,0.35,12.4], color: 'e6e0d0', deg: 0, slot: 'trim' },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'e6e0d0',
      faces: [
        [[12.4,16.75,6.2],[12.4,16.75,-6.2],[12.4,19.2,0]],
        [[10.2,16.75,-6.2],[10.2,16.75,6.2],[10.2,19.2,0]],
        [[12.4,16.75,-6.2],[10.2,16.75,-6.2],[10.2,19.2,0],[12.4,19.2,0]],
        [[10.2,16.75,6.2],[12.4,16.75,6.2],[12.4,19.2,0],[10.2,19.2,0]]
      ]
    },
    { t: 'window', at: [12.38,-2.8], deg: -90, y: 14, w: 1.3, h: 1.6, head: 'round', surround: 'arch', trim: 'e6e0d0' },
    { t: 'window', at: [12.38,0], deg: -90, y: 14, w: 1.3, h: 1.6, head: 'round', surround: 'arch', trim: 'e6e0d0' },
    { t: 'window', at: [12.38,2.8], deg: -90, y: 14, w: 1.3, h: 1.6, head: 'round', surround: 'arch', trim: 'e6e0d0' },
    { t: 'balustrade', mass: 0, edges: [0,2,3], y: 17.5, h: 0.9, color: 'e6e0d0' },
    { t: 'steps', at: [13.6,0], deg: -90, w: 8, n: 9, h: 1.8, out: 0.2 },
    { t: 'flag', at: [10,0], y: 18.5, h: 6, color: 'b03030' }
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
