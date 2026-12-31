// Atatürk Museum, Şişli: The Atatürk Museum on Halaskargazi Street in Şişli, Istanbul: a narrow pink townhouse with an arched doorway and arched ground-floor windows, a two-storey canted oriel on stone brackets above the door and white window frames.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ataturk_museum_sisli',
  title: 'Atatürk Museum, Şişli',
  anchor: [28.98721786,41.05640543],
  heading: 7.125,
  description: 'The Atatürk Museum on Halaskargazi Street in Şişli, Istanbul: a narrow pink townhouse with an arched doorway and arched ground-floor windows, a two-storey canted oriel on stone brackets above the door and white window frames.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[7.71,3.82],[7.4,-4.08],[-8.4,-3.46],[-8.09,4.44]]}], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'd9aaa4', trim: 'e6ddd2', roof: '8d5a4a', base: 'a8a299', glass: '34414a', door: '4a4a4c' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 12.6,
      floors: [4.6,4,4],
      face: { style: 'georgian', bay: 2.7, w: 1.25, h: 0.7, lights: [2,3], surround: 'flat', frame: 'f2eee6', edge: 0.4 },
      faces: {
        "1": 'blank',
        "2": {
          style: 'georgian',
          bay: 2.6,
          w: 1.2,
          h: 0.66,
          lights: [2,4],
          surround: 'flat',
          frame: 'f2eee6',
          edge: 0.4,
          rows: { "0": 'blank' }
        },
        "3": 'blank'
      },
      base: { h: 1.2, out: 0.1 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 2, x: 4.3, y: 1.6, w: 1.1, h: 2.4, lights: [2,4], head: 'round', color: 'f2eee6' },
    { t: 'window', mass: 0, edge: 2, x: 6.55, y: 1.6, w: 1.1, h: 2.4, lights: [2,4], head: 'round', color: 'f2eee6' },
    { t: 'bay', mass: 0, edge: 2, u: 0.28, w: 4, depth: 1.05, h: 7.2, y: 4.8, floors: 2, shape: 'cant', roof: 'flat' },
    {
      t: 'rods',
      color: 'e6ddd2',
      lines: [
        [[-8.4,3.9,-3.3000000000000003],[-9.3,4.75,-3.3000000000000003],0.14],
        [[-8.4,3.9,-2],[-9.3,4.75,-2],0.14],
        [[-8.4,3.9,-0.7],[-9.3,4.75,-0.7],0.14]
      ]
    },
    { t: 'box', at: [-8.55,2.1,-2.45], size: [0.22,4.2,2.1], color: 'e6ddd2' },
    { t: 'box', at: [-8.67,1.5,-2.45], size: [0.1,3,1.4], slot: 'glass' },
    { t: 'box', at: [-8.7,3.55,-2.45], size: [0.14,0.95,1.6], color: '4d4636' },
    {
      t: 'sign',
      mass: 0,
      edge: 2,
      x: 1.65,
      y: 2.9,
      text: 'ATATURK MUZESI',
      h: 0.26,
      w: 1.9,
      color: '2a2420',
      board: 'ece6d8'
    },
    {
      t: 'sign',
      at: [-8.8,-2.45],
      deg: 270,
      y: 3.75,
      text: 'ATATURK\nVATANIN KURTULUSUNU\n1919 SENESINDE\nBU EVDE HAZIRLADI',
      h: 0.13,
      w: 1.5,
      color: 'd8b860'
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
