// Yūrinkan Museum: The Yūrinkan in Kyoto, a 1920s private museum: a pale stone-faced three-storey block with arched top windows, an arched doorway with stone lions, a corner balcony, red glazed tile eaves and a small octagonal Chinese pavilion on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'y_rinkan_museum',
  title: 'Yūrinkan Museum',
  anchor: [135.78124944,35.01164707],
  heading: 2.49,
  description: 'The Yūrinkan in Kyoto, a 1920s private museum: a pale stone-faced three-storey block with arched top windows, an arched doorway with stone lions, a corner balcony, red glazed tile eaves and a small octagonal Chinese pavilion on the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 3,
  tone: { wall: 'd8d1bf', trim: 'e4ded0', roof: 'a34a38', base: 'b9b3a4', glass: '39464d', door: '33443c' },
  mat: { wall: 'stone_limestone', roof: 'tile_glazed' },
  masses: [
    {
      of: { rect: [-6.4,0,10.6,22.2,0] },
      h: 13.2,
      floors: 3,
      face: 'blank',
      faces: {
        "0": { style: 'georgian', bay: 3.4, w: 1.2, h: 0.5 },
        "2": { style: 'georgian', bay: 3.4, w: 1.2, h: 0.5 },
        "3": {
          style: 'georgian',
          bay: 3.6,
          w: 2.1,
          h: 0.55,
          sillAt: 0.24,
          lights: [3,2],
          surround: 'lintel',
          frame: '6b7a72',
          rows: { "2": { style: 'arched', w: 2, h: 0.62, lights: [2,2], surround: 'arch', frame: '6b7a72' } }
        }
      },
      base: { h: 1.2, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [5.2,-6.3,12.8,10,0] },
      h: 12,
      floors: 3,
      face: { style: 'georgian', bay: 3.2, w: 1.2, h: 0.5 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { circle: [-6,-6.8,3.3,8,22.5] },
      y: 13.2,
      h: 3.1,
      face: { style: 'georgian', n: 1, w: 1.5, h: 0.6, frame: '8a3a2e', edge: 0.15 },
      color: 'd0c8b6',
      base: false,
      cornice: 'eaves',
      corniceColor: '8a3a2e',
      roof: { type: 'flared', rise: 2.5, over: 1, lift: 0.4 }
    }
  ],
  parts: [
    { t: 'finial', at: [-6,-6.8], y: 18.7, kind: 'spire', color: '93402f' },
    { t: 'box', at: [-11.95,13.75,0], size: [1.1,0.25,22.6], color: 'a34a38' },
    { t: 'box', at: [-11.75,14,0], size: [0.6,0.28,22.6], color: '93402f' },
    { t: 'balcony', mass: 0, edge: 3, u: 0.2, w: 7.6, depth: 1.3, y: 8.5 },
    { t: 'door', mass: 0, edge: 3, u: 0.5, w: 2.4, h: 3.8, y: 0.5, head: 'round', surround: 'arch', steps: 3 },
    {
      t: 'statue',
      kind: 'lion',
      pose: 'sit',
      at: [-13.1,-2.6],
      deg: 270,
      h: 1.3,
      pedestal: [1,1],
      color: 'c7c3b8',
      stone: 'b9b3a4'
    },
    {
      t: 'statue',
      kind: 'lion',
      pose: 'sit',
      at: [-13.1,2.6],
      deg: 270,
      h: 1.3,
      pedestal: [1,1],
      color: 'c7c3b8',
      stone: 'b9b3a4'
    }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
