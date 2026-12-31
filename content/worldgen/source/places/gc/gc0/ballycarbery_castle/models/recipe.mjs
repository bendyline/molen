// Ballycarbery Castle: Ballycarbery Castle near Cahersiveen: the roofless shell of a tall tower house with jagged corner tops, open arched windows, thick ivy over much of the wall and a low ruined bawn wall in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ballycarbery_castle',
  title: 'Ballycarbery Castle',
  anchor: [-10.2587289,51.9488889],
  heading: 14,
  description: 'Ballycarbery Castle near Cahersiveen: the roofless shell of a tall tower house with jagged corner tops, open arched windows, thick ivy over much of the wall and a low ruined bawn wall in front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15.8,
    z: -10.8,
    step: 6,
    nx: 8,
    h: [-0.6,-0.4,-0.1,0.2,0.5,0.7,0.9,1.1,-0.6,-0.4,-0.1,0.2,0.4,0.7,0.9,1.1,-0.7,-0.5,-0.2,0.1,0.4,0.7,0.9,1.1,-0.8,-0.6,-0.3,0,0.3,0.6,0.9,1,-1,-0.7,-0.4,-0.1,0.2,0.5,0.9,1,-1,-0.7,-0.4,-0.1,0.2,0.5,0.7,0.9]
  }
};

const design = {
  tone: { wall: '89847a', trim: '55633a', base: '6a665c' },
  mat: { wall: 'stone_drywall', trim: 'stone_drywall', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-11,5],[-6,5],[-2,5],[4,5],[7,5],[11,5]],
      h: [17.5,16,12.2,12.6,16.6,15.4],
      thick: 1.6,
      color: '89847a',
      ragged: 0.07,
      step: 1.1,
      holes: [
        { edge: 2, at: 2.0999999999999996, w: 1.5, h: 3.2, sill: 7.6, head: 'round' },
        { edge: 3, at: 1.7999999999999998, w: 1.5, h: 2.6, sill: 8.6, head: 'round' },
        { edge: 0, at: 2, w: 0.5, h: 1.2, sill: 4, head: 'flat' },
        { edge: 0, at: 2.75, w: 0.5, h: 1.2, sill: 8, head: 'flat' },
        { edge: 0, at: 2.25, w: 0.6, h: 1.3, sill: 12, head: 'flat' },
        { edge: 2, at: 3, w: 1.8, h: 2, sill: 0, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-11,5],[-11,-6]],
      h: [17.5,15],
      thick: 1.6,
      color: '89847a',
      ragged: 0.07,
      step: 1.1,
      holes: [
        { edge: 0, at: 5.5, w: 0.6, h: 1.3, sill: 5, head: 'flat' },
        { edge: 0, at: 5.5, w: 0.8, h: 1.5, sill: 10, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[11,5],[11,-6]],
      h: [15.4,12],
      thick: 1.6,
      color: '89847a',
      ragged: 0.07,
      step: 1.1,
      holes: [
        { edge: 0, at: 4.95, w: 3.4, h: 3.4, sill: 0, head: 'round' },
        { edge: 0, at: 5.5, w: 1, h: 1.8, sill: 7, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-11,-6],[-4,-6],[2,-6],[11,-6]],
      h: [15,9,11,12],
      thick: 1.6,
      color: '89847a',
      ragged: 0.15,
      step: 1.1,
      holes: [
        { edge: 0, at: 3.5, w: 1.1, h: 2, sill: 6, head: 'round' },
        { edge: 2, at: 4.5, w: 1.1, h: 2, sill: 6, head: 'round' }
      ]
    },
    { t: 'box', at: [-10.6,14.5,4.6], size: [1.2,4.899999999999999,1.2], color: '89847a', deg: 0 },
    { t: 'box', at: [-8.4,14.5,4.8], size: [1.2,3.3000000000000007,1.2], color: '89847a', deg: 0 },
    { t: 'box', at: [-10.8,14.5,2.4], size: [1.2,3.6999999999999993,1.2], color: '89847a', deg: 0 },
    { t: 'box', at: [-11.4,18.599999999999998,5], size: [0.6,0.9,1.5], color: '89847a', deg: 0 },
    { t: 'box', at: [-10,19.099999999999998,5], size: [0.6,0.9,1.5], color: '89847a', deg: 0 },
    { t: 'box', at: [-8.8,17.3,5], size: [0.6,0.9,1.5], color: '89847a', deg: 0 },
    { t: 'box', at: [-7.4,16.3,5], size: [0.6,0.9,1.5], color: '89847a', deg: 0 },
    {
      t: 'ivy',
      path: [[-11.8,5.82],[11.8,5.82]],
      x: 8.4,
      w: 5.8,
      h: 15.6,
      thick: 0.55,
      over: true,
      color: '55633a',
      seed: 4
    },
    {
      t: 'ivy',
      path: [[-11.8,5.82],[11.8,5.82]],
      x: 19.5,
      w: 8.6,
      y: 4.4,
      h: 14.4,
      thick: 0.8,
      over: true,
      color: '55633a',
      seed: 7
    },
    {
      t: 'ivy',
      near: 1,
      path: [[-11.8,5.86],[11.8,5.86]],
      x: 20.4,
      w: 6.6,
      y: 2,
      h: 8,
      thick: 1,
      color: '616f44',
      seed: 2
    },
    { t: 'ivy', near: 1, path: [[-11.8,5.82],[11.8,5.82]], x: 2.6, w: 4.4, h: 5.6, color: '616f44', seed: 9 },
    { t: 'ivy', path: [[11.82,5.4],[11.82,-6]], x: 2.4, w: 5, h: 17, thick: 0.6, over: true, color: '55633a', seed: 5 },
    {
      t: 'wall',
      path: [[-2,6.6],[4,8.4],[12,8.6],[20,8]],
      h: [1.6,4.2,4.6,3.8],
      thick: 1.2,
      color: '7e7a70',
      ragged: 0.12,
      step: 1.1,
      holes: [{"edge":1,"at":2.800874863323958,"w":0.5,"h":1.2,"sill":1.2,"head":"flat"}]
    },
    { t: 'ivy', near: 1, path: [[4,9.02],[12,9.22]], x: 4, w: 7.4, y: 2.6, h: 2.4, thick: 0.4, color: '616f44', seed: 3 }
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
