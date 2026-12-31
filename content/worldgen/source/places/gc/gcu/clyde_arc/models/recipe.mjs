// Clyde Arc: Clyde Arc (the Squinty Bridge): a single white steel arch crossing the road on the diagonal, with crossing hangers, a dark deck and concrete feet in the Clyde.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'clyde_arc',
  title: 'Clyde Arc',
  anchor: [-4.2829102,55.857068],
  heading: -39.002,
  description: 'Clyde Arc (the Squinty Bridge): a single white steel arch crossing the road on the diagonal, with crossing hangers, a dark deck and concrete feet in the Clyde.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  ground: false,
  tone: { base: '8b887f', wall: '8b887f', trim: 'c9cac5' },
  mat: { base: 'concrete_plain', wall: 'concrete_plain', trim: 'metal_painted' },
  masses: [],
  parts: [
    {
      t: 'deck',
      path: [[-50,0,0],[0,0.9,0],[50,0,0]],
      w: 22,
      thick: 0.5,
      lanes: 4,
      walk: 3,
      color: '38444f',
      deck: '5b5c5f',
      walkColor: '8d8a83',
      drop: 8,
      lamps: { every: 17, h: 7 },
      girders: { n: 2, h: 1.5, w: 0.6, in: 0.3, color: '38444f' },
      parapet: { style: 'rail', h: 1.2, bars: [0.5,1], every: 2.4, color: 'b6b9b8' },
      piers: [
        { x: -36, w: 2.4, d: 16, foot: -5, round: false, color: '8b887f' },
        { x: 36, w: 2.4, d: 16, foot: -5, round: false, color: '8b887f' }
      ]
    },
    { t: 'cable', from: [-48,-1.5,10.6], to: [48,-1.5,-10.6], sag: -37, box: [1.5,1.9], color: 'c9cac5' },
    {
      t: 'rods',
      lines: [
        [[-42,7.171875,9.275],[-44,0.3,-10.4],0.09],
        [[-42,7.171875,9.275],[-32,0.3,10.4],0.09],
        [[-36,14.6875,7.949999999999999],[-44,0.3,-10.4],0.09],
        [[-36,14.6875,7.949999999999999],[-28,0.3,10.4],0.09],
        [[-30,21.046875,6.625],[-38,0.3,-10.4],0.09],
        [[-30,21.046875,6.625],[-20,0.3,10.4],0.09],
        [[-24,26.25,5.3],[-34,0.3,-10.4],0.09],
        [[-24,26.25,5.3],[-16,0.3,10.4],0.09],
        [[-18,30.296875,3.9749999999999996],[-26,0.3,-10.4],0.09],
        [[-18,30.296875,3.9749999999999996],[-8,0.3,10.4],0.09],
        [[-12,33.1875,2.6500000000000004],[-22,0.3,-10.4],0.09],
        [[-12,33.1875,2.6500000000000004],[-4,0.3,10.4],0.09],
        [[-6,34.921875,1.3249999999999993],[-14,0.3,-10.4],0.09],
        [[-6,34.921875,1.3249999999999993],[4,0.3,10.4],0.09],
        [[0,35.5,0],[-10,0.3,-10.4],0.09],
        [[0,35.5,0],[8,0.3,10.4],0.09],
        [[6,34.921875,-1.3249999999999993],[-2,0.3,-10.4],0.09],
        [[6,34.921875,-1.3249999999999993],[16,0.3,10.4],0.09],
        [[12,33.1875,-2.6500000000000004],[2,0.3,-10.4],0.09],
        [[12,33.1875,-2.6500000000000004],[20,0.3,10.4],0.09],
        [[18,30.296875,-3.9749999999999996],[10,0.3,-10.4],0.09],
        [[18,30.296875,-3.9749999999999996],[28,0.3,10.4],0.09],
        [[24,26.25,-5.299999999999999],[14,0.3,-10.4],0.09],
        [[24,26.25,-5.299999999999999],[32,0.3,10.4],0.09],
        [[30,21.046875,-6.624999999999998],[22,0.3,-10.4],0.09],
        [[30,21.046875,-6.624999999999998],[40,0.3,10.4],0.09],
        [[36,14.6875,-7.950000000000001],[26,0.3,-10.4],0.09],
        [[36,14.6875,-7.950000000000001],[44,0.3,10.4],0.09],
        [[42,7.171875,-9.275],[34,0.3,-10.4],0.09],
        [[42,7.171875,-9.275],[44,0.3,10.4],0.09]
      ],
      color: 'aeb2b3'
    },
    { t: 'box', at: [48,-5.5,-10.6], size: [4.6,6.5,3.6], deg: 0, color: '8b887f' },
    { t: 'box', at: [47.1,0.8,-10.4], size: [2.4,2.6,2.2], deg: 0, color: 'c9cac5' },
    { t: 'box', at: [-48,-5.5,10.6], size: [4.6,6.5,3.6], deg: 0, color: '8b887f' },
    { t: 'box', at: [-47.1,0.8,10.4], size: [2.4,2.6,2.2], deg: 0, color: 'c9cac5' }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
