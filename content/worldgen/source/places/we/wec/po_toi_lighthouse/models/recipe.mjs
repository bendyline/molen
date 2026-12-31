// Po Toi Lighthouse: Po Toi Lighthouse at Nam Kok Tsui in Hong Kong: a small square white concrete light with slightly battered walls, the number 126, a railed flat top, standing on a granite outcrop with steps up to it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'po_toi_lighthouse',
  title: 'Po Toi Lighthouse',
  anchor: [114.2577,22.15684],
  heading: 0,
  description: 'Po Toi Lighthouse at Nam Kok Tsui in Hong Kong: a small square white concrete light with slightly battered walls, the number 126, a railed flat top, standing on a granite outcrop with steps up to it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'e9e7df', trim: 'e8e6de', roof: '5f6468', base: '9a968c', glass: '303c45', door: '4a4a46' },
  mat: { wall: 'concrete_plain', trim: 'concrete_plain', roof: 'slate', base: 'concrete_plain' },
  masses: [],
  parts: [
    { t: 'rock', at: [0,-0.5], w: 9, d: 8, h: 1.9, shape: 'table', rough: 0.1, seed: 5, color: '7a6a58' },
    {
      t: 'boxes',
      slot: 'base',
      color: '9a968c',
      at: [[0,1.2,0,4.4,1,4.4,0],[1.2,0,4.2,1.4,1.6,0.8,0],[1.2,0,4.9,1.4,1.1,0.7,0],[1.2,0,5.5,1.4,0.6,0.6,0]]
    },
    {
      t: 'beacon',
      at: [0,0],
      y: 2.2,
      h: 4.2,
      r: 1.8,
      top: 1.4,
      n: 4,
      color: 'e9e7df',
      door: { deg: 90, w: 0.8, h: 1.8, color: '4a4a46' },
      windows: false,
      gallery: { out: 0.22, style: 'corbel', color: '6a4a38' },
      lantern: false
    },
    { t: 'turned', at: [0,0], n: 10, slot: 'trim', color: '35424c', layers: [[6.4,0.35],[7.3,0.35],[7.5,0]] },
    { t: 'boxes', slot: 'trim', color: '2b2d30', at: [[0,4.3,1.56,0.8,0.45,0.08,0]] }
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
