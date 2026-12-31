// New Palace, Potsdam: The New Palace in Potsdam: a very long baroque range in red brick with sandstone giant pilasters, a statue-lined attic, a pedimented centre under a tall green dome crowned by a gilt figure group, and wings round the western court of honour.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'new_palace_potsdam',
  title: 'New Palace, Potsdam',
  anchor: [13.0156766,52.401301],
  heading: 266,
  description: 'The New Palace in Potsdam: a very long baroque range in red brick with sandstone giant pilasters, a statue-lined attic, a pedimented centre under a tall green dome crowned by a gilt figure group, and wings round the western court of honour.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a9594a', trim: 'd9c8a0', roof: '7ea38f', base: 'b9a684', glass: '39444c', door: '4a3a2c' },
  mat: { wall: 'brick', roof: 'metal_copper', trim: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-75,29],[76,29],[76,0],[-75,0]] },
      h: 16,
      floors: [10,6],
      face: {
        style: 'classical',
        bay: 4.6,
        w: 1.7,
        h: 0.66,
        lights: [2,4],
        surround: 'hood',
        trim: 'd9c8a0',
        frame: 'eae4d4',
        rows: { "1": { head: 'round', w: 1.5, h: 0.45, surround: 'flat' } }
      },
      base: { h: 1.4 },
      courses: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.4, coping: 'd9c8a0' },
      pilasters: { bay: 4.6, w: 0.9, d: 0.35, color: 'd9c8a0' }
    },
    {
      of: { ring: [[-18,34],[18,34],[18,-3],[-18,-3]] },
      h: 18.5,
      floors: [10,6],
      face: {
        style: 'arched',
        bay: 4.8,
        w: 2.2,
        h: 0.66,
        lights: [2,4],
        surround: 'hood',
        trim: 'd9c8a0',
        frame: 'eae4d4',
        rows: { "1": { head: 'round', w: 1.7, h: 0.5 } }
      },
      base: { h: 1.4 },
      courses: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.6, coping: 'd9c8a0' },
      pilasters: { bay: 4.6, w: 0.9, d: 0.35, color: 'd9c8a0' },
      y: 0.02
    },
    {
      of: { ring: [[-106,24.6],[-75,24.6],[-75,11],[-106,11]] },
      h: 11,
      floors: [10,6],
      face: {
        style: 'classical',
        bay: 4.6,
        w: 1.7,
        h: 0.66,
        lights: [2,4],
        surround: 'hood',
        trim: 'd9c8a0',
        frame: 'eae4d4',
        rows: { "1": { head: 'round', w: 1.5, h: 0.45, surround: 'flat' } }
      },
      base: { h: 1.4 },
      courses: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.4, coping: 'd9c8a0' },
      pilasters: { bay: 4.6, w: 0.9, d: 0.35, color: 'd9c8a0' },
      y: 0.02
    },
    {
      of: { ring: [[76,26],[107.6,26],[107.6,11],[76,11]] },
      h: 11,
      floors: [10,6],
      face: {
        style: 'classical',
        bay: 4.6,
        w: 1.7,
        h: 0.66,
        lights: [2,4],
        surround: 'hood',
        trim: 'd9c8a0',
        frame: 'eae4d4',
        rows: { "1": { head: 'round', w: 1.5, h: 0.45, surround: 'flat' } }
      },
      base: { h: 1.4 },
      courses: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.4, coping: 'd9c8a0' },
      pilasters: { bay: 4.6, w: 0.9, d: 0.35, color: 'd9c8a0' },
      y: 0.02
    },
    {
      of: { ring: [[-104.4,11],[-93.6,11],[-93.6,-16],[-104.4,-16]] },
      h: 11,
      floors: [10,6],
      face: {
        style: 'classical',
        bay: 4.6,
        w: 1.7,
        h: 0.66,
        lights: [2,4],
        surround: 'hood',
        trim: 'd9c8a0',
        frame: 'eae4d4',
        rows: { "1": { head: 'round', w: 1.5, h: 0.45, surround: 'flat' } }
      },
      base: { h: 1.4 },
      courses: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.4, coping: 'd9c8a0' },
      pilasters: { bay: 4.6, w: 0.9, d: 0.35, color: 'd9c8a0' },
      y: 0.02
    },
    {
      of: { ring: [[95,12],[106.2,12],[106.2,-14.6],[95,-14.6]] },
      h: 11,
      floors: [10,6],
      face: {
        style: 'classical',
        bay: 4.6,
        w: 1.7,
        h: 0.66,
        lights: [2,4],
        surround: 'hood',
        trim: 'd9c8a0',
        frame: 'eae4d4',
        rows: { "1": { head: 'round', w: 1.5, h: 0.45, surround: 'flat' } }
      },
      base: { h: 1.4 },
      courses: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.4, coping: 'd9c8a0' },
      pilasters: { bay: 4.6, w: 0.9, d: 0.35, color: 'd9c8a0' },
      y: 0.02
    },
    {
      of: { ring: [[-75,0],[-56,0],[-56,-19],[-75,-19]] },
      h: 16,
      floors: [10,6],
      face: {
        style: 'classical',
        bay: 4.6,
        w: 1.7,
        h: 0.66,
        lights: [2,4],
        surround: 'hood',
        trim: 'd9c8a0',
        frame: 'eae4d4',
        rows: { "1": { head: 'round', w: 1.5, h: 0.45, surround: 'flat' } }
      },
      base: { h: 1.4 },
      courses: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.4, coping: 'd9c8a0' },
      pilasters: { bay: 4.6, w: 0.9, d: 0.35, color: 'd9c8a0' },
      y: 0.02
    },
    {
      of: { ring: [[56,1],[76,1],[76,-18],[56,-18]] },
      h: 16,
      floors: [10,6],
      face: {
        style: 'classical',
        bay: 4.6,
        w: 1.7,
        h: 0.66,
        lights: [2,4],
        surround: 'hood',
        trim: 'd9c8a0',
        frame: 'eae4d4',
        rows: { "1": { head: 'round', w: 1.5, h: 0.45, surround: 'flat' } }
      },
      base: { h: 1.4 },
      courses: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.4, coping: 'd9c8a0' },
      pilasters: { bay: 4.6, w: 0.9, d: 0.35, color: 'd9c8a0' },
      y: 0.02
    },
    {
      of: { ring: [[-82,-19],[-49,-19],[-49,-34.6],[-82,-34.6]] },
      h: 16,
      floors: [10,6],
      face: {
        style: 'classical',
        bay: 4.6,
        w: 1.7,
        h: 0.66,
        lights: [2,4],
        surround: 'hood',
        trim: 'd9c8a0',
        frame: 'eae4d4',
        rows: { "1": { head: 'round', w: 1.5, h: 0.45, surround: 'flat' } }
      },
      base: { h: 1.4 },
      courses: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.4, coping: 'd9c8a0' },
      pilasters: { bay: 4.6, w: 0.9, d: 0.35, color: 'd9c8a0' },
      y: 0.02
    },
    {
      of: { ring: [[51,-18],[83,-18],[83,-33.8],[51,-33.8]] },
      h: 16,
      floors: [10,6],
      face: {
        style: 'classical',
        bay: 4.6,
        w: 1.7,
        h: 0.66,
        lights: [2,4],
        surround: 'hood',
        trim: 'd9c8a0',
        frame: 'eae4d4',
        rows: { "1": { head: 'round', w: 1.5, h: 0.45, surround: 'flat' } }
      },
      base: { h: 1.4 },
      courses: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.4, coping: 'd9c8a0' },
      pilasters: { bay: 4.6, w: 0.9, d: 0.35, color: 'd9c8a0' },
      y: 0.02
    },
    {
      of: { rect: [0,14,22,20,0] },
      y: 16,
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.6 },
      pilasters: { bay: 4, w: 0.8, d: 0.3, color: 'd9c8a0' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'front', near: 1, mass: 1, edge: 0, shape: 'triangle', w: 20, h: 5, thick: 0.6, out: 0.2 },
    { t: 'portico', mass: 1, edge: 0, w: 16, depth: 1.6, h: 14, n: 6, r: 0.6, order: 'corinthian', ped: 0 },
    {
      t: 'dome',
      at: [0,14],
      y: 23.06,
      r: 10,
      n: 16,
      drum: 9,
      wins: 16,
      columns: 16,
      rise: 10,
      ribs: 16,
      color: 'd9c8a0',
      dome: '7ea38f',
      roofSlot: 'roof',
      lantern: 5,
      lanternR: 2.2,
      finial: false
    },
    { t: 'statue', near: 1, at: [0,14], y: 48, h: 6, color: 'd8b34a', pedestal: [2.4,1.4] },
    {
      t: 'dome',
      near: 1,
      at: [-99,3],
      y: 11,
      r: 4,
      n: 8,
      drum: 3,
      wins: 8,
      rise: 3.8,
      color: 'd9c8a0',
      dome: '7ea38f',
      finial: 'ball'
    },
    {
      t: 'dome',
      near: 1,
      at: [101,3],
      y: 11,
      r: 4,
      n: 8,
      drum: 3,
      wins: 8,
      rise: 3.8,
      color: 'd9c8a0',
      dome: '7ea38f',
      finial: 'ball'
    },
    {
      t: 'dome',
      near: 1,
      at: [-65.5,-27],
      y: 16,
      r: 5,
      n: 8,
      drum: 3,
      wins: 8,
      rise: 4.75,
      color: 'd9c8a0',
      dome: '7ea38f',
      finial: 'ball'
    },
    {
      t: 'dome',
      near: 1,
      at: [67,-26],
      y: 16,
      r: 5,
      n: 8,
      drum: 3,
      wins: 8,
      rise: 4.75,
      color: 'd9c8a0',
      dome: '7ea38f',
      finial: 'ball'
    },
    { t: 'balustrade', mass: 0, edges: [0], d: -0.2 },
    { t: 'statue', near: 2, at: [-71,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [-65.7,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [-60.4,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [-55.1,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [-49.8,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [-44.5,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [-39.2,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [-33.9,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [-28.6,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [-23.300000000000004,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [23,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [28.3,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [33.6,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [38.9,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [44.2,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [49.5,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [54.8,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [60.1,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [65.4,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [70.69999999999999,28.4], y: 17.4, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [-15,33.4], y: 20.1, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [-10,33.4], y: 20.1, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [-5,33.4], y: 20.1, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [0,33.4], y: 20.1, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [5,33.4], y: 20.1, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [10,33.4], y: 20.1, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'statue', near: 2, at: [15,33.4], y: 20.1, h: 2.4, color: 'cfc6b0', pedestal: [0.8,0.5] },
    { t: 'door', mass: 1, edge: 0, w: 3, h: 5, head: 'round' }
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
