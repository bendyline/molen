// Liselund: Old Liselund (Gammel Slot) on Møn: a small whitewashed neoclassical summer house on a T-shaped plan, with tall many-paned windows, a deep thatched roof and two white chimneys, set in a landscape garden.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'liselund',
  title: 'Liselund',
  anchor: [12.5244495,54.99906118],
  heading: -74.0546041,
  description: 'Old Liselund (Gammel Slot) on Møn: a small whitewashed neoclassical summer house on a T-shaped plan, with tall many-paned windows, a deep thatched roof and two white chimneys, set in a landscape garden.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-0.93,-4.58],[-10.34,-3.85],[-11.55,-2.44],[-10.93,4.69],[-9.17,6.5],[-0.79,5.88],[-0.52,9.37],[9.82,8.74],[9.57,4.17],[11.32,4.03],[10.69,-3.8],[8.94,-3.66],[8.56,-8.72],[-1.22,-8.06]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  tone: { wall: 'e8e5da', trim: 'f2f0e8', base: 'a9a498', roof: '766a54', glass: '2e3a40', door: 'd8d6cc' },
  mat: { wall: 'plaster_lime', roof: 'thatch' },
  masses: [
    {
      of: 'plan',
      h: 4.8,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.3,
        h: 3.1,
        sillAt: 0.14,
        lights: [3,5],
        surround: 'flat',
        trim: 'f2f0e8',
        frame: 'f4f2ea'
      },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'halfhip', pitch: 47, over: 0.6 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 6, w: 1.5, h: 3, head: 'round', surround: true },
    { t: 'chimneys', at: [[-4,0.5,11.6,0.9,0.9,0],[5,0.5,11.6,0.9,0.9,0]] },
    { t: 'dormers', mass: 0, edges: [4], n: 2, w: 1.1, h: 0.8, roof: 'round' }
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
