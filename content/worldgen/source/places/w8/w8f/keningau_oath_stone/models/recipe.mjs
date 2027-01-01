// Keningau Oath Stone: The oath stone of Keningau: an upright reddish-brown rock with a black tablet of white lettering, set in a small rock garden with log-style railings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'keningau_oath_stone',
  title: 'Keningau Oath Stone',
  anchor: [116.1581037,5.3448768],
  heading: 0,
  description: 'The oath stone of Keningau: an upright reddish-brown rock with a black tablet of white lettering, set in a small rock garden with log-style railings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  mat: { base: 'stone_sandstone', trim: 'metal_painted' },
  parts: [
    {
      t: 'sheet',
      slot: 'base',
      color: '6f4d40',
      faces: [
        [[-0.62,-0.2,0.3],[0.6,-0.2,0.3],[0.7,1,0.3],[-0.7,1.05,0.3]],
        [[-0.7,1.05,-0.3],[0.7,1,-0.3],[0.6,-0.2,-0.3],[-0.62,-0.2,-0.3]],
        [[-0.62,-0.2,0.3],[-0.62,-0.2,-0.3],[0.6,-0.2,-0.3],[0.6,-0.2,0.3]],
        [[0.6,-0.2,0.3],[0.6,-0.2,-0.3],[0.7,1,-0.3],[0.7,1,0.3]],
        [[0.7,1,0.3],[0.7,1,-0.3],[-0.7,1.05,-0.3],[-0.7,1.05,0.3]],
        [[-0.7,1.05,0.3],[-0.7,1.05,-0.3],[-0.62,-0.2,-0.3],[-0.62,-0.2,0.3]]
      ]
    },
    {
      t: 'sheet',
      slot: 'base',
      color: '735043',
      faces: [
        [[-0.7,1.05,0.3],[0.7,1,0.3],[0.92,2.05,0.3],[0.76,2.52,0.3],[-0.86,2.3,0.3]],
        [[-0.86,2.3,-0.3],[0.76,2.52,-0.3],[0.92,2.05,-0.3],[0.7,1,-0.3],[-0.7,1.05,-0.3]],
        [[-0.7,1.05,0.3],[-0.7,1.05,-0.3],[0.7,1,-0.3],[0.7,1,0.3]],
        [[0.7,1,0.3],[0.7,1,-0.3],[0.92,2.05,-0.3],[0.92,2.05,0.3]],
        [[0.92,2.05,0.3],[0.92,2.05,-0.3],[0.76,2.52,-0.3],[0.76,2.52,0.3]],
        [[0.76,2.52,0.3],[0.76,2.52,-0.3],[-0.86,2.3,-0.3],[-0.86,2.3,0.3]],
        [[-0.86,2.3,0.3],[-0.86,2.3,-0.3],[-0.7,1.05,-0.3],[-0.7,1.05,0.3]]
      ]
    },
    {
      t: 'sheet',
      slot: 'base',
      color: '69483c',
      faces: [
        [[-0.86,2.3,0.27],[0.76,2.52,0.27],[0.28,2.76,0.27],[-0.34,2.82,0.27],[-0.66,2.66,0.27]],
        [[-0.66,2.66,-0.27],[-0.34,2.82,-0.27],[0.28,2.76,-0.27],[0.76,2.52,-0.27],[-0.86,2.3,-0.27]],
        [[-0.86,2.3,0.27],[-0.86,2.3,-0.27],[0.76,2.52,-0.27],[0.76,2.52,0.27]],
        [[0.76,2.52,0.27],[0.76,2.52,-0.27],[0.28,2.76,-0.27],[0.28,2.76,0.27]],
        [[0.28,2.76,0.27],[0.28,2.76,-0.27],[-0.34,2.82,-0.27],[-0.34,2.82,0.27]],
        [[-0.34,2.82,0.27],[-0.34,2.82,-0.27],[-0.66,2.66,-0.27],[-0.66,2.66,0.27]],
        [[-0.66,2.66,0.27],[-0.66,2.66,-0.27],[-0.86,2.3,-0.27],[-0.86,2.3,0.27]]
      ]
    },
    { t: 'box', slot: 'trim', color: '1c1d1f', at: [0.02,0.9,0.34], size: [1.3,1.22,0.05] },
    {
      t: 'sign',
      text: 'BATU SUMPAH PERINGATAN\nMENGIKUT PERLAMBAGAAN',
      at: [0.02,0.382],
      y: 1.86,
      h: 0.075,
      w: 1.2,
      color: 'e8e6dc'
    },
    {
      t: 'sign',
      text: '1. UGAMA BEBAS DALAM SABAH.\n2. TANAH2 DALAM SABAH DI-KUASA OLEH\nKERAJAAN SABAH.\n3. ADAT ISTIADAT ANAK RAYAT SABAH DI-HORMATI\nDAN DI-PELIHARA OLEH KERAJAAN.',
      at: [0.02,0.382],
      y: 1.4,
      h: 0.045,
      w: 1.2,
      color: 'e8e6dc'
    },
    {
      t: 'sign',
      text: 'SABALEK PULA RAYAT2 SABAH DI\nDALAM INTERIOR BERSUMPAH TAAT\nSETIA KAPADA KERAJAAN MALAYSIA.',
      at: [0.02,0.382],
      y: 1.04,
      h: 0.05,
      w: 1.2,
      color: 'e8e6dc'
    },
    {
      t: 'rock',
      at: [-1.1,0.1],
      w: 1.1,
      d: 0.9,
      h: 0.55,
      shape: 'boulder',
      color: '7b6456',
      seed: 3,
      rough: 0.12,
      near: 0
    },
    {
      t: 'rock',
      at: [1.15,-0.05],
      w: 1,
      d: 1,
      h: 0.45,
      shape: 'boulder',
      color: '86715f',
      seed: 5,
      rough: 0.12,
      near: 0
    },
    {
      t: 'rock',
      at: [0.1,-0.7],
      w: 1.8,
      d: 0.8,
      h: 0.5,
      shape: 'boulder',
      color: '74604f',
      seed: 8,
      rough: 0.12,
      near: 0
    },
    { t: 'rock', at: [3.4,0.2], w: 1.3, d: 1.1, h: 1.9, shape: 'crag', color: '6e5143', seed: 11, rough: 0.12 },
    { t: 'rock', at: [2.6,0.9], w: 1.3, d: 1, h: 0.4, shape: 'boulder', color: '857766', seed: 13, rough: 0.12, near: 1 },
    {
      t: 'rock',
      at: [-2.5,-0.2],
      w: 1.4,
      d: 1.2,
      h: 0.6,
      shape: 'boulder',
      color: '7d6d5e',
      seed: 17,
      rough: 0.12,
      near: 1
    },
    { t: 'box', slot: 'base', color: '8b7d6e', at: [0,-0.2,2], size: [1.5,0.3,2.9] },
    {
      t: 'rods',
      slot: 'trim',
      color: '6d4f38',
      lines: [
        [[-0.82,0,0.75],[-0.82,0.72,0.75],0.09],
        [[-0.82,0,2],[-0.82,0.72,2],0.09],
        [[-0.82,0,3.3],[-0.82,0.72,3.3],0.09],
        [[-0.82,0.62,0.65],[-0.82,0.62,3.45],0.08],
        [[-0.82,0.3,0.75],[-0.82,0.3,3.3],0.055],
        [[0.82,0,0.75],[0.82,0.72,0.75],0.09],
        [[0.82,0,2],[0.82,0.72,2],0.09],
        [[0.82,0,3.3],[0.82,0.72,3.3],0.09],
        [[0.82,0.62,0.65],[0.82,0.62,3.45],0.08],
        [[0.82,0.3,0.75],[0.82,0.3,3.3],0.055]
      ]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'c7a85c',
      lines: [
        [[-0.82,0.72,0.75],[-0.82,0.78,0.75],0.092],
        [[-0.82,0.72,2],[-0.82,0.78,2],0.092],
        [[-0.82,0.72,3.3],[-0.82,0.78,3.3],0.092],
        [[-0.82,0.62,1.3],[-0.82,0.62,1.48],0.084],
        [[-0.82,0.62,2.6],[-0.82,0.62,2.7800000000000002],0.084],
        [[0.82,0.72,0.75],[0.82,0.78,0.75],0.092],
        [[0.82,0.72,2],[0.82,0.78,2],0.092],
        [[0.82,0.72,3.3],[0.82,0.78,3.3],0.092],
        [[0.82,0.62,1.3],[0.82,0.62,1.48],0.084],
        [[0.82,0.62,2.6],[0.82,0.62,2.7800000000000002],0.084]
      ]
    },
    { t: 'box', slot: 'base', color: '9a5a48', at: [-2.4,-0.2,2], size: [2.2,0.42,0.3] }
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
