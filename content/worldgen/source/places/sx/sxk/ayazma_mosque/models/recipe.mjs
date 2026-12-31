// Ayazma Mosque: Ayazma Mosque in Üsküdar (1757-61): a tall pale stone cube with tiers of arched windows under great round arches, a high windowed drum with a lead dome, corner turrets, a five-arched portico with a taller centre over semicircular steps, and one slender minaret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ayazma_mosque',
  title: 'Ayazma Mosque',
  anchor: [29.00884628,41.0226031],
  heading: 132.08916217,
  description: 'Ayazma Mosque in Üsküdar (1757-61): a tall pale stone cube with tiers of arched windows under great round arches, a high windowed drum with a lead dome, corner turrets, a five-arched portico with a taller centre over semicircular steps, and one slender minaret.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15.2,
    z: -24.9,
    step: 6,
    nx: 7,
    h: [1,0.9,0.8,0.7,0.5,0.3,0.1,0.8,0.8,0.7,0.5,0.3,0.1,-0.1,0.7,0.6,0.5,0.4,0.2,0,-0.2,0.5,0.4,0.3,0.2,0.1,-0.2,-0.4,0.3,0.2,0.1,0,-0.1,-0.3,-0.6,0,-0.1,-0.2,-0.3,-0.4,-0.6,-0.8,-0.3,-0.4,-0.5,-0.6,-0.8,-0.9,-1.1,-0.7,-0.8,-0.9,-1,-1.2,-1.4,-1.5,-1.2,-1.2,-1.3,-1.5,-1.7,-1.8,-2,-1.7,-1.8,-1.9,-2,-2.2,-2.4,-2.5,-2.3,-2.4,-2.4,-2.5,-2.7,-2.9,-3.1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'c9c2b0', trim: 'd8d2c2', roof: '737b82', base: 'a8a191', door: '24483c', glass: '343d46' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0,-7,22,27.6,0] },
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.4, h: 0.55, sillAt: 0.24, surround: 'arch' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [0,-5,18.4,18.4,0] },
      y: 9,
      h: 6.4,
      floors: 1,
      base: false,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.66, sillAt: 0.14 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    { of: { rect: [0,10.3,22,6.4,0] }, y: 2.2, h: 6, hidden: true },
    {
      of: { circle: [0,-5,8.8,16,11.25] },
      y: 15.4,
      h: 3.6,
      floors: 1,
      base: false,
      face: { style: 'arched', bay: 2.6, w: 1.1, h: 0.62, sillAt: 0.18 },
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'front', mass: 1, edge: 0, shape: 'arch', w: 14, h: 4, thick: 0.7, near: 1 },
    { t: 'front', mass: 1, edge: 1, shape: 'arch', w: 14, h: 4, thick: 0.7, near: 1 },
    { t: 'front', mass: 1, edge: 2, shape: 'arch', w: 14, h: 4, thick: 0.7, near: 1 },
    { t: 'front', mass: 1, edge: 3, shape: 'arch', w: 14, h: 4, thick: 0.7, near: 1 },
    {
      t: 'dome',
      at: [0,-5],
      y: 19,
      r: 8.3,
      drum: 0.3,
      rise: 6,
      shape: 'dome',
      n: 12,
      wins: 0,
      dome: '737b82',
      color: 'c9c2b0'
    },
    { t: 'finial', at: [0,-5], y: 25, kind: 'crescent', h: 2 },
    { t: 'turned', at: [-8.4,-13.4], layers: [[9,1.5],[18,1.5],[18.4,1.75]], color: 'c9c2b0', n: 8 },
    {
      t: 'dome',
      at: [-8.4,-13.4],
      y: 18.4,
      r: 1.55,
      drum: 0.3,
      rise: 1.4,
      shape: 'dome',
      n: 12,
      wins: 0,
      dome: '737b82',
      color: 'c9c2b0',
      near: 1
    },
    { t: 'turned', at: [8.4,-13.4], layers: [[9,1.5],[18,1.5],[18.4,1.75]], color: 'c9c2b0', n: 8 },
    {
      t: 'dome',
      at: [8.4,-13.4],
      y: 18.4,
      r: 1.55,
      drum: 0.3,
      rise: 1.4,
      shape: 'dome',
      n: 12,
      wins: 0,
      dome: '737b82',
      color: 'c9c2b0',
      near: 1
    },
    { t: 'turned', at: [-8.4,3.4], layers: [[9,1.5],[18,1.5],[18.4,1.75]], color: 'c9c2b0', n: 8 },
    {
      t: 'dome',
      at: [-8.4,3.4],
      y: 18.4,
      r: 1.55,
      drum: 0.3,
      rise: 1.4,
      shape: 'dome',
      n: 12,
      wins: 0,
      dome: '737b82',
      color: 'c9c2b0',
      near: 1
    },
    { t: 'turned', at: [8.4,3.4], layers: [[9,1.5],[18,1.5],[18.4,1.75]], color: 'c9c2b0', n: 8 },
    {
      t: 'dome',
      at: [8.4,3.4],
      y: 18.4,
      r: 1.55,
      drum: 0.3,
      rise: 1.4,
      shape: 'dome',
      n: 12,
      wins: 0,
      dome: '737b82',
      color: 'c9c2b0',
      near: 1
    },
    { t: 'window', mass: 0, edge: 2, y: 3, w: 2.6, h: 4.4, head: 'round' },
    { t: 'box', at: [0,0,13.8], size: [22.5,2.17,13.6], color: 'b6ae9c' },
    { t: 'arcade', mass: 2, edges: [1,3], bay: 6.4, depth: 0, w: 4.4, h: 6, open: 5.2, thick: 0.5, head: 'pointed' },
    { t: 'gate', at: [0,13.25], y: 2.2, deg: 0, w: 5.6, h: 8.4, thick: 0.5, arches: [{"w":4.2,"h":7.2,"head":"round"}] },
    {
      t: 'gate',
      near: 1,
      at: [-6.9,13.25],
      y: 2.2,
      deg: 0,
      w: 8.2,
      h: 6,
      thick: 0.5,
      arches: [{"u":0.26,"w":3.1,"h":5,"head":"pointed"},{"u":0.74,"w":3.1,"h":5,"head":"pointed"}]
    },
    {
      t: 'gate',
      near: 1,
      at: [6.9,13.25],
      y: 2.2,
      deg: 0,
      w: 8.2,
      h: 6,
      thick: 0.5,
      arches: [{"u":0.26,"w":3.1,"h":5,"head":"pointed"},{"u":0.74,"w":3.1,"h":5,"head":"pointed"}]
    },
    { t: 'box', at: [-6.9,8.2,10.2], size: [8.4,0.5,6.8], color: 'd8d2c2' },
    { t: 'box', at: [6.9,8.2,10.2], size: [8.4,0.5,6.8], color: 'd8d2c2' },
    { t: 'box', at: [0,10.6,10.2], size: [5.8,0.5,6.8], color: 'd8d2c2' },
    {
      t: 'dome',
      at: [-8.9,10.2],
      y: 8.7,
      r: 1.9,
      drum: 0.3,
      rise: 1.3,
      shape: 'dome',
      n: 8,
      wins: 0,
      dome: '737b82',
      color: 'c9c2b0',
      near: 1
    },
    {
      t: 'dome',
      at: [-4.8,10.2],
      y: 8.7,
      r: 1.9,
      drum: 0.3,
      rise: 1.3,
      shape: 'dome',
      n: 8,
      wins: 0,
      dome: '737b82',
      color: 'c9c2b0',
      near: 1
    },
    {
      t: 'dome',
      at: [4.8,10.2],
      y: 8.7,
      r: 1.9,
      drum: 0.3,
      rise: 1.3,
      shape: 'dome',
      n: 8,
      wins: 0,
      dome: '737b82',
      color: 'c9c2b0',
      near: 1
    },
    {
      t: 'dome',
      at: [8.9,10.2],
      y: 8.7,
      r: 1.9,
      drum: 0.3,
      rise: 1.3,
      shape: 'dome',
      n: 8,
      wins: 0,
      dome: '737b82',
      color: 'c9c2b0',
      near: 1
    },
    {
      t: 'dome',
      at: [0,10.2],
      y: 11.1,
      r: 2.5,
      drum: 0.3,
      rise: 1.7,
      shape: 'dome',
      n: 8,
      wins: 0,
      dome: '737b82',
      color: 'c9c2b0',
      near: 1
    },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 4.4, y: 2.2, surround: 'pediment' },
    { t: 'turned', at: [0,20.6], layers: [[0,5.4],[0.55,5.4]], color: 'b6ae9c', n: 20 },
    { t: 'turned', at: [0,20.6], layers: [[0,4.6000000000000005],[1.1,4.6000000000000005]], color: 'b6ae9c', n: 20 },
    {
      t: 'turned',
      at: [0,20.6],
      layers: [[0,3.8000000000000003],[1.6500000000000001,3.8000000000000003]],
      color: 'b6ae9c',
      n: 20
    },
    { t: 'turned', at: [0,20.6], layers: [[0,3],[2.2,3]], color: 'b6ae9c', n: 20 },
    { t: 'minaret', at: [12.4,5.6], r: 1.25, h: 40, balconies: 1, top: 'cone', topColor: '737b82' }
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
