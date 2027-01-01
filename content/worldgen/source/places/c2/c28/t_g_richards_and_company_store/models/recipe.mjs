// T. G. Richards and Company Store: A small brick store of 1858: a red brick front with an arched door and two tall sash windows under a white wooden cornice and a stepped-up triangular gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 't_g_richards_and_company_store',
  title: 'T. G. Richards and Company Store',
  anchor: [-122.4863041,48.7548272],
  heading: -0.748239,
  description: 'A small brick store of 1858: a red brick front with an arched door and two tall sash windows under a white wooden cornice and a stepped-up triangular gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[7.5,4.32],[7.55,-4.32],[-7.49,-4.32],[-7.53,4.32]]}], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: '9a5a48', trim: 'e9e6da', roof: '55534f', base: '7d6a5c', glass: '39424a', door: '2e2a28' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 5.5,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'georgian', bay: 5, w: 0.8, h: 2, sillAt: 0.3 }, "2": 'blank' },
      base: { h: 0.5, out: 0.06 },
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: 'plan',
      grow: 0.14,
      y: 5.5,
      h: 0.7,
      slot: 'trim',
      color: 'e9e6da',
      face: 'blank',
      base: false,
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat', parapet: 0.2 }
    }
  ],
  parts: [
    { t: 'door', edge: 2, u: 0.17, w: 1.25, h: 3.2, head: 'round', surround: 'arch', steps: 2 },
    { t: 'window', edge: 2, u: 0.48, y: 2.2, w: 1.15, h: 2.35, head: 'flat', surround: 'lintel' },
    { t: 'window', edge: 2, u: 0.78, y: 2.2, w: 1.15, h: 2.35, head: 'flat', surround: 'lintel' },
    { t: 'window', edge: 2, u: 0.48, y: 0.08, w: 1.3, h: 0.4 },
    { t: 'window', edge: 2, u: 0.78, y: 0.08, w: 1.3, h: 0.4 },
    {
      t: 'front',
      mass: 1,
      edge: 2,
      shape: [[0,1],[0.56,0.34],[0.62,0.22],[1,0.22]],
      h: 2.4,
      thick: 0.35,
      out: 0.06,
      color: 'e9e6da'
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
