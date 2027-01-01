// Bardsey Lighthouse: Bardsey Island lighthouse, a square tower banded red and white with a small white lantern, standing behind its low white base building; a tall white drum of the old fog signal to the west and slate-roofed keepers’ houses with chimneys on either side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bardsey_lighthouse',
  title: 'Bardsey Lighthouse',
  anchor: [-4.79983143,52.74988889],
  heading: -28,
  description: 'Bardsey Island lighthouse, a square tower banded red and white with a small white lantern, standing behind its low white base building; a tall white drum of the old fog signal to the west and slate-roofed keepers’ houses with chimneys on either side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[5.9,3.09],[4.49,1.12],[4.96,-1.29],[4.51,-2.75],[3.73,-4],[2.38,-4.92],[1.02,-5.44],[-0.44,-5.39],[-1.74,-4.86],[-2.82,-3.99],[-3.65,-2.8],[-4.01,-1.35],[-3.97,0.1],[-3.04,1.83],[-5.11,6.86],[-0.95,8.67],[1.21,3.46],[2.93,5.61]]
    },
    { ring: [[14.23,-0.65],[14.18,-7.85],[6.5,-8.05],[6.48,-0.69]] }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'f1f0ea', trim: 'eceae2', roof: '63686c', base: 'e3e1d9', glass: '3c474e', door: '4a4a48' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'slate', base: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 1, h: 0.48, sillAt: 0.26, lights: [2,2], surround: 'none', trim: 'eceae2' },
      base: { h: 0.3 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: 'plan:1',
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.2, w: 1, h: 0.48, sillAt: 0.26, lights: [2,2], surround: 'none', trim: 'eceae2' },
      base: { h: 0.3 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { rect: [26.3,-3.4,17.2,10.1,-1.7] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.2, w: 1, h: 0.48, sillAt: 0.26, lights: [2,2], surround: 'none', trim: 'eceae2' },
      base: { h: 0.3 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    },
    {
      of: { rect: [24.85,14.9,16.6,12.2,55.8] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.2, w: 1, h: 0.48, sillAt: 0.26, lights: [2,2], surround: 'none', trim: 'eceae2' },
      base: { h: 0.3 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0.3,-1],
      n: 4,
      deg: 0,
      h: 23.6,
      r: 3.35,
      top: 2.75,
      color: 'f1f0ea',
      marks: [[6.2,11.8,"b52a30"],[17.4,23.6,"b52a30"]],
      door: false,
      windows: { n: 4, from: 7.5, to: 20.5, w: 0.65, h: 1, deg: [0,90] },
      gallery: { out: 0.8, style: 'corbel', color: 'f1f0ea' },
      iron: 'e9e8e2',
      watch: false,
      lantern: { r: 1.8, h: 2.5, color: 'eceae4', sillColor: 'f1f0ea', roof: 'e4e2da', top: 'dome', vane: true }
    },
    { t: 'turned', at: [-11.2,2.4], n: 16, slot: 'wall', layers: [[-0.9,3.1],[7.6,3.05],[7.7,3.4],[8,3.4],[8.05,0.1]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'glass',
      color: '8b9396',
      at: [[-11.2,2.2,5.46,0.7,1,0.18,0],[-10.03,2.2,5.23,0.7,1,0.18,-22.5],[-9.04,2.2,4.56,0.7,1,0.18,-45],[-8.37,2.2,3.57,0.7,1,0.18,-67.5],[-8.14,2.2,2.4,0.7,1,0.18,90],[-8.37,2.2,1.23,0.7,1,0.18,-112.5],[-9.04,2.2,0.24,0.7,1,0.18,-135],[-10.03,2.2,-0.43,0.7,1,0.18,-157.5],[-11.2,2.2,-0.66,0.7,1,0.18,180],[-12.37,2.2,-0.43,0.7,1,0.18,-202.5],[-13.36,2.2,0.24,0.7,1,0.18,-225],[-14.03,2.2,1.23,0.7,1,0.18,-247.5],[-14.26,2.2,2.4,0.7,1,0.18,270],[-14.03,2.2,3.57,0.7,1,0.18,-292.5],[-13.36,2.2,4.56,0.7,1,0.18,-315],[-12.37,2.2,5.23,0.7,1,0.18,-337.5],[-11.2,3.9,5.46,0.7,1,0.18,0],[-10.03,3.9,5.23,0.7,1,0.18,-22.5],[-9.04,3.9,4.56,0.7,1,0.18,-45],[-8.37,3.9,3.57,0.7,1,0.18,-67.5],[-8.14,3.9,2.4,0.7,1,0.18,90],[-8.37,3.9,1.23,0.7,1,0.18,-112.5],[-9.04,3.9,0.24,0.7,1,0.18,-135],[-10.03,3.9,-0.43,0.7,1,0.18,-157.5],[-11.2,3.9,-0.66,0.7,1,0.18,180],[-12.37,3.9,-0.43,0.7,1,0.18,-202.5],[-13.36,3.9,0.24,0.7,1,0.18,-225],[-14.03,3.9,1.23,0.7,1,0.18,-247.5],[-14.26,3.9,2.4,0.7,1,0.18,270],[-14.03,3.9,3.57,0.7,1,0.18,-292.5],[-13.36,3.9,4.56,0.7,1,0.18,-315],[-12.37,3.9,5.23,0.7,1,0.18,-337.5],[-11.2,5.6,5.46,0.7,1,0.18,0],[-10.03,5.6,5.23,0.7,1,0.18,-22.5],[-9.04,5.6,4.56,0.7,1,0.18,-45],[-8.37,5.6,3.57,0.7,1,0.18,-67.5],[-8.14,5.6,2.4,0.7,1,0.18,90],[-8.37,5.6,1.23,0.7,1,0.18,-112.5],[-9.04,5.6,0.24,0.7,1,0.18,-135],[-10.03,5.6,-0.43,0.7,1,0.18,-157.5],[-11.2,5.6,-0.66,0.7,1,0.18,180],[-12.37,5.6,-0.43,0.7,1,0.18,-202.5],[-13.36,5.6,0.24,0.7,1,0.18,-225],[-14.03,5.6,1.23,0.7,1,0.18,-247.5],[-14.26,5.6,2.4,0.7,1,0.18,270],[-14.03,5.6,3.57,0.7,1,0.18,-292.5],[-13.36,5.6,4.56,0.7,1,0.18,-315],[-12.37,5.6,5.23,0.7,1,0.18,-337.5]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'e6e4dc',
      lines: [
        [[-11.2,9,5.6],[-9.98,9,5.36],0.05],
        [[-11.2,8,5.6],[-11.2,9,5.6],0.04],
        [[-9.98,9,5.36],[-8.94,9,4.66],0.05],
        [[-9.98,8,5.36],[-9.98,9,5.36],0.04],
        [[-8.94,9,4.66],[-8.24,9,3.62],0.05],
        [[-8.94,8,4.66],[-8.94,9,4.66],0.04],
        [[-8.24,9,3.62],[-8,9,2.4],0.05],
        [[-8.24,8,3.62],[-8.24,9,3.62],0.04],
        [[-8,9,2.4],[-8.24,9,1.18],0.05],
        [[-8,8,2.4],[-8,9,2.4],0.04],
        [[-8.24,9,1.18],[-8.94,9,0.14],0.05],
        [[-8.24,8,1.18],[-8.24,9,1.18],0.04],
        [[-8.94,9,0.14],[-9.98,9,-0.56],0.05],
        [[-8.94,8,0.14],[-8.94,9,0.14],0.04],
        [[-9.98,9,-0.56],[-11.2,9,-0.8],0.05],
        [[-9.98,8,-0.56],[-9.98,9,-0.56],0.04],
        [[-11.2,9,-0.8],[-12.42,9,-0.56],0.05],
        [[-11.2,8,-0.8],[-11.2,9,-0.8],0.04],
        [[-12.42,9,-0.56],[-13.46,9,0.14],0.05],
        [[-12.42,8,-0.56],[-12.42,9,-0.56],0.04],
        [[-13.46,9,0.14],[-14.16,9,1.18],0.05],
        [[-13.46,8,0.14],[-13.46,9,0.14],0.04],
        [[-14.16,9,1.18],[-14.4,9,2.4],0.05],
        [[-14.16,8,1.18],[-14.16,9,1.18],0.04],
        [[-14.4,9,2.4],[-14.16,9,3.62],0.05],
        [[-14.4,8,2.4],[-14.4,9,2.4],0.04],
        [[-14.16,9,3.62],[-13.46,9,4.66],0.05],
        [[-14.16,8,3.62],[-14.16,9,3.62],0.04],
        [[-13.46,9,4.66],[-12.42,9,5.36],0.05],
        [[-13.46,8,4.66],[-13.46,9,4.66],0.04],
        [[-12.42,9,5.36],[-11.2,9,5.6],0.05],
        [[-12.42,8,5.36],[-12.42,9,5.36],0.04]
      ]
    },
    {
      t: 'chimneys',
      at: [[22,-3.4,6.8,1.4,0.8,0],[30.5,-3.2,6.8,1.4,0.8,0],[21.5,12,6.8,0.8,1.3,-35],[28,16.5,6.8,0.8,1.3,-35]],
      color: 'eceae2',
      potColor: 'b06a4a'
    },
    { t: 'door', mass: 0, edge: 14, w: 1.1, h: 2.2, color: '4a4a48' },
    { t: 'wall', path: [[-17,10],[-6,13],[14,12],[20,2]], h: 1.2, thick: 0.45, color: 'dddbd2', slot: 'trim' }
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
