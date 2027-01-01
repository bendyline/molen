// Royal Aruba Aloe: The Royal Aruba Aloe factory and museum at Hato: a low ochre plastered building with green windows and blue company lettering, a raised entrance pavilion with a tall arched recess, a round green anniversary badge and a red tile roof, with a second small tile roof at the end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'royal_aruba_aloe',
  title: 'Royal Aruba Aloe',
  anchor: [-70.03749936,12.54106877],
  heading: -9.689,
  description: 'The Royal Aruba Aloe factory and museum at Hato: a low ochre plastered building with green windows and blue company lettering, a raised entrance pavilion with a tall arched recess, a round green anniversary badge and a red tile roof, with a second small tile roof at the end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-24.1,15.3],[24.16,14.97],[24.02,-10.18],[17.49,-10.12],[17.57,-15.73],[-24.17,-15.46]]}],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c89c48', trim: 'd8ae54', roof: '8a8478', base: '9a7a40', glass: '24342c', door: '2c4a3a' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'modern', bay: 5, w: 1.6, h: 1.4, sillAt: 0.25, frame: '2e5a46' },
        "4": { style: 'modern', bay: 6, w: 1.4, h: 1.2, sillAt: 0.3, frame: '2e5a46' }
      },
      base: { h: 0.3, out: 0.05 },
      cornice: 'band',
      corniceColor: 'd8ae54',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [1,14.4,9.4,3.6,0] },
      h: 7.2,
      floors: 1,
      face: 'blank',
      color: 'd8ae54',
      cornice: 'band',
      corniceColor: 'd8ae54',
      roof: { type: 'hip', rise: 1.5, over: 0.35, color: '9a4a34' },
      y: 0.02
    },
    {
      of: { rect: [21.2,12.2,6.6,6.4,0] },
      h: 5.6,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: 'd8ae54',
      roof: { type: 'hip', rise: 1.5, over: 0.35, color: '9a4a34' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 4.6, h: 5.4, head: 'round', color: '3a3428', lights: [4,3] },
    { t: 'box', at: [-1.9,0,16.3], size: [0.7,6,0.3], color: 'c89c48' },
    { t: 'box', at: [3.9,0,16.3], size: [0.7,6,0.3], color: 'c89c48' },
    { t: 'box', at: [1,6.05,16.3], size: [6.5,0.25,0.3], color: 'c89c48' },
    { t: 'rods', lines: [[[1,6.25,16.2],[1,6.25,16.55],1.15]], color: '2e5a46' },
    { t: 'rods', lines: [[[1,6.25,16.5],[1,6.25,16.62],0.9]], color: 'e8e4d0' },
    { t: 'sign', at: [1,16.66], deg: 0, y: 5.95, h: 0.62, text: '125', color: '2e5a46', w: 1.4, weight: 0.2 },
    {
      t: 'sign',
      at: [-13.8,15.36],
      deg: 0,
      y: 2.95,
      h: 0.85,
      text: 'ARUBA ALOE BALM N.V.',
      color: '1e4a8a',
      w: 17,
      weight: 0.19
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 3.1000000000000014,
      y: 1,
      w: 2.3,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,2],
      frame: '2e5a46',
      trim: 'd8ae54'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 8.100000000000001,
      y: 1,
      w: 2.3,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,2],
      frame: '2e5a46',
      trim: 'd8ae54'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 13.100000000000001,
      y: 1,
      w: 2.3,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,2],
      frame: '2e5a46',
      trim: 'd8ae54'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 17.6,
      y: 1,
      w: 2.3,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,2],
      frame: '2e5a46',
      trim: 'd8ae54'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 33.1,
      y: 1,
      w: 2.3,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,2],
      frame: '2e5a46',
      trim: 'd8ae54'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 37.6,
      y: 1,
      w: 2.3,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,2],
      frame: '2e5a46',
      trim: 'd8ae54'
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
