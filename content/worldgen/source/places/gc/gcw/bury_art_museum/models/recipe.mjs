// Bury Art Museum: Bury Art Museum, an Edwardian building in pale sandstone: a banded street front with a columned central porch, a sculpted frieze, a pedimented crest above and a balustraded parapet, with red brick sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bury_art_museum',
  title: 'Bury Art Museum',
  anchor: [-2.2988583,53.5917431],
  heading: -0.37891,
  description: 'Bury Art Museum, an Edwardian building in pale sandstone: a banded street front with a columned central porch, a sculpted frieze, a pedimented crest above and a balustraded parapet, with red brick sides.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'bfae8a', wall2: '9a5440', trim: 'cdbd98', base: '9a8c70', roof: '5a5c60', glass: '333d45', door: '3a2a20' },
  mat: { wall: 'stone_sandstone', wall2: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[7.184,-15.552],[5.35,15.319],[14.933,15.889],[16.767,-14.983]] },
      h: 11.4,
      floors: [2.6,4.4,4.4],
      base: { h: 0.6, out: 0.12 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.3,
      face: {
        style: 'georgian',
        bay: 4,
        w: 2.2,
        h: 0.5,
        lights: [3,2],
        surround: 'flat',
        trim: 'cdbd98',
        rows: { "0": { h: 0.45 } }
      },
      faces: {
        "2": {
          style: 'georgian',
          bay: 4,
          w: 2.2,
          h: 0.5,
          lights: [3,2],
          surround: 'flat',
          trim: 'cdbd98',
          rows: { "0": { h: 0.45 }, "2": { style: 'arched', bay: 4, w: 2, h: 0.6, surround: 'arch' } }
        }
      },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[-14.378,-16.833],[-16.212,14.038],[5.35,15.319],[7.184,-15.552]] },
      h: 11,
      floors: [2.6,4.2,4.2],
      slot: 'wall2',
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      face: { style: 'arched', bay: 4.4, w: 1.6, h: 0.6, surround: 'arch', trim: 'cdbd98' },
      faces: { "2": 'blank' },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[16.203,-5.49],[15.491,6.489],[16.889,6.572],[17.6,-5.406]] },
      h: 12.4,
      floors: [2.6,4.6,5.2],
      y: 0.02,
      face: 'blank',
      faces: { "2": { style: 'georgian', bay: 4, w: 1.6, h: 0.45, surround: 'flat' } },
      courses: [2],
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [1.2], h: 0.12, out: 0.07, color: 'ab9a78', near: 2 },
    { t: 'bands', mass: 0, ys: [1.8], h: 0.12, out: 0.07, color: 'ab9a78', near: 2 },
    { t: 'bands', mass: 0, ys: [3.8], h: 0.12, out: 0.07, color: 'ab9a78', near: 2 },
    { t: 'bands', mass: 0, ys: [4.6], h: 0.12, out: 0.07, color: 'ab9a78', near: 2 },
    { t: 'bands', mass: 0, ys: [5.4], h: 0.12, out: 0.07, color: 'ab9a78', near: 2 },
    { t: 'bands', mass: 0, ys: [6.2], h: 0.12, out: 0.07, color: 'ab9a78', near: 2 },
    { t: 'balustrade', mass: 0, edges: [2], y: 11.8 },
    {
      t: 'portico',
      mass: 2,
      edge: 2,
      w: 10.4,
      depth: 2.6,
      y: 2.4,
      h: 4.6,
      n: 4,
      r: 0.32,
      ped: 0,
      rows: 1,
      order: 'doric'
    },
    { t: 'door', mass: 2, edge: 2, w: 2.4, h: 3.4, y: 2.4, head: 'round', steps: 0 },
    { t: 'steps', mass: 2, edge: 2, w: 5, n: 12, out: 4.6, h: 2.4 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'a8966e',
      at: [[17.123,8.2,3.982,2.8,1.4,0.14,-86.6],[17.324,8.2,0.588,2.8,1.4,0.14,-86.6],[17.526,8.2,-2.806,2.8,1.4,0.14,-86.6]]
    },
    {
      t: 'front',
      mass: 2,
      edge: 2,
      shape: [[0,1],[0.1,0.96],[0.4,0.86],[0.4,0.42],[0.55,0.3],[0.75,0.22],[1,0.12]],
      h: 5,
      thick: 0.6,
      finial: 'ball'
    },
    { t: 'window', mass: 2, edge: 2, y: 12.8, w: 2, h: 2.6, head: 'round', surround: 'arch' },
    { t: 'column', at: [17.326,2.591], y: 12.4, h: 3.2, r: 0.22, color: 'cdbd98', deg: -86.6 },
    { t: 'column', at: [17.563,-1.402], y: 12.4, h: 3.2, r: 0.22, color: 'cdbd98', deg: -86.6 }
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
