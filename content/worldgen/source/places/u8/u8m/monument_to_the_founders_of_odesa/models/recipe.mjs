// Monument to the Founders of Odesa: Monument to the Founders of Odesa as it stood from 2007 to 2022: Catherine II on a red granite column with four companions around its foot, on round stepped tiers of pale stone. The bronzes were removed in December 2022.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monument_to_the_founders_of_odesa',
  title: 'Monument to the Founders of Odesa',
  anchor: [30.73927778,46.48730556],
  heading: 0,
  description: 'Monument to the Founders of Odesa as it stood from 2007 to 2022: Catherine II on a red granite column with four companions around its foot, on round stepped tiers of pale stone. The bronzes were removed in December 2022.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  ground: false,
  tone: { base: 'c9c3b2', trim: '96604c', wall: 'c9c3b2', roof: 'c9c3b2' },
  mat: { base: 'stone_granite', trim: 'stone_granite', wall: 'stone_ashlar' },
  parts: [
    {
      t: 'turned',
      at: [0,0],
      layers: [[0,7.2],[0.25,7.2],[0.25,5.4],[0.5,5.4],[0.5,4.8],[0.8,4.8],[0.8,4.2],[1.1,4.2]],
      color: 'c9c3b2',
      slot: 'trim',
      n: 16,
      near: 0
    },
    { t: 'turned', at: [0,0], layers: [[1.1,3.5],[1.7,3.5]], color: 'bdb6a4', slot: 'trim', n: 16, near: 1 },
    { t: 'turned', at: [0,0], layers: [[1.7,3],[2.3,3]], color: 'c9c3b2', slot: 'trim', n: 16, near: 0 },
    {
      t: 'turned',
      at: [0,0],
      layers: [[2.3,2.45],[3.4,2.4],[3.45,2.65],[3.7,2.65]],
      color: 'b6ae9c',
      slot: 'trim',
      n: 16,
      near: 0
    },
    { t: 'turned', at: [0,0], layers: [[3.7,2.1],[4.4,2.1],[4.45,1.55]], color: '96604c', slot: 'trim', n: 16, near: 0 },
    {
      t: 'turned',
      at: [0,0],
      layers: [[4.45,1.3],[4.8,1.3],[4.9,1.05],[7.9,0.92],[8,1.1]],
      color: '96604c',
      slot: 'trim',
      n: 12
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[8,1.1],[8.25,1.15],[8.45,1.55],[8.65,1.45],[8.7,0.95]],
      color: '3f4a40',
      slot: 'trim',
      n: 12
    },
    { t: 'box', at: [0,2.6,2.42], size: [1.7,0.65,0.14], color: '5a4a34', slot: 'trim' },
    {
      t: 'turned',
      at: [1.0960155108391485,1.0960155108391487],
      layers: [[4.4,0.55],[4.95,0.55]],
      color: '96604c',
      slot: 'trim',
      n: 8,
      near: 1
    },
    {
      t: 'statue',
      at: [1.0960155108391485,1.0960155108391487],
      y: 4.95,
      h: 2.45,
      pedestal: [0,0],
      deg: 45,
      near: 1,
      color: '3f4a40',
      wear: 'coat',
      cape: true,
      hair: 'long',
      detail: 1.3,
      arms: ["down","hip"]
    },
    {
      t: 'turned',
      at: [1.0960155108391487,-1.0960155108391485],
      layers: [[4.4,0.55],[4.95,0.55]],
      color: '96604c',
      slot: 'trim',
      n: 8,
      near: 1
    },
    {
      t: 'statue',
      at: [1.0960155108391487,-1.0960155108391485],
      y: 4.95,
      h: 2.45,
      pedestal: [0,0],
      deg: 135,
      near: 1,
      color: '3f4a40',
      wear: 'coat',
      cape: false,
      hair: 'long',
      detail: 1.3,
      arms: ["bent","down"]
    },
    {
      t: 'turned',
      at: [-1.0960155108391485,-1.096015510839149],
      layers: [[4.4,0.55],[4.95,0.55]],
      color: '96604c',
      slot: 'trim',
      n: 8,
      near: 1
    },
    {
      t: 'statue',
      at: [-1.0960155108391485,-1.096015510839149],
      y: 4.95,
      h: 2.45,
      pedestal: [0,0],
      deg: 225,
      near: 1,
      color: '3f4a40',
      wear: 'coat',
      cape: true,
      hair: 'long',
      hat: 'tricorne',
      detail: 1.3,
      arms: ["down","hip"]
    },
    {
      t: 'turned',
      at: [-1.096015510839149,1.0960155108391485],
      layers: [[4.4,0.55],[4.95,0.55]],
      color: '96604c',
      slot: 'trim',
      n: 8,
      near: 1
    },
    {
      t: 'statue',
      at: [-1.096015510839149,1.0960155108391485],
      y: 4.95,
      h: 2.45,
      pedestal: [0,0],
      deg: 315,
      near: 1,
      color: '3f4a40',
      wear: 'coat',
      cape: false,
      hair: 'long',
      detail: 1.3,
      arms: ["bent","down"]
    },
    {
      t: 'statue',
      at: [0,0],
      y: 8.7,
      h: 3.2,
      pedestal: [0,0],
      deg: 0,
      color: '3f4a40',
      wear: 'dress',
      cape: true,
      hair: 'bun',
      hat: 'crown',
      detail: 2.6,
      arms: [[[0.19,0.65,0.03],[0.14,0.66,0.15],[0.12,0.67,0.17]],[[0.2,0.66,0.04],[0.27,0.57,0.14],[0.3,0.55,0.17]]],
      add: [
        { limb: [[0.1,0.63,0.19,0.022],[0.15,0.73,0.18,0.022]], k: 0.003, color: '3f4a40' },
        { limb: [[0,0.76,-0.1,0.1],[0,0.4,-0.16,0.14],[0,0.04,-0.24,0.16]], k: 0.05, color: '3f4a40' }
      ]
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
