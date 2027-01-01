// Tamar Bridge: Tamar Bridge: two grey concrete portal towers, a deep grey-blue stiffening truss, two main cables with the added stays, and a widened deck.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tamar_bridge',
  title: 'Tamar Bridge',
  anchor: [-4.20355803,50.40820348],
  heading: 8.03893,
  description: 'Tamar Bridge: two grey concrete portal towers, a deep grey-blue stiffening truss, two main cables with the added stays, and a widened deck.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  ground: false,
  tone: { base: '7d776c', wall: '8f8b83', trim: '727a80' },
  mat: { base: 'concrete_plain', wall: 'concrete_plain', trim: 'metal_painted' },
  masses: [],
  parts: [
    {
      t: 'deck',
      path: [[-311.057,0,0],[311.057,0,0]],
      w: 23,
      thick: 0.6,
      walk: 2.4,
      lanes: 4,
      color: '5d656b',
      deck: '56575a',
      walkColor: '85837c',
      drop: 42,
      girders: { n: 4, h: 1, w: 0.4, in: 2.6, color: '5d656b' },
      lamps: { every: 38, h: 8 },
      parapet: { style: 'rail', h: 1.3, bars: [0.5,1], every: 4, color: '9a9da0' },
      piers: [{"x":-296,"w":2.6,"d":13,"foot":-40,"color":"8f8b83"},{"x":296,"w":2.6,"d":13,"foot":-40,"color":"8f8b83"}]
    },
    {
      t: 'truss',
      from: [-281.5,-5.8,-7.4],
      to: [281.5,-5.8,-7.4],
      h: 4.8,
      bays: 56,
      type: 'warren',
      r: 0.42,
      web: 0.32,
      color: '727a80',
      ties: false,
      near: 1
    },
    {
      t: 'truss',
      from: [-281.5,-5.8,7.4],
      to: [281.5,-5.8,7.4],
      h: 4.8,
      bays: 56,
      type: 'warren',
      r: 0.42,
      web: 0.32,
      color: '727a80',
      ties: false,
      near: 1
    },
    { t: 'cable', from: [-281.5,-5.8,-7.4], to: [281.5,-5.8,-7.4], r: 0.55, color: '727a80' },
    { t: 'cable', from: [-281.5,-5.8,7.4], to: [281.5,-5.8,7.4], r: 0.55, color: '727a80' },
    { t: 'box', at: [-167.5,-40,-8.3], size: [5,40,3.4], deg: 0, color: '8f8b83' },
    { t: 'box', at: [-167.5,0,-8.15], size: [4.4,20,2.9], deg: 0, color: '8f8b83' },
    { t: 'box', at: [-167.5,20,-8], size: [3.8,16,2.6], deg: 0, color: '8f8b83' },
    { t: 'box', at: [-167.5,36,-7.9], size: [2.2,1.4,1.6], deg: 0, color: '5f6466' },
    { t: 'box', at: [-167.5,-40,8.3], size: [5,40,3.4], deg: 0, color: '8f8b83' },
    { t: 'box', at: [-167.5,0,8.15], size: [4.4,20,2.9], deg: 0, color: '8f8b83' },
    { t: 'box', at: [-167.5,20,8], size: [3.8,16,2.6], deg: 0, color: '8f8b83' },
    { t: 'box', at: [-167.5,36,7.9], size: [2.2,1.4,1.6], deg: 0, color: '5f6466' },
    { t: 'box', at: [-167.5,29.2,0], size: [3.4,4.6,13.6], deg: 0, color: '8f8b83' },
    { t: 'box', at: [-167.5,30.2,0], size: [3.55,2.6,9], deg: 0, color: '57554f', near: 1 },
    { t: 'box', at: [-167.5,-10,0], size: [4,2.6,13.6], deg: 0, color: '8f8b83' },
    { t: 'box', at: [-167.5,-44,0], size: [9,6,24], deg: 0, color: '7d776c' },
    { t: 'box', at: [167.5,-40,-8.3], size: [5,40,3.4], deg: 0, color: '8f8b83' },
    { t: 'box', at: [167.5,0,-8.15], size: [4.4,20,2.9], deg: 0, color: '8f8b83' },
    { t: 'box', at: [167.5,20,-8], size: [3.8,16,2.6], deg: 0, color: '8f8b83' },
    { t: 'box', at: [167.5,36,-7.9], size: [2.2,1.4,1.6], deg: 0, color: '5f6466' },
    { t: 'box', at: [167.5,-40,8.3], size: [5,40,3.4], deg: 0, color: '8f8b83' },
    { t: 'box', at: [167.5,0,8.15], size: [4.4,20,2.9], deg: 0, color: '8f8b83' },
    { t: 'box', at: [167.5,20,8], size: [3.8,16,2.6], deg: 0, color: '8f8b83' },
    { t: 'box', at: [167.5,36,7.9], size: [2.2,1.4,1.6], deg: 0, color: '5f6466' },
    { t: 'box', at: [167.5,29.2,0], size: [3.4,4.6,13.6], deg: 0, color: '8f8b83' },
    { t: 'box', at: [167.5,30.2,0], size: [3.55,2.6,9], deg: 0, color: '57554f', near: 1 },
    { t: 'box', at: [167.5,-10,0], size: [4,2.6,13.6], deg: 0, color: '8f8b83' },
    { t: 'box', at: [167.5,-44,0], size: [9,6,24], deg: 0, color: '7d776c' },
    {
      t: 'cable',
      from: [-167.5,36.8,-7.9],
      to: [167.5,36.8,-7.9],
      sag: 33.5,
      r: 0.55,
      color: 'a9abaa',
      hang: { every: 9.1, y: [0.2,0.2], r: 0.11, color: 'a9abaa' }
    },
    {
      t: 'cable',
      from: [-281.5,1,-7.9],
      to: [-167.5,36.8,-7.9],
      sag: 3,
      r: 0.55,
      color: 'a9abaa',
      hang: { every: 9.1, y: [0.2,0.2], r: 0.11, color: 'a9abaa' }
    },
    {
      t: 'cable',
      from: [167.5,36.8,-7.9],
      to: [281.5,1,-7.9],
      sag: 3,
      r: 0.55,
      color: 'a9abaa',
      hang: { every: 9.1, y: [0.2,0.2], r: 0.11, color: 'a9abaa' }
    },
    { t: 'cable', from: [-167.5,27,-7.9], to: [-127.5,0.2,-9.8], r: 0.1, color: 'c4c6c4', near: 1 },
    { t: 'cable', from: [-167.5,27,-7.9], to: [-97.5,0.2,-9.8], r: 0.1, color: 'c4c6c4', near: 1 },
    { t: 'cable', from: [-167.5,27,-7.9], to: [-67.5,0.2,-9.8], r: 0.1, color: 'c4c6c4', near: 1 },
    { t: 'cable', from: [-167.5,27,-7.9], to: [-207.5,0.2,-9.8], r: 0.1, color: 'c4c6c4', near: 1 },
    { t: 'cable', from: [-167.5,27,-7.9], to: [-237.5,0.2,-9.8], r: 0.1, color: 'c4c6c4', near: 1 },
    { t: 'cable', from: [167.5,27,-7.9], to: [127.5,0.2,-9.8], r: 0.1, color: 'c4c6c4', near: 1 },
    { t: 'cable', from: [167.5,27,-7.9], to: [97.5,0.2,-9.8], r: 0.1, color: 'c4c6c4', near: 1 },
    { t: 'cable', from: [167.5,27,-7.9], to: [67.5,0.2,-9.8], r: 0.1, color: 'c4c6c4', near: 1 },
    { t: 'cable', from: [167.5,27,-7.9], to: [207.5,0.2,-9.8], r: 0.1, color: 'c4c6c4', near: 1 },
    { t: 'cable', from: [167.5,27,-7.9], to: [237.5,0.2,-9.8], r: 0.1, color: 'c4c6c4', near: 1 },
    {
      t: 'cable',
      from: [-167.5,36.8,7.9],
      to: [167.5,36.8,7.9],
      sag: 33.5,
      r: 0.55,
      color: 'a9abaa',
      hang: { every: 9.1, y: [0.2,0.2], r: 0.11, color: 'a9abaa' }
    },
    {
      t: 'cable',
      from: [-281.5,1,7.9],
      to: [-167.5,36.8,7.9],
      sag: 3,
      r: 0.55,
      color: 'a9abaa',
      hang: { every: 9.1, y: [0.2,0.2], r: 0.11, color: 'a9abaa' }
    },
    {
      t: 'cable',
      from: [167.5,36.8,7.9],
      to: [281.5,1,7.9],
      sag: 3,
      r: 0.55,
      color: 'a9abaa',
      hang: { every: 9.1, y: [0.2,0.2], r: 0.11, color: 'a9abaa' }
    },
    { t: 'cable', from: [-167.5,27,7.9], to: [-127.5,0.2,9.8], r: 0.1, color: 'c4c6c4', near: 1 },
    { t: 'cable', from: [-167.5,27,7.9], to: [-97.5,0.2,9.8], r: 0.1, color: 'c4c6c4', near: 1 },
    { t: 'cable', from: [-167.5,27,7.9], to: [-67.5,0.2,9.8], r: 0.1, color: 'c4c6c4', near: 1 },
    { t: 'cable', from: [-167.5,27,7.9], to: [-207.5,0.2,9.8], r: 0.1, color: 'c4c6c4', near: 1 },
    { t: 'cable', from: [-167.5,27,7.9], to: [-237.5,0.2,9.8], r: 0.1, color: 'c4c6c4', near: 1 },
    { t: 'cable', from: [167.5,27,7.9], to: [127.5,0.2,9.8], r: 0.1, color: 'c4c6c4', near: 1 },
    { t: 'cable', from: [167.5,27,7.9], to: [97.5,0.2,9.8], r: 0.1, color: 'c4c6c4', near: 1 },
    { t: 'cable', from: [167.5,27,7.9], to: [67.5,0.2,9.8], r: 0.1, color: 'c4c6c4', near: 1 },
    { t: 'cable', from: [167.5,27,7.9], to: [207.5,0.2,9.8], r: 0.1, color: 'c4c6c4', near: 1 },
    { t: 'cable', from: [167.5,27,7.9], to: [237.5,0.2,9.8], r: 0.1, color: 'c4c6c4', near: 1 }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
