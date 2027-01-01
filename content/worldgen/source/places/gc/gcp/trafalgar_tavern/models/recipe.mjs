// Trafalgar Tavern: Cream stucco riverside tavern of 1837: three storeys with two bowed bays under dark swept canopies, a central balcony, the name lettered on the parapet and a dark river wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'trafalgar_tavern',
  title: 'Trafalgar Tavern',
  anchor: [-0.00417807,51.48460587],
  heading: -28.74,
  description: 'Cream stucco riverside tavern of 1837: three storeys with two bowed bays under dark swept canopies, a central balcony, the name lettered on the parapet and a dark river wall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-18,-6.37],[-17.69,9.71],[17.68,9.39],[17.38,-9.01],[6.75,-9.33],[6.98,-6.66]]}],
  parts: [],
  ground: {
    x: -22.6,
    z: -17,
    step: 6,
    nx: 9,
    h: [-1.2,-1.4,-1.6,-1.7,-1.9,-2,-2.1,-2.2,-2.2,-0.5,-0.7,-0.9,-1,-1.2,-1.3,-1.4,-1.4,-1.5,0,-0.1,-0.2,-0.4,-0.5,-0.7,-0.7,-0.8,-0.8,0.4,0.3,0.2,0.2,0.1,-0.1,-0.1,-0.1,-0.2,0.8,0.7,0.6,0.5,0.5,0.5,0.4,0.3,0.3,1.1,1,0.9,0.9,0.8,0.8,0.7,0.7,0.6,1.2,1.2,1.1,1,1,1,1,0.9,0.9]
  }
};

const design = {
  front: 5,
  tone: { wall: 'e2d2a2', trim: 'efe8d2', roof: '6f7072', base: '3b3a38', glass: '333c46', door: '2a3a30' },
  mat: { wall: 'stucco', roof: 'membrane', roof2: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 12,
      floors: [3.6,4.6,3.4],
      face: { style: 'georgian', bay: 2.4, w: 1.25, h: 0.66, rows: { "1": { h: 0.8 } }, frame: 'eeebe2' },
      base: { h: 1.6, out: 0.12, color: '3b3a38' },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.3 }
    },
    {
      of: { rect: [-0.5,0.5,10,9,0] },
      y: 12,
      h: 3,
      floors: 1,
      face: { style: 'georgian', bay: 2, w: 1.1 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'turned', at: [-10.5,-6.55], slot: 'wall', layers: [[0,2.8],[11,2.8]], n: 12 },
    {
      t: 'turned',
      near: 1,
      at: [-10.5,-6.55],
      slot: 'glass',
      color: '333c46',
      layers: [[2.2,2.85],[3.8000000000000003,2.85]],
      n: 16
    },
    { t: 'turned', near: 1, at: [-10.5,-6.55], slot: 'glass', color: '333c46', layers: [[5.4,2.85],[7,2.85]], n: 16 },
    {
      t: 'turned',
      near: 1,
      at: [-10.5,-6.55],
      slot: 'glass',
      color: '333c46',
      layers: [[9.2,2.85],[10.799999999999999,2.85]],
      n: 16
    },
    {
      t: 'turned',
      near: 1,
      at: [-10.5,-6.55],
      slot: 'roof',
      color: '34363c',
      layers: [[4.5,3.8],[4.75,3.6],[5.4,2.85]],
      n: 16
    },
    {
      t: 'turned',
      near: 1,
      at: [-10.5,-6.55],
      slot: 'roof',
      color: '34363c',
      layers: [[8.2,3.8],[8.45,3.6],[9.1,2.85]],
      n: 16
    },
    { t: 'boxes', near: 2, slot: 'trim', at: [[-7.63,2.2,-6.55,0.22,8.6,0.22,0]] },
    { t: 'boxes', near: 2, slot: 'trim', at: [[-8.47060353799461,2.2,-8.579396462005391,0.22,8.6,0.22,45]] },
    { t: 'boxes', near: 2, slot: 'trim', at: [[-10.5,2.2,-9.42,0.22,8.6,0.22,90]] },
    { t: 'boxes', near: 2, slot: 'trim', at: [[-12.52939646200539,2.2,-8.579396462005391,0.22,8.6,0.22,135]] },
    { t: 'boxes', near: 2, slot: 'trim', at: [[-13.370000000000001,2.2,-6.55,0.22,8.6,0.22,180]] },
    { t: 'turned', at: [10.5,-9.2], slot: 'wall', layers: [[0,2.8],[11,2.8]], n: 12 },
    {
      t: 'turned',
      near: 1,
      at: [10.5,-9.2],
      slot: 'glass',
      color: '333c46',
      layers: [[2.2,2.85],[3.8000000000000003,2.85]],
      n: 16
    },
    { t: 'turned', near: 1, at: [10.5,-9.2], slot: 'glass', color: '333c46', layers: [[5.4,2.85],[7,2.85]], n: 16 },
    {
      t: 'turned',
      near: 1,
      at: [10.5,-9.2],
      slot: 'glass',
      color: '333c46',
      layers: [[9.2,2.85],[10.799999999999999,2.85]],
      n: 16
    },
    {
      t: 'turned',
      near: 1,
      at: [10.5,-9.2],
      slot: 'roof',
      color: '34363c',
      layers: [[4.5,3.8],[4.75,3.6],[5.4,2.85]],
      n: 16
    },
    {
      t: 'turned',
      near: 1,
      at: [10.5,-9.2],
      slot: 'roof',
      color: '34363c',
      layers: [[8.2,3.8],[8.45,3.6],[9.1,2.85]],
      n: 16
    },
    { t: 'boxes', near: 2, slot: 'trim', at: [[13.370000000000001,2.2,-9.2,0.22,8.6,0.22,0]] },
    { t: 'boxes', near: 2, slot: 'trim', at: [[12.52939646200539,2.2,-11.22939646200539,0.22,8.6,0.22,45]] },
    { t: 'boxes', near: 2, slot: 'trim', at: [[10.5,2.2,-12.07,0.22,8.6,0.22,90]] },
    { t: 'boxes', near: 2, slot: 'trim', at: [[8.47060353799461,2.2,-11.22939646200539,0.22,8.6,0.22,135]] },
    { t: 'boxes', near: 2, slot: 'trim', at: [[7.63,2.2,-9.2,0.22,8.6,0.22,180]] },
    { t: 'balcony', edge: 5, x: 17.9, w: 9, depth: 1.2, y: 5.2 },
    { t: 'canopy', edge: 5, x: 17.9, w: 9, depth: 1.3, y: 8.1, color: '34363c' },
    { t: 'chimneys', at: [[-15,3,15.6,2,0.9,0],[-6,5,17,1.6,0.8,0],[13,2,15.6,2,0.9,0]] },
    { t: 'flag', at: [-0.5,15.2,-3], h: 6, color: 'b8433a' },
    { t: 'sign', at: [12.3,-9.21], deg: 181.8, y: 12.12, h: 0.85, text: 'TRAFALGAR', color: '2a2622', w: 6.4 },
    { t: 'sign', at: [-9,-6.52], deg: 179.35, y: 12.12, h: 0.85, text: 'TAVERN', color: '2a2622', w: 4.6 },
    { t: 'sign', at: [0,-6.75], deg: 179.3, y: 0.68, h: 0.65, text: 'TRAFALGAR', color: 'eeebe2', w: 5.4 }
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
