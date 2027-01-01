// Upnor Castle: Upnor Castle on the Medway: an Elizabethan gun fort of pale ragstone patched with red brick, with a battlemented main block between round turrets, two towers at the ends of the river front, a low pointed water bastion behind a timber palisade, and a brick-topped gatehouse on the landward side of the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'upnor_castle',
  title: 'Upnor Castle',
  anchor: [0.5271878,51.40688231],
  heading: 20,
  description: 'Upnor Castle on the Medway: an Elizabethan gun fort of pale ragstone patched with red brick, with a battlemented main block between round turrets, two towers at the ends of the river front, a low pointed water bastion behind a timber palisade, and a brick-topped gatehouse on the landward side of the court.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -35.7,
    z: -33.1,
    step: 6,
    nx: 13,
    h: [6.1,5.2,4.2,3,1.8,0.6,-0.6,-1.7,-2.8,-3.5,-4.3,-4.8,-5.2,6.3,5.3,4.4,3.2,2,0.8,-0.4,-1.5,-2.6,-3.4,-4.2,-4.8,-5.2,6.4,5.5,4.5,3.4,2.2,1,-0.2,-1.4,-2.4,-3.3,-4.1,-4.7,-5.1,6.5,5.6,4.6,3.5,2.3,1.1,-0.1,-1.3,-2.3,-3.3,-4,-4.6,-5,6.6,5.7,4.7,3.5,2.3,1.1,-0.1,-1.2,-2.2,-3.2,-3.9,-4.5,-5,6.7,5.8,4.7,3.6,2.4,1.2,0,-1.2,-2.2,-3.1,-3.8,-4.4,-4.9,6.8,5.9,4.8,3.6,2.4,1.1,-0.1,-1.2,-2.2,-3,-3.8,-4.3,-4.8,7,5.9,4.9,3.6,2.3,1.1,-0.2,-1.2,-2.2,-3,-3.7,-4.3,-4.8,7,6,4.9,3.6,2.3,1,-0.2,-1.3,-2.2,-3,-3.7,-4.3,-4.7,6.9,6,4.8,3.6,2.2,0.9,-0.3,-1.5,-2.3,-3.1,-3.7,-4.2,-4.7,6.9,5.9,4.7,3.5,2.1,0.8,-0.4,-1.6,-2.5,-3.2,-3.8,-4.2,-4.6,6.8,5.8,4.6,3.4,2.1,0.7,-0.5,-1.6,-2.6,-3.2,-3.8,-4.2,-4.6]
  }
};

const design = {
  front: 1,
  deg: 90,
  tone: {
    wall: 'cbbfa3',
    wall2: '9d5a44',
    trim: 'd8cdb4',
    roof: 'a69a80',
    roof2: '6d5a48',
    base: 'b8ac90',
    glass: '34393a',
    door: '4b3a2c'
  },
  mat: {
    wall: 'stone_drywall',
    wall2: 'brick',
    trim: 'stone_limestone',
    roof: 'stone_limestone',
    roof2: 'wood_vertical',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: { rect: [-4.4,0,11,25.4,0] },
      h: 12.7,
      floors: 4,
      face: { style: 'georgian', bay: 4.2, w: 1.1, h: 0.5, lights: [2,4], surround: 'flat' },
      faces: {
        "0": 'blank',
        "1": {
          style: 'cottage',
          n: 6,
          w: 0.85,
          h: 0.27,
          sillAt: 0.35,
          head: 'round',
          lights: [1,1],
          surround: 'arch',
          sill: false,
          rows: {
            "0": null,
            "1": {
              style: 'cottage',
              n: 6,
              w: 0.85,
              h: 0.27,
              sillAt: 0.35,
              head: 'round',
              lights: [1,1],
              surround: 'arch',
              sill: false
            }
          }
        },
        "2": 'blank'
      },
      base: { h: 1, out: 0.25 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.5, gap: 0.9, h: 1 } }
    },
    {
      of: { ring: [[0.6,26.3],[26.8,-3.4],[0.6,-26.3]] },
      h: 1,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 1.1, thick: 0.7 }
    },
    {
      of: { rect: [-3.4,21.8,8.4,8.6,0] },
      h: 12.4,
      floors: 4,
      face: { style: 'slits', bay: 4, w: 0.35, h: 0.3 },
      base: { h: 1, out: 0.2 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-3.4,-21.8,8.4,8.6,0] },
      h: 12.4,
      floors: 4,
      face: { style: 'slits', bay: 4, w: 0.35, h: 0.3 },
      base: { h: 1, out: 0.2 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [-3.4,21.8,8.3,8.5,0] },
      y: 12.3,
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      faces: { "1": { style: 'cottage', n: 1, bay: 99, w: 1, h: 0.4, lights: [1,1], surround: 'none' } },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.5, gap: 0.9, h: 1 } }
    },
    {
      of: { rect: [-3.4,-21.8,8.3,8.5,0] },
      y: 12.3,
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      faces: { "1": { style: 'cottage', n: 1, bay: 99, w: 1, h: 0.4, lights: [1,1], surround: 'none' } },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.5, gap: 0.9, h: 1 } }
    },
    {
      of: { rect: [-2.6,15.1,5.4,5.4,0] },
      y: 0,
      h: 7,
      floors: 2,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-2.6,-15.1,5.4,5.4,0] },
      y: 0,
      h: 7,
      floors: 2,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[-3,3],[1.2,3],[3.2,1.7],[3.2,-1.7],[1.2,-3],[-3,-3]] },
      y: 0,
      h: 15,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-4.8,3.2,6,9,0] },
      y: 12.7,
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0.4,25.3],
      r: 2,
      n: 'round',
      h: 15.000000000000002,
      mass: 0,
      stages: 1,
      faces: [{"style":"slits","n":3,"w":0.3,"h":0.1}],
      belfry: false,
      cornice: 'none',
      top: 'flat'
    },
    {
      t: 'tower',
      at: [0.4,25.3],
      r: 2.06,
      n: 'round',
      y: 15.000000000000002,
      h: 2.6,
      mass: 0,
      stages: 1,
      faces: [null],
      belfry: false,
      slot: 'wall2',
      cornice: 'none',
      top: 'crenel',
      parapet: 0.5,
      deck: 'a69a80'
    },
    {
      t: 'tower',
      at: [0.4,-25.3],
      r: 2,
      n: 'round',
      h: 15.000000000000002,
      mass: 0,
      stages: 1,
      faces: [{"style":"slits","n":3,"w":0.3,"h":0.1}],
      belfry: false,
      cornice: 'none',
      top: 'flat'
    },
    {
      t: 'tower',
      at: [0.4,-25.3],
      r: 2.06,
      n: 'round',
      y: 15.000000000000002,
      h: 2.6,
      mass: 0,
      stages: 1,
      faces: [null],
      belfry: false,
      slot: 'wall2',
      cornice: 'none',
      top: 'crenel',
      parapet: 0.5,
      deck: 'a69a80'
    },
    {
      t: 'tower',
      at: [0.7,12.2],
      r: 1.8,
      n: 'round',
      h: 13.899999999999999,
      mass: 0,
      stages: 1,
      faces: [{"style":"slits","n":3,"w":0.3,"h":0.1}],
      belfry: false,
      cornice: 'none',
      top: 'flat'
    },
    {
      t: 'tower',
      at: [0.7,12.2],
      r: 1.86,
      n: 'round',
      y: 13.899999999999999,
      h: 0.8,
      mass: 0,
      stages: 1,
      faces: [null],
      belfry: false,
      slot: 'wall2',
      cornice: 'none',
      top: 'crenel',
      parapet: 0.5,
      deck: 'a69a80'
    },
    {
      t: 'tower',
      at: [0.7,-12.2],
      r: 1.8,
      n: 'round',
      h: 13.899999999999999,
      mass: 0,
      stages: 1,
      faces: [{"style":"slits","n":3,"w":0.3,"h":0.1}],
      belfry: false,
      cornice: 'none',
      top: 'flat'
    },
    {
      t: 'tower',
      at: [0.7,-12.2],
      r: 1.86,
      n: 'round',
      y: 13.899999999999999,
      h: 0.8,
      mass: 0,
      stages: 1,
      faces: [null],
      belfry: false,
      slot: 'wall2',
      cornice: 'none',
      top: 'crenel',
      parapet: 0.5,
      deck: 'a69a80'
    },
    {
      t: 'window',
      mass: 8,
      edge: 2,
      y: 5.6,
      w: 1.1,
      h: 1.7,
      head: 'segment',
      lights: [2,3],
      surround: 'arch',
      trim: 'f3f1ea',
      frame: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 8,
      edge: 2,
      y: 9.2,
      w: 1.1,
      h: 1.7,
      head: 'segment',
      lights: [2,3],
      surround: 'arch',
      trim: 'f3f1ea',
      frame: 'f3f1ea'
    },
    {
      t: 'window',
      mass: 8,
      edge: 2,
      y: 12.4,
      w: 1.1,
      h: 1.7,
      head: 'segment',
      lights: [2,3],
      surround: 'arch',
      trim: 'f3f1ea',
      frame: 'f3f1ea'
    },
    { t: 'door', mass: 8, edge: 2, y: 1, w: 1.3, h: 2.2, head: 'round', surround: 'arch', trim: '9d5a44' },
    { t: 'door', mass: 0, edge: 3, w: 1.8, h: 2.8, head: 'round', surround: 'arch' },
    { t: 'wall', path: [[-7,-26],[-27.6,-25.6],[-27.4,-4]], thick: 1.3, h: 5.2 },
    { t: 'wall', path: [[-27.2,4],[-26.8,26.2],[-7,25.8]], thick: 1.3, h: 5.2 },
    {
      t: 'tower',
      at: [-27.6,0],
      w: 8.4,
      d: 7.6,
      deg: 90,
      h: 6.4,
      stages: [1.1,1],
      shrink: 1,
      faces: [{"style":"cottage","n":2,"w":0.9,"h":0.36,"lights":[2,3],"surround":"flat"}],
      belfry: false,
      cornice: 'none',
      top: 'flat'
    },
    {
      t: 'tower',
      at: [-27.6,0],
      w: 8.3,
      d: 7.5,
      deg: 90,
      y: 6.3,
      h: 4,
      stages: 1,
      slot: 'wall2',
      faces: [{"style":"cottage","n":2,"w":0.9,"h":0.34,"lights":[2,3],"surround":"flat"}],
      belfry: false,
      cornice: 'none',
      top: 'crenel',
      parapet: 0.9,
      crenel: { w: 1.2, gap: 0.8, h: 0.8 },
      deck: 'a69a80'
    },
    {
      t: 'cupola',
      at: [-27.6,0],
      y: 10.5,
      r: 1,
      drum: 1.6,
      rise: 1.2,
      n: 4,
      wins: 4,
      shape: 'pyramid',
      slot: 'trim',
      color: 'f1efe9',
      dome: 'e4e4e0',
      finial: 'vane'
    },
    { t: 'boxes', at: [[-31.6,0,0,2.4,3.2,0.12,90]], color: '2f2822' },
    { t: 'flag', at: [-24.6,10.4,-2.6], h: 6, color: 'c8372f' },
    {
      t: 'wall',
      path: [[2.2,28.3],[29.6,-3.3],[1.6,-29]],
      thick: 0.22,
      h: 3.1,
      slot: 'roof2',
      color: '4f463d',
      top: '4f463d'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'roof2',
      color: '5d5248',
      at: [[2.2,0,28.3,0.3,3.5,0.42,-49.07],[2.69,0,27.73,0.3,3.62,0.42,-49.07],[3.18,0,27.17,0.3,3.74,0.42,-49.07],[3.67,0,26.6,0.3,3.5,0.42,-49.07],[4.17,0,26.03,0.3,3.62,0.42,-49.07],[4.66,0,25.47,0.3,3.74,0.42,-49.07],[5.15,0,24.9,0.3,3.5,0.42,-49.07],[5.64,0,24.33,0.3,3.62,0.42,-49.07],[6.13,0,23.77,0.3,3.74,0.42,-49.07],[6.62,0,23.2,0.3,3.5,0.42,-49.07],[7.11,0,22.63,0.3,3.62,0.42,-49.07],[7.6,0,22.07,0.3,3.74,0.42,-49.07],[8.1,0,21.5,0.3,3.5,0.42,-49.07],[8.59,0,20.93,0.3,3.62,0.42,-49.07],[9.08,0,20.37,0.3,3.74,0.42,-49.07],[9.57,0,19.8,0.3,3.5,0.42,-49.07],[10.06,0,19.23,0.3,3.62,0.42,-49.07],[10.55,0,18.67,0.3,3.74,0.42,-49.07],[11.04,0,18.1,0.3,3.5,0.42,-49.07],[11.54,0,17.53,0.3,3.62,0.42,-49.07],[12.03,0,16.97,0.3,3.74,0.42,-49.07],[12.52,0,16.4,0.3,3.5,0.42,-49.07],[13.01,0,15.83,0.3,3.62,0.42,-49.07],[13.5,0,15.27,0.3,3.74,0.42,-49.07],[13.99,0,14.7,0.3,3.5,0.42,-49.07],[14.48,0,14.13,0.3,3.62,0.42,-49.07],[14.97,0,13.57,0.3,3.74,0.42,-49.07],[15.47,0,13,0.3,3.5,0.42,-49.07],[15.96,0,12.43,0.3,3.62,0.42,-49.07],[16.45,0,11.87,0.3,3.74,0.42,-49.07],[16.94,0,11.3,0.3,3.5,0.42,-49.07],[17.43,0,10.73,0.3,3.62,0.42,-49.07],[17.92,0,10.17,0.3,3.74,0.42,-49.07],[18.41,0,9.6,0.3,3.5,0.42,-49.07],[18.91,0,9.03,0.3,3.62,0.42,-49.07],[19.4,0,8.47,0.3,3.74,0.42,-49.07],[19.89,0,7.9,0.3,3.5,0.42,-49.07],[20.38,0,7.33,0.3,3.62,0.42,-49.07],[20.87,0,6.77,0.3,3.74,0.42,-49.07],[21.36,0,6.2,0.3,3.5,0.42,-49.07],[21.85,0,5.63,0.3,3.62,0.42,-49.07],[22.34,0,5.07,0.3,3.74,0.42,-49.07],[22.84,0,4.5,0.3,3.5,0.42,-49.07],[23.33,0,3.93,0.3,3.62,0.42,-49.07],[23.82,0,3.37,0.3,3.74,0.42,-49.07],[24.31,0,2.8,0.3,3.5,0.42,-49.07],[24.8,0,2.23,0.3,3.62,0.42,-49.07],[25.29,0,1.67,0.3,3.74,0.42,-49.07],[25.78,0,1.1,0.3,3.5,0.42,-49.07],[26.28,0,0.53,0.3,3.62,0.42,-49.07],[26.77,0,-0.03,0.3,3.74,0.42,-49.07],[27.26,0,-0.6,0.3,3.5,0.42,-49.07],[27.75,0,-1.17,0.3,3.62,0.42,-49.07],[28.24,0,-1.73,0.3,3.74,0.42,-49.07],[28.73,0,-2.3,0.3,3.5,0.42,-49.07],[29.6,0,-3.3,0.3,3.5,0.42,-137.45],[29.05,0,-3.81,0.3,3.62,0.42,-137.45],[28.49,0,-4.31,0.3,3.74,0.42,-137.45],[27.94,0,-4.82,0.3,3.5,0.42,-137.45],[27.39,0,-5.33,0.3,3.62,0.42,-137.45],[26.84,0,-5.84,0.3,3.74,0.42,-137.45],[26.28,0,-6.34,0.3,3.5,0.42,-137.45],[25.73,0,-6.85,0.3,3.62,0.42,-137.45],[25.18,0,-7.36,0.3,3.74,0.42,-137.45],[24.63,0,-7.86,0.3,3.5,0.42,-137.45],[24.07,0,-8.37,0.3,3.62,0.42,-137.45],[23.52,0,-8.88,0.3,3.74,0.42,-137.45],[22.97,0,-9.39,0.3,3.5,0.42,-137.45],[22.42,0,-9.89,0.3,3.62,0.42,-137.45],[21.86,0,-10.4,0.3,3.74,0.42,-137.45],[21.31,0,-10.91,0.3,3.5,0.42,-137.45],[20.76,0,-11.41,0.3,3.62,0.42,-137.45],[20.21,0,-11.92,0.3,3.74,0.42,-137.45],[19.65,0,-12.43,0.3,3.5,0.42,-137.45],[19.1,0,-12.94,0.3,3.62,0.42,-137.45],[18.55,0,-13.44,0.3,3.74,0.42,-137.45],[18,0,-13.95,0.3,3.5,0.42,-137.45],[17.44,0,-14.46,0.3,3.62,0.42,-137.45],[16.89,0,-14.96,0.3,3.74,0.42,-137.45],[16.34,0,-15.47,0.3,3.5,0.42,-137.45],[15.79,0,-15.98,0.3,3.62,0.42,-137.45],[15.23,0,-16.49,0.3,3.74,0.42,-137.45],[14.68,0,-16.99,0.3,3.5,0.42,-137.45],[14.13,0,-17.5,0.3,3.62,0.42,-137.45],[13.58,0,-18.01,0.3,3.74,0.42,-137.45],[13.02,0,-18.51,0.3,3.5,0.42,-137.45],[12.47,0,-19.02,0.3,3.62,0.42,-137.45],[11.92,0,-19.53,0.3,3.74,0.42,-137.45],[11.37,0,-20.04,0.3,3.5,0.42,-137.45],[10.81,0,-20.54,0.3,3.62,0.42,-137.45],[10.26,0,-21.05,0.3,3.74,0.42,-137.45],[9.71,0,-21.56,0.3,3.5,0.42,-137.45],[9.16,0,-22.06,0.3,3.62,0.42,-137.45],[8.6,0,-22.57,0.3,3.74,0.42,-137.45],[8.05,0,-23.08,0.3,3.5,0.42,-137.45],[7.5,0,-23.59,0.3,3.62,0.42,-137.45],[6.95,0,-24.09,0.3,3.74,0.42,-137.45],[6.39,0,-24.6,0.3,3.5,0.42,-137.45],[5.84,0,-25.11,0.3,3.62,0.42,-137.45],[5.29,0,-25.61,0.3,3.74,0.42,-137.45],[4.74,0,-26.12,0.3,3.5,0.42,-137.45],[4.18,0,-26.63,0.3,3.62,0.42,-137.45],[3.63,0,-27.14,0.3,3.74,0.42,-137.45],[3.08,0,-27.64,0.3,3.5,0.42,-137.45],[2.53,0,-28.15,0.3,3.62,0.42,-137.45]]
    },
    { t: 'sheet', near: 9, faces: [[[9,1,6.4],[9.79,1,7.02],[9.79,2,7.02]]] },
    { t: 'boxes', at: [[9,1.02,6.4,1.7,0.75,0.9,-38]], color: '26282a', slot: 'trim', near: 1, mass: 1 },
    { t: 'boxes', at: [[9.55,1.75,6.83,3,0.42,0.42,-38]], color: '1f2123', slot: 'trim', near: 1 },
    { t: 'sheet', near: 9, faces: [[[13.4,1,2.6],[14.27,1,3.1],[14.27,2,3.1]]] },
    { t: 'boxes', at: [[13.4,1.02,2.6,1.7,0.75,0.9,-30]], color: '26282a', slot: 'trim', near: 1, mass: 1 },
    { t: 'boxes', at: [[14.01,1.75,2.95,3,0.42,0.42,-30]], color: '1f2123', slot: 'trim', near: 1 }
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
