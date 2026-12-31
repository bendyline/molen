// Theatre of Van Campen: The surviving stone gateway of the 17th century Amsterdam theatre: three arches with iron gates, pilasters, cornice and pediment.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'theatre_of_van_campen',
  title: 'Theatre of Van Campen',
  anchor: [4.8842347,52.3692631],
  heading: -86,
  description: 'The surviving stone gateway of the 17th century Amsterdam theatre: three arches with iron gates, pilasters, cornice and pediment.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'b9ad96', trim: 'd6ccb6', base: '8c8272', roof: '6a665e', metal: '26282a' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  ground: false,
  masses: [{"of":{"ring":[[4.6,-0.6],[-4.6,-0.6],[-4.6,0.2],[4.6,0.2]]},"h":5.4,"face":"blank","hidden":true}],
  parts: [
    { t: 'arcade', mass: 0, edge: 2, depth: 0, h: 5.2, thick: 0.75, n: 3, bay: 2.9, w: 1.95, open: 4.3 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'cfc5ae',
      at: [[-4.45,0,0.34,0.62,0.7,0.36],[-4.45,0.7,0.3,0.42,3.5,0.28],[-4.45,4.2,0.34,0.62,0.3,0.36]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'cfc5ae',
      at: [[-1.47,0,0.34,0.62,0.7,0.36],[-1.47,0.7,0.3,0.42,3.5,0.28],[-1.47,4.2,0.34,0.62,0.3,0.36]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'cfc5ae',
      at: [[1.47,0,0.34,0.62,0.7,0.36],[1.47,0.7,0.3,0.42,3.5,0.28],[1.47,4.2,0.34,0.62,0.3,0.36]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'cfc5ae',
      at: [[4.45,0,0.34,0.62,0.7,0.36],[4.45,0.7,0.3,0.42,3.5,0.28],[4.45,4.2,0.34,0.62,0.3,0.36]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd6ccb6',
      at: [[0,5.2,-0.1,9.6,0.35,1.15],[0,5.55,-0.2,9.3,0.45,0.85],[0,6,-0.1,9.7,0.2,1.15]]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'b9ad96',
      faces: [[[-1.6,6.2,0.3],[4.6,6.2,0.3],[1.5,7.7,0.3]],[[1.5,7.7,-0.4],[4.6,6.2,-0.4],[-1.6,6.2,-0.4]]]
    },
    {
      t: 'rods',
      color: 'e0d8c4',
      lines: [[[-1.7,6.25,0.35],[1.5,7.82,0.35],0.14],[[1.5,7.82,0.35],[4.7,6.25,0.35],0.14]]
    },
    { t: 'boxes', slot: 'trim', color: '8f8674', at: [[1.5,6.4,0.38,1,0.8,0.14]] },
    {
      t: 'rods',
      color: '1c1e20',
      near: 1,
      lines: [
        [[-3.79,0,-0.2],[-3.79,3.2,-0.2],0.028],
        [[-3.51,0,-0.2],[-3.51,3.2,-0.2],0.028],
        [[-3.23,0,-0.2],[-3.23,3.2,-0.2],0.028],
        [[-2.95,0,-0.2],[-2.95,3.2,-0.2],0.028],
        [[-2.67,0,-0.2],[-2.67,3.2,-0.2],0.028],
        [[-2.3899999999999997,0,-0.2],[-2.3899999999999997,3.2,-0.2],0.028],
        [[-2.11,0,-0.2],[-2.11,3.2,-0.2],0.028],
        [[-3.92,3.2,-0.2],[-1.9800000000000002,3.2,-0.2],0.04],
        [[-3.92,0.4,-0.2],[-1.9800000000000002,0.4,-0.2],0.04],
        [[-0.84,0,-0.2],[-0.84,3.2,-0.2],0.028],
        [[-0.5599999999999999,0,-0.2],[-0.5599999999999999,3.2,-0.2],0.028],
        [[-0.2799999999999999,0,-0.2],[-0.2799999999999999,3.2,-0.2],0.028],
        [[1.1102230246251565e-16,0,-0.2],[1.1102230246251565e-16,3.2,-0.2],0.028],
        [[0.28000000000000014,0,-0.2],[0.28000000000000014,3.2,-0.2],0.028],
        [[0.5600000000000002,0,-0.2],[0.5600000000000002,3.2,-0.2],0.028],
        [[0.8400000000000002,0,-0.2],[0.8400000000000002,3.2,-0.2],0.028],
        [[-0.97,3.2,-0.2],[0.97,3.2,-0.2],0.04],
        [[-0.97,0.4,-0.2],[0.97,0.4,-0.2],0.04],
        [[2.1100000000000003,0,-0.2],[2.1100000000000003,3.2,-0.2],0.028],
        [[2.3900000000000006,0,-0.2],[2.3900000000000006,3.2,-0.2],0.028],
        [[2.6700000000000004,0,-0.2],[2.6700000000000004,3.2,-0.2],0.028],
        [[2.95,0,-0.2],[2.95,3.2,-0.2],0.028],
        [[3.2300000000000004,0,-0.2],[3.2300000000000004,3.2,-0.2],0.028],
        [[3.5100000000000007,0,-0.2],[3.5100000000000007,3.2,-0.2],0.028],
        [[3.7900000000000005,0,-0.2],[3.7900000000000005,3.2,-0.2],0.028],
        [[1.9800000000000002,3.2,-0.2],[3.92,3.2,-0.2],0.04],
        [[1.9800000000000002,0.4,-0.2],[3.92,0.4,-0.2],0.04]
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
