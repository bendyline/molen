// Wat Nong Pah Pong: Wat Nong Pah Pong, the chedi of Ajahn Chah: a wide, low round base roofed in orange-gold rings, a gilded gabled doorway on the front and a tall square golden tower that swells into a lotus bud and ends in a thin spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wat_nong_pah_pong',
  title: 'Wat Nong Pah Pong',
  anchor: [104.8293529,15.1615444],
  heading: 0.132324,
  description: 'Wat Nong Pah Pong, the chedi of Ajahn Chah: a wide, low round base roofed in orange-gold rings, a gilded gabled doorway on the front and a tall square golden tower that swells into a lotus bud and ends in a thin spire.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17.5,
    z: -17.5,
    step: 6,
    nx: 7,
    h: [1.3,0.6,-0.1,-0.4,-0.4,-0.4,-0.3,1.2,0.5,-0.1,-0.4,-0.4,-0.4,-0.2,1.4,0.7,-0.1,-0.3,-0.4,-0.4,0,1.6,0.9,0.2,0,0,-0.1,0.3,1.8,1.1,0.4,0.4,0.3,0.3,0.6,1.9,1.3,0.8,0.7,0.7,0.6,0.9,2,1.5,1.1,1.1,1,1,1.3,2.1,1.7,1.4,1.4,1.4,1.4,1.7]
  }
};

const design = {
  front: 13,
  tone: { wall: 'e2d6b8', trim: 'd0a24c', roof: 'a5662f', base: '9a8a70', glass: '4a3a28', door: '5a3018', gold: 'd0a24c' },
  mat: { wall: 'plaster_lime', roof: 'tile_glazed', trim: 'stucco' },
  masses: [
    {
      of: { circle: [0,0,12.4,20,9] },
      h: 2.2,
      floors: 1,
      face: { style: 'arched', bay: 3.2, w: 1.1, h: 0.55, sillAt: 0.2, frame: 'd0a24c' },
      cornice: 'simple',
      corniceColor: 'd0a24c',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      layers: [[2.2,13.3],[2.55,13.4],[4.1,11.3],[4.45,11.3],[4.5,10.6],[5.9,8.8],[6.25,8.8],[6.3,8.1],[7.6,6.2],[7.9,6.2]],
      color: 'a5662f',
      n: 20
    },
    { t: 'turned', at: [0,0], layers: [[2.45,13.55],[2.65,13.55]], color: 'd0a24c', n: 32, near: 1 },
    { t: 'turned', at: [0,0], layers: [[4.3,11.5],[4.55,11.5]], color: 'd0a24c', n: 32, near: 1 },
    { t: 'turned', at: [0,0], layers: [[6.1,9],[6.35,9]], color: 'd0a24c', n: 32, near: 1 },
    { t: 'turned', at: [0,0], layers: [[7.8,6.3],[8.4,5.2],[8.7,5.2]], color: 'd0a24c', n: 16 },
    { t: 'tower', at: [0,0], w: 5.2, h: 15, stages: [1.4,1], belfry: false, top: 'none', color: 'dfbc66' },
    { t: 'box', at: [0,8.6,0], size: [6.3,0.42,6.3], color: 'd0a24c' },
    { t: 'box', at: [0,11.9,0], size: [5.75,0.42,5.75], color: 'd0a24c' },
    { t: 'box', at: [0,14.9,0], size: [5.199999999999999,0.42,5.199999999999999], color: 'd0a24c' },
    { t: 'window', at: [0,2.66], deg: 0, y: 9.4, w: 1.2, h: 2.2, head: 'pointed', frame: 'd0a24c', near: 1 },
    { t: 'window', at: [0,-2.66], deg: 180, y: 9.4, w: 1.2, h: 2.2, head: 'pointed', frame: 'd0a24c', near: 1 },
    { t: 'window', at: [2.66,0], deg: -90, y: 9.4, w: 1.2, h: 2.2, head: 'pointed', frame: 'd0a24c', near: 1 },
    { t: 'window', at: [-2.66,0], deg: 90, y: 9.4, w: 1.2, h: 2.2, head: 'pointed', frame: 'd0a24c', near: 1 },
    {
      t: 'turned',
      at: [-2.7,-2.7],
      layers: [[8.7,0.45],[10,0.5],[10.4,0.25],[12.4,0.02]],
      color: 'd0a24c',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [2.7,-2.7],
      layers: [[8.7,0.45],[10,0.5],[10.4,0.25],[12.4,0.02]],
      color: 'd0a24c',
      n: 6,
      near: 1
    },
    { t: 'turned', at: [2.7,2.7], layers: [[8.7,0.45],[10,0.5],[10.4,0.25],[12.4,0.02]], color: 'd0a24c', n: 6, near: 1 },
    {
      t: 'turned',
      at: [-2.7,2.7],
      layers: [[8.7,0.45],[10,0.5],[10.4,0.25],[12.4,0.02]],
      color: 'd0a24c',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[15.3,2.4],[16,2],[16.3,2.35],[17.6,2.8],[19.2,2.55],[21,1.6],[22.4,1.05],[22.7,1.3],[23,0.85]],
      color: 'dfbc66',
      n: 8
    },
    { t: 'turned', at: [0,0], layers: [[23,0.7],[24.2,0.45],[24.5,0.6],[24.8,0.3],[28.5,0.04]], color: 'd0a24c', n: 8 },
    {
      t: 'portal',
      mass: 0,
      edge: 13,
      w: 5.2,
      h: 4.6,
      d: 2.6,
      rise: 2.4,
      doorW: 2.2,
      doorH: 3.2,
      roofColor: 'd0a24c',
      color: 'd0a24c'
    },
    { t: 'finial', at: [0.1,14.7], y: 7, kind: 'spire', h: 1.8 },
    { t: 'steps', at: [0.1,16], deg: 0, w: 4.4, h: 0.7, n: 4, out: 0.6 }
  ],
  bury: 1.7
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
