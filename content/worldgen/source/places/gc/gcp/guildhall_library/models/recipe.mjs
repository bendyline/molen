// Guildhall Library: The west wing of the Guildhall in the City of London, a long concrete block of 1974 along Aldermanbury that holds the Guildhall Library. Rows of slim concrete posts carry sloping hoods over the windows; the library is entered through a gray steel and glass box on the street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'guildhall_library',
  title: 'Guildhall Library',
  anchor: [-0.0926971,51.515831],
  heading: -0.00071,
  description: 'The west wing of the Guildhall in the City of London, a long concrete block of 1974 along Aldermanbury that holds the Guildhall Library. Rows of slim concrete posts carry sloping hoods over the windows; the library is entered through a gray steel and glass box on the street.',
  estimates: ["Outline and wall positions follow the mapped building and 7 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[40.7,12.88],[40.5,3.41],[28.24,3.23],[28.42,-21.11],[20.6,-21.28],[20.62,3.61],[-1.12,3.62],[-1.11,12.73]]
    }
  ],
  parts: [
    { ring: [[-15.77,42.65],[-3.13,42.46],[-3.55,-34.28],[-16.19,-34.27]] },
    {
      ring: [[-8.76,-34.27],[-3.55,-34.28],[-3.51,34.65],[-1.1,34.65],[-1.13,-21.09],[11.32,-21.1],[11.31,-31.13],[17.44,-31.13],[17.43,-37.08],[-8.77,-37.06]]
    },
    {
      ring: [[17.43,-37.08],[17.43,-38.56],[13.72,-38.56],[13.72,-46.93],[-7.28,-47.09],[-7.28,-44.68],[-6.91,-44.31],[-6.91,-43.2],[-8.02,-43],[-8.02,-41.33],[-7.47,-40.4],[-7.47,-38.17],[-7.84,-37.61],[-8.77,-37.61],[-8.77,-37.06]]
    },
    {
      ring: [[-17.44,43.77],[-8.71,43.95],[-8.71,45.81],[-7.96,47.11],[-2.2,47.1],[-1.09,46.17],[-1.1,34.65],[-17.45,34.85]]
    },
    { ring: [[0.57,24.43],[2.8,26.48],[8.38,26.47],[10.61,24.05],[10.41,19.41],[8.55,16.81],[2.61,16.82],[0.56,19.42]] },
    { ring: [[1.69,23.88],[3.55,25.55],[7.82,25.35],[9.49,23.68],[9.48,19.78],[8,17.92],[3.17,17.93],[1.49,19.79]] },
    { ring: [[-1.1,24.43],[0.57,24.43],[0.56,19.42],[-1.11,19.42]] }
  ]
};

const design = {
  front: 7,
  tone: {
    wall: 'd2c1a0',
    wall2: 'c6b695',
    trim: 'cbbb98',
    roof: '86837b',
    base: 'b9a884',
    glass: '38434a',
    door: '555b5f',
    metal: '5a5f62'
  },
  mat: { wall: 'concrete_panel', wall2: 'concrete_plain', trim: 'concrete_plain', roof: 'membrane', base: 'stone_granite' },
  masses: [
    {
      of: 'part:0',
      h: 26,
      floors: [5.4,3.5,3.5,3.5,4.1,3,3],
      face: { style: 'modern', bay: 1.9, w: 1.05, h: 0.66, sillAt: 0.16, lights: [1,1] },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:1',
      h: 20,
      floors: [5.4,3.5,3.5,3.5,4.1],
      face: {
        style: 'ribbon',
        h: 0.6,
        sillAt: 0.22,
        mullion: 1.9,
        rows: { "0": { style: 'modern', ribbon: false, bay: 5.7, w: 3.2, h: 0.6, sillAt: 0.16, glass: '4b3d2a' } }
      },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:2',
      h: 8,
      floors: [4.4,3.6],
      face: { style: 'modern', bay: 5.7, w: 3.2, h: 0.56, sillAt: 0.18 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: 'part:3',
      h: 20,
      floors: [5.4,3.5,3.5,3.5,4.1],
      face: {
        style: 'ribbon',
        h: 0.6,
        sillAt: 0.22,
        mullion: 1.9,
        rows: { "0": { style: 'modern', ribbon: false, bay: 5.7, w: 3.2, h: 0.6, sillAt: 0.16, glass: '4b3d2a' } }
      },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[-17.45,34.85],[-14.8,34.85],[-14.8,-35.76],[-17.5,-35.76]] },
      h: 20,
      floors: [5.4,3.5,3.5,3.5,4.1],
      face: {
        style: 'ribbon',
        h: 0.62,
        sillAt: 0.2,
        mullion: 1.9,
        rows: { "0": { style: 'modern', ribbon: false, bay: 5.7, w: 3.2, h: 0.6, sillAt: 0.16, glass: '4b3d2a' } }
      },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:4',
      h: 5.4,
      floors: 1,
      face: { style: 'curtain', mullion: 1.2 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: 'part:5',
      y: 5.4,
      h: 4.2,
      floors: 1,
      face: { style: 'curtain', mullion: 1.2 },
      cornice: 'band',
      roof: { type: 'spire', rise: 4.2, finial: false }
    },
    {
      of: { ring: [[-14.71,-41.33],[-15.46,-40.4],[-15.46,-38.17],[-14.9,-37.61],[-7.84,-37.61],[-7.47,-40.4],[-8.02,-41.33]] },
      h: 29,
      floors: 7,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-11.4,-37.4],[-11.4,-34],[-8.4,-34],[-8.4,-37.4]] },
      h: 26,
      floors: 7,
      face: { style: 'curtain', mullion: 1.2 },
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      h: 12,
      floors: 3,
      slot: 'wall2',
      face: { style: 'modern', bay: 3.2, w: 1.7, h: 0.56, lights: [2,1] },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-18.950000000000003,-14.5,3.3000000000000007,37,0] },
      h: 4.3,
      floors: 1,
      slot: 'trim',
      color: '5f656a',
      face: { style: 'curtain', h: 0.78, sillAt: 0.14, mullion: 2.6, frame: '5f656a', glass: '33413f' },
      base: { h: 0.6, out: 0.05, color: '9b9a78' },
      cornice: 'band',
      corniceColor: '5f656a',
      roof: { type: 'flat' }
    },
    { of: 'part:6', h: 8, floors: 2, face: { style: 'curtain', mullion: 1.2 }, roof: { type: 'flat' } }
  ],
  parts: [
    { t: 'fins', mass: 4, edges: [3], bay: 1.9, y: 5.6, h: 14, w: 0.42, d: 0.62, color: 'd2c1a0', slot: 'wall' },
    { t: 'fins', mass: 3, edges: [6,7], bay: 1.9, y: 5.6, h: 14, w: 0.42, d: 0.5, color: 'd2c1a0', slot: 'wall' },
    { t: 'fins', mass: 1, edges: [5], bay: 1.9, y: 5.6, h: 14, w: 0.42, d: 0.5, color: 'd2c1a0', slot: 'wall' },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'c6b695',
      faces: [
        [[-17.5,9.3,-35.7],[-17.5,9.3,34.8],[-18.75,8.55,34.8],[-18.75,8.55,-35.7]],
        [[-18.75,8.55,-35.7],[-18.75,8.55,34.8],[-18.75,8.23,34.8],[-18.75,8.23,-35.7]],
        [[-17.5,12.8,-35.7],[-17.5,12.8,34.8],[-18.75,12.05,34.8],[-18.75,12.05,-35.7]],
        [[-18.75,12.05,-35.7],[-18.75,12.05,34.8],[-18.75,11.73,34.8],[-18.75,11.73,-35.7]],
        [[-17.5,16.3,-35.7],[-17.5,16.3,34.8],[-18.75,15.55,34.8],[-18.75,15.55,-35.7]],
        [[-18.75,15.55,-35.7],[-18.75,15.55,34.8],[-18.75,15.23,34.8],[-18.75,15.23,-35.7]],
        [[-17.5,20.15,-35.7],[-17.5,20.15,34.8],[-18.75,19.4,34.8],[-18.75,19.4,-35.7]],
        [[-18.75,19.4,-35.7],[-18.75,19.4,34.8],[-18.75,19.08,34.8],[-18.75,19.08,-35.7]]
      ]
    },
    { t: 'door', mass: 10, edge: 2, w: 1.7, h: 2.9, surround: 'flat', trim: '5f656a', color: '4a5552', lights: [2,2] },
    { t: 'relief', mass: 10, edge: 2, w: 2.4, y: 3.15, h: 0.55, d: 0.1, color: '23282b' },
    { t: 'box', at: [-8.5,26,0], size: [7,2.4,30], slot: 'wall2', color: '9a958a' }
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
