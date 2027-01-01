// Braemar Castle: Braemar Castle: a tall harled L-plan tower house with battlemented round turrets and stair tower, square chimneys and a low star-shaped curtain wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'braemar_castle',
  title: 'Braemar Castle',
  anchor: [-3.3914267,57.0147171],
  heading: 99,
  description: 'Braemar Castle: a tall harled L-plan tower house with battlemented round turrets and stair tower, square chimneys and a low star-shaped curtain wall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.5,
    z: -23.5,
    step: 6,
    nx: 9,
    h: [-1.4,-1,-0.7,-0.4,0,0.3,0.5,0.8,1,-1.3,-0.9,-0.6,-0.3,0,0.3,0.6,0.8,1,-1.2,-0.9,-0.5,-0.2,0.1,0.3,0.6,0.7,0.9,-1.1,-0.7,-0.4,-0.1,0.1,0.3,0.5,0.7,0.8,-1.1,-0.7,-0.4,-0.2,0,0.2,0.4,0.6,0.7,-1.1,-0.8,-0.5,-0.2,-0.1,0.1,0.2,0.4,0.5,-1.2,-0.9,-0.7,-0.4,-0.3,-0.1,0,0.2,0.2,-1.4,-1.1,-0.9,-0.7,-0.5,-0.4,-0.3,-0.2,-0.2,-1.6,-1.4,-1.2,-1,-0.8,-0.7,-0.6,-0.6,-0.6]
  }
};

const design = {
  tone: { wall: 'c4a97f', trim: 'd8c29c', roof: '6a625a', base: '9a8a70', glass: '2c343a', door: '5a3226' },
  mat: { wall: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-0.4,0,13.6,13.4,0] },
      h: 16.5,
      floors: [4,4,3,3,2.5],
      face: { style: 'cottage', bay: 3.6, w: 0.95, h: 0.5, frame: 'e8e2d0', surround: 'none' },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.6, h: 0.7 } }
    },
    {
      of: { circle: [-7,-6.6,1.45,12] },
      y: 10,
      h: 9.2,
      face: { style: 'slits', bay: 3, w: 0.35, h: 0.3 },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.55, gap: 0.4, h: 0.55 } }
    },
    {
      of: { circle: [6.2,-6.6,1.45,12] },
      y: 10,
      h: 9.600000000000001,
      face: { style: 'slits', bay: 3, w: 0.35, h: 0.3 },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.55, gap: 0.4, h: 0.55 } }
    },
    {
      of: { circle: [-7,6.8,1.45,12] },
      y: 10,
      h: 9.2,
      face: { style: 'slits', bay: 3, w: 0.35, h: 0.3 },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.55, gap: 0.4, h: 0.55 } }
    },
    {
      of: { circle: [6.2,6.8,1.45,12] },
      y: 10,
      h: 9,
      face: { style: 'slits', bay: 3, w: 0.35, h: 0.3 },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.55, gap: 0.4, h: 0.55 } }
    },
    {
      of: { circle: [2.2,-7,2.5,12] },
      y: 0.02,
      h: 20.38,
      face: { style: 'slits', bay: 3, w: 0.35, h: 0.3 },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.55, gap: 0.4, h: 0.55 } }
    }
  ],
  parts: [
    { t: 'turned', at: [-7,-6.6], n: 12, color: 'c4a97f', layers: [[8.2,0.2],[10.05,1.45]] },
    { t: 'turned', at: [6.2,-6.6], n: 12, color: 'c4a97f', layers: [[8.2,0.2],[10.05,1.45]] },
    { t: 'turned', at: [-7,6.8], n: 12, color: 'c4a97f', layers: [[8.2,0.2],[10.05,1.45]] },
    { t: 'turned', at: [6.2,6.8], n: 12, color: 'c4a97f', layers: [[8.2,0.2],[10.05,1.45]] },
    { t: 'chimneys', at: [[-3.5,1.5,23,1.8,1.3,0],[3.8,3,22.4,1.3,1.8,0]], pots: 0 },
    {
      t: 'wall',
      path: [[0,19],[5.64,11.71],[14.85,11.85],[12.67,2.89],[18.52,-4.23],[10.16,-8.11],[8.24,-17.12],[0,-13],[-8.24,-17.12],[-10.16,-8.11],[-18.52,-4.23],[-12.67,2.89],[-14.85,11.85],[-5.64,11.71]],
      closed: true,
      thick: 1,
      h: 3.6,
      crenel: { w: 0.9, gap: 0.8, h: 0.6 }
    },
    { t: 'flag', at: [-0.4,0], y: 17.5, h: 7, color: '2a5aa8' },
    { t: 'door', mass: 0, edge: 2, u: 0.3, w: 1.3, h: 2.4, head: 'round' },
    { t: 'boxes', slot: 'door', color: '5a3226', at: [[0,0,-18.9,1.6,2.4,1.2,0]] }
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
