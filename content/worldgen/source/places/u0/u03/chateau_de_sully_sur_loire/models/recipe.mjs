// Château de Sully-sur-Loire: Moated Loire chateau of pale limestone: a great donjon under a very steep slate roof between round towers with machicolated crowns and tall conical roofs, with lower wings and gatehouse round a court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chateau_de_sully_sur_loire',
  title: 'Château de Sully-sur-Loire',
  anchor: [2.37529043,47.76758646],
  heading: 67.38013505,
  description: 'Moated Loire chateau of pale limestone: a great donjon under a very steep slate roof between round towers with machicolated crowns and tall conical roofs, with lower wings and gatehouse round a court.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -52,
    z: -33.3,
    step: 6,
    nx: 17,
    h: [-1.9,-1.7,-1.5,-1.4,-1.3,-1.1,-0.9,-0.6,-0.4,-0.1,0.1,0.4,0.7,1.1,1.4,1.7,2.1,-1.8,-1.6,-1.5,-1.3,-1.2,-1,-0.8,-0.6,-0.4,-0.1,0.2,0.5,0.8,1.1,1.4,1.8,2.2,-1.7,-1.6,-1.4,-1.3,-1.1,-1,-0.8,-0.6,-0.4,-0.1,0.2,0.6,0.9,1.2,1.5,1.9,2.3,-1.6,-1.5,-1.4,-1.2,-1,-0.9,-0.7,-0.5,-0.3,0,0.3,0.6,1,1.3,1.6,2,2.4,-1.4,-1.3,-1.2,-1.1,-0.9,-0.7,-0.6,-0.4,-0.2,0,0.3,0.6,1,1.3,1.7,2.1,2.5,-1.2,-1.1,-1,-0.9,-0.8,-0.6,-0.4,-0.3,-0.2,0.1,0.4,0.7,1,1.4,1.7,2.1,2.5,-1,-0.8,-0.7,-0.7,-0.6,-0.4,-0.3,-0.1,0,0.1,0.4,0.7,1.1,1.4,1.8,2.2,2.5,-0.7,-0.5,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.2,0.3,0.5,0.8,1.2,1.5,1.9,2.2,2.6,-0.5,-0.3,-0.3,-0.2,-0.1,0.1,0.1,0.2,0.4,0.5,0.7,0.9,1.2,1.6,1.9,2.3,2.6,-0.2,-0.1,0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.9,1,1.3,1.5,1.9,2.2,2.5,-0.1,0.1,0.3,0.4,0.5,0.5,0.6,0.7,0.8,0.9,1,1.2,1.3,1.5,1.7,2.1,2.4,0.1,0.3,0.5,0.6,0.7,0.7,0.8,0.8,1,1.1,1.2,1.3,1.4,1.5,1.7,1.9,2.2,0.2,0.5,0.7,0.8,0.9,0.9,0.9,1,1.1,1.2,1.3,1.3,1.4,1.5,1.6,1.8,2]
  }
};

const design = {
  front: 1,
  tone: { wall: 'c4bfb0', wall2: 'b8b2a2', trim: 'd9d4c4', roof: '4c5260', base: 'a8a292', glass: '333a42', door: '4a3428' },
  mat: { wall: 'stone_limestone', wall2: 'stone_ashlar', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-17.3,20.07],[-26.28,-21.5],[-41.98,-18.26],[-33.07,23.5]] },
      h: 14.5,
      floors: 3,
      face: { style: 'classical', bay: 3.8, w: 1.1, h: 0.5 },
      base: { h: 1.6 },
      courses: true,
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'gable', pitch: 58, over: 0.2, gables: [1,3], maxGable: 24 }
    },
    {
      of: { circle: [-42.3,-17.8,5.4,14,0] },
      h: 19,
      floors: 4,
      face: { style: 'slits', bay: 5.5, w: 0.7 },
      base: { h: 1.6, out: 0.45 },
      cornice: 'corbel',
      corniceScale: 2.2,
      roof: { type: 'cone', rise: 13, over: 0.35, finial: 'spire' },
      y: 0.02
    },
    {
      of: { circle: [-21.9,-22.6,5.8,14,0] },
      h: 19,
      floors: 4,
      face: { style: 'slits', bay: 5.5, w: 0.7 },
      base: { h: 1.6, out: 0.45 },
      cornice: 'corbel',
      corniceScale: 2.2,
      roof: { type: 'cone', rise: 13, over: 0.35, finial: 'spire' },
      y: 0.02
    },
    {
      of: { circle: [-33.2,23.5,5.4,14,0] },
      h: 17,
      floors: 4,
      face: { style: 'slits', bay: 5.5, w: 0.7 },
      base: { h: 1.6, out: 0.45 },
      cornice: 'corbel',
      corniceScale: 2.2,
      roof: { type: 'cone', rise: 4.5, over: 0.35, finial: 'spire' },
      y: 0.02
    },
    {
      of: { circle: [-14.6,20.4,5.4,14,0] },
      h: 15,
      floors: 4,
      face: { style: 'slits', bay: 5.5, w: 0.7 },
      base: { h: 1.6, out: 0.45 },
      cornice: 'corbel',
      corniceScale: 2.2,
      roof: { type: 'cone', rise: 4.5, over: 0.35, finial: 'spire' },
      y: 0.02
    },
    {
      of: { rect: [-8,-19.8,20,8.6,-1.8] },
      h: 9,
      floors: 2,
      face: { style: 'classical', bay: 3.8, w: 1.1, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, over: 0.3 }
    },
    {
      of: { rect: [6.1,-21.5,9,11.6,-1.5] },
      h: 13.5,
      floors: 3,
      face: { style: 'classical', bay: 3.8, w: 1.1, h: 0.5 },
      cornice: 'corbel',
      roof: { type: 'hip', rise: 8, over: 0.2, finial: 'spire' },
      y: 0.02
    },
    {
      of: { rect: [20,-19.7,19,9.8,1] },
      h: 9,
      floors: 2,
      face: { style: 'classical', bay: 3.8, w: 1.1, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, over: 0.3 }
    },
    {
      of: { circle: [31.4,-23.2,5.9,14,0] },
      h: 16,
      floors: 4,
      face: { style: 'slits', bay: 5.5, w: 0.7 },
      base: { h: 1.6, out: 0.45 },
      cornice: 'corbel',
      corniceScale: 2.2,
      roof: { type: 'cone', rise: 10, over: 0.35, finial: 'spire' },
      y: 0.02
    },
    {
      of: { rect: [24.3,-0.8,8,29,8] },
      h: 8.2,
      floors: 2,
      face: { style: 'classical', bay: 3.8, w: 1.1, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 98, over: 0.3 }
    },
    {
      of: { circle: [24.3,19.2,7,14,0] },
      h: 6,
      floors: 4,
      face: { style: 'slits', bay: 5.5, w: 0.7 },
      base: { h: 1.6, out: 0.45 },
      cornice: 'corbel',
      corniceScale: 2.2,
      roof: { type: 'cone', rise: 1.6, over: 0.35, finial: 'spire' },
      y: 0.02,
      near: 1
    }
  ],
  parts: [
    { t: 'door', mass: 6, edge: 0, w: 2.6, h: 3.8, head: 'round' },
    {
      t: 'tower',
      near: 1,
      at: [-20.7,-5.3],
      r: 3.2,
      n: 12,
      h: 12,
      faces: {  },
      belfry: false,
      top: 'cone',
      topH: 6,
      topColor: '4c5260',
      finial: 'spire',
      y: 0.02
    },
    {
      t: 'tower',
      near: 1,
      at: [-19.2,3.1],
      r: 3.2,
      n: 12,
      h: 12,
      faces: {  },
      belfry: false,
      top: 'cone',
      topH: 6,
      topColor: '4c5260',
      finial: 'spire',
      y: 0.02
    },
    { t: 'turret', near: 1, mass: 6, corner: 1, w: 2.8, h: 5, y: 12, top: 'cone', topH: 5 },
    { t: 'dormers', mass: 0, edges: [0,2], bay: 8, w: 1.6, h: 2.4, roof: 'gable' },
    { t: 'dormers', near: 2, mass: 5, edges: [0,2], bay: 5, w: 1.3, h: 1.6, roof: 'gable' },
    { t: 'dormers', near: 2, mass: 9, edges: [0,2], bay: 5, w: 1.3, h: 1.6, roof: 'gable' },
    {
      t: 'chimneys',
      at: [[-33,-9,29,1.3,1],[-29,9,29,1.3,1],[-10,-19.8,19,1.1,0.8],[1,-19.8,19,1.1,0.8],[18,-19.7,18,1.1,0.8],[24,-6,16,0.8,1.1],[25,5,16,0.8,1.1]],
      color: 'a86a50'
    },
    { t: 'wall', path: [[-10,17.6],[18,17.3]], thick: 0.9, h: 4, color: 'b8b2a2' }
  ],
  bury: 0.94
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
