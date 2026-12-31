// Furness Abbey: Furness Abbey: tall roofless red sandstone ruins of the church, with the high transept and presbytery walls, the great crossing arch, the massive west tower stump, pier bases along the grassy nave and the chapter house range with three deep round arches.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'furness_abbey',
  title: 'Furness Abbey',
  anchor: [-3.19809333,54.13627542],
  heading: 81,
  description: 'Furness Abbey: tall roofless red sandstone ruins of the church, with the high transept and presbytery walls, the great crossing arch, the massive west tower stump, pier bases along the grassy nave and the chapter house range with three deep round arches.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -46.8,
    z: -35.8,
    step: 6,
    nx: 13,
    h: [4,3.9,3.9,3.8,3.7,3.6,3.6,3.6,3.5,3.5,3.7,3.8,4,2.8,2.7,2.6,2.5,2.4,2.4,2.4,2.5,2.5,2.5,2.6,2.7,2.8,1.8,1.8,1.8,1.8,1.7,1.6,1.6,1.6,1.6,1.6,1.6,1.7,1.8,1.2,1.2,1.1,1.1,1,1,1,1,1,1,1,1,1,0.8,0.7,0.7,0.7,0.6,0.6,0.6,0.5,0.5,0.5,0.4,0.4,0.4,0.5,0.5,0.4,0.4,0.3,0.3,0.2,0.2,0.2,0.1,0.1,0.1,0,0.4,0.3,0.3,0.3,0.2,0.1,0.1,0.1,0,-0.1,-0.2,-0.3,-0.3,0.4,0.3,0.3,0.2,0.2,0.1,0,0,0,-0.1,-0.2,-0.3,-0.4,0.6,0.5,0.4,0.4,0.3,0.2,0.2,0.1,0.1,-0.1,-0.2,-0.3,-0.5,0.9,0.8,0.7,0.7,0.5,0.4,0.3,0.3,0.2,0.1,-0.1,-0.2,-0.4,1.3,1.2,1.1,1.1,0.9,0.8,0.7,0.6,0.4,0.3,0.1,-0.1,-0.3,1.9,1.8,1.7,1.6,1.4,1.2,1.1,0.9,0.7,0.5,0.3,0.1,-0.1,2.6,2.5,2.4,2.3,2.1,1.9,1.6,1.4,1.1,0.8,0.6,0.3,0.1,3.6,3.5,3.4,3.2,2.9,2.6,2.3,1.9,1.6,1.3,1,0.7,0.4,4.8,4.6,4.4,4.2,3.9,3.5,3.1,2.7,2.3,1.9,1.5,1.1,0.7,6.4,6.1,5.9,5.5,5.1,4.6,4.1,3.6,3.1,2.5,2,1.6,1.2,8,7.7,7.3,6.9,6.4,5.8,5.2,4.6,4,3.4,2.8,2.2,1.7,9.8,9.5,9.1,8.5,7.9,7.2,6.5,5.8,5,4.3,3.7,3,2.4,11.6,11.2,10.8,10.2,9.5,8.7,7.9,7.1,6.3,5.5,4.7,4,3.3]
  }
};

const design = {
  front: 0,
  tone: { wall: '8c6558', trim: 'a37c6d', base: '6a5046' },
  mat: { wall: 'stone_sandstone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-28.5,-8],[-28.5,-31]],
      h: [17,13],
      thick: 1.6,
      color: '8c6558',
      ragged: 0.07,
      step: 1.4,
      holes: [{"edge":0,"n":3,"bay":6,"sill":6,"w":2.6,"h":7,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-15.5,-8],[-15.5,-31]],
      h: [16,11],
      thick: 1.6,
      color: '8c6558',
      ragged: 0.07,
      step: 1.4,
      holes: [{"edge":0,"n":3,"bay":6,"sill":6,"w":2.6,"h":7,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-28.5,-31],[-15.5,-31]],
      h: [9,12],
      thick: 1.6,
      color: '8c6558',
      ragged: 0.2,
      step: 1.4,
      holes: [{"edge":0,"n":1,"bay":1,"sill":2.6,"w":6,"h":8,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-28.5,-8],[-15.5,-8]],
      h: [19,19],
      thick: 2,
      color: '8c6558',
      ragged: 0.05,
      step: 1.4,
      holes: [{"edge":0,"n":1,"bay":1,"sill":0,"w":8.4,"h":16.4,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-28.5,3],[-28.5,-8]],
      h: [13,17],
      thick: 2,
      color: '8c6558',
      ragged: 0.07,
      step: 1.4,
      holes: [{"edge":0,"n":1,"bay":1,"sill":0,"w":6.4,"h":11,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-28.5,-8],[-42,-8]],
      h: [16,15],
      thick: 1.6,
      color: '8c6558',
      ragged: 0.07,
      step: 1.4,
      holes: [
        { edge: 0, n: 2, bay: 6, sill: 3, w: 2, h: 4.4, head: 'round' },
        { edge: 0, n: 2, bay: 6, sill: 9.6, w: 1.8, h: 3.6, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-42,-8],[-42,3]],
      h: [15,14],
      thick: 1.6,
      color: '8c6558',
      ragged: 0.07,
      step: 1.4,
      holes: [{"edge":0,"n":2,"bay":5,"sill":4,"w":2.2,"h":6,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-42,3],[-28.5,3]],
      h: [13,10],
      thick: 1.6,
      color: '8c6558',
      ragged: 0.14,
      step: 1.4,
      holes: [{"edge":0,"n":2,"bay":6,"sill":3,"w":2,"h":4.4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-15.5,-8],[-3,-8]],
      h: [17,16],
      thick: 1.6,
      color: '8c6558',
      ragged: 0.07,
      step: 1.4,
      holes: [
        { edge: 0, n: 2, bay: 5.6, sill: 4, w: 2, h: 4, head: 'round' },
        { edge: 0, n: 2, bay: 5.6, sill: 10.4, w: 1.8, h: 3.6, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-3,-8],[-3,3]],
      h: [14,15],
      thick: 1.6,
      color: '8c6558',
      ragged: 0.07,
      step: 1.4,
      holes: [
        { edge: 0, n: 2, bay: 5, sill: 2, w: 2, h: 3.4, head: 'round' },
        { edge: 0, n: 2, bay: 5, sill: 8.4, w: 1.8, h: 3.6, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-3,3],[-15.5,3]],
      h: [12,7],
      thick: 1.6,
      color: '8c6558',
      ragged: 0.16,
      step: 1.4,
      holes: [{"edge":0,"n":1,"bay":1,"sill":0,"w":2.6,"h":4.2,"head":"round"}]
    },
    { t: 'wall', path: [[-32.5,3],[-32.5,52]], h: [6,2], thick: 1.4, color: '78564c', ragged: 0.35, step: 1.4 },
    { t: 'wall', path: [[-11.5,3],[-11.5,52]], h: [7,2.6], thick: 1.4, color: '78564c', ragged: 0.3, step: 1.4 },
    { t: 'turned', at: [-27.6,9], layers: [[0,1.25],[0.45,1.2],[0.55,0.9],[2.6,0.9]], color: '8c6558', near: 1 },
    { t: 'turned', at: [-16.4,9], layers: [[0,1.25],[0.45,1.2],[0.55,0.9],[1.1,0.9]], color: '8c6558', near: 1 },
    { t: 'turned', at: [-27.6,14.6], layers: [[0,1.25],[0.45,1.2],[0.55,0.9],[1.1,0.9]], color: '8c6558', near: 1 },
    { t: 'turned', at: [-16.4,14.6], layers: [[0,1.25],[0.45,1.2],[0.55,0.9],[1.1,0.9]], color: '8c6558', near: 1 },
    { t: 'turned', at: [-27.6,20.2], layers: [[0,1.25],[0.45,1.2],[0.55,0.9],[1.1,0.9]], color: '8c6558', near: 1 },
    { t: 'turned', at: [-16.4,20.2], layers: [[0,1.25],[0.45,1.2],[0.55,0.9],[2.6,0.9]], color: '8c6558', near: 1 },
    {
      t: 'turned',
      at: [-27.6,25.799999999999997],
      layers: [[0,1.25],[0.45,1.2],[0.55,0.9],[2.6,0.9]],
      color: '8c6558',
      near: 1
    },
    {
      t: 'turned',
      at: [-16.4,25.799999999999997],
      layers: [[0,1.25],[0.45,1.2],[0.55,0.9],[1.1,0.9]],
      color: '8c6558',
      near: 1
    },
    { t: 'turned', at: [-27.6,31.4], layers: [[0,1.25],[0.45,1.2],[0.55,0.9],[1.1,0.9]], color: '8c6558', near: 1 },
    { t: 'turned', at: [-16.4,31.4], layers: [[0,1.25],[0.45,1.2],[0.55,0.9],[1.1,0.9]], color: '8c6558', near: 1 },
    { t: 'turned', at: [-27.6,37], layers: [[0,1.25],[0.45,1.2],[0.55,0.9],[1.1,0.9]], color: '8c6558', near: 1 },
    { t: 'turned', at: [-16.4,37], layers: [[0,1.25],[0.45,1.2],[0.55,0.9],[2.6,0.9]], color: '8c6558', near: 1 },
    {
      t: 'turned',
      at: [-27.6,42.599999999999994],
      layers: [[0,1.25],[0.45,1.2],[0.55,0.9],[2.6,0.9]],
      color: '8c6558',
      near: 1
    },
    {
      t: 'turned',
      at: [-16.4,42.599999999999994],
      layers: [[0,1.25],[0.45,1.2],[0.55,0.9],[1.1,0.9]],
      color: '8c6558',
      near: 1
    },
    {
      t: 'turned',
      at: [-27.6,48.199999999999996],
      layers: [[0,1.25],[0.45,1.2],[0.55,0.9],[1.1,0.9]],
      color: '8c6558',
      near: 1
    },
    {
      t: 'turned',
      at: [-16.4,48.199999999999996],
      layers: [[0,1.25],[0.45,1.2],[0.55,0.9],[1.1,0.9]],
      color: '8c6558',
      near: 1
    },
    {
      t: 'wall',
      path: [[-28.4,54],[-28.4,63]],
      h: [17,13],
      thick: 2.6,
      color: '8c6558',
      ragged: 0.1,
      step: 1.4,
      holes: [{"edge":0,"n":1,"bay":1,"sill":7,"w":1.6,"h":4,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-28.4,63],[-15.6,63]],
      h: [14,16],
      thick: 2.6,
      color: '8c6558',
      ragged: 0.15,
      step: 1.4,
      holes: [{"edge":0,"n":1,"bay":1,"sill":2,"w":3.6,"h":8,"head":"pointed"}]
    },
    { t: 'wall', path: [[-15.6,63],[-15.6,54]], h: [15,11], thick: 2.6, color: '8c6558', ragged: 0.2, step: 1.4 },
    {
      t: 'wall',
      path: [[5,5],[5,42]],
      h: [8.4,7],
      thick: 1.3,
      color: '8c6558',
      ragged: 0.12,
      step: 1.4,
      holes: [
        { edge: 0, n: 3, bay: 5.2, sill: 0, w: 3.4, h: 4.8, head: 'round', at: 10 },
        { edge: 0, n: 3, bay: 5, sill: 3.4, w: 1, h: 2, head: 'round', at: 28 }
      ]
    },
    {
      t: 'wall',
      path: [[5,5],[20,5]],
      h: [9,8],
      thick: 1.2,
      color: '8c6558',
      ragged: 0.18,
      step: 1.4,
      holes: [{"edge":0,"n":3,"bay":4.4,"sill":2.4,"w":1.6,"h":3.6,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[20,5],[20,18],[5,18]],
      h: [8.4,9,7],
      thick: 1.2,
      color: '8c6558',
      ragged: 0.2,
      step: 1.4,
      holes: [{"edge":0,"n":2,"bay":5,"sill":2.4,"w":1.6,"h":3.6,"head":"pointed"}]
    },
    { t: 'wall', path: [[18,18],[18,50],[5,50]], h: [3,2,2.4], thick: 1, color: '78564c', ragged: 0.4, step: 1.4 },
    {
      t: 'wall',
      path: [[-10.4,6],[3,6],[3,36],[-10.4,36]],
      h: 0.7,
      thick: 0.9,
      closed: true,
      color: '78564c',
      ragged: 0.3,
      near: 1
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
