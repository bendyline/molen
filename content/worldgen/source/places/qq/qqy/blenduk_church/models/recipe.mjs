// The Dome They Named a Church For: Protestant church in Semarang: white octagon under a red copper dome with a small white lantern, a columned portico and two white clock towers with little red domes.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'blenduk_church',
  title: 'The Dome They Named a Church For',
  anchor: [110.42748269,-6.96816669],
  heading: 135,
  description: 'Protestant church in Semarang: white octagon under a red copper dome with a small white lantern, a columned portico and two white clock towers with little red domes.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'eeece4', trim: 'f6f4ee', roof: '9e4a3c', base: 'cfccc2', glass: '3a4248', door: '3c2e24' },
  mat: { wall: 'plaster_lime', roof: 'metal_painted', trim: 'plaster_lime' },
  masses: [
    {
      of: {
        ring: [[6.43,15.58],[12.52,9.09],[10,6.58],[8.53,-3.27],[-1.32,-13.97],[3.08,-9.98],[2.24,-9.14],[-7.81,-7.88],[-8.44,-7.25],[-11.8,-10.19],[-16.41,-5.15],[-13.06,-2.23],[-13.68,-1.18],[-12.42,8.46],[-15.99,12.03],[-10.33,17.26],[-6.98,13.5],[-5.72,14.33],[3.5,13.07]]
      },
      h: 8.6,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.5, h: 0.62, surround: 'pediment', glass: '3a4248' },
      base: { h: 0.9 },
      pilasters: { bay: 3.6, w: 0.45, d: 0.14 },
      cornice: 'classical',
      roof: { type: 'hip', rise: 1.2, over: 0.25, color: '8a5a48' }
    },
    {
      of: { circle: [-2.1,2.6,9,8,22.5] },
      h: 14.2,
      floors: [9,5.2],
      face: { style: 'arched', bay: 3.4, w: 1.1, rows: { "0": 'blank' } },
      cornice: 'classical',
      base: false,
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { rect: [3.682,-12.314,4.7,4.7,-135] },
      h: 13,
      floors: [8.6,4.4],
      y: 0.03,
      face: { style: 'arched', bay: 4.7, n: 1, w: 1.5, h: 0.6, surround: 'pediment' },
      pilasters: { bay: 4.3, w: 0.5, d: 0.16 },
      cornice: 'classical',
      base: { h: 0.9 },
      roof: { type: 'flat' }
    },
    {
      of: { circle: [3.682,-12.314,1.95,8,22.5] },
      y: 13,
      h: 4.4,
      floors: 1,
      face: { style: 'arched', bay: 1.5, w: 0.7, h: 0.62, glass: '2a2a2e' },
      cornice: 'classical',
      base: false,
      roof: { type: 'dome', rise: 1.9, color: '9e4a3c', finial: 'ball' }
    },
    {
      of: { rect: [13.342,-2.234,4.7,4.7,-135] },
      h: 13,
      floors: [8.6,4.4],
      y: 0.03,
      face: { style: 'arched', bay: 4.7, n: 1, w: 1.5, h: 0.6, surround: 'pediment' },
      pilasters: { bay: 4.3, w: 0.5, d: 0.16 },
      cornice: 'classical',
      base: { h: 0.9 },
      roof: { type: 'flat' }
    },
    {
      of: { circle: [13.342,-2.234,1.95,8,22.5] },
      y: 13,
      h: 4.4,
      floors: 1,
      face: { style: 'arched', bay: 1.5, w: 0.7, h: 0.62, glass: '2a2a2e' },
      cornice: 'classical',
      base: false,
      roof: { type: 'dome', rise: 1.9, color: '9e4a3c', finial: 'ball' }
    },
    {
      of: { rect: [8.8,-7.55,9.4,7,-135] },
      y: 8.2,
      h: 1.3,
      floors: 1,
      face: 'blank',
      color: 'eeece4',
      base: false,
      cornice: 'classical',
      roof: { type: 'gable', pitch: 22, dir: 45, over: 0.25, gableColor: 'eeece4' }
    },
    {
      of: { rect: [8.8,-7.55,9.8,7.6,-135] },
      h: 0.6,
      floors: 1,
      face: 'blank',
      base: false,
      slot: 'base',
      roof: { type: 'flat' },
      y: 0.04
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [-2.1,2.6],
      y: 14.2,
      r: 8.3,
      n: 'round',
      drum: 0.6,
      rise: 7.2,
      shape: 'dome',
      ribs: 16,
      ribColor: '8c3c30',
      dome: 'a8503e',
      roofSlot: 'trim',
      color: 'eeece4',
      wins: 0,
      lantern: 0,
      finial: false
    },
    {
      t: 'cupola',
      at: [-2.1,2.6],
      y: 21.6,
      r: 1.5,
      n: 8,
      drum: 2.6,
      wins: 8,
      color: 'eeece4',
      rise: 1.4,
      shape: 'dome',
      dome: '9e4a3c',
      roofSlot: 'trim',
      finial: 'cross',
      finialH: 1.4
    },
    {
      t: 'sheet',
      faces: [
        [[6.011,11.2,-13.372],[5.966,11.525,-13.418],[5.839,11.801,-13.551],[5.649,11.985,-13.75],[5.424,12.05,-13.984],[5.2,11.985,-14.218],[5.01,11.801,-14.417],[4.883,11.525,-14.549],[4.838,11.2,-14.596],[4.883,10.875,-14.549],[5.01,10.599,-14.417],[5.2,10.415,-14.218],[5.424,10.35,-13.984],[5.649,10.415,-13.75],[5.839,10.599,-13.551],[5.966,10.875,-13.418]]
      ],
      color: '55595e',
      slot: 'glass'
    },
    {
      t: 'sheet',
      faces: [
        [[15.671,11.2,-3.292],[15.626,11.525,-3.338],[15.499,11.801,-3.471],[15.309,11.985,-3.67],[15.084,12.05,-3.904],[14.86,11.985,-4.138],[14.67,11.801,-4.337],[14.543,11.525,-4.469],[14.498,11.2,-4.516],[14.543,10.875,-4.469],[14.67,10.599,-4.337],[14.86,10.415,-4.138],[15.084,10.35,-3.904],[15.309,10.415,-3.67],[15.499,10.599,-3.471],[15.626,10.875,-3.338]]
      ],
      color: '55595e',
      slot: 'glass'
    },
    { t: 'column', at: [8.476,-12.357], y: 0.6, h: 7.6, r: 0.52, order: 'doric' },
    { t: 'column', at: [10.114,-10.647], y: 0.6, h: 7.6, r: 0.52, order: 'doric' },
    { t: 'column', at: [11.95,-8.731], y: 0.6, h: 7.6, r: 0.52, order: 'doric' },
    { t: 'column', at: [13.588,-7.021], y: 0.6, h: 7.6, r: 0.52, order: 'doric' },
    { t: 'box', at: [7.504,0.6,-6.308], size: [2.4,4.6,0.16], deg: -135, color: '3c2e24', slot: 'door' }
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
