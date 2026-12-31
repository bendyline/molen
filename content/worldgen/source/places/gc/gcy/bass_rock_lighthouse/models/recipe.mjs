// Bass Rock Lighthouse: Bass Rock Lighthouse in the Firth of Forth: a white round tower with an ochre upper drum, two galleries and a black diamond-glazed lantern, over a low white flat-roofed service building behind the old stone castle wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bass_rock_lighthouse',
  title: 'Bass Rock Lighthouse',
  anchor: [-2.64093441,56.0765989],
  heading: 13,
  description: 'Bass Rock Lighthouse in the Firth of Forth: a white round tower with an ochre upper drum, two galleries and a black diamond-glazed lantern, over a low white flat-roofed service building behind the old stone castle wall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -34,
    z: -8.5,
    step: 6,
    nx: 9,
    h: [-1.5,-0.3,0.6,1.4,2,2.7,3.3,4.4,5.6,-3.6,-2.4,-1.5,-0.8,-0.2,0.4,1.1,2.1,3.4,-5.6,-4.3,-3.4,-2.8,-2.3,-1.8,-0.9,0.1,1.3,-7.1,-5.9,-5,-4.6,-4.2,-3.9,-3,-2,-0.6,-8.5,-7.3,-6.3,-6.1,-6,-5.8,-5.2,-4,-2.5]
  }
};

const design = {
  tone: { wall: 'efede6', trim: 'e8e6de', roof: '5f6468', base: '8a8270', glass: '303c45', door: '3a3f45' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'membrane', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-18.3,6],[-18.2,4.4],[-3,3.6],[-3,-4.4],[-27.9,-3.7],[-28.1,6]] },
      h: 3.4,
      floors: 1,
      color: 'eeece5',
      face: { style: 'cottage', bay: 3.2, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4, color: '9a9b97' }
    }
  ],
  parts: [
    { t: 'wall', path: [[-30,9.5],[-16,9.5],[-6,8],[2,7],[7,3],[7,-3]], h: 4.6, thick: 1, color: '8a8270', slot: 'base' },
    {
      t: 'beacon',
      at: [0,0],
      h: 12.4,
      r: 3.25,
      top: 2.55,
      color: 'f1f0ea',
      marks: [[11.1,12.4,"c29a48"]],
      door: false,
      windows: { n: 2, deg: [0,270], from: 5.5, to: 9, w: 0.55, h: 0.9 },
      gallery: { out: 0.55, style: 'corbel', color: 'e6e4dc', deck: 'c29a48' },
      watch: { r: 2.15, h: 1.9, out: 0.35, color: 'c29a48' },
      lantern: {
        r: 1.8,
        h: 2.3,
        sill: 0.3,
        n: 12,
        bars: 'diamond',
        color: '24272b',
        roof: '24272b',
        top: 'dome',
        rise: 1.2,
        vane: true,
        ball: 0.3
      }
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
