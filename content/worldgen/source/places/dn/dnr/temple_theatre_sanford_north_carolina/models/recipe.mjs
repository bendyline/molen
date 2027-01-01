// Temple Theatre (Sanford, North Carolina): Tan brick theatre front with stone cornices, a large arch and a red marquee with the name.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'temple_theatre_sanford_north_carolina',
  title: 'Temple Theatre (Sanford, North Carolina)',
  anchor: [-79.1788826,35.4811594],
  heading: 326.31,
  description: 'Tan brick theatre front with stone cornices, a large arch and a red marquee with the name.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-7.79,-10.22],[-7.66,10.63],[7.72,10.35],[7.45,-10.29]]}], parts: [] };

const design = {
  front: 1,
  tone: { wall: '9c6c44', trim: 'e3d6bb', base: '7a5136', roof: '55504a', glass: '27313a', door: '3a2a20' },
  mat: { wall: 'brick', roof: 'membrane' },
  ground: false,
  masses: [
    {
      of: 'plan',
      h: 12.2,
      floors: [4.6,3.8,3.8],
      face: 'blank',
      faces: { "1": 'blank' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.1 }
    }
  ],
  parts: [
    { t: 'bands', ys: [10.2], h: 0.45, out: 0.2, color: 'e3d6bb' },
    { t: 'bands', ys: [4.9], h: 0.25, out: 0.12, color: 'e3d6bb' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e3d6bb',
      at: [[0,7.6,10.66,3.7,1.4,0.12],[-4.9,6.3,10.62,1.3,2.9,0.1],[4.9,6.3,10.62,1.3,2.9,0.1]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: '8a6040',
      at: [[0,7.85,10.76,2.9,0.9,0.08],[-4.9,6.55,10.7,0.9,2.4,0.08],[4.9,6.55,10.7,0.9,2.4,0.08]]
    },
    {
      t: 'rods',
      color: 'e3d6bb',
      near: 1,
      lines: [
        [[-3.6,4.7,10.75],[-3.5308270094516296,5.10968967623387,10.75],0.19],
        [[-3.5308270094516296,5.10968967623387,10.75],[-3.325966317040632,5.503635207966689,10.75],0.19],
        [[-3.325966317040632,5.503635207966689,10.75],[-2.993290604289163,5.866697489341165,10.75],0.19],
        [[-2.993290604289163,5.866697489341165,10.75],[-2.545584412271571,6.18492424049175,10.75],0.19],
        [[-2.545584412271571,6.18492424049175,10.75],[-2.000052838870567,6.4460861858353455,10.75],0.19],
        [[-2.000052838870567,6.4460861858353455,10.75],[-1.377660356514323,6.640147018273702,10.75],0.19],
        [[-1.377660356514323,6.640147018273702,10.75],[-0.7023251592580615,6.759649088846784,10.75],0.19],
        [[-0.7023251592580615,6.759649088846784,10.75],[2.2043642384652358e-16,6.800000000000001,10.75],0.19],
        [[2.2043642384652358e-16,6.800000000000001,10.75],[0.702325159258062,6.759649088846784,10.75],0.19],
        [[0.702325159258062,6.759649088846784,10.75],[1.3776603565143235,6.640147018273702,10.75],0.19],
        [[1.3776603565143235,6.640147018273702,10.75],[2.0000528388705683,6.4460861858353455,10.75],0.19],
        [[2.0000528388705683,6.4460861858353455,10.75],[2.5455844122715714,6.18492424049175,10.75],0.19],
        [[2.5455844122715714,6.18492424049175,10.75],[2.9932906042891627,5.866697489341165,10.75],0.19],
        [[2.9932906042891627,5.866697489341165,10.75],[3.325966317040632,5.503635207966688,10.75],0.19],
        [[3.325966317040632,5.503635207966688,10.75],[3.5308270094516296,5.109689676233869,10.75],0.19],
        [[3.5308270094516296,5.109689676233869,10.75],[3.6,4.7,10.75],0.19]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'efe6d2', at: [[0,4.7,10.62,6.4,1,0.1],[0,5.7,10.62,4.6,0.7,0.1]] },
    { t: 'canopy', edge: 1, w: 7.6, depth: 1.9, y: 3.4, thick: 1.2, color: 'a03c26' },
    {
      t: 'boxes',
      slot: 'glass',
      color: '26323c',
      at: [[-4.9,0.55,10.62,3.6,2.9,0.1],[4.9,0.55,10.62,3.6,2.9,0.1],[0,0,10.62,4.4,3.3,0.1]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '3e9a8c',
      at: [[-5.6,0.9,10.72,1.2,1.9,0.05],[-4.2,0.9,10.72,1.2,1.9,0.05],[4.2,0.9,10.72,1.2,1.9,0.05],[5.6,0.9,10.72,1.2,1.9,0.05]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b9b2a0',
      at: [[-1.1,0,10.74,0.12,3.3,0.06],[0,0,10.74,0.12,3.3,0.06],[1.1,0,10.74,0.12,3.3,0.06]]
    },
    { t: 'sign', at: [0,12.56], deg: 0, y: 4.66, h: 0.85, text: 'TEMPLE', color: 'b8402a', w: 4.4, weight: 0.19 }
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
