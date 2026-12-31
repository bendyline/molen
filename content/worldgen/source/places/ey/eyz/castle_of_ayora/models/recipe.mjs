// Castle of Ayora: Castle of Ayora: a broad square ochre tower-keep with a broken parapet on the crest of a rock ridge, ruined curtain walls running along the crest and a stump of a round tower at the far end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_ayora',
  title: 'Castle of Ayora',
  anchor: [-1.05520147,39.05822512],
  heading: -3,
  description: 'Castle of Ayora: a broad square ochre tower-keep with a broken parapet on the crest of a rock ridge, ruined curtain walls running along the crest and a stump of a round tower at the far end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -59.3,
    z: -14.9,
    step: 6,
    nx: 18,
    h: [-4.6,-4,-3.3,-2.7,-1.9,-1.2,-0.9,-0.6,-0.4,-0.3,-0.1,-0.1,0,-0.1,-0.3,-0.5,-1.1,-1.6,-4.6,-4,-3.4,-2.7,-2,-1.2,-0.9,-0.6,-0.3,-0.2,0,0.1,0.2,0.2,-0.1,-0.3,-1,-1.6,-4.8,-4.2,-3.5,-2.8,-2.1,-1.3,-0.9,-0.5,-0.3,-0.1,0.1,0.3,0.5,0.4,0.1,-0.2,-0.9,-1.6,-5.2,-4.5,-3.8,-3.1,-2.4,-1.7,-1.3,-0.8,-0.5,-0.3,-0.1,0,0.2,0.1,-0.2,-0.5,-1.2,-2,-5.6,-4.8,-4.1,-3.4,-2.7,-2,-1.6,-1.1,-0.8,-0.6,-0.4,-0.3,-0.1,-0.3,-0.6,-1,-1.7,-2.5,-6.1,-5.4,-4.6,-3.9,-3.2,-2.5,-2.1,-1.6,-1.3,-1,-0.8,-0.7,-0.6,-0.8,-1.1,-1.5,-2.3,-3.1]
  }
};

const design = {
  tone: { wall: 'a98f68', base: '8a7658' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-31,-10],[-14,-8],[-15.4,4],[-32.4,2]],
      h: 13,
      thick: 1.7,
      ragged: 0.1,
      step: 2.2,
      color: 'a98f68',
      holes: [
        { edge: 2, n: 2, bay: 8.258621384311844, sill: 7, w: 0.9, h: 1.3, head: 'flat' },
        { edge: 0, n: 2, bay: 8.258621384311844, sill: 5.5, w: 0.6, h: 1, head: 'flat' },
        { edge: 1, n: 1, bay: 11.481390648431164, sill: 5.5, w: 0.6, h: 1, head: 'flat' }
      ],
      closed: true
    },
    {
      t: 'box',
      at: [-19.798972590648432,8.25,3.4824738128648907],
      size: [1.4,0.36,1.88],
      color: 'c4ad84',
      deg: -173.29,
      near: 2
    },
    {
      t: 'box',
      at: [-19.798972590648432,6.82,3.4824738128648907],
      size: [1.2,0.23,1.8599999999999999],
      color: 'c4ad84',
      deg: -173.29,
      near: 2
    },
    {
      t: 'box',
      at: [-28.00102740935157,8.25,2.5175261871351093],
      size: [1.4,0.36,1.88],
      color: 'c4ad84',
      deg: -173.29,
      near: 2
    },
    {
      t: 'box',
      at: [-28.00102740935157,6.82,2.5175261871351093],
      size: [1.2,0.23,1.8599999999999999],
      color: 'c4ad84',
      deg: -173.29,
      near: 2
    },
    {
      t: 'box',
      at: [-26.601027409351566,6.45,-9.48247381286489],
      size: [1.1,0.36,1.88],
      color: 'c4ad84',
      deg: 6.71,
      near: 2
    },
    {
      t: 'box',
      at: [-26.601027409351566,5.32,-9.48247381286489],
      size: [0.8999999999999999,0.23,1.8599999999999999],
      color: 'c4ad84',
      deg: 6.71,
      near: 2
    },
    {
      t: 'box',
      at: [-18.398972590648434,6.45,-8.51752618713511],
      size: [1.1,0.36,1.88],
      color: 'c4ad84',
      deg: 6.71,
      near: 2
    },
    {
      t: 'box',
      at: [-18.398972590648434,5.32,-8.51752618713511],
      size: [0.8999999999999999,0.23,1.8599999999999999],
      color: 'c4ad84',
      deg: 6.71,
      near: 2
    },
    { t: 'box', at: [-14.7,6.45,-2], size: [1.1,0.36,1.88], color: 'c4ad84', deg: 96.65, near: 2 },
    {
      t: 'box',
      at: [-14.7,5.32,-2],
      size: [0.8999999999999999,0.23,1.8599999999999999],
      color: 'c4ad84',
      deg: 96.65,
      near: 2
    },
    {
      t: 'wall',
      path: [[-14,-7],[2,-6],[14,-2],[27,-1]],
      h: [7.5,6,8,5],
      thick: 1.4,
      ragged: 0.25,
      step: 1.8,
      color: '9b8462'
    },
    {
      t: 'wall',
      path: [[-32,1],[-44,0],[-55,-5]],
      h: [6,7,4],
      thick: 1.4,
      ragged: 0.3,
      step: 1.8,
      color: '9b8462',
      holes: [{"edge":0,"at":6,"w":2.4,"h":2.4,"sill":0.5,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[33.6,-1],[32.91,1.12],[31.11,2.42],[28.89,2.42],[27.09,1.12],[26.4,-1],[27.09,-3.12],[28.89,-4.42],[31.11,-4.42],[32.91,-3.12]],
      h: 10,
      thick: 1,
      ragged: 0.2,
      step: 1.8,
      closed: true,
      color: 'a98f68'
    },
    { t: 'wall', path: [[-14,4],[-2,6],[6,4]], h: [4,5,2], thick: 1.1, ragged: 0.35, step: 1.8, color: '9b8462' }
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
