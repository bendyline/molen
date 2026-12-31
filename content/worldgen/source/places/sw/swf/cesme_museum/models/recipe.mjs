// Çeşme Museum: Cesme Castle, home of the Cesme Museum: an Ottoman fortress of warm rough stone with crenellated curtain walls, two great round towers on the seaward corners, square towers and an inner ward.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cesme_museum',
  title: 'Çeşme Museum',
  anchor: [26.30355938,38.32355272],
  heading: 0,
  description: 'Cesme Castle, home of the Cesme Museum: an Ottoman fortress of warm rough stone with crenellated curtain walls, two great round towers on the seaward corners, square towers and an inner ward.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 3 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[-39.99,-17.18],[-25.47,-16.25],[-25.23,-28.19],[-39.76,-29.37]] },
    { ring: [[-39.29,23.11],[-39.76,34.82],[-28.98,35.52],[-28.04,23.57],[-37.88,23.34]] },
    { ring: [[-8.13,31.77],[3.35,32.24],[4.05,20.29],[-7.43,19.83]] }
  ],
  ground: {
    x: -64,
    z: -47,
    step: 6,
    nx: 23,
    h: [-8.5,-7.7,-7,-6.4,-6,-5.4,-4.5,-3.6,-2.8,-2.2,-1.6,-1.2,-0.7,-0.2,0.3,0.7,1.1,1.5,1.7,2,2.2,2.4,2.6,-8.4,-7.5,-6.6,-6.1,-5.7,-5.2,-4.3,-3.4,-2.6,-2,-1.4,-0.9,-0.4,0.1,0.6,1.1,1.5,1.8,2.1,2.3,2.5,2.7,2.9,-8.4,-7.4,-6.3,-5.8,-5.4,-5,-4.1,-3.2,-2.4,-1.8,-1.1,-0.6,-0.2,0.4,0.9,1.4,1.8,2.2,2.4,2.6,2.8,3,3.2,-8.4,-7.3,-6.2,-5.6,-5.2,-4.8,-3.9,-2.9,-2.2,-1.6,-1,-0.4,0.1,0.6,1.2,1.7,2.1,2.4,2.7,2.9,3.1,3.3,3.4,-8.4,-7.3,-6.1,-5.5,-5,-4.5,-3.6,-2.7,-2,-1.4,-0.8,-0.2,0.3,0.9,1.4,1.9,2.3,2.7,2.9,3.2,3.4,3.5,3.7,-8.4,-7.3,-6.2,-5.5,-5,-4.4,-3.5,-2.5,-1.8,-1.2,-0.6,-0.1,0.5,1,1.6,2.1,2.4,2.8,3.1,3.3,3.5,3.6,3.8,-8.4,-7.4,-6.5,-5.7,-5,-4.3,-3.3,-2.4,-1.7,-1,-0.4,0.1,0.6,1.1,1.7,2.2,2.6,2.9,3.2,3.4,3.6,3.7,3.8,-8.5,-7.6,-6.7,-5.8,-5,-4.2,-3.3,-2.4,-1.6,-0.9,-0.3,0.2,0.7,1.2,1.8,2.3,2.7,3,3.2,3.4,3.6,3.7,3.8,-8.5,-7.8,-7,-6.1,-5.2,-4.2,-3.3,-2.4,-1.7,-1,-0.4,0.2,0.7,1.2,1.8,2.3,2.6,3,3.2,3.3,3.5,3.6,3.7,-8.6,-7.9,-7.2,-6.3,-5.3,-4.3,-3.4,-2.5,-1.7,-1.1,-0.4,0.1,0.7,1.2,1.8,2.3,2.6,2.9,3.1,3.2,3.3,3.5,3.6,-8.7,-8.1,-7.4,-6.5,-5.5,-4.5,-3.6,-2.7,-1.9,-1.3,-0.6,-0.1,0.5,1,1.6,2,2.3,2.6,2.8,2.9,3,3.1,3.3,-8.9,-8.2,-7.6,-6.7,-5.7,-4.8,-3.8,-2.9,-2.2,-1.5,-0.9,-0.3,0.2,0.8,1.3,1.7,2,2.3,2.4,2.5,2.6,2.7,2.9,-9,-8.4,-7.8,-6.9,-6,-5,-4.1,-3.2,-2.5,-1.8,-1.2,-0.6,-0.1,0.4,0.9,1.4,1.6,1.9,2,2,2.1,2.3,2.5,-9.3,-8.6,-7.9,-7.1,-6.2,-5.3,-4.4,-3.6,-2.8,-2.2,-1.6,-1.1,-0.5,0,0.5,1,1.2,1.4,1.5,1.5,1.6,1.8,2,-9.5,-8.8,-8,-7.3,-6.5,-5.6,-4.8,-3.9,-3.2,-2.6,-2,-1.5,-1,-0.5,0,0.5,0.7,0.9,1,1.1,1.1,1.3,1.5,-9.8,-9.1,-8.3,-7.5,-6.8,-6,-5.2,-4.4,-3.7,-3.1,-2.6,-2.1,-1.6,-1.1,-0.6,-0.1,0.1,0.3,0.4,0.5,0.6,0.8,0.9,-10.2,-9.4,-8.6,-7.8,-7.1,-6.3,-5.6,-4.8,-4.2,-3.7,-3.2,-2.7,-2.2,-1.7,-1.2,-0.8,-0.5,-0.3,-0.2,-0.1,0.1,0.2,0.3]
  }
};

const design = {
  tone: { wall: 'c4a472', trim: 'b89c70', roof: 'b8a488', base: '9a8260', glass: '2a2218', door: '4a3420' },
  mat: { wall: 'stone_drywall', roof: 'gravel', trim: 'stone_sandstone' },
  masses: [
    {
      of: { circle: [-51.5,-34.5,8.4,16,0] },
      h: 13,
      floors: 1,
      face: { style: 'slits', bay: 4, w: 0.4, h: 0.25, sillAt: 0.62 },
      cornice: 'band',
      corniceColor: 'a88c62',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1.1, gap: 0.9, h: 1.3, t: 0.7 } },
      y: 0.02
    },
    {
      of: { circle: [-50,34.2,8.2,16,0] },
      h: 13,
      floors: 1,
      face: { style: 'slits', bay: 4, w: 0.4, h: 0.25, sillAt: 0.62 },
      cornice: 'band',
      corniceColor: 'a88c62',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1.1, gap: 0.9, h: 1.3, t: 0.7 } },
      y: 0.02
    },
    {
      of: 'part:0',
      h: 14,
      floors: 1,
      face: { style: 'slits', bay: 4, w: 0.45, h: 0.2, sillAt: 0.6 },
      cornice: 'band',
      corniceColor: 'a88c62',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1.1, gap: 0.9, h: 1.3, t: 0.7 } },
      y: 0.02
    },
    {
      of: 'part:1',
      h: 14,
      floors: 1,
      face: { style: 'slits', bay: 4, w: 0.45, h: 0.2, sillAt: 0.6 },
      cornice: 'band',
      corniceColor: 'a88c62',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1.1, gap: 0.9, h: 1.3, t: 0.7 } },
      y: 0.02
    },
    {
      of: 'part:2',
      h: 13,
      floors: 1,
      face: { style: 'slits', bay: 4, w: 0.45, h: 0.2, sillAt: 0.6 },
      cornice: 'band',
      corniceColor: 'a88c62',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1.1, gap: 0.9, h: 1.3, t: 0.7 } },
      y: 0.02
    },
    {
      of: { rect: [55,37,10,10,0] },
      h: 11,
      floors: 1,
      face: { style: 'slits', bay: 4, w: 0.45, h: 0.2, sillAt: 0.6 },
      cornice: 'band',
      corniceColor: 'a88c62',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1.1, gap: 0.9, h: 1.3, t: 0.7 } },
      y: 0.02
    },
    {
      of: { rect: [55,-17,10,10,0] },
      h: 11,
      floors: 1,
      face: { style: 'slits', bay: 4, w: 0.45, h: 0.2, sillAt: 0.6 },
      cornice: 'band',
      corniceColor: 'a88c62',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1.1, gap: 0.9, h: 1.3, t: 0.7 } },
      y: 0.02
    },
    {
      of: { rect: [18,-15,7,7,0] },
      h: 12,
      floors: 1,
      face: { style: 'slits', bay: 4, w: 0.45, h: 0.2, sillAt: 0.6 },
      cornice: 'band',
      corniceColor: 'a88c62',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1.1, gap: 0.9, h: 1.3, t: 0.7 } },
      y: 0.02
    }
  ],
  parts: [
    { t: 'wall', path: [[-48,-28],[-47.3,28]], thick: 3, h: 9, crenel: { w: 1.1, gap: 0.9, h: 1.3, t: 0.7 } },
    { t: 'wall', path: [[-44,38],[15.5,38.4],[55,40.5]], thick: 3, h: 8.5, crenel: { w: 1.1, gap: 0.9, h: 1.3, t: 0.7 } },
    { t: 'wall', path: [[58.3,36],[58.3,-13]], thick: 3, h: 8.5, crenel: { w: 1.1, gap: 0.9, h: 1.3, t: 0.7 } },
    {
      t: 'wall',
      path: [[-45,-36],[-44,-29],[37.8,-21],[52,-20.5]],
      thick: 3,
      h: 8.5,
      crenel: { w: 1.1, gap: 0.9, h: 1.3, t: 0.7 }
    },
    {
      t: 'wall',
      path: [[-25.5,-17],[-13.5,-18],[-6,-17],[14.6,-16],[20,-14]],
      thick: 2,
      h: 11,
      crenel: { w: 1.1, gap: 0.9, h: 1.3, t: 0.7 }
    },
    { t: 'wall', path: [[21,-12.5],[44,-10]], thick: 2, h: 11, crenel: { w: 1.1, gap: 0.9, h: 1.3, t: 0.7 } },
    { t: 'wall', path: [[46,-6],[43,26]], thick: 2, h: 11, crenel: { w: 1.1, gap: 0.9, h: 1.3, t: 0.7 } },
    { t: 'wall', path: [[41,29],[4,25.8]], thick: 2, h: 11, crenel: { w: 1.1, gap: 0.9, h: 1.3, t: 0.7 } },
    { t: 'wall', path: [[-9,25],[-28,23.6]], thick: 2, h: 11, crenel: { w: 1.1, gap: 0.9, h: 1.3, t: 0.7 } },
    { t: 'wall', path: [[-37.9,21],[-38.1,-15]], thick: 2, h: 11, crenel: { w: 1.1, gap: 0.9, h: 1.3, t: 0.7 } },
    { t: 'door', mass: 4, edges: [0], w: 2.6, h: 3.6, head: 'round' }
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
