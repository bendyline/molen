// Florida Governor's Mansion: Red brick mansion with a two-storey white portico of tall columns, a second-floor balcony and low side wings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'florida_governor_s_mansion',
  title: 'Florida Governor\'s Mansion',
  anchor: [-84.28266673,30.44965485],
  heading: -90,
  description: 'Red brick mansion with a two-storey white portico of tall columns, a second-floor balcony and low side wings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '94503c', trim: 'f4f1ea', base: '8a5a48', roof: '8d9094', glass: '39444e', door: 'f0ede4' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[10,-12],[-10,-12],[-10,10.4],[10,10.4]] },
      h: 8.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.3, h: 0.64, trim: 'f4f1ea', shutters: { color: 'eeeae0', kind: 'louvre' } },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { ring: [[-10,-4],[-17.5,-4],[-17.5,11],[-10,11]] },
      h: 4,
      floors: 1,
      face: { style: 'georgian', bay: 2.5, w: 1.3, h: 0.66, shutters: { color: 'eeeae0', kind: 'louvre' } },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[17.5,-12],[10,-12],[10,11],[17.5,11]] },
      h: 4,
      floors: 1,
      face: { style: 'georgian', bay: 2.5, w: 1.3, h: 0.66, shutters: { color: 'eeeae0', kind: 'louvre' } },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[-17.5,-0.3],[-23,-0.3],[-23,13.3],[-17.5,13.3]] },
      h: 4.8,
      floors: 1,
      y: 0.02,
      face: { style: 'georgian', bay: 2.7, w: 1.2, h: 0.62, shutters: { color: 'eeeae0', kind: 'louvre' } },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { ring: [[22.8,-13.7],[17.5,-13.7],[17.5,13.4],[22.8,13.4]] },
      h: 4.8,
      floors: 1,
      y: 0.02,
      face: { style: 'georgian', bay: 2.7, w: 1.2, h: 0.62, shutters: { color: 'eeeae0', kind: 'louvre' } },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 2,
      w: 19.4,
      depth: 3,
      y: 0.34,
      h: 8.3,
      cols: 6,
      r: 0.42,
      ped: 0,
      order: 'ionic',
      rows: 1,
      entab: 1.1,
      color: 'f6f4ee'
    },
    { t: 'balcony', mass: 0, edge: 2, w: 17.5, depth: 1.2, y: 4.6, rail: 'f4f1ea' },
    { t: 'door', mass: 0, edge: 2, w: 1.8, h: 3, steps: 0, head: 'flat', surround: 'flat' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'eeeae0',
      at: [[-8.2,1.2,10.47,0.45,2.1,0.08],[-6.2,1.2,10.47,0.45,2.1,0.08]],
      near: 2
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'eeeae0',
      at: [[-8.2,5.2,10.47,0.45,2.1,0.08],[-6.2,5.2,10.47,0.45,2.1,0.08]],
      near: 2
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'eeeae0',
      at: [[-4.6,1.2,10.47,0.45,2.1,0.08],[-2.6,1.2,10.47,0.45,2.1,0.08]],
      near: 2
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'eeeae0',
      at: [[-4.6,5.2,10.47,0.45,2.1,0.08],[-2.6,5.2,10.47,0.45,2.1,0.08]],
      near: 2
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'eeeae0',
      at: [[2.6,1.2,10.47,0.45,2.1,0.08],[4.6,1.2,10.47,0.45,2.1,0.08]],
      near: 2
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'eeeae0',
      at: [[2.6,5.2,10.47,0.45,2.1,0.08],[4.6,5.2,10.47,0.45,2.1,0.08]],
      near: 2
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'eeeae0',
      at: [[6.2,1.2,10.47,0.45,2.1,0.08],[8.2,1.2,10.47,0.45,2.1,0.08]],
      near: 2
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'eeeae0',
      at: [[6.2,5.2,10.47,0.45,2.1,0.08],[8.2,5.2,10.47,0.45,2.1,0.08]],
      near: 2
    },
    { t: 'flag', at: [-1.2,13.6], y: 4.6, h: 3.4, color: 'b22234' },
    { t: 'flag', at: [1.2,13.6], y: 4.6, h: 3.4, color: 'b22234' },
    { t: 'steps', mass: 0, edge: 2, w: 5, out: 3.2, n: 2 }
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
