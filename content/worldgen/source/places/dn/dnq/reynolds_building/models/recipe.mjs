// Reynolds Building: Limestone Art Deco office tower in Winston-Salem: a slim shaft with vertical piers that steps in near the top to a small crown with a flagpole, beside a lower wing of the same stone.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'reynolds_building',
  title: 'Reynolds Building',
  anchor: [-80.243644,36.098809],
  heading: -7.595,
  description: 'Limestone Art Deco office tower in Winston-Salem: a slim shaft with vertical piers that steps in near the top to a small crown with a flagpole, beside a lower wing of the same stone.',
  estimates: ["Outline and wall positions follow the mapped building and 7 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-30.5,18.54],[30.3,18.86],[30.23,-18.88],[-30.64,-18.72]]}],
  parts: [
    { ring: [[9.53,-2.41],[-5.79,-2.51],[-5.95,13.29],[30.29,13.5],[30.23,-18.88],[9.52,-18.72]] },
    {
      ring: [[10.17,11.06],[10.11,4.24],[15.47,4.22],[15.46,0.57],[13.28,0.52],[13.39,-2.14],[17.52,-2.07],[17.71,-3.51],[12.35,-3.5],[12.12,-10.82],[9.45,-10.94],[9.53,-2.41],[-5.79,-2.51],[-5.9,11.11]]
    },
    { ring: [[-26.61,-6.99],[-9.82,-6.94],[-9.73,-18.61],[-26.52,-18.66]] },
    { ring: [[-30.5,18.54],[-5.94,18.65],[-5.93,-6.9],[-30.5,-7.01]] },
    {
      ring: [[-29.92,14.23],[-27.5,14.31],[-27.44,17.49],[-9.67,17.43],[-9.73,14.25],[-6.31,14.22],[-6.41,-3.32],[-9.58,-3.26],[-9.68,-6.18],[-27.21,-6.09],[-27.36,-3.19],[-29.81,-3.03]]
    },
    { ring: [[-27.5,14.31],[-9.73,14.25],[-9.58,-3.26],[-27.36,-3.19]] },
    { ring: [[-23.44,11.2],[-13.71,11.29],[-13.64,1.56],[-23.36,1.48]] }
  ]
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'bdb4a0', trim: 'd2c9b4', roof: '77736a', base: '9d9686', glass: '39444e', door: '7d7a6e', metal: '6a6d70' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      grow: -0.2,
      h: 9.3,
      floors: [5.3,4],
      face: { bay: 3.2, w: 1.8, h: 0.6, lights: [1,2], surround: 'none', sill: false, frame: '6d6a62' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:0',
      h: 41,
      floors: [5.5,3.55,3.55,3.55,3.55,3.55,3.55,3.55,3.55,3.55,3.55],
      face: { bay: 2.7, w: 1.35, h: 0.6, lights: [1,2], surround: 'none', sill: false, frame: '6d6a62' },
      pilasters: { bay: 2.7, w: 0.6, d: 0.4, y: 9, caps: false, under: -0.6, color: 'cdc4ae' },
      roof: { type: 'flat', parapet: 1.4 }
    },
    {
      of: 'part:1',
      h: 44,
      floors: [5.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5],
      face: { bay: 2.7, w: 1.35, h: 0.6, lights: [1,2], surround: 'none', sill: false, frame: '6d6a62' },
      pilasters: { bay: 2.7, w: 0.6, d: 0.4, y: 9, caps: false, under: -0.6, color: 'cdc4ae' },
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: 'part:2',
      h: 38,
      floors: [5.5,3.611111111111111,3.611111111111111,3.611111111111111,3.611111111111111,3.611111111111111,3.611111111111111,3.611111111111111,3.611111111111111,3.611111111111111],
      face: { bay: 2.7, w: 1.35, h: 0.6, lights: [1,2], surround: 'none', sill: false, frame: '6d6a62' },
      pilasters: { bay: 2.7, w: 0.6, d: 0.4, y: 9, caps: false, under: -0.6, color: 'cdc4ae' },
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: 'part:3',
      h: 63,
      floors: [5.5,3.59375,3.59375,3.59375,3.59375,3.59375,3.59375,3.59375,3.59375,3.59375,3.59375,3.59375,3.59375,3.59375,3.59375,3.59375,3.59375],
      face: { bay: 2.7, w: 1.35, h: 0.6, lights: [1,2], surround: 'none', sill: false, frame: '6d6a62' },
      pilasters: { bay: 2.7, w: 0.6, d: 0.4, y: 9, caps: false, under: -1.2, color: 'cdc4ae' },
      roof: { type: 'flat', parapet: 1.6 }
    },
    {
      of: 'part:4',
      y: 63,
      h: 9,
      floors: 2,
      face: { bay: 2.7, w: 1.35, h: 0.6, lights: [1,2], surround: 'none', sill: false, frame: '6d6a62' },
      pilasters: { bay: 2.7, w: 0.6, d: 0.4, y: 0, caps: false, under: -1.6, color: 'cdc4ae' },
      roof: { type: 'flat', parapet: 1.4 }
    },
    {
      of: 'part:5',
      y: 72,
      h: 7.5,
      floors: 2,
      face: { bay: 2.4, w: 1, h: 0.75, lights: [1,2], surround: 'none', sill: false, frame: '6d6a62' },
      pilasters: { bay: 2.4, w: 0.6, d: 0.4, y: 0, caps: false, under: -1.6, color: 'cdc4ae' },
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: 'part:6',
      y: 79.5,
      h: 6,
      floors: 1,
      face: { bay: 2.2, w: 0.7, h: 0.7, surround: 'none', glass: '2b2f34' },
      pilasters: { bay: 2.2, w: 0.7, d: 0.4, y: 0, caps: false, under: -1.4, color: 'cdc4ae' },
      roof: { type: 'pyramid', rise: 2.2, color: '8d8a80' }
    }
  ],
  parts: [
    { t: 'portal', mass: 0, edge: 0, x: 12.5, w: 7, h: 8.6, d: 0.7, doorW: 3.6, doorH: 5.6, rise: 0 },
    { t: 'rods', color: 'b8bcc0', lines: [[[-19,87,6],[-19,100,6],0.18]] },
    { t: 'box', at: [-17.3,97,6], size: [3.2,1.9,0.08], color: '9c3a3c' },
    { t: 'box', at: [-18.1,97.9,6], size: [1.5,1,0.14], color: '33456e' }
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
