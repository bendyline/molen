// Asheville Art Museum: The Asheville Art Museum on Pack Square: the old limestone library with its arched windows and heavy cornice, joined to a new glass pavilion with a golden patterned crown and a dark metal box, and a blue globe on a rock in the round forecourt planter.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'asheville_art_museum',
  title: 'Asheville Art Museum',
  anchor: [-82.55105446,35.59453068],
  heading: 76.239,
  description: 'The Asheville Art Museum on Pack Square: the old limestone library with its arched windows and heavy cornice, joined to a new glass pavilion with a golden patterned crown and a dark metal box, and a blue globe on a rock in the round forecourt planter.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -42.1,
    z: -39.4,
    step: 6,
    nx: 15,
    h: [1.2,0.5,0,-0.5,-0.9,-1.3,-1.7,-2,-2.4,-2.7,-3.1,-3.5,-3.9,-4.2,-4.5,1.3,0.7,0.1,-0.4,-0.8,-1.2,-1.6,-1.9,-2.2,-2.5,-2.9,-3.3,-3.7,-4,-4.4,1.5,0.8,0.3,-0.2,-0.7,-1.1,-1.5,-1.7,-2,-2.3,-2.6,-3,-3.4,-3.8,-4.2,1.6,1,0.5,0,-0.4,-0.8,-1.1,-1.4,-1.6,-1.9,-2.3,-2.7,-3.2,-3.6,-4,1.9,1.3,0.7,0.2,-0.2,-0.6,-0.8,-1,-1.2,-1.5,-1.8,-2.2,-2.7,-3.2,-3.8,2.2,1.6,1,0.5,0.1,-0.3,-0.5,-0.6,-0.8,-1,-1.3,-1.8,-2.3,-2.8,-3.4,2.6,2,1.3,0.8,0.4,0,-0.1,-0.2,-0.4,-0.6,-0.9,-1.3,-1.8,-2.4,-3.1,3,2.4,1.8,1.3,0.7,0.4,0.3,0.2,0,-0.2,-0.4,-0.9,-1.4,-2,-2.7,3.5,2.9,2.3,1.7,1.1,0.7,0.5,0.4,0.3,0.2,0,-0.5,-1,-1.7,-2.4,3.7,3.3,2.7,2.1,1.4,1,0.8,0.6,0.5,0.4,0.1,-0.3,-0.7,-1.4,-2.2,4,3.6,3,2.4,1.7,1.3,1,0.7,0.6,0.5,0.2,-0.1,-0.5,-1.2,-2,4.2,3.9,3.3,2.7,2.1,1.6,1.2,1,0.8,0.7,0.4,0,-0.4,-1,-1.7,4.1,3.9,3.4,2.9,2.4,1.9,1.4,1.2,1,0.8,0.5,0.1,-0.3,-0.9,-1.5,4.1,3.9,3.5,3.1,2.6,2.1,1.7,1.4,1.2,0.9,0.6,0.2,-0.2,-0.8,-1.4,4.1,3.9,3.6,3.2,2.8,2.4,2,1.6,1.3,1,0.6,0.3,-0.2,-0.7,-1.2]
  }
};

const design = {
  front: 16,
  tone: { wall: 'c6b497', wall2: '32373c', trim: 'ddd2bc', roof: '82807a', base: '8f8474', glass: '3a5058', door: '32373c' },
  mat: { wall: 'stone_limestone', wall2: 'metal_painted', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-24.95,5.049999999999999,23.9,24.7,0] },
      h: 14,
      floors: [4,6.4,3.6],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.4,
        h: 0.6,
        sillAt: 0.2,
        surround: 'flat',
        frame: '4a4640',
        trim: 'd8cdb6',
        glass: '303a42',
        rows: { "1": { style: 'arched', w: 1.9, h: 0.72, head: 'round', surround: 'arch' }, "2": { h: 0.45, w: 1.2 } }
      },
      base: { h: 1.2, out: 0.2 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [-12.9,26.099999999999998,23.8,17.4,0] },
      h: 14.6,
      floors: 3,
      face: { style: 'curtain', bay: 1.5 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { rect: [-7,10.5,12,13.799999999999999,0] },
      h: 13,
      floors: 3,
      face: { style: 'curtain', bay: 2 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [11.700000000000001,-17.75,50.8,34.5,0] },
      h: 12,
      floors: 3,
      face: {
        style: 'classical',
        bay: 6,
        w: 1.4,
        h: 0.6,
        sillAt: 0.2,
        surround: 'flat',
        frame: '4a4640',
        trim: 'd8cdb6',
        glass: '303a42'
      },
      base: { h: 0.6 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.7 }
    },
    { of: { rect: [4,0.7,10,2.6,0] }, h: 11, floors: 3, face: 'blank', cornice: 'none', roof: { type: 'flat' } }
  ],
  parts: [
    { t: 'box', at: [-24.95,12.2,26.1], size: [0.14,2.6,17.6], color: 'c2a460', deg: 0 },
    { t: 'box', at: [-12.9,12.2,34.95], size: [24,2.6,0.14], color: 'c2a460', deg: 0 },
    { t: 'box', at: [-25.04,12.4,18], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,13,18.7], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,13.6,19.4], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,12.4,20.1], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,13,20.8], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,13.6,21.5], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,12.4,22.2], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,13,22.9], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,13.6,23.6], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,12.4,24.3], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,13,25], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,13.6,25.7], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,12.4,26.4], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,13,27.1], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,13.6,27.799999999999997], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,12.4,28.5], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,13,29.2], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,13.6,29.9], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,12.4,30.6], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,13,31.299999999999997], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,13.6,32], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,12.4,32.7], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,13,33.4], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25.04,13.6,34.099999999999994], size: [0.05,0.9,0.3], color: '6a5a3a', deg: 0, near: 1 },
    { t: 'box', at: [-25,14.8,26.1], size: [0.5,0.25,17.9], color: 'e8e8e6', deg: 0 },
    { t: 'box', at: [-25,0,34.9], size: [0.4,14.8,0.4], color: 'e8e8e6', deg: 0 },
    { t: 'box', at: [-25.6,6.6,31], size: [1.6,6.4,5.4], color: '32373c', deg: 0 },
    { t: 'box', at: [-26.45,8,31], size: [0.1,3.8,3.4], deg: 0, slot: 'glass' },
    { t: 'box', at: [-25.6,3.4,23], size: [1.8,0.25,7], color: 'd8d8d6', deg: 0 },
    { t: 'door', mass: 1, edge: 3, w: 4, h: 3.2 },
    { t: 'box', at: [-37.3,4.8,-1], size: [0.08,4.6,0.9], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-37.3,4.8,4.5], size: [0.08,4.6,0.9], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-37.3,4.8,10], size: [0.08,4.6,0.9], deg: 0, near: 1, slot: 'glass' },
    { t: 'turned', at: [-33,27], n: 20, color: 'c8c2b4', layers: [[0,5],[0.7,5],[0.7,4.4],[0.4,4.4],[0.4,0.05]] },
    { t: 'turned', at: [-33,27], n: 9, color: '5a5c60', layers: [[0.4,1.3],[1.2,1.8],[2.2,1.1],[2.6,0.3]] },
    {
      t: 'turned',
      at: [-33,27],
      n: 14,
      color: '3f7078',
      layers: [[2.45,0.3],[2.8,1.2],[3.4,1.65],[4.1,1.75],[4.8,1.6],[5.4,1.15],[5.75,0.1]]
    },
    { t: 'box', at: [-37.9,0,27], size: [0.35,1.3,4.6], color: '3a3c40', deg: 0 },
    { t: 'box', at: [-38.1,0.65,27], size: [0.04,0.35,3.6], color: 'e8e6e0', deg: 0, near: 1 }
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
