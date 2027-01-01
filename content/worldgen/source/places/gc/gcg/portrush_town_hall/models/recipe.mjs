// Portrush Town Hall: Portrush’s red-brick Scottish baronial town hall: a rounded end under a conical slate roof, a slim round turret with a tall pointed cap and vane beside it, crow-stepped gables and chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'portrush_town_hall',
  title: 'Portrush Town Hall',
  anchor: [-6.65305964,55.20476675],
  heading: 50.528,
  description: 'Portrush’s red-brick Scottish baronial town hall: a rounded end under a conical slate roof, a slim round turret with a tall pointed cap and vane beside it, crow-stepped gables and chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '94604e', trim: 'c2b49a', roof: '565d66', base: '7a6a5e', glass: '33404a', door: '2e5540' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [-2.6,4.1,19.4,10.4,0] },
      h: 8.4,
      floors: [4,4.4],
      face: {
        bay: 2.9,
        w: 1.15,
        h: 0.62,
        frame: 'e8e4da',
        surround: 'arch',
        head: 'segment',
        rows: { "1": { head: 'round', h: 0.72, w: 1.35 } }
      },
      base: { h: 0.7, out: 0.15 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, verge: 'stepped', over: 0.2, gables: [3] }
    },
    {
      of: { circle: [7.2,4.1,5.3,14,0] },
      h: 8.45,
      floors: [4,4.45],
      face: {
        bay: 3.2,
        w: 1.15,
        h: 0.62,
        frame: 'e8e4da',
        surround: 'arch',
        head: 'segment',
        rows: { "1": { head: 'round', h: 0.72, w: 1.35 } }
      },
      base: { h: 0.7, out: 0.15 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'spire', rise: 4.4, over: 0.3, finial: 'ball' }
    },
    {
      of: { rect: [-4,-4.7,11.4,9.2,0] },
      h: 8,
      floors: [4,4],
      face: {
        bay: 2.9,
        w: 1.15,
        h: 0.62,
        frame: 'e8e4da',
        surround: 'arch',
        head: 'segment',
        rows: { "1": { head: 'round', h: 0.72, w: 1.35 } }
      },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'stepped', over: 0.2 }
    },
    {
      of: { rect: [-3,6.6,7.4,5.8,0] },
      y: 0.02,
      h: 9.6,
      floors: [4,4.4,1.2],
      face: {
        bay: 2.3,
        w: 1.15,
        h: 0.62,
        frame: 'e8e4da',
        surround: 'arch',
        head: 'segment',
        rows: { "1": { head: 'round', h: 0.72, w: 1.2 }, "2": 'blank' }
      },
      roof: { type: 'gable', pitch: 48, dir: 90, verge: 'stepped', over: 0.2 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [10.1,-0.4],
      layers: [[0,1.95],[0.8,1.95],[0.9,1.75],[11.6,1.75],[11.8,2.05],[12.3,2.05]],
      color: '94604e'
    },
    { t: 'turned', at: [10.1,-0.4], layers: [[4.1,1.84],[4.35,1.84]], color: 'c2b49a' },
    { t: 'turned', at: [10.1,-0.4], layers: [[8.5,1.84],[8.75,1.84]], color: 'c2b49a' },
    { t: 'turned', at: [10.1,-0.4], layers: [[11.2,1.84],[11.45,1.84]], color: 'c2b49a' },
    { t: 'turned', at: [10.1,-0.4], layers: [[12.3,2.2],[13,1.7],[18.4,0.06]], color: '565d66' },
    { t: 'finial', at: [10.1,-0.4], y: 18.3, kind: 'vane', h: 1.6, color: '2e2c2a' },
    { t: 'window', at: [11.55,-1.55], deg: -128, y: 5.4, w: 0.6, h: 1.2, head: 'round' },
    { t: 'window', at: [11.55,-1.55], deg: -128, y: 9.4, w: 0.6, h: 1.2, head: 'round' },
    { t: 'window', at: [11.55,-1.55], deg: -128, y: 1.6, w: 0.6, h: 1.3, head: 'round' },
    {
      t: 'chimneys',
      at: [[-3,8.8,15.6,1.4,0.9,0],[-11.6,4.1,14.6,0.9,2,0],[1.6,4.1,14.4,0.9,1.6,0],[-4,-8.8,14.4,1.3,0.8,0]]
    },
    { t: 'door', mass: 2, edge: 3, w: 1.5, h: 2.8, head: 'round', surround: 'arch' }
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
