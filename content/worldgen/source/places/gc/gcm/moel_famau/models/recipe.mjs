// Moel Famau: The stump of the Jubilee Tower on the summit of Moel Famau, begun in 1810 for the jubilee of King George III: a broken block of dark rubble with a doorway in each side, standing on grass banks held by low stone walls. The obelisk above it fell in a storm in 1862.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'moel_famau',
  title: 'Moel Famau',
  anchor: [-3.2559912,53.1544609],
  heading: 0.397723,
  description: 'The stump of the Jubilee Tower on the summit of Moel Famau, begun in 1810 for the jubilee of King George III: a broken block of dark rubble with a doorway in each side, standing on grass banks held by low stone walls. The obelisk above it fell in a storm in 1862.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  bury: 2.5,
  tone: { wall: '7f786c', trim: '8b8376', roof: '7a7467', base: '6b655b', glass: '4a453d', door: '4a453d', roof2: '7d8a4c' },
  mat: { wall: 'stone_drywall', trim: 'stone_sandstone', roof: 'gravel', base: 'stone_drywall', roof2: 'gravel' },
  masses: [
    {
      of: { rect: [0,0,8,8,0] },
      h: 2.9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      slot: 'base',
      roof: { type: 'flat', color: '7a7467' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-4.6,3.0999999999999996],[-3.0999999999999996,4.6],[3.0999999999999996,4.6],[4.6,3.0999999999999996],[4.6,-3.0999999999999996],[3.0999999999999996,-4.6],[-3.0999999999999996,-4.6],[-4.6,-3.0999999999999996]],
      closed: true,
      thick: 1.7,
      h: [5.6,6,5.9,5.4,5.1,5.7,6,5.3],
      ragged: 0.2,
      step: 1.1,
      color: '7f786c',
      holes: [
        { edge: 1, w: 1.5, h: 3.1, sill: 0, head: 'flat' },
        { edge: 3, w: 1.5, h: 3.1, sill: 0, head: 'flat' },
        { edge: 5, w: 1.5, h: 3.1, sill: 0, head: 'flat' },
        { edge: 7, w: 1.5, h: 3.1, sill: 0, head: 'flat' }
      ]
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [4.1,4.1,2.9,2.9,0] },
      y: 0,
      h: 3.6,
      inset: 0.35,
      slot: 'wall',
      color: '857e71',
      top: '8f8878'
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-4.1,4.1,2.9,2.9,0] },
      y: 0,
      h: 3.6,
      inset: 0.35,
      slot: 'wall',
      color: '7f786c',
      top: '8f8878'
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-4.1,-4.1,2.9,2.9,0] },
      y: 0,
      h: 3.6,
      inset: 0.35,
      slot: 'wall',
      color: '857e71',
      top: '8f8878'
    },
    {
      t: 'prism',
      near: 1,
      of: { rect: [4.1,-4.1,2.9,2.9,0] },
      y: 0,
      h: 3.6,
      inset: 0.35,
      slot: 'wall',
      color: '7f786c',
      top: '8f8878'
    },
    { t: 'boxes', slot: 'trim', color: '8b8376', at: [[0,3.1,4.85,2.7,0.5,1.5,0]] },
    { t: 'boxes', slot: 'glass', color: '201e1b', at: [[0,0.02,3.8499999999999996,1.6,3.1,0.2,0]] },
    { t: 'boxes', slot: 'trim', color: '948c7e', near: 1, at: [[0,4.35,5.266799999999999,4.4,0.28,0.4,0]] },
    { t: 'boxes', slot: 'trim', color: '8b8376', at: [[-4.85,3.1,0,2.7,0.5,1.5,90]] },
    { t: 'boxes', slot: 'glass', color: '201e1b', at: [[-3.8499999999999996,0.02,0,1.6,3.1,0.2,90]] },
    { t: 'boxes', slot: 'trim', color: '948c7e', near: 1, at: [[-5.266799999999999,4.35,0,4.4,0.28,0.4,90]] },
    { t: 'boxes', slot: 'trim', color: '8b8376', at: [[0,3.1,-4.85,2.7,0.5,1.5,180]] },
    { t: 'boxes', slot: 'glass', color: '201e1b', at: [[0,0.02,-3.8499999999999996,1.6,3.1,0.2,180]] },
    { t: 'boxes', slot: 'trim', color: '948c7e', near: 1, at: [[0,4.35,-5.266799999999999,4.4,0.28,0.4,180]] },
    { t: 'boxes', slot: 'trim', color: '8b8376', at: [[4.85,3.1,0,2.7,0.5,1.5,270]] },
    { t: 'boxes', slot: 'glass', color: '201e1b', at: [[3.8499999999999996,0.02,0,1.6,3.1,0.2,270]] },
    { t: 'boxes', slot: 'trim', color: '948c7e', near: 1, at: [[5.266799999999999,4.35,0,4.4,0.28,0.4,270]] },
    {
      t: 'wall',
      path: [[1.35,5],[1.5,6.4],[1.9,11.2],[6.6,11.6],[11.6,6.6],[11.2,1.9],[6.4,1.5],[5,1.35]],
      h: [2.3,1.9,0.95,0.9,0.95,0.9,1.9,2.3],
      thick: 0.7,
      ragged: 0.12,
      step: 1.6,
      color: '6b655b',
      slot: 'base'
    },
    {
      t: 'wall',
      path: [[-5,1.35],[-6.4,1.5],[-11.2,1.9],[-11.6,6.6],[-6.6,11.6],[-1.9,11.2],[-1.5,6.4],[-1.35,5]],
      h: [2.3,1.9,0.95,0.9,0.95,0.9,1.9,2.3],
      thick: 0.7,
      ragged: 0.12,
      step: 1.6,
      color: '6b655b',
      slot: 'base'
    },
    {
      t: 'wall',
      path: [[-1.35,-5],[-1.5,-6.4],[-1.9,-11.2],[-6.6,-11.6],[-11.6,-6.6],[-11.2,-1.9],[-6.4,-1.5],[-5,-1.35]],
      h: [2.3,1.9,0.95,0.9,0.95,0.9,1.9,2.3],
      thick: 0.7,
      ragged: 0.12,
      step: 1.6,
      color: '6b655b',
      slot: 'base'
    },
    {
      t: 'wall',
      path: [[5,-1.35],[6.4,-1.5],[11.2,-1.9],[11.6,-6.6],[6.6,-11.6],[1.9,-11.2],[1.5,-6.4],[1.35,-5]],
      h: [2.3,1.9,0.95,0.9,0.95,0.9,1.9,2.3],
      thick: 0.7,
      ragged: 0.12,
      step: 1.6,
      color: '6b655b',
      slot: 'base'
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: '7d8a4c',
      faces: [
        [[1.5,1.7,6.4],[1.9,0.75,11.2],[2,2.35,4.9],[1.5,2.35,4.9]],
        [[1.9,0.75,11.2],[6.6,0.75,11.6],[4.2,2.35,4.6],[2,2.35,4.9]],
        [[6.6,0.75,11.6],[11.6,0.75,6.6],[4.6,2.35,4.2],[4.2,2.35,4.6]],
        [[11.6,0.75,6.6],[11.2,0.75,1.9],[4.9,2.35,2],[4.6,2.35,4.2]],
        [[11.2,0.75,1.9],[6.4,1.7,1.5],[4.9,2.35,1.5],[4.9,2.35,2]],
        [[-6.4,1.7,1.5],[-11.2,0.75,1.9],[-4.9,2.35,2],[-4.9,2.35,1.5]],
        [[-11.2,0.75,1.9],[-11.6,0.75,6.6],[-4.6,2.35,4.2],[-4.9,2.35,2]],
        [[-11.6,0.75,6.6],[-6.6,0.75,11.6],[-4.2,2.35,4.6],[-4.6,2.35,4.2]],
        [[-6.6,0.75,11.6],[-1.9,0.75,11.2],[-2,2.35,4.9],[-4.2,2.35,4.6]],
        [[-1.9,0.75,11.2],[-1.5,1.7,6.4],[-1.5,2.35,4.9],[-2,2.35,4.9]],
        [[-1.5,1.7,-6.4],[-1.9,0.75,-11.2],[-2,2.35,-4.9],[-1.5,2.35,-4.9]],
        [[-1.9,0.75,-11.2],[-6.6,0.75,-11.6],[-4.2,2.35,-4.6],[-2,2.35,-4.9]],
        [[-6.6,0.75,-11.6],[-11.6,0.75,-6.6],[-4.6,2.35,-4.2],[-4.2,2.35,-4.6]],
        [[-11.6,0.75,-6.6],[-11.2,0.75,-1.9],[-4.9,2.35,-2],[-4.6,2.35,-4.2]],
        [[-11.2,0.75,-1.9],[-6.4,1.7,-1.5],[-4.9,2.35,-1.5],[-4.9,2.35,-2]],
        [[6.4,1.7,-1.5],[11.2,0.75,-1.9],[4.9,2.35,-2],[4.9,2.35,-1.5]],
        [[11.2,0.75,-1.9],[11.6,0.75,-6.6],[4.6,2.35,-4.2],[4.9,2.35,-2]],
        [[11.6,0.75,-6.6],[6.6,0.75,-11.6],[4.2,2.35,-4.6],[4.6,2.35,-4.2]],
        [[6.6,0.75,-11.6],[1.9,0.75,-11.2],[2,2.35,-4.9],[4.2,2.35,-4.6]],
        [[1.9,0.75,-11.2],[1.5,1.7,-6.4],[1.5,2.35,-4.9],[2,2.35,-4.9]]
      ]
    }
  ],
  stack: false
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
