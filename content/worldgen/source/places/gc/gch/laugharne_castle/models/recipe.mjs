// Laugharne Castle: Laugharne Castle above the Taf: a roofless red-brown ruin with battlemented round towers, a slim tall stair turret, broken mansion walls full of window openings and a low curtain wall round the ward.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'laugharne_castle',
  title: 'Laugharne Castle',
  anchor: [-4.46205,51.7696],
  heading: -18,
  description: 'Laugharne Castle above the Taf: a roofless red-brown ruin with battlemented round towers, a slim tall stair turret, broken mansion walls full of window openings and a low curtain wall round the ward.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -29.9,
    z: -13.5,
    step: 6,
    nx: 18,
    h: [-1.5,-1.2,-0.9,-0.6,-0.3,0.1,0.4,0.8,1.2,1.6,2,2.3,2.7,2.9,3.2,3.4,3.7,4,-1.6,-1.3,-1,-0.7,-0.3,0.1,0.5,0.8,1.2,1.6,2,2.4,2.7,2.9,3.2,3.4,3.7,3.9,-1.6,-1.4,-1.1,-0.7,-0.4,0,0.5,0.9,1.3,1.6,2,2.3,2.7,2.9,3.2,3.4,3.6,3.9,-1.8,-1.5,-1.2,-0.8,-0.4,-0.1,0.4,0.8,1.2,1.6,1.9,2.3,2.6,2.9,3.1,3.3,3.5,3.8,-1.9,-1.6,-1.3,-0.9,-0.5,-0.1,0.3,0.7,1.1,1.5,1.9,2.2,2.5,2.8,3,3.2,3.4,3.6,-2.1,-1.8,-1.4,-1,-0.6,-0.2,0.2,0.6,1,1.4,1.8,2.2,2.4,2.6,2.8,3,3.2,3.4,-2.2,-1.9,-1.5,-1.1,-0.7,-0.3,0.1,0.5,0.8,1.2,1.6,2,2.2,2.4,2.6,2.8,2.9,3,-2.4,-2.1,-1.7,-1.3,-0.9,-0.5,-0.1,0.3,0.7,1,1.4,1.7,2,2.1,2.3,2.4,2.6,2.7,-2.5,-2.2,-1.9,-1.5,-1.1,-0.7,-0.3,0.1,0.5,0.8,1.2,1.4,1.7,1.8,2,2,2.1,2.2,-2.7,-2.4,-2.1,-1.7,-1.3,-0.9,-0.5,-0.2,0.2,0.5,0.9,1.1,1.3,1.4,1.5,1.6,1.7,1.7]
  }
};

const design = {
  tone: { wall: '81685a', trim: 'a08a78', base: '6c5a4e' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall', trim: 'stone_sandstone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-10.5,-2],[-4,-5.6],[3,-4.4],[9.5,-1]],
      h: [11.5,13.2,13.4,12.4],
      thick: 1.4,
      color: '81685a',
      ragged: 0.06,
      step: 1.1,
      holes: [
        { edge: 0, at: 2.2291029585911906, w: 1.2, h: 2.2, sill: 2.2, head: 'round' },
        { edge: 0, at: 2.2291029585911906, w: 1.3, h: 2.2, sill: 6.4, head: 'round' },
        { edge: 0, at: 2.2291029585911906, w: 0.9, h: 1.2, sill: 10, head: 'flat' },
        { edge: 0, at: 5.349847100618858, w: 1.2, h: 2.2, sill: 2.2, head: 'round' },
        { edge: 0, at: 5.349847100618858, w: 1.3, h: 2.2, sill: 6.4, head: 'round' },
        { edge: 0, at: 5.349847100618858, w: 0.9, h: 1.2, sill: 10, head: 'flat' },
        { edge: 1, at: 2.1306337085477645, w: 1.2, h: 2.2, sill: 2.2, head: 'round' },
        { edge: 1, at: 2.1306337085477645, w: 1.3, h: 2.2, sill: 6.4, head: 'round' },
        { edge: 1, at: 2.1306337085477645, w: 0.9, h: 1.2, sill: 10, head: 'flat' },
        { edge: 1, at: 5.113520900514635, w: 1.2, h: 2.2, sill: 2.2, head: 'round' },
        { edge: 1, at: 5.113520900514635, w: 1.3, h: 2.2, sill: 6.4, head: 'round' },
        { edge: 1, at: 5.113520900514635, w: 0.9, h: 1.2, sill: 10, head: 'flat' },
        { edge: 2, at: 2.2006589922111965, w: 1.2, h: 2.2, sill: 2.2, head: 'round' },
        { edge: 2, at: 2.2006589922111965, w: 1.3, h: 2.2, sill: 6.4, head: 'round' },
        { edge: 2, at: 2.2006589922111965, w: 0.9, h: 1.2, sill: 10, head: 'flat' },
        { edge: 2, at: 5.281581581306872, w: 1.2, h: 2.2, sill: 2.2, head: 'round' },
        { edge: 2, at: 5.281581581306872, w: 1.3, h: 2.2, sill: 6.4, head: 'round' },
        { edge: 2, at: 5.281581581306872, w: 0.9, h: 1.2, sill: 10, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-11.5,0.6],[-4.4,1],[2,1.6],[9,3.4]],
      h: [8,11.6,9.4,12],
      thick: 1.4,
      color: '81685a',
      ragged: 0.14,
      step: 1.1,
      holes: [
        { edge: 0, at: 3.200066405560984, w: 2.6, h: 3.4, sill: 0, head: 'round' },
        { edge: 1, at: 1.9284190415985836, w: 1.3, h: 2.2, sill: 1.6, head: 'round' },
        { edge: 1, at: 4.628205699836601, w: 1.4, h: 2.4, sill: 5.4, head: 'round' },
        { edge: 2, at: 3.61386219991853, w: 2.6, h: 3.6, sill: 1.6, head: 'round' },
        { edge: 2, at: 3.61386219991853, w: 1.3, h: 2, sill: 7.4, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-11.5,0.6],[-10.5,-2]],
      h: [8,11],
      thick: 1.4,
      color: '81685a',
      ragged: 0.06,
      step: 1.1,
      holes: []
    },
    { t: 'turned', at: [13.6,2.4], slot: 'wall', color: '8a7566', layers: [[-2,5.4],[2,5],[16.5,4.85]] },
    {
      t: 'wall',
      path: [[18.1,2.4],[17.65,4.35],[16.41,5.92],[14.6,6.79],[12.6,6.79],[10.79,5.92],[9.55,4.35],[9.1,2.4],[9.55,0.45],[10.79,-1.12],[12.6,-1.99],[14.6,-1.99],[16.41,-1.12],[17.65,0.45]],
      h: 16.65,
      thick: 0.45,
      closed: true,
      color: '8a7566',
      crenel: { w: 1, gap: 0.85, h: 0.95 }
    },
    { t: 'box', at: [13.6,4,7.35], size: [0.6,1.4,0.3], deg: 0, color: '23201b', slot: 'trim' },
    {
      t: 'box',
      at: [16.43920335993768,8,6.4548026192305095],
      size: [0.6,1.4,0.3],
      deg: -35,
      color: '23201b',
      slot: 'trim'
    },
    { t: 'box', at: [11.125,11,6.686825748732971], size: [0.6,1.4,0.3], deg: 30, color: '23201b', slot: 'trim' },
    {
      t: 'box',
      at: [14.881154273257478,13.6,7.181332840130889],
      size: [0.6,1.4,0.3],
      deg: -15,
      color: '23201b',
      slot: 'trim'
    },
    { t: 'turned', at: [-9,-4.2], slot: 'wall', color: '81685a', layers: [[-2,4.5360000000000005],[2,4.2],[14,4.074]] },
    {
      t: 'wall',
      path: [[-5.22,-4.2],[-5.59,-2.56],[-6.64,-1.24],[-8.16,-0.51],[-9.84,-0.51],[-11.36,-1.24],[-12.41,-2.56],[-12.78,-4.2],[-12.41,-5.84],[-11.36,-7.16],[-9.84,-7.89],[-8.16,-7.89],[-6.64,-7.16],[-5.59,-5.84]],
      h: 14.15,
      thick: 0.45,
      closed: true,
      color: '81685a',
      crenel: { w: 0.9, gap: 0.765, h: 0.95 }
    },
    { t: 'box', at: [-9,4,-8.358], size: [0.6,1.4,0.3], deg: -180, color: '23201b', slot: 'trim' },
    { t: 'box', at: [-11.079,8.5,-7.800933628935695], size: [0.6,1.4,0.3], deg: -210, color: '23201b', slot: 'trim' },
    { t: 'box', at: [-9,9,-0.041999999999999815], size: [0.6,1.4,0.3], deg: 0, color: '23201b', slot: 'trim' },
    { t: 'turned', at: [2.4,-6.8], slot: 'wall', color: '8a7566', layers: [[-2,2.7],[2,2.5],[21,2.425]] },
    {
      t: 'wall',
      path: [[4.65,-6.8],[4.43,-5.82],[3.8,-5.04],[2.9,-4.61],[1.9,-4.61],[1,-5.04],[0.37,-5.82],[0.15,-6.8],[0.37,-7.78],[1,-8.56],[1.9,-8.99],[2.9,-8.99],[3.8,-8.56],[4.43,-7.78]],
      h: 21.15,
      thick: 0.45,
      closed: true,
      color: '8a7566',
      crenel: { w: 0.7, gap: 0.595, h: 0.95 }
    },
    { t: 'box', at: [2.4,3,-4.324999999999999], size: [1,1.7,0.3], deg: 0, color: '23201b', slot: 'trim' },
    { t: 'box', at: [2.4000000000000004,6,-9.275], size: [0.9,1.4,0.3], deg: -180, color: '23201b', slot: 'trim' },
    { t: 'box', at: [2.4,9,-4.324999999999999], size: [1,1.4,0.3], deg: 0, color: '23201b', slot: 'trim' },
    { t: 'box', at: [2.4,13,-4.324999999999999], size: [0.9,1.3,0.3], deg: 0, color: '23201b', slot: 'trim' },
    { t: 'box', at: [2.4,17,-4.324999999999999], size: [0.7,1.1,0.3], deg: 0, color: '23201b', slot: 'trim' },
    { t: 'box', at: [2.4000000000000004,14,-9.275], size: [0.8,1.2,0.3], deg: -180, color: '23201b', slot: 'trim' },
    {
      t: 'wall',
      path: [[-23,1],[-20,3.4],[-17.6,6]],
      h: [8,16,10],
      thick: 2.4,
      color: '81685a',
      ragged: 0.2,
      step: 1.1,
      holes: [{"edge":1,"at":1.4153444810363303,"w":0.9,"h":1.6,"sill":9,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-25.4,-2.6],[-18,5.6],[-21,10],[-22,16],[-18.5,21],[-7.6,27.2],[5.8,30.4],[10,27],[37,16]],
      h: [7,6.2,5.6,6.6,5.4,4.6,5.2,4.4,4.8],
      thick: 1.3,
      color: '81685a',
      ragged: 0.08,
      step: 1.1,
      holes: [{"edge":5,"at":6.888396039717809,"w":2,"h":2.6,"sill":0,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[43.6,12.6],[65.6,-7.6]],
      h: [4,3.4],
      thick: 1.1,
      color: '81685a',
      ragged: 0.12,
      step: 1.1,
      holes: []
    },
    {
      t: 'wall',
      path: [[-25.4,-2.6],[-21.5,-5],[-12.4,0.2]],
      h: [7.5,8,9],
      thick: 1.2,
      color: '81685a',
      ragged: 0.06,
      step: 1.1,
      holes: []
    },
    { t: 'turned', at: [41.8,14.6], slot: 'wall', color: '81685a', layers: [[-2,2.592],[2,2.4],[6.6,2.328]] },
    {
      t: 'wall',
      path: [[43.96,14.6],[43.75,15.54],[43.15,16.29],[42.28,16.71],[41.32,16.71],[40.45,16.29],[39.85,15.54],[39.64,14.6],[39.85,13.66],[40.45,12.91],[41.32,12.49],[42.28,12.49],[43.15,12.91],[43.75,13.66]],
      h: 6.75,
      thick: 0.45,
      closed: true,
      color: '81685a',
      crenel: { w: 0.7, gap: 0.595, h: 0.95 }
    }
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
