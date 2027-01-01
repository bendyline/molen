// National Museum (Oman): The National Museum of Oman in Muscat, 2016: a symmetrical white stone palace with a tall central gate block and great pointed arch, arcades of pointed arches to each side, taller end pavilions with slit windows, and dark red steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_museum_oman',
  title: 'National Museum (Oman)',
  anchor: [58.59357717,23.61162024],
  heading: -76.608,
  description: 'The National Museum of Oman in Muscat, 2016: a symmetrical white stone palace with a tall central gate block and great pointed arch, arcades of pointed arches to each side, taller end pavilions with slit windows, and dark red steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[35.82,38.18],[35.7,30.62],[31.45,30.51],[31.41,10.26],[39.31,10.36],[39.22,-11.28],[31.65,-11.17],[31.64,-27.75],[35.56,-27.84],[35.61,-38.26],[20.68,-38.36],[20.67,-31.33],[8.69,-28.48],[7.86,-30.81],[6.55,-32.75],[4.71,-34.56],[2.8,-35.51],[-1.58,-36.16],[-4.43,-35.19],[-6.91,-33.76],[-8.25,-32.32],[-10.09,-28.22],[-10.06,-25.7],[-9.55,-23.57],[-19.47,-26.28],[-19.63,-23.42],[-30.38,-23.68],[-30.64,-17.7],[-39.14,-17.93],[-39.69,25.8],[-28.68,25.98],[-28.88,38.13],[3.83,38.49],[3.75,33.45],[22.92,33.67],[22.87,38.17]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 4,
  tone: { wall: 'e2ded4', trim: 'ece8de', roof: 'c4bfb2', base: 'b9b0a0', glass: '2e3234', door: '3a2c22' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 12.4,
      floors: [6.4,6],
      face: { style: 'slits', bay: 4.6, w: 0.6, h: 0.34 },
      faces: {
        "2": { bay: 4.2, w: 0.8, h: 0.28, head: 'pointed', surround: 'none', rows: { "0": 'blank' } },
        "6": { bay: 4.2, w: 0.8, h: 0.28, head: 'pointed', surround: 'none', rows: { "0": 'blank' } }
      },
      base: { h: 0.9, out: 0.12 },
      courses: [1],
      cornice: 'band',
      corniceColor: 'cfc9bb',
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [37.6,-0.45,7,17.6,0] },
      y: 0.02,
      h: 21.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.9, out: 0.12 },
      cornice: 'band',
      corniceColor: 'cfc9bb',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [33,-33,7.4,10,0] },
      y: 0.02,
      h: 16.6,
      floors: [6.4,5.2,5],
      face: { style: 'slits', bay: 4.6, w: 0.7, h: 0.55, rows: { "0": 'blank' } },
      base: { h: 0.9, out: 0.12 },
      cornice: 'band',
      corniceColor: 'cfc9bb',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [33,33.6,7.4,10,0] },
      y: 0.02,
      h: 16.6,
      floors: [6.4,5.2,5],
      face: { style: 'slits', bay: 4.6, w: 0.7, h: 0.55, rows: { "0": 'blank' } },
      base: { h: 0.9, out: 0.12 },
      cornice: 'band',
      corniceColor: 'cfc9bb',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { circle: [-1,-27,9.4,24,0] },
      y: 0.02,
      h: 16,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: 'cfc9bb',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [2,-1,34,30,0] },
      y: 12.4,
      h: 4.6,
      floors: 1,
      face: { style: 'slits', bay: 4.2, w: 0.7, h: 0.5 },
      base: false,
      cornice: 'band',
      corniceColor: 'cfc9bb',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 1,
      edge: 1,
      y: 0.2,
      w: 9.6,
      h: 16.6,
      head: 'pointed',
      frame: 'd6d0c2',
      glass: '6e685e',
      lights: [1,1]
    },
    { t: 'box', near: 1, at: [41.36,6.6,-3.1500000000000004], size: [0.14,5.4,1.7], slot: 'glass' },
    { t: 'box', near: 1, at: [41.36,6.6,-0.45], size: [0.14,6.6,1.7], slot: 'glass' },
    { t: 'box', near: 1, at: [41.36,6.6,2.25], size: [0.14,5.4,1.7], slot: 'glass' },
    { t: 'box', near: 1, at: [41.45,5.4,-0.45], size: [0.3,0.5,8.4], color: 'ece8de' },
    { t: 'box', near: 1, at: [41.36,0.3,-3.1500000000000004], size: [0.14,4.2,1.9], color: '3a2c22' },
    { t: 'box', near: 1, at: [41.36,0.3,-0.45], size: [0.14,4.2,1.9], color: '3a2c22' },
    { t: 'box', near: 1, at: [41.36,0.3,2.25], size: [0.14,4.2,1.9], color: '3a2c22' },
    {
      t: 'door',
      mass: 0,
      edge: 2,
      x: 5.3500000000000005,
      w: 3,
      h: 4.8,
      head: 'pointed',
      surround: 'cfc9bb',
      color: '45382c'
    },
    { t: 'door', mass: 0, edge: 2, x: 10.15, w: 3, h: 4.8, head: 'pointed', surround: 'cfc9bb', color: '45382c' },
    { t: 'door', mass: 0, edge: 2, x: 14.95, w: 3, h: 4.8, head: 'pointed', surround: 'cfc9bb', color: '45382c' },
    {
      t: 'door',
      mass: 0,
      edge: 6,
      x: 3.500000000000001,
      w: 3,
      h: 4.8,
      head: 'pointed',
      surround: 'cfc9bb',
      color: '45382c'
    },
    { t: 'door', mass: 0, edge: 6, x: 8.3, w: 3, h: 4.8, head: 'pointed', surround: 'cfc9bb', color: '45382c' },
    {
      t: 'door',
      mass: 0,
      edge: 6,
      x: 13.100000000000001,
      w: 3,
      h: 4.8,
      head: 'pointed',
      surround: 'cfc9bb',
      color: '45382c'
    },
    {
      t: 'boxes',
      color: '9a5448',
      at: [[43,0,-0.45,0.8,1,24],[43.8,0,-0.45,0.8,0.8,24],[44.6,0,-0.45,0.8,0.6,24],[45.4,0,-0.45,0.8,0.3999999999999999,24],[46.2,0,-0.45,0.8,0.19999999999999996,24]]
    },
    { t: 'flag', at: [37,-0.45], y: 22.4, h: 7, color: 'b02c30' },
    { t: 'balustrade', near: 2, mass: 1, edges: [1], kind: 'stone', y: 17.6, d: 0.1 }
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
