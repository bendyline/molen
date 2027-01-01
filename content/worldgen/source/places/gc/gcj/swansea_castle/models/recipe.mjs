// Swansea Castle: Swansea Castle: a dark rubble ruin in the city centre whose tall south range carries a row of small open arches under its battlements, with a round turret on the corner and lower broken walls behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'swansea_castle',
  title: 'Swansea Castle',
  anchor: [-3.9411968,51.6204988],
  heading: 66,
  description: 'Swansea Castle: a dark rubble ruin in the city centre whose tall south range carries a row of small open arches under its battlements, with a round turret on the corner and lower broken walls behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '746a5c', trim: '8a8072', base: '554d44' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall', trim: 'stone_sandstone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[18.9,18.4],[19.3,-2],[20.2,-2.2]],
      h: [13.6,13.6,13.6],
      thick: 1.6,
      color: '746a5c',
      ragged: 0.02,
      step: 1.1,
      holes: [
        { edge: 0, at: 0.8501633829904566, w: 1.1, h: 1.7, sill: 11.3, head: 'round' },
        { edge: 0, at: 2.55049014897137, w: 1.1, h: 1.7, sill: 11.3, head: 'round' },
        { edge: 0, at: 4.250816914952283, w: 1.1, h: 1.7, sill: 11.3, head: 'round' },
        { edge: 0, at: 5.951143680933197, w: 1.1, h: 1.7, sill: 11.3, head: 'round' },
        { edge: 0, at: 7.651470446914109, w: 1.1, h: 1.7, sill: 11.3, head: 'round' },
        { edge: 0, at: 9.351797212895022, w: 1.1, h: 1.7, sill: 11.3, head: 'round' },
        { edge: 0, at: 11.052123978875935, w: 1.1, h: 1.7, sill: 11.3, head: 'round' },
        { edge: 0, at: 12.75245074485685, w: 1.1, h: 1.7, sill: 11.3, head: 'round' },
        { edge: 0, at: 14.452777510837763, w: 1.1, h: 1.7, sill: 11.3, head: 'round' },
        { edge: 0, at: 16.153104276818674, w: 1.1, h: 1.7, sill: 11.3, head: 'round' },
        { edge: 0, at: 17.85343104279959, w: 1.1, h: 1.7, sill: 11.3, head: 'round' },
        { edge: 0, at: 19.553757808780503, w: 1.1, h: 1.7, sill: 11.3, head: 'round' },
        { edge: 0, at: 4.080784238354192, w: 0.4, h: 1.8, sill: 5, head: 'flat' },
        { edge: 0, at: 9.181764536296932, w: 0.4, h: 1.8, sill: 5.4, head: 'flat' },
        { edge: 0, at: 14.28274483423967, w: 0.4, h: 1.8, sill: 5, head: 'flat' },
        { edge: 0, at: 11.222156655474029, w: 0.9, h: 1.4, sill: 1.4, head: 'round' }
      ]
    },
    { t: 'box', at: [18.92,13.18,17.55], size: [0.9,1.42,0.6], color: '746a5c', deg: -88.9, near: 2 },
    { t: 'box', at: [18.95,13.18,15.85], size: [0.9,1.42,0.6], color: '746a5c', deg: -88.9, near: 2 },
    { t: 'box', at: [18.98,13.18,14.15], size: [0.9,1.42,0.6], color: '746a5c', deg: -88.9, near: 2 },
    { t: 'box', at: [19.02,13.18,12.45], size: [0.9,1.42,0.6], color: '746a5c', deg: -88.9, near: 2 },
    { t: 'box', at: [19.05,13.18,10.75], size: [0.9,1.42,0.6], color: '746a5c', deg: -88.9, near: 2 },
    { t: 'box', at: [19.08,13.18,9.05], size: [0.9,1.42,0.6], color: '746a5c', deg: -88.9, near: 2 },
    { t: 'box', at: [19.12,13.18,7.35], size: [0.9,1.42,0.6], color: '746a5c', deg: -88.9, near: 2 },
    { t: 'box', at: [19.15,13.18,5.65], size: [0.9,1.42,0.6], color: '746a5c', deg: -88.9, near: 2 },
    { t: 'box', at: [19.18,13.18,3.95], size: [0.9,1.42,0.6], color: '746a5c', deg: -88.9, near: 2 },
    { t: 'box', at: [19.22,13.18,2.25], size: [0.9,1.42,0.6], color: '746a5c', deg: -88.9, near: 2 },
    { t: 'box', at: [19.25,13.18,0.55], size: [0.9,1.42,0.6], color: '746a5c', deg: -88.9, near: 2 },
    { t: 'box', at: [19.28,13.18,-1.15], size: [0.9,1.42,0.6], color: '746a5c', deg: -88.9, near: 2 },
    {
      t: 'wall',
      path: [[8.4,16],[8.9,4.8],[6,3.6],[6.8,1.2],[9,0.8],[9,-6]],
      h: [11,10,8.4,9,11,10],
      thick: 1.4,
      color: '746a5c',
      ragged: 0.12,
      step: 1.1,
      holes: [
        { edge: 0, at: 3.3633465477110738, w: 1.3, h: 2.4, sill: 3, head: 'round' },
        { edge: 0, at: 7.8478086113258385, w: 1.3, h: 2.4, sill: 3, head: 'round' },
        { edge: 0, at: 5.605577579518457, w: 1.2, h: 2, sill: 7, head: 'round' },
        { edge: 4, at: 3.4, w: 1.2, h: 2.2, sill: 4, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[18.9,18.4],[15,17],[8.4,16]],
      h: [13.4,11,11],
      thick: 1.4,
      color: '746a5c',
      ragged: 0.1,
      step: 1.1,
      holes: [{"edge":1,"at":3.3376638536557275,"w":1,"h":2,"sill":4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[9,-6],[3.6,-9.6],[6,-12.6],[8.6,-16.4],[20.2,-9.4],[20.2,-2.2]],
      h: [10,9,12.5,15,12,13.6],
      thick: 1.6,
      color: '746a5c',
      ragged: 0.12,
      step: 1.1,
      holes: [
        { edge: 3, at: 4.064529493065587, w: 1.1, h: 2, sill: 3, head: 'round' },
        { edge: 3, at: 9.483902150486369, w: 1.1, h: 2, sill: 6.5, head: 'round' },
        { edge: 4, at: 3.6, w: 0.8, h: 1.6, sill: 8, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[5,-11.5],[-3,-16.4],[-13,-21],[-19.2,-21.4],[-19,-10],[-14.6,-8.4],[-13.8,-9.6],[-6.6,-8.2],[-4.8,-16.4]],
      h: [7,8.6,7.4,9,6,6.6,8,7,8],
      thick: 1.3,
      color: '746a5c',
      ragged: 0.16,
      step: 1.1,
      holes: [
        { edge: 0, at: 4.690682253148256, w: 1.2, h: 2.2, sill: 2, head: 'round' },
        { edge: 1, at: 5.503635162326805, w: 1.2, h: 2.2, sill: 2, head: 'round' },
        { edge: 3, at: 5.70087712549569, w: 1.4, h: 2.4, sill: 1, head: 'round' },
        { edge: 6, at: 3.6674241641784504, w: 1.8, h: 2.6, sill: 0, head: 'round' }
      ]
    },
    { t: 'turned', at: [17.6,19.6], slot: 'wall', color: '7d7264', layers: [[-2,3.024],[2,2.8],[18,2.7159999999999997]] },
    {
      t: 'wall',
      path: [[20.12,19.6],[19.87,20.69],[19.17,21.57],[18.16,22.06],[17.04,22.06],[16.03,21.57],[15.33,20.69],[15.08,19.6],[15.33,18.51],[16.03,17.63],[17.04,17.14],[18.16,17.14],[19.17,17.63],[19.87,18.51]],
      h: 18.15,
      thick: 0.45,
      closed: true,
      color: '7d7264',
      crenel: { w: 0.7, gap: 0.595, h: 0.95 }
    },
    { t: 'box', at: [20.000622419290465,5,20.986], size: [0.6,1.4,0.3], deg: -60, color: '23201b', slot: 'trim' },
    { t: 'box', at: [20.372,9.5,19.6], size: [0.6,1.4,0.3], deg: -90, color: '23201b', slot: 'trim' },
    { t: 'box', at: [18.986,13,22.000622419290465], size: [0.6,1.4,0.3], deg: -30, color: '23201b', slot: 'trim' },
    {
      t: 'box',
      at: [20.277546390473297,15.6,20.317446393024188],
      size: [0.6,1.4,0.3],
      deg: -75,
      color: '23201b',
      slot: 'trim'
    },
    { t: 'turned', at: [17.6,19.6], slot: 'trim', color: '7a7064', layers: [[13.8,2.8],[14.2,3.1],[14.5,2.8]] },
    {
      t: 'turned',
      at: [8.8,-14.6],
      slot: 'wall',
      color: '7d7264',
      layers: [[-2,2.3760000000000003],[2,2.2],[18.5,2.134]]
    },
    {
      t: 'wall',
      path: [[10.78,-14.6],[10.58,-13.74],[10.03,-13.05],[9.24,-12.67],[8.36,-12.67],[7.57,-13.05],[7.02,-13.74],[6.82,-14.6],[7.02,-15.46],[7.57,-16.15],[8.36,-16.53],[9.24,-16.53],[10.03,-16.15],[10.58,-15.46]],
      h: 18.65,
      thick: 0.45,
      closed: true,
      color: '7d7264',
      crenel: { w: 0.7, gap: 0.595, h: 0.95 }
    },
    { t: 'box', at: [8.8,9,-16.778], size: [0.6,1.4,0.3], deg: -180, color: '23201b', slot: 'trim' },
    { t: 'box', at: [10.978000000000002,13,-14.6], size: [0.6,1.4,0.3], deg: -90, color: '23201b', slot: 'trim' }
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
