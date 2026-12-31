// Mustafa Pasha Mosque: The Mustafa Pasha Mosque in the old town of Rhodes: a tall square block, ochre-yellow below and bare pale stone above, with small pointed windows, an arched doorway, a many-sided projection with a pointed stone cap on one side and a low white garden wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mustafa_pasha_mosque_rhodes',
  title: 'Mustafa Pasha Mosque',
  anchor: [28.22513261,36.44284964],
  heading: 40.23635831,
  description: 'The Mustafa Pasha Mosque in the old town of Rhodes: a tall square block, ochre-yellow below and bare pale stone above, with small pointed windows, an arched doorway, a many-sided projection with a pointed stone cap on one side and a low white garden wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[6.97,8.28],[6.8,-8.26],[-7.18,-8.07],[-7.18,8.29]]}], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'c9a45e', wall2: 'c3b9a2', trim: 'd2c8b0', roof: 'a89a80', base: 'a79c86', glass: '57493a', door: '5a4632' },
  mat: { wall: 'stucco', wall2: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 8.4,
      floors: 1,
      face: 'blank',
      quoins: 'c3b9a2',
      base: { h: 0.6 },
      cornice: 'classical',
      corniceColor: 'd2c8b0',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.25,
      y: 8.4,
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      quoins: 'd2c8b0',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { apse: [7,3.6,2.3,0,8,1.2] },
      h: 5.8,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'cone', rise: 2 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'sheet',
      color: 'd8ceb4',
      faces: [
        [[-2.3,0.6,8.33],[2.3,0.6,8.33],[2.3,5,8.33],[1.38,6.632000000000001,8.33],[0,7.4,8.33],[-1.38,6.632000000000001,8.33],[-2.3,5,8.33]]
      ],
      slot: 'trim'
    },
    {
      t: 'sheet',
      color: 'c9a45e',
      faces: [
        [[-1.9,0.6,8.37],[1.9,0.6,8.37],[1.9,4.8,8.37],[1.14,6.16,8.37],[0,6.8,8.37],[-1.14,6.16,8.37],[-1.9,4.8,8.37]]
      ],
      slot: 'trim'
    },
    {
      t: 'sheet',
      color: 'd8ceb4',
      faces: [
        [[-1.15,0.6,8.41],[1.15,0.6,8.41],[1.15,3,8.41],[0.69,3.884,8.41],[0,4.3,8.41],[-0.69,3.884,8.41],[-1.15,3,8.41]]
      ],
      slot: 'trim'
    },
    {
      t: 'sheet',
      color: '5a4632',
      faces: [
        [[-0.85,0.6,8.45],[0.85,0.6,8.45],[0.85,2.7,8.45],[0.51,3.448,8.45],[0,3.8,8.45],[-0.51,3.448,8.45],[-0.85,2.7,8.45]]
      ],
      slot: 'door'
    },
    { t: 'window', mass: 0, edge: 3, u: 0.13, y: 1.6, w: 1, h: 2.1, head: 'pointed', trim: 'c3b9a2' },
    { t: 'window', mass: 0, edge: 3, u: 0.87, y: 1.6, w: 1, h: 2.1, head: 'pointed', trim: 'c3b9a2' },
    { t: 'window', mass: 1, edge: 3, u: 0.2, y: 1.2, w: 0.8, h: 1.7, head: 'pointed', trim: 'c3b9a2' },
    { t: 'window', mass: 1, edge: 3, u: 0.5, y: 1.2, w: 0.8, h: 1.7, head: 'pointed', trim: 'c3b9a2' },
    { t: 'window', mass: 1, edge: 3, u: 0.8, y: 1.2, w: 0.8, h: 1.7, head: 'pointed', trim: 'c3b9a2' },
    { t: 'window', mass: 0, edge: 0, u: 0.32, y: 5.6, w: 0.95, h: 1.9, head: 'pointed', trim: 'c3b9a2', glass: '8a6a3a' },
    { t: 'window', mass: 0, edge: 0, u: 0.5, y: 5.6, w: 0.95, h: 1.9, head: 'pointed', trim: 'c3b9a2', glass: '8a6a3a' },
    { t: 'window', mass: 0, edge: 0, u: 0.68, y: 5.6, w: 0.95, h: 1.9, head: 'pointed', trim: 'c3b9a2', glass: '8a6a3a' },
    { t: 'window', mass: 0, edge: 0, u: 0.16, y: 1.6, w: 1, h: 2.2, head: 'pointed', trim: 'c3b9a2' },
    { t: 'window', mass: 0, edge: 0, u: 0.84, y: 1.6, w: 1, h: 2.2, head: 'pointed', trim: 'c3b9a2' },
    { t: 'window', mass: 1, edge: 0, u: 0.3, y: 1.2, w: 0.8, h: 1.7, head: 'pointed', trim: 'c3b9a2' },
    { t: 'window', mass: 1, edge: 0, u: 0.7, y: 1.2, w: 0.8, h: 1.7, head: 'pointed', trim: 'c3b9a2' },
    { t: 'window', mass: 0, edge: 1, u: 0.3, y: 2, w: 1, h: 2.2, head: 'pointed', trim: 'c3b9a2' },
    { t: 'window', mass: 0, edge: 2, u: 0.3, y: 2, w: 1, h: 2.2, head: 'pointed', trim: 'c3b9a2' },
    { t: 'window', mass: 1, edge: 1, u: 0.3, y: 1.2, w: 0.8, h: 1.7, head: 'pointed', trim: 'c3b9a2' },
    { t: 'window', mass: 1, edge: 2, u: 0.3, y: 1.2, w: 0.8, h: 1.7, head: 'pointed', trim: 'c3b9a2' },
    { t: 'window', mass: 0, edge: 1, u: 0.7, y: 2, w: 1, h: 2.2, head: 'pointed', trim: 'c3b9a2' },
    { t: 'window', mass: 0, edge: 2, u: 0.7, y: 2, w: 1, h: 2.2, head: 'pointed', trim: 'c3b9a2' },
    { t: 'window', mass: 1, edge: 1, u: 0.7, y: 1.2, w: 0.8, h: 1.7, head: 'pointed', trim: 'c3b9a2' },
    { t: 'window', mass: 1, edge: 2, u: 0.7, y: 1.2, w: 0.8, h: 1.7, head: 'pointed', trim: 'c3b9a2' },
    { t: 'wall', path: [[-9,11],[-1.4,11]], h: 1.3, thick: 0.35, color: 'e6e3da' },
    {
      t: 'rods',
      color: '3a3c3e',
      lines: [
        [[-9,2.35,11],[-1.4,2.35,11],0.04],
        [[-8.827272727272728,1.3,11],[-8.827272727272728,2.35,11],0.03],
        [[-8.481818181818182,1.3,11],[-8.481818181818182,2.35,11],0.03],
        [[-8.136363636363637,1.3,11],[-8.136363636363637,2.35,11],0.03],
        [[-7.790909090909091,1.3,11],[-7.790909090909091,2.35,11],0.03],
        [[-7.445454545454545,1.3,11],[-7.445454545454545,2.35,11],0.03],
        [[-7.1,1.3,11],[-7.1,2.35,11],0.03],
        [[-6.754545454545454,1.3,11],[-6.754545454545454,2.35,11],0.03],
        [[-6.409090909090909,1.3,11],[-6.409090909090909,2.35,11],0.03],
        [[-6.063636363636364,1.3,11],[-6.063636363636364,2.35,11],0.03],
        [[-5.718181818181819,1.3,11],[-5.718181818181819,2.35,11],0.03],
        [[-5.372727272727273,1.3,11],[-5.372727272727273,2.35,11],0.03],
        [[-5.027272727272727,1.3,11],[-5.027272727272727,2.35,11],0.03],
        [[-4.681818181818182,1.3,11],[-4.681818181818182,2.35,11],0.03],
        [[-4.336363636363637,1.3,11],[-4.336363636363637,2.35,11],0.03],
        [[-3.990909090909091,1.3,11],[-3.990909090909091,2.35,11],0.03],
        [[-3.6454545454545455,1.3,11],[-3.6454545454545455,2.35,11],0.03],
        [[-3.3000000000000007,1.3,11],[-3.3000000000000007,2.35,11],0.03],
        [[-2.954545454545454,1.3,11],[-2.954545454545454,2.35,11],0.03],
        [[-2.6090909090909093,1.3,11],[-2.6090909090909093,2.35,11],0.03],
        [[-2.2636363636363646,1.3,11],[-2.2636363636363646,2.35,11],0.03],
        [[-1.9181818181818189,1.3,11],[-1.9181818181818189,2.35,11],0.03],
        [[-1.5727272727272723,1.3,11],[-1.5727272727272723,2.35,11],0.03]
      ]
    },
    { t: 'wall', path: [[1.4,11],[9.6,11]], h: 1.3, thick: 0.35, color: 'e6e3da' },
    {
      t: 'rods',
      color: '3a3c3e',
      lines: [
        [[1.4,2.35,11],[9.6,2.35,11],0.04],
        [[1.5863636363636362,1.3,11],[1.5863636363636362,2.35,11],0.03],
        [[1.959090909090909,1.3,11],[1.959090909090909,2.35,11],0.03],
        [[2.3318181818181816,1.3,11],[2.3318181818181816,2.35,11],0.03],
        [[2.704545454545454,1.3,11],[2.704545454545454,2.35,11],0.03],
        [[3.077272727272727,1.3,11],[3.077272727272727,2.35,11],0.03],
        [[3.4499999999999997,1.3,11],[3.4499999999999997,2.35,11],0.03],
        [[3.8227272727272723,1.3,11],[3.8227272727272723,2.35,11],0.03],
        [[4.195454545454545,1.3,11],[4.195454545454545,2.35,11],0.03],
        [[4.5681818181818175,1.3,11],[4.5681818181818175,2.35,11],0.03],
        [[4.9409090909090905,1.3,11],[4.9409090909090905,2.35,11],0.03],
        [[5.3136363636363635,1.3,11],[5.3136363636363635,2.35,11],0.03],
        [[5.686363636363636,1.3,11],[5.686363636363636,2.35,11],0.03],
        [[6.059090909090909,1.3,11],[6.059090909090909,2.35,11],0.03],
        [[6.431818181818182,1.3,11],[6.431818181818182,2.35,11],0.03],
        [[6.804545454545455,1.3,11],[6.804545454545455,2.35,11],0.03],
        [[7.177272727272728,1.3,11],[7.177272727272728,2.35,11],0.03],
        [[7.549999999999999,1.3,11],[7.549999999999999,2.35,11],0.03],
        [[7.922727272727272,1.3,11],[7.922727272727272,2.35,11],0.03],
        [[8.295454545454545,1.3,11],[8.295454545454545,2.35,11],0.03],
        [[8.668181818181816,1.3,11],[8.668181818181816,2.35,11],0.03],
        [[9.040909090909091,1.3,11],[9.040909090909091,2.35,11],0.03],
        [[9.413636363636364,1.3,11],[9.413636363636364,2.35,11],0.03]
      ]
    },
    { t: 'box', at: [-9,0,11], size: [0.55,2.5,0.55], color: 'e6e3da', deg: 0 },
    { t: 'box', at: [-5.2,0,11], size: [0.55,2.5,0.55], color: 'e6e3da', deg: 0 },
    { t: 'box', at: [-1.4,0,11], size: [0.55,2.5,0.55], color: 'e6e3da', deg: 0 },
    { t: 'box', at: [1.4,0,11], size: [0.55,2.5,0.55], color: 'e6e3da', deg: 0 },
    { t: 'box', at: [5.5,0,11], size: [0.55,2.5,0.55], color: 'e6e3da', deg: 0 },
    { t: 'box', at: [9.6,0,11], size: [0.55,2.5,0.55], color: 'e6e3da', deg: 0 }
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
