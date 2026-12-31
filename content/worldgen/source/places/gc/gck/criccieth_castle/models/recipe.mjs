// Criccieth Castle: Ruined Welsh castle on a headland over Cardigan Bay: a gatehouse with two great round-fronted towers facing the town, the inner curtain wall behind it, and the broken walls and towers of the outer ward.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'criccieth_castle',
  title: 'Criccieth Castle',
  anchor: [-4.2324607,52.9160752],
  heading: 0.47123889803846897,
  description: 'Ruined Welsh castle on a headland over Cardigan Bay: a gatehouse with two great round-fronted towers facing the town, the inner curtain wall behind it, and the broken walls and towers of the outer ward.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -27.6,
    z: -19.2,
    step: 6,
    nx: 10,
    h: [1.8,1.7,1.5,1.3,1,0.8,0.6,0.3,0,-0.4,1.5,1.3,1.1,1,0.8,0.5,0.3,0,-0.3,-0.6,1.1,1,0.8,0.6,0.5,0.3,0,-0.2,-0.5,-0.9,0.7,0.6,0.4,0.3,0.2,0,-0.2,-0.5,-0.8,-1.1,0.2,0.2,0.1,-0.1,-0.2,-0.3,-0.5,-0.8,-1.1,-1.3,-0.3,-0.3,-0.4,-0.5,-0.6,-0.7,-0.9,-1.1,-1.4,-1.5,-0.8,-0.9,-0.9,-0.9,-1,-1.2,-1.3,-1.5,-1.6,-1.8,-1.5,-1.4,-1.4,-1.4,-1.5,-1.6,-1.7,-1.9,-2,-2.1,-2.1,-2,-2,-2,-2.1,-2.1,-2.2,-2.2,-2.3,-2.3,-2.8,-2.7,-2.6,-2.6,-2.6,-2.6,-2.6,-2.6,-2.6,-2.5,-3.4,-3.4,-3.3,-3.2,-3.1,-3.1,-3,-2.9,-2.8,-2.8]
  }
};

const design = {
  front: 0,
  tone: { wall: '9d9482', wall2: 'ab9d82', trim: '8b8373', roof: '8b8373', base: '8b8373' },
  mat: {
    wall: 'stone_drywall',
    wall2: 'stone_drywall',
    trim: 'stone_drywall',
    roof: 'stone_drywall',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: {
        ring: [[-4.396,-7.798],[-3.173,-9.164],[-1.519,-9.957],[0.312,-10.058],[2.042,-9.451],[3.408,-8.227],[4.202,-6.574],[4.303,-4.743],[3.695,-3.013],[0.437,2.496],[-7.654,-2.289]],
        holes: [
          [[-5.051,-2.957],[-0.231,-0.106],[2.06,-3.98],[2.422,-5.011],[2.362,-6.101],[1.889,-7.086],[1.075,-7.815],[0.044,-8.177],[-1.047,-8.117],[-2.032,-7.644],[-2.761,-6.83]]
        ]
      },
      h: 10.9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[6.105,-1.587],[7.329,-2.953],[8.982,-3.747],[10.813,-3.848],[12.543,-3.24],[13.909,-2.017],[14.703,-0.364],[14.804,1.467],[14.196,3.198],[10.938,8.706],[2.847,3.921]],
        holes: [
          [[5.45,3.253],[10.27,6.104],[12.561,2.23],[12.923,1.2],[12.863,0.109],[12.39,-0.876],[11.576,-1.605],[10.545,-1.967],[9.454,-1.907],[8.469,-1.434],[7.74,-0.62]]
        ]
      },
      h: 11.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-3.578,-7.314],[-2.602,-8.404],[-1.283,-9.037],[0.178,-9.118],[1.558,-8.633],[2.648,-7.657],[3.282,-6.338],[3.362,-4.877],[2.877,-3.496],[0.103,1.195],[-6.353,-2.623]],
      closed: true,
      thick: 1.45,
      y: 10.8,
      h: 2.6,
      ragged: 0.85,
      step: 1.5,
      color: '9d9482'
    },
    {
      t: 'wall',
      path: [[6.923,-1.104],[7.899,-2.194],[9.218,-2.827],[10.679,-2.907],[12.059,-2.423],[13.149,-1.446],[13.783,-0.127],[13.863,1.334],[13.378,2.714],[10.604,7.405],[4.148,3.587]],
      closed: true,
      thick: 1.45,
      y: 11.2,
      h: 2.9,
      ragged: 0.85,
      step: 1.5,
      color: '9d9482'
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '2f2c28',
      near: 1,
      faces: [
        [[-0.408,2.6,-10.079],[-0.807,2.6,-10.057],[-0.807,4.3,-10.057],[-0.408,4.3,-10.079]],
        [[2.914,2.6,-8.75],[2.616,2.6,-9.017],[2.616,4.3,-9.017],[2.914,4.3,-8.75]],
        [[1.385,7,-9.745],[1.008,7,-9.877],[1.008,8.7,-9.877],[1.385,8.7,-9.745]],
        [[4.323,6.4,-5.462],[4.301,6.4,-5.861],[4.301,8.1,-5.861],[4.323,8.1,-5.462]]
      ]
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '2f2c28',
      near: 1,
      faces: [
        [[11.887,2.6,-3.535],[11.51,2.6,-3.667],[11.51,4.3,-3.667],[11.887,4.3,-3.535]],
        [[14.447,2.6,-1.036],[14.274,2.6,-1.397],[14.274,4.3,-1.397],[14.447,4.3,-1.036]],
        [[13.416,7,-2.54],[13.118,7,-2.807],[13.118,8.7,-2.807],[13.416,8.7,-2.54]],
        [[8.31,6.4,-3.491],[7.949,6.4,-3.318],[7.949,8.1,-3.318],[8.31,8.1,-3.491]]
      ]
    },
    {
      t: 'wall',
      path: [[4.149,-4.37],[7.076,-2.64]],
      thick: 1.3,
      h: 10.6,
      ragged: 0.06,
      step: 1.4,
      color: '9d9482',
      holes: [{"edge":0,"w":2.2,"h":4,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[0.484,1.827],[3.411,3.558]],
      thick: 1.3,
      h: 8.4,
      ragged: 0.12,
      step: 1.4,
      color: '9d9482',
      holes: [{"edge":0,"w":2.2,"h":3.6,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-6.565,-3.736],[-12.4,-3.4],[-17.4,6.6],[-13,16.4],[-5,18.4]],
      thick: 1.7,
      h: [6.6,6.8,6.2,5.6,4.6],
      ragged: 0.13,
      step: 2.1,
      color: 'ab9d82',
      slot: 'wall2'
    },
    {
      t: 'wall',
      path: [[11.682,7.055],[14.4,10.6],[8.4,16.4],[0.2,18.2]],
      thick: 1.7,
      h: [6.6,6.4,5.8,4.4],
      ragged: 0.16,
      step: 2.1,
      color: 'ab9d82',
      slot: 'wall2'
    },
    {
      t: 'wall',
      path: [[-17.6,7],[-22.4,13],[-22.6,23.4]],
      thick: 1.5,
      h: [3.6,2.6,3.4],
      ragged: 0.4,
      step: 2,
      color: 'ab9d82',
      slot: 'wall2'
    },
    {
      t: 'wall',
      path: [[-22.8,23],[-22.4,31],[-14,33.4],[-12.8,26]],
      thick: 1.6,
      h: [4.4,9.6,4.2,3],
      ragged: 0.34,
      step: 1.7,
      color: '9d9482'
    },
    {
      t: 'wall',
      path: [[-6.4,33.6],[2.4,28.4],[9.6,20.6]],
      thick: 1.4,
      h: [2.2,2.6,3],
      ragged: 0.45,
      step: 2,
      color: 'ab9d82',
      slot: 'wall2'
    },
    {
      t: 'wall',
      path: [[9.2,21],[16.6,19.4],[19.4,10.4],[15,8.8]],
      thick: 1.6,
      h: [3.2,4.4,5,3.4],
      ragged: 0.32,
      step: 1.7,
      color: '9d9482'
    },
    {
      t: 'wall',
      path: [[19.2,9.6],[20.4,-1.6],[15.4,-11.4]],
      thick: 1.3,
      h: [2.8,1.9,2.2],
      ragged: 0.4,
      step: 2,
      color: 'ab9d82',
      slot: 'wall2'
    },
    {
      t: 'wall',
      path: [[8.2,-14.6],[-3.2,-11],[-17.4,-5.6],[-21.4,4],[-22,12]],
      thick: 1.3,
      h: [2.4,1.6,1.7,1.5,2],
      ragged: 0.4,
      step: 2,
      color: 'ab9d82',
      slot: 'wall2'
    },
    { t: 'flag', at: [-1.878,-2.823], y: 9, h: 8.4, color: '4b8a58' },
    { t: 'flag', at: [9.132,2.527], y: 9.6, h: 9.2, color: '4b8a58' }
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
