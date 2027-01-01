// Steinvikholm Castle: Steinvikholm Castle: a low grey stone ruin on a tidal islet, with two round bastions at opposite corners, one under a low pointed roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'steinvikholm_castle',
  title: 'Steinvikholm Castle',
  anchor: [10.81320886,63.54366145],
  heading: -17.19854122,
  description: 'Steinvikholm Castle: a low grey stone ruin on a tidal islet, with two round bastions at opposite corners, one under a low pointed roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-22.73,3.94],[-26.73,13.29],[-23.98,16.09],[-22.43,19.63],[-22.26,23.58],[-23.18,26.08],[23.69,25.83],[23.43,19.48],[-20.1,20.21],[-16.57,8.77],[-14.88,-20.51],[26.45,-21.77],[25.4,-23.35],[24.75,-26.62],[-18.91,-25.93]]
    },
    { ring: [[18.25,15.51],[17.54,19.61],[23.43,19.48],[34.1,-18.16],[33.35,-17.97],[30.09,-18.7],[28.26,-19.97]] },
    { ring: [[-17.93,13.64],[2.87,14.37],[18.25,15.51],[19.51,11.45],[6.02,10.47],[2.89,9.36],[-16.57,8.77]] },
    {
      ring: [[-15.31,-12.84],[16.77,-12.1],[14.64,2.42],[5.37,1.78],[4.03,9.72],[6.02,10.47],[14.2,11.05],[14.88,7.5],[20.41,8.53],[21.35,5.05],[15.39,3.62],[18.55,-13.36],[-15.26,-14.35]]
    },
    { ring: [[-16.19,0.81],[-8.07,1.1],[-8.11,-12.7],[-9.76,-12.79],[-9.61,-0.21],[-16.13,-0.28]] },
    {
      ring: [[-41.35,28.12],[-38.22,31.04],[-34.22,32.55],[-29.94,32.21],[-26.11,30.19],[-23.53,27.23],[-22.26,23.58],[-22.43,19.63],[-23.98,16.09],[-26.73,13.29],[-30.26,11.63],[-34.51,11.44],[-38.48,12.99],[-41.62,15.92],[-43.3,19.99],[-43.21,24.2]]
    },
    {
      ring: [[27.32,-20.53],[30.09,-18.7],[33.35,-17.97],[36.61,-18.63],[39.4,-20.41],[41.57,-23.36],[42.25,-26.91],[41.4,-30.51],[39.24,-33.41],[36.01,-35.11],[32.76,-35.42],[29.58,-34.59],[27.02,-32.6],[25.31,-29.79],[24.75,-26.62],[25.4,-23.35]]
    }
  ],
  parts: [],
  ground: {
    x: -48,
    z: -39.8,
    step: 6,
    nx: 17,
    h: [-3.6,-3.3,-3,-2.8,-2.6,-2.4,-2.2,-2,-1.9,-1.8,-1.7,-1.6,-1.7,-1.8,-1.9,-2.2,-2.5,-3.1,-2.8,-2.5,-2.3,-2.1,-1.9,-1.7,-1.5,-1.4,-1.3,-1.2,-1.2,-1.3,-1.4,-1.6,-1.9,-2.2,-2.6,-2.3,-2,-1.8,-1.5,-1.3,-1.2,-1,-0.9,-0.9,-0.8,-0.9,-0.9,-1.1,-1.3,-1.6,-1.9,-2.2,-1.9,-1.6,-1.3,-1.1,-0.9,-0.7,-0.5,-0.5,-0.5,-0.5,-0.6,-0.8,-0.9,-1.1,-1.4,-1.7,-1.8,-1.4,-1.2,-0.9,-0.7,-0.5,-0.4,-0.2,-0.2,-0.1,-0.2,-0.4,-0.6,-0.8,-1.1,-1.4,-1.7,-1.5,-1.1,-0.8,-0.5,-0.4,-0.2,-0.1,-0.1,-0.1,0,-0.2,-0.3,-0.5,-0.8,-1.1,-1.4,-1.8,-1.2,-1,-0.7,-0.3,-0.2,-0.1,0.1,0,0,0,-0.2,-0.4,-0.6,-0.9,-1.2,-1.5,-1.9,-1,-0.8,-0.5,-0.3,-0.2,-0.1,-0.1,-0.1,-0.1,-0.1,-0.3,-0.5,-0.8,-1.1,-1.4,-1.8,-2.2,-1.1,-0.8,-0.5,-0.3,-0.3,-0.2,-0.3,-0.3,-0.3,-0.4,-0.6,-0.7,-1,-1.3,-1.7,-2.1,-2.5,-1.1,-0.9,-0.7,-0.6,-0.5,-0.4,-0.5,-0.6,-0.6,-0.8,-0.9,-1.1,-1.4,-1.7,-2,-2.4,-2.8,-1.3,-1.1,-0.9,-0.9,-0.8,-0.8,-0.9,-0.9,-1,-1.1,-1.3,-1.5,-1.8,-2.1,-2.5,-2.8,-3.2,-1.6,-1.4,-1.2,-1.2,-1.1,-1.2,-1.3,-1.4,-1.5,-1.7,-1.8,-2,-2.3,-2.6,-2.9,-3.2,-3.6,-1.9,-1.7,-1.7,-1.6,-1.5,-1.6,-1.7,-1.9,-2,-2.2,-2.3,-2.6,-2.8,-3.1,-3.3,-3.6,-4,-2.3,-2.2,-2.1,-2.1,-2,-2.1,-2.2,-2.4,-2.5,-2.7,-2.9,-3.1,-3.3,-3.5,-3.8,-4.1,-4.3]
  }
};

const design = {
  front: 0,
  tone: { wall: '8d877b', trim: '9a9488', roof: '4b4d52', base: '6f6a61', glass: '17140f' },
  mat: { wall: 'stone_drywall', roof: 'shingle_asphalt', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 7.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, color: '8a8477' }
    },
    { of: 'plan:1', h: 6.4, floors: 1, face: 'blank', roof: { type: 'flat', parapet: 0.5, color: '8a8477' } },
    {
      of: 'plan:2',
      h: 5.6,
      floors: 2,
      face: { style: 'slits', bay: 5, w: 0.7, h: 0.3 },
      roof: { type: 'flat', parapet: 0.4, color: '8a8477' }
    },
    { of: 'plan:3', h: 4.6, floors: 1, face: 'blank', roof: { type: 'flat', color: '8a8477' } },
    { of: 'plan:4', h: 3.8, floors: 1, face: 'blank', roof: { type: 'flat', color: '8a8477' } },
    {
      of: 'plan:5',
      h: 10.8,
      floors: 3,
      face: { style: 'slits', bay: 6, w: 0.9, h: 0.28, edge: 0.2, rows: { "0": 'blank' } },
      courses: [2],
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 3.6, over: 0.5 }
    },
    {
      of: 'plan:6',
      h: 8.2,
      floors: 2,
      face: { style: 'slits', bay: 6, w: 0.9, h: 0.25, edge: 0.2, rows: { "0": 'blank' } },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 2.2, gap: 0.8, h: 0.5 }, color: '847e72' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-22.7,4.2],[-14.9,-20.5],[-14,-24],[24.8,-24.4]],
      closed: false,
      h: [9.4,8.6,8.8,7.6],
      thick: 1.2,
      ragged: 0.22,
      step: 2.2,
      color: '8d877b'
    },
    { t: 'turned', at: [-32.9,22], n: 8, layers: [[14,0.8],[15.2,0.5],[15.5,0.1]], color: '4b4d52' },
    { t: 'door', mass: 2, edge: 4, w: 1.8, h: 3, head: 'round' }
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
