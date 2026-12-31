// Flint Castle: Flint Castle: ruins of buff sandstone beside the Dee estuary, a massive round great tower standing apart at one corner, broken round towers at the other corners and low stretches of curtain wall round an empty ward.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'flint_castle',
  title: 'Flint Castle',
  anchor: [-3.12993,53.2517],
  heading: -27,
  description: 'Flint Castle: ruins of buff sandstone beside the Dee estuary, a massive round great tower standing apart at one corner, broken round towers at the other corners and low stretches of curtain wall round an empty ward.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -43.2,
    z: -54,
    step: 6,
    nx: 17,
    h: [-0.2,-0.2,-0.3,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-1,-1.1,-1.2,-1.4,-1.6,-1.8,-2,-0.1,-0.2,-0.2,-0.2,-0.3,-0.4,-0.5,-0.5,-0.7,-0.8,-1,-1.1,-1.2,-1.4,-1.6,-1.9,-2.1,-0.1,-0.1,-0.1,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.9,-1.1,-1.2,-1.4,-1.6,-1.9,-2.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,-0.9,-1.1,-1.2,-1.4,-1.7,-1.9,-2.2,-0.1,-0.1,0,0,-0.1,-0.1,-0.2,-0.3,-0.4,-0.6,-0.8,-1,-1.2,-1.5,-1.7,-2,-2.2,0,0,0,0,0,0,-0.1,-0.2,-0.3,-0.5,-0.7,-1,-1.3,-1.5,-1.8,-2,-2.3,0,0.1,0.1,0.1,0.1,0,0,-0.1,-0.3,-0.4,-0.7,-1,-1.3,-1.5,-1.8,-2,-2.3,0.1,0.2,0.2,0.2,0.2,0.1,0.1,-0.1,-0.2,-0.4,-0.7,-1,-1.3,-1.5,-1.8,-2.1,-2.3,0.1,0.2,0.3,0.3,0.2,0.2,0.1,0,-0.2,-0.4,-0.7,-0.9,-1.2,-1.5,-1.8,-2,-2.3,0.2,0.2,0.3,0.3,0.3,0.3,0.2,0,-0.2,-0.4,-0.6,-1,-1.3,-1.5,-1.8,-2,-2.2,0.2,0.3,0.3,0.4,0.4,0.3,0.2,0.1,-0.1,-0.4,-0.7,-1,-1.3,-1.5,-1.8,-1.9,-2.1,0.2,0.2,0.3,0.3,0.4,0.4,0.3,0.1,-0.1,-0.4,-0.7,-1,-1.3,-1.6,-1.8,-1.9,-2.1,0.2,0.2,0.3,0.3,0.4,0.3,0.2,0.1,-0.1,-0.4,-0.7,-0.9,-1.2,-1.5,-1.7,-1.9,-2.1,0.1,0.2,0.3,0.3,0.3,0.3,0.2,0,-0.1,-0.4,-0.6,-0.9,-1.2,-1.4,-1.6,-1.8,-2.1,0.1,0.2,0.2,0.3,0.3,0.2,0.1,0,-0.2,-0.5,-0.7,-0.9,-1.2,-1.4,-1.6,-1.8,-2,0.1,0.1,0.1,0.2,0.2,0.2,0,-0.1,-0.3,-0.6,-0.8,-1,-1.2,-1.4,-1.6,-1.8,-2,0,0,0.1,0.1,0.1,0,-0.1,-0.2,-0.4,-0.6,-0.9,-1.1,-1.2,-1.4,-1.6,-1.8,-2,-0.1,0,0,0,0,-0.1,-0.2,-0.3,-0.4,-0.7,-0.9,-1.1,-1.3,-1.5,-1.7,-1.9,-2.1,-0.1,-0.1,-0.2,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.8,-1,-1.2,-1.4,-1.6,-1.8,-1.9,-2.1,-0.2,-0.2,-0.3,-0.3,-0.3,-0.4,-0.5,-0.6,-0.7,-0.9,-1.1,-1.3,-1.4,-1.6,-1.8,-2,-2.2]
  }
};

const design = {
  tone: { wall: 'ab9878', base: '8a7a62' },
  mat: { wall: 'stone_sandstone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[5.9,40.5],[4.87,45.01],[1.98,48.63],[-2.19,50.64],[-6.81,50.64],[-10.98,48.63],[-13.87,45.01],[-14.9,40.5],[-13.87,35.99],[-10.98,32.37],[-6.81,30.36],[-2.19,30.36],[1.98,32.37],[4.87,35.99]],
      h: [10,10.5,10.6,10.4,10,9.6,10.2,10.5,10.5,10,8.8,9.4,10.2,10],
      thick: 2.2,
      ragged: 0.08,
      step: 1.4,
      closed: true,
      color: 'ab9878',
      holes: [
        { edge: 2, w: 1.6, h: 2, sill: 6.6 },
        { edge: 10, w: 1.2, h: 3, sill: 0.1, head: 'pointed' },
        { edge: 6, w: 0.5, h: 1.4, sill: 3 }
      ]
    },
    {
      t: 'wall',
      path: [[0.5,40.5],[0,42.67],[-1.38,44.41],[-3.39,45.37],[-5.61,45.37],[-7.62,44.41],[-9,42.67],[-9.5,40.5],[-9,38.33],[-7.62,36.59],[-5.61,35.63],[-3.39,35.63],[-1.38,36.59],[0,38.33]],
      h: [8,8.5,9,8,7.4,8,8.6,8,7,8,8,8.4,9,8],
      thick: 1.4,
      ragged: 0.08,
      step: 1.4,
      closed: true,
      color: 'ab9878',
      holes: [{"edge":9,"w":1.4,"h":2.6,"sill":0.1,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-25,-8.4],[-25.65,-5.54],[-27.48,-3.24],[-30.13,-1.97],[-33.07,-1.97],[-35.72,-3.24],[-37.55,-5.54],[-38.2,-8.4],[-37.55,-11.26],[-35.72,-13.56],[-33.07,-14.83],[-30.13,-14.83],[-27.48,-13.56],[-25.65,-11.26]],
      h: [13,14.5,15.5,12,10,9,8,7,9,11,12,13,12,12.5],
      thick: 1.8,
      ragged: 0.08,
      step: 1.4,
      closed: true,
      color: 'ab9878',
      holes: [
        { edge: 1, w: 1.2, h: 1.8, sill: 8 },
        { edge: 2, w: 1.3, h: 2.4, sill: 1.4, head: 'pointed' },
        { edge: 12, w: 0.9, h: 1.4, sill: 7 },
        { edge: 0, w: 0.8, h: 1.2, sill: 4 }
      ]
    },
    {
      t: 'wall',
      path: [[45.9,-1],[45.35,1.43],[43.79,3.38],[41.55,4.46],[39.05,4.46],[36.81,3.38],[35.25,1.43],[34.7,-1],[35.25,-3.43],[36.81,-5.38],[39.05,-6.46],[41.55,-6.46],[43.79,-5.38],[45.35,-3.43]],
      h: [9,8,6,5,7,8.5,9.5,9,7.5,5,4,6,8,9],
      thick: 1.6,
      ragged: 0.08,
      step: 1.4,
      closed: true,
      color: 'ab9878',
      holes: [{"edge":2,"w":1,"h":1.6,"sill":2},{"edge":6,"w":1,"h":1.5,"sill":4.5}]
    },
    {
      t: 'wall',
      path: [[6.8,-44.3],[6.3,-42.13],[4.92,-40.39],[2.91,-39.43],[0.69,-39.43],[-1.32,-40.39],[-2.7,-42.13],[-3.2,-44.3],[-2.7,-46.47],[-1.32,-48.21],[0.69,-49.17],[2.91,-49.17],[4.92,-48.21],[6.3,-46.47]],
      h: [6,7,7.5,5,3,3,4,6,7,7,5,4,5,6],
      thick: 1.5,
      ragged: 0.08,
      step: 1.4,
      closed: true,
      color: 'ab9878',
      holes: [{"edge":1,"w":1,"h":1.5,"sill":2.4}]
    },
    { t: 'wall', path: [[-27,-2],[-8,20.8]], h: [5.5,3.5], thick: 1.9, ragged: 0.35, step: 1.8, color: '9d8a6e' },
    {
      t: 'wall',
      path: [[-8,20.8],[-1,21.2],[4,23],[9.6,27.5]],
      h: [3.4,2.6,2.4,3],
      thick: 2.6,
      ragged: 0.3,
      step: 1.8,
      color: '9d8a6e'
    },
    { t: 'wall', path: [[9.6,27.5],[23,15],[35,3]], h: [3,5.5,4], thick: 1.9, ragged: 0.35, step: 1.8, color: '9d8a6e' },
    {
      t: 'wall',
      path: [[-25.7,-15.6],[-11.1,-27.2],[1.5,-39]],
      h: [4.5,2,3.5],
      thick: 1.2,
      ragged: 0.4,
      step: 1.8,
      color: '9d8a6e'
    },
    {
      t: 'wall',
      path: [[5.4,-41],[16,-27],[35.8,-5.5]],
      h: [4,5.5,3],
      thick: 1.3,
      ragged: 0.4,
      step: 1.8,
      color: '9d8a6e'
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
