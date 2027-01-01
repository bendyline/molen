// Clyde Arc: Clyde Arc (the Squinty Bridge): a single white steel arch crossing the road on the diagonal, with crossing hangers, a dark deck and concrete feet in the Clyde. The deck runs from quay to quay along the mapped road; the arch stands over the middle of the river, its near foot on the downstream side at the south bank.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'clyde_arc',
  title: 'Clyde Arc',
  anchor: [-4.2829102,55.857068],
  heading: -39.002,
  description: 'Clyde Arc (the Squinty Bridge): a single white steel arch crossing the road on the diagonal, with crossing hangers, a dark deck and concrete feet in the Clyde. The deck runs from quay to quay along the mapped road; the arch stands over the middle of the river, its near foot on the downstream side at the south bank.',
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
      path: [[-70,0.25,-4.6],[-40,1.5,-4.1],[15,2.3,-3.1],[58,1.6,-1.9],[74,0.9,-2.3],[90,0.2,-5.4]],
      w: 22.6,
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
        { x: -33, w: 2.4, d: 16, foot: -5, round: false, color: '8b887f' },
        { x: 63, w: 2.4, d: 16, foot: -5, round: false, color: '8b887f' }
      ]
    },
    { t: 'cable', from: [-33,-1.5,-15.3], to: [63,-1.5,9.1], sag: -37, box: [1.5,1.9], color: 'c9cac5' },
    {
      t: 'rods',
      lines: [
        [[-27,7.171875,-13.775],[-29,0.3,-13.5],0.09],
        [[-27,7.171875,-13.775],[-17,0.3,7.3],0.09],
        [[-21,14.6875,-12.25],[-29,0.3,-13.5],0.09],
        [[-21,14.6875,-12.25],[-13,0.3,7.3],0.09],
        [[-15,21.046875,-10.725],[-23,0.3,-13.5],0.09],
        [[-15,21.046875,-10.725],[-5,0.3,7.3],0.09],
        [[-9,26.25,-9.2],[-19,0.3,-13.5],0.09],
        [[-9,26.25,-9.2],[-1,0.3,7.3],0.09],
        [[-3,30.296875,-7.675],[-11,0.3,-13.5],0.09],
        [[-3,30.296875,-7.675],[7,0.3,7.3],0.09],
        [[3,33.1875,-6.15],[-7,0.3,-13.5],0.09],
        [[3,33.1875,-6.15],[11,0.3,7.3],0.09],
        [[9,34.921875,-4.625],[1,0.3,-13.5],0.09],
        [[9,34.921875,-4.625],[19,0.3,7.3],0.09],
        [[15,35.5,-3.1],[5,0.3,-13.5],0.09],
        [[15,35.5,-3.1],[23,0.3,7.3],0.09],
        [[21,34.921875,-1.575],[13,0.3,-13.5],0.09],
        [[21,34.921875,-1.575],[31,0.3,7.3],0.09],
        [[27,33.1875,-0.05],[17,0.3,-13.5],0.09],
        [[27,33.1875,-0.05],[35,0.3,7.3],0.09],
        [[33,30.296875,1.475],[25,0.3,-13.5],0.09],
        [[33,30.296875,1.475],[43,0.3,7.3],0.09],
        [[39,26.25,3],[29,0.3,-13.5],0.09],
        [[39,26.25,3],[47,0.3,7.3],0.09],
        [[45,21.046875,4.525],[37,0.3,-13.5],0.09],
        [[45,21.046875,4.525],[55,0.3,7.3],0.09],
        [[51,14.6875,6.05],[41,0.3,-13.5],0.09],
        [[51,14.6875,6.05],[59,0.3,7.3],0.09],
        [[57,7.171875,7.575],[49,0.3,-13.5],0.09],
        [[57,7.171875,7.575],[59,0.3,7.3],0.09]
      ],
      color: 'aeb2b3'
    },
    { t: 'box', at: [-33,-6.5,-15.3], size: [4.6,7.5,3.6], deg: 0, color: '8b887f' },
    { t: 'box', at: [-32.1,0.8,-15.1], size: [2.4,2.6,2.2], deg: 0, color: 'c9cac5' },
    { t: 'box', at: [63,-6.5,9.1], size: [4.6,7.5,3.6], deg: 0, color: '8b887f' },
    { t: 'box', at: [62.1,0.8,8.9], size: [2.4,2.6,2.2], deg: 0, color: 'c9cac5' },
    { t: 'box', at: [-68.8,-5.35,-4.6], size: [2.4,5,23], deg: 0, color: '8b887f' },
    { t: 'box', at: [88.8,-5.3999999999999995,-5.4], size: [2.4,5,23], deg: 0, color: '8b887f' }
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
