// Black Boy Inn: Black Boy Inn in Caernarfon: a whitewashed old inn with black window frames and painted lettering, slate roofs, gabled dormers and a white gable end toward the small square.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'black_boy_inn',
  title: 'Black Boy Inn',
  anchor: [-4.27612062,53.14115946],
  heading: -87.397,
  description: 'Black Boy Inn in Caernarfon: a whitewashed old inn with black window frames and painted lettering, slate roofs, gabled dormers and a white gable end toward the small square.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'eeece6', roof: '4c5158', trim: '26241f', base: '3a3836', glass: '2a3036', door: '241c18' },
  mat: { wall: 'plaster_lime', roof: 'slate' },
  masses: [
    {
      of: { rect: [-7.6,4.9,15,11.6,0] },
      h: 5.6,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 1.2, h: 0.55, frame: '1e1d1b', surround: 'none' },
      base: { h: 0.5, out: 0.06 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, verge: 'coped', over: 0.3 }
    },
    {
      of: { rect: [3.55,4.8,7.3,11.4,0] },
      y: 0.02,
      h: 6.4,
      floors: 2,
      face: { style: 'cottage', bay: 2.7, w: 1.3, h: 0.55, frame: '1e1d1b' },
      faces: { "1": 'blank' },
      base: { h: 0.5, out: 0.06 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 0, verge: 'coped', over: 0.3 }
    },
    {
      of: { rect: [4.2,-6.3,21.4,9.6,0] },
      h: 5.6,
      floors: 2,
      face: { style: 'cottage', bay: 3.4, w: 1.2, h: 0.55, frame: '1e1d1b' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'dormers',
      mass: 0,
      edges: [0],
      n: 4,
      w: 1.7,
      h: 1.3,
      in: 0.3,
      roof: 'gable',
      face: { style: 'cottage', bay: 1.6, w: 1.2, h: 0.75, frame: '1e1d1b' }
    },
    { t: 'door', mass: 0, edge: 0, u: 0.75, w: 1.3, h: 2.3 },
    { t: 'canopy', mass: 0, edge: 0, u: 0.75, w: 2.6, depth: 1, y: 2.55, thick: 0.25, color: '26241f' },
    { t: 'door', mass: 1, edge: 0, u: 0.5, w: 1.2, h: 2.2 },
    { t: 'boxes', slot: 'trim', color: 'd8a62a', near: 1, at: [[-2.5,3.2,11.5,0.1,1.3,1,0]] },
    { t: 'boxes', slot: 'trim', color: '1d1b19', at: [[-2.5,4.55,11.3,0.1,0.1,1.4,0]] },
    { t: 'flag', at: [-6,11.2], y: 3.4, h: 2 },
    {
      t: 'chimneys',
      at: [[-14.4,4.9,10.6,0.9,1.7,0],[-0.6,4.9,11,0.9,1.7,0],[6.5,4.8,11.6,1.6,0.8,0],[-6,-6.3,10,0.9,1.5,0]]
    },
    { t: 'sign', at: [-9.75,10.76], deg: 0, y: 2.9, h: 0.55, text: 'BLACK BOY', color: '1d1b19', w: 7.4, weight: 0.19 },
    { t: 'sign', at: [-9.75,10.76], deg: 0, y: 2.48, h: 0.26, text: 'TAFARN Y BACHGEN DU', color: '1d1b19', w: 7 },
    {
      t: 'sign',
      at: [7.28,4.9],
      deg: -90,
      y: 3.55,
      h: 0.42,
      text: 'BLACK BOY INN\nACCOMMODATION\nGWESTY',
      color: '1d1b19',
      w: 5.4
    },
    { t: 'sign', at: [-2.44,11.5], deg: -90, y: 3.86, h: 0.19, text: 'BLACK\nBOY', color: 'b0302a', w: 0.86 },
    { t: 'sign', at: [-2.44,11.5], deg: -90, y: 3.3, h: 0.14, text: 'FREE\nHOUSE', color: '1d1b19', w: 0.86 },
    { t: 'sign', at: [-2.56,11.5], deg: 90, y: 3.86, h: 0.19, text: 'BLACK\nBOY', color: 'b0302a', w: 0.86 },
    { t: 'sign', at: [-2.56,11.5], deg: 90, y: 3.3, h: 0.14, text: 'FREE\nHOUSE', color: '1d1b19', w: 0.86 }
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
