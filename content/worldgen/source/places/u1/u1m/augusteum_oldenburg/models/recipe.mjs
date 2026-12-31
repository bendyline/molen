// Augusteum, Oldenburg: Neo-Renaissance art house of pale yellow brick: two storeys of round-arched windows, a columned doorway with a balcony and a decorated frieze under the eaves.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'augusteum_oldenburg',
  title: 'Augusteum, Oldenburg',
  anchor: [8.21663642,53.13613083],
  heading: -26.565,
  description: 'Neo-Renaissance art house of pale yellow brick: two storeys of round-arched windows, a columned doorway with a balcony and a decorated frieze under the eaves.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-16.13,8.98],[17.36,8.5],[17.2,-9.2],[-16.36,-8.96]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'd2bd8c', trim: 'd9d4c6', roof: '5a5e64', base: 'a89c86', glass: '34424c', door: '4a3428' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 13.4,
      floors: [5.4,6.6,1.4],
      face: {
        style: 'arched',
        bay: 4.5,
        w: 2,
        h: 0.66,
        head: 'round',
        surround: 'arch',
        rows: { "0": { h: 0.6, w: 1.8 }, "1": { h: 0.74, w: 2.4, lights: [2,3] }, "2": 'blank' }
      },
      base: { h: 1.2, out: 0.14 },
      courses: [1],
      quoins: true,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 18, over: 0.45 }
    }
  ],
  parts: [
    { t: 'bands', ys: [11.55], h: 0.7, out: 0.07, color: 'a8a59a' },
    { t: 'door', w: 2.2, h: 3.9, y: 0.6, head: 'round', surround: 'arch' },
    { t: 'steps', n: 3, w: 3.6, h: 0.6, out: 1 },
    { t: 'column', at: [2.6,-9.6], y: 0.6, h: 4.4, r: 0.2, order: 'corinthian' },
    { t: 'column', at: [2.05,-9.6], y: 0.6, h: 4.4, r: 0.2, order: 'corinthian' },
    { t: 'column', at: [-0.85,-9.6], y: 0.6, h: 4.4, r: 0.2, order: 'corinthian' },
    { t: 'column', at: [-1.4,-9.6], y: 0.6, h: 4.4, r: 0.2, order: 'corinthian' },
    { t: 'balcony', w: 5, depth: 1, y: 5.5 },
    { t: 'chimneys', at: [[-9,0,17,0.9,0.9],[9,0,17,0.9,0.9]], color: 'b9a478' }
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
