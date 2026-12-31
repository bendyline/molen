// Chatham House: Dark brick Georgian town house on St James Square with a white door case, a blue door and an iron balcony at the first floor.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chatham_house',
  title: 'Chatham House',
  anchor: [-0.13604747,51.50774596],
  heading: -28.811,
  description: 'Dark brick Georgian town house on St James Square with a white door case, a blue door and an iron balcony at the first floor.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-11.12,10.66],[11.33,10.71],[11.35,-10.92],[9.52,-11.07],[-11.11,-10.97]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: '5c4236', trim: 'efeae0', base: '3f352f', roof: '575c62', glass: '3a434b', door: '1f3f86' },
  mat: { wall: 'brick', roof: 'slate' },
  ground: false,
  masses: [
    {
      of: 'plan',
      h: 17,
      floors: [4.3,4.6,3.8,3,1.9],
      base: { h: 0.5, out: 0.1 },
      courses: [1],
      cornice: 'simple',
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.25,
        h: 0.68,
        surround: 'flat',
        trim: 'efeae0',
        rows: { "1": { h: 0.76, w: 1.3, sillAt: 0.08 }, "4": { h: 0.6 } }
      },
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'balcony', edge: 0, w: 21, depth: 1, y: 4.4, rail: '1f2224', color: 'e8e4da' },
    { t: 'portal', edge: 0, u: 0.64, w: 3.4, h: 3.9, d: 0.4, doorW: 1.6, doorH: 3.1, color: 'f2efe8', slot: 'wall' },
    { t: 'steps', edge: 0, u: 0.64, w: 3.6, n: 3, out: 1.3 },
    {
      t: 'rods',
      color: '17191c',
      near: 2,
      lines: [
        [[-10.6,0,11.7],[-10.6,1.3,11.7],0.035],
        [[-9.98,0,11.7],[-9.98,1.3,11.7],0.035],
        [[-9.36,0,11.7],[-9.36,1.3,11.7],0.035],
        [[-8.74,0,11.7],[-8.74,1.3,11.7],0.035],
        [[-8.12,0,11.7],[-8.12,1.3,11.7],0.035],
        [[-7.5,0,11.7],[-7.5,1.3,11.7],0.035],
        [[-6.88,0,11.7],[-6.88,1.3,11.7],0.035],
        [[-6.26,0,11.7],[-6.26,1.3,11.7],0.035],
        [[-5.64,0,11.7],[-5.64,1.3,11.7],0.035],
        [[-5.02,0,11.7],[-5.02,1.3,11.7],0.035],
        [[-4.3999999999999995,0,11.7],[-4.3999999999999995,1.3,11.7],0.035],
        [[-3.7799999999999994,0,11.7],[-3.7799999999999994,1.3,11.7],0.035],
        [[-3.16,0,11.7],[-3.16,1.3,11.7],0.035],
        [[-2.539999999999999,0,11.7],[-2.539999999999999,1.3,11.7],0.035],
        [[-1.92,0,11.7],[-1.92,1.3,11.7],0.035],
        [[-1.299999999999999,0,11.7],[-1.299999999999999,1.3,11.7],0.035],
        [[-0.6799999999999997,0,11.7],[-0.6799999999999997,1.3,11.7],0.035],
        [[-0.0600000000000005,0,11.7],[-0.0600000000000005,1.3,11.7],0.035],
        [[0.5600000000000005,0,11.7],[0.5600000000000005,1.3,11.7],0.035],
        [[1.1799999999999997,0,11.7],[1.1799999999999997,1.3,11.7],0.035],
        [[-10.6,1.15,11.7],[1.2,1.15,11.7],0.045]
      ]
    },
    { t: 'rods', color: 'dddddd', lines: [[[2,6,10.8],[3.6,7.8,13],0.05]] },
    { t: 'sheet', slot: 'trim', color: '24305e', faces: [[[2.7,6.85,11.8],[3.6,7.8,13],[3.6,6,13],[2.7,5.3,11.8]]] },
    { t: 'chimneys', at: [[-9,-4,20.6,2.2,0.8],[9,-4,20.6,2.2,0.8]], pots: 4 }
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
