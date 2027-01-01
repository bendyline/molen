// Castle of Westerlo: Kasteel de Merode in its moat: dark red brick wings with pale stone lines, steep slate roofs, a tall central keep with a lantern and many slender pointed turrets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_westerlo',
  title: 'Castle of Westerlo',
  anchor: [4.9172508,51.0839265],
  heading: 141,
  description: 'Kasteel de Merode in its moat: dark red brick wings with pale stone lines, steep slate roofs, a tall central keep with a lantern and many slender pointed turrets.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: '8a473a', trim: 'd6cdba', roof: '454b55', base: '8d857a', glass: '343e48', door: '3c2c22' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,-12.2,38.6,16,0] },
      h: 12,
      floors: 3,
      face: { style: 'classical', bay: 3.2, w: 1.35, h: 0.6, lights: [2,3], surround: 'flat', trim: 'd6cdba' },
      base: { h: 1.2, color: '8d857a' },
      courses: true,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 46, dir: 0, over: 0.4 }
    },
    {
      of: { rect: [-13.8,9,12,27,0] },
      h: 10.6,
      floors: 3,
      face: { style: 'classical', bay: 3.2, w: 1.35, h: 0.6, lights: [2,3], surround: 'flat', trim: 'd6cdba' },
      base: { h: 1.2, color: '8d857a' },
      courses: true,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 46, dir: 90, over: 0.4 }
    },
    {
      of: { rect: [20.6,6,5.6,22,0] },
      h: 8.4,
      floors: 2,
      face: { style: 'classical', bay: 3.2, w: 1.35, h: 0.6, lights: [2,3], surround: 'flat', trim: 'd6cdba' },
      base: { h: 1.2, color: '8d857a' },
      courses: true,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 42, dir: 90, over: 0.4 }
    },
    {
      of: { rect: [-18.7,-21.4,10.4,10.4,45] },
      h: 11.4,
      floors: 3,
      face: { style: 'classical', bay: 3.2, w: 1.35, h: 0.6, lights: [2,3], surround: 'flat', trim: 'd6cdba' },
      base: { h: 1.2 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'bell', rise: 6.4, finial: 'spire' }
    },
    {
      of: { rect: [18.9,-21.4,10.4,10.4,45] },
      h: 11.4,
      floors: 3,
      face: { style: 'classical', bay: 3.2, w: 1.35, h: 0.6, lights: [2,3], surround: 'flat', trim: 'd6cdba' },
      base: { h: 1.2 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'bell', rise: 6.4, finial: 'spire' }
    },
    {
      of: { rect: [-19,20.2,10.4,10.4,45] },
      h: 11.4,
      floors: 3,
      face: { style: 'classical', bay: 3.2, w: 1.35, h: 0.6, lights: [2,3], surround: 'flat', trim: 'd6cdba' },
      base: { h: 1.2 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'bell', rise: 6.4, finial: 'spire' }
    },
    {
      of: { rect: [18.4,21.4,10.4,10.4,45] },
      h: 11.4,
      floors: 3,
      face: { style: 'classical', bay: 3.2, w: 1.35, h: 0.6, lights: [2,3], surround: 'flat', trim: 'd6cdba' },
      base: { h: 1.2 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'bell', rise: 6.4, finial: 'spire' }
    },
    {
      of: { rect: [0,-13,11.6,12,0] },
      h: 20,
      floors: [4,4,4,4,4],
      face: { style: 'classical', bay: 3.4, w: 1.35, h: 0.6, lights: [2,3], surround: 'flat', trim: 'd6cdba' },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 55, over: 0.5 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'cupola',
      at: [0,-13],
      y: 26.6,
      r: 1.7,
      n: 8,
      drum: 2.6,
      wins: 8,
      rise: 2,
      shape: 'bell',
      finial: 'spire',
      finialH: 2.4,
      color: 'd6cdba',
      dome: '42474f'
    },
    {
      t: 'turned',
      at: [-6,-19.2],
      n: 8,
      slot: 'trim',
      color: '42474f',
      layers: [[18,0.3],[19.5,1.1],[22.5,1.1],[22.6,1.35],[26.6,0.08],[28,0.03]]
    },
    {
      t: 'turned',
      at: [6,-19.2],
      n: 8,
      slot: 'trim',
      color: '42474f',
      layers: [[18,0.3],[19.5,1.1],[22.5,1.1],[22.6,1.35],[26.6,0.08],[28,0.03]]
    },
    {
      t: 'turned',
      at: [-6,-7],
      n: 8,
      slot: 'trim',
      color: '42474f',
      layers: [[18,0.3],[19.5,1.1],[22.5,1.1],[22.6,1.35],[26.6,0.08],[28,0.03]]
    },
    {
      t: 'turned',
      at: [6,-7],
      n: 8,
      slot: 'trim',
      color: '42474f',
      layers: [[18,0.3],[19.5,1.1],[22.5,1.1],[22.6,1.35],[26.6,0.08],[28,0.03]]
    },
    {
      t: 'tower',
      at: [-7.8,22],
      r: 2.4,
      n: 8,
      h: 12.4,
      stages: [1],
      belfry: false,
      top: 'bell',
      topH: 4.6,
      topColor: '42474f',
      finial: 'spire'
    },
    {
      t: 'tower',
      at: [23.6,5.2],
      r: 2.2,
      n: 8,
      h: 10.6,
      stages: [1],
      belfry: false,
      top: 'bell',
      topH: 4.6,
      topColor: '42474f',
      finial: 'spire'
    },
    { t: 'dormers', mass: 0, edge: 2, n: 6, w: 1.3, h: 1.5 },
    { t: 'door', mass: 2, edge: 1, w: 2.4, h: 3.6, head: 'round' },
    { t: 'chimneys', at: [[-12,-12,22,1,1],[12,-12,22,1,1],[-14,10,19,1,1]], color: '8a473a' }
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
