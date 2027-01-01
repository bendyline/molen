// Shrine of the Immaculate Conception: The Shrine of the Immaculate Conception in Atlanta: a red brick Gothic church on a grey stone base with a tall tower and a shorter one at its front corners, both ringed with pale pinnacles, a gabled front with a great pointed window, gabled side bays with a rose window and a steep grey roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shrine_of_the_immaculate_conception',
  title: 'Shrine of the Immaculate Conception',
  anchor: [-84.3895845,33.7503409],
  heading: 105,
  description: 'The Shrine of the Immaculate Conception in Atlanta: a red brick Gothic church on a grey stone base with a tall tower and a shorter one at its front corners, both ringed with pale pinnacles, a gabled front with a great pointed window, gabled side bays with a rose window and a steep grey roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '98503c', trim: 'c6bdac', roof: '5b5e64', base: '8a877f', glass: '2e2826', door: '4a3426', gold: 'c9a33c' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-6.118,3.211,17,37,18.7] },
      h: 11.6,
      floors: [6,5.6],
      face: { style: 'gothic', bay: 4.2, w: 1.6, h: 0.66, sillAt: 0.16, trim: 'c6bdac' },
      faces: { "0": 'blank' },
      base: { h: 2.4, out: 0.18, color: '8a877f' },
      cornice: 'corbel',
      corniceColor: 'c6bdac',
      roof: { type: 'gable', rise: 7, over: 0.35, verge: 'coped', dir: 108.7, gableColor: '98503c' }
    },
    {
      of: { rect: [-20.163,17.883,6.8,6.8,18.7] },
      h: 34,
      floors: [8,8,8,10],
      face: { style: 'lancet', bay: 2.4, w: 1.05, h: 0.58, trim: 'c6bdac' },
      courses: true,
      cornice: 'corbel',
      corniceColor: 'c6bdac',
      base: { h: 2.4, out: 0.2, color: '8a877f' },
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.8, h: 0.8 }, coping: 'c6bdac' }
    },
    {
      of: { rect: [-3.871,23.397,6.4,6.4,18.7] },
      h: 23,
      floors: [8,8,8],
      face: { style: 'lancet', bay: 2.4, w: 1.05, h: 0.58, trim: 'c6bdac' },
      courses: true,
      cornice: 'corbel',
      corniceColor: 'c6bdac',
      base: { h: 2.4, out: 0.2, color: '8a877f' },
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.8, h: 0.8 }, coping: 'c6bdac' }
    },
    {
      of: { rect: [-5.476,1.317,23,9,18.7] },
      h: 11,
      y: 0.02,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 3, h: 0.55, sillAt: 0.14, trim: 'c6bdac' },
      base: { h: 2.4, out: 0.18, color: '8a877f' },
      roof: { type: 'gable', rise: 5.6, over: 0.35, verge: 'coped', dir: 18.7, gableColor: '98503c' }
    },
    {
      of: { rect: [11.6,-20.6,21,11,24] },
      h: 7.4,
      floors: 2,
      face: { style: 'gothic', bay: 3.4, w: 1, h: 0.5, sillAt: 0.25, trim: 'c6bdac' },
      base: { h: 1.6, out: 0.12, color: '8a877f' },
      roof: { type: 'gable', rise: 4, over: 0.35, verge: 'coped', dir: 24, gableColor: '98503c' }
    }
  ],
  parts: [
    { t: 'box', at: [-22.074,34.5,14.016], size: [0.85,2.25,0.85], color: 'c6bdac', deg: 18.7, near: 1 },
    { t: 'turned', at: [-22.074,14.016], layers: [[36.75,0.625],[37.25,0.475],[39.5,0.02]], color: 'c6bdac', n: 4 },
    { t: 'box', at: [-24.03,34.5,19.794], size: [0.85,2.25,0.85], color: 'c6bdac', deg: 18.7, near: 1 },
    { t: 'turned', at: [-24.03,19.794], layers: [[36.75,0.625],[37.25,0.475],[39.5,0.02]], color: 'c6bdac', n: 4 },
    { t: 'box', at: [-16.296,34.5,15.971], size: [0.85,2.25,0.85], color: 'c6bdac', deg: 18.7, near: 1 },
    { t: 'turned', at: [-16.296,15.971], layers: [[36.75,0.625],[37.25,0.475],[39.5,0.02]], color: 'c6bdac', n: 4 },
    { t: 'box', at: [-18.252,34.5,21.749], size: [0.85,2.25,0.85], color: 'c6bdac', deg: 18.7, near: 1 },
    { t: 'turned', at: [-18.252,21.749], layers: [[36.75,0.625],[37.25,0.475],[39.5,0.02]], color: 'c6bdac', n: 4 },
    { t: 'box', at: [-5.657,23.5,19.784], size: [0.85,1.62,0.85], color: 'c6bdac', deg: 18.7, near: 1 },
    {
      t: 'turned',
      at: [-5.657,19.784],
      layers: [[25.12,0.625],[25.48,0.475],[27.1,0.02]],
      color: 'c6bdac',
      n: 4,
      near: 1
    },
    { t: 'box', at: [-7.484,23.5,25.183], size: [0.85,1.62,0.85], color: 'c6bdac', deg: 18.7, near: 1 },
    {
      t: 'turned',
      at: [-7.484,25.183],
      layers: [[25.12,0.625],[25.48,0.475],[27.1,0.02]],
      color: 'c6bdac',
      n: 4,
      near: 1
    },
    { t: 'box', at: [-0.258,23.5,21.611], size: [0.85,1.62,0.85], color: 'c6bdac', deg: 18.7, near: 1 },
    {
      t: 'turned',
      at: [-0.258,21.611],
      layers: [[25.12,0.625],[25.48,0.475],[27.1,0.02]],
      color: 'c6bdac',
      n: 4,
      near: 1
    },
    { t: 'box', at: [-2.085,23.5,27.01], size: [0.85,1.62,0.85], color: 'c6bdac', deg: 18.7, near: 1 },
    {
      t: 'turned',
      at: [-2.085,27.01],
      layers: [[25.12,0.625],[25.48,0.475],[27.1,0.02]],
      color: 'c6bdac',
      n: 4,
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c6bdac',
      faces: [
        [[-14.234,7.05,20.08],[-9.915,7.05,21.542],[-9.915,12.87,21.542],[-10.239,13.7364,21.432],[-11.103,14.2836,21.14],[-12.075,14.693999999999999,20.811],[-13.046,14.2836,20.482],[-13.91,13.7364,20.189],[-14.234,12.87,20.08]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '262c34',
      faces: [
        [[-14.08,7.2,20.185],[-10.102,7.2,21.531],[-10.102,12.825,21.531],[-10.4,13.623,21.43],[-11.196,14.126999999999999,21.161],[-12.091,14.504999999999999,20.858],[-12.986,14.126999999999999,20.555],[-13.781,13.623,20.286],[-14.08,12.825,20.185]]
      ],
      near: 1
    },
    { t: 'box', at: [-12.081,0,20.83], size: [3.8,5,0.16], color: 'c6bdac', deg: 18.7 },
    {
      t: 'sheet',
      slot: 'trim',
      color: '4a3426',
      faces: [
        [[-13.446,0,20.495],[-10.793,0,21.392],[-10.793,3.55,21.392],[-10.992,4.082,21.325],[-11.523,4.418,21.145],[-12.12,4.67,20.943],[-12.716,4.418,20.741],[-13.247,4.082,20.562],[-13.446,3.55,20.495]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c6bdac',
      faces: [
        [[-16.271,2.85,19.39],[-14.698,2.85,19.923],[-14.698,5.557499999999999,19.923],[-14.816,5.8729,19.883],[-15.131,6.072099999999999,19.776],[-15.485,6.221499999999999,19.657],[-15.838,6.072099999999999,19.537],[-16.153,5.8729,19.43],[-16.271,5.557499999999999,19.39]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '262c34',
      faces: [
        [[-16.116,3,19.496],[-14.885,3,19.912],[-14.885,5.5125,19.912],[-14.977,5.7595,19.881],[-15.224,5.9155,19.798],[-15.501,6.032500000000001,19.704],[-15.778,5.9155,19.61],[-16.024,5.7595,19.527],[-16.116,5.5125,19.496]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c6bdac',
      faces: [
        [[-9.451,2.85,21.699],[-7.879,2.85,22.231],[-7.879,5.557499999999999,22.231],[-7.996,5.8729,22.191],[-8.311,6.072099999999999,22.085],[-8.665,6.221499999999999,21.965],[-9.018,6.072099999999999,21.845],[-9.333,5.8729,21.739],[-9.451,5.557499999999999,21.699]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '262c34',
      faces: [
        [[-9.296,3,21.804],[-8.065,3,22.221],[-8.065,5.5125,22.221],[-8.157,5.7595,22.189],[-8.404,5.9155,22.106],[-8.681,6.032500000000001,22.012],[-8.958,5.9155,21.919],[-9.204,5.7595,21.835],[-9.296,5.5125,21.804]]
      ],
      near: 1
    },
    { t: 'box', at: [-12.017,18.4,20.64], size: [0.765,1.35,0.765], color: 'c6bdac', deg: 18.7, near: 1 },
    {
      t: 'turned',
      at: [-12.017,20.64],
      layers: [[19.75,0.5625],[20.049999999999997,0.4275],[21.4,0.02]],
      color: 'c6bdac',
      n: 4,
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c6bdac',
      faces: [
        [[-17.038,12.2,-0.801],[-16.965,13.049999999999999,-1.017],[-16.765,13.672243186433544,-1.607],[-16.493,13.899999999999999,-2.412],[-16.22,13.672243186433544,-3.217],[-16.021,13.049999999999999,-3.806],[-15.948,12.2,-4.022],[-16.021,11.35,-3.806],[-16.22,10.727756813566454,-3.217],[-16.493,10.5,-2.412],[-16.765,10.727756813566454,-1.607],[-16.965,11.349999999999998,-1.017]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '262c34',
      faces: [
        [[-16.966,12.2,-1.2],[-16.911,12.85,-1.364],[-16.758,13.325833024919769,-1.815],[-16.55,13.5,-2.431],[-16.341,13.32583302491977,-3.047],[-16.189,12.85,-3.497],[-16.133,12.2,-3.662],[-16.189,11.549999999999999,-3.497],[-16.341,11.07416697508023,-3.047],[-16.55,10.899999999999999,-2.431],[-16.758,11.07416697508023,-1.815],[-16.911,11.549999999999999,-1.364]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c6bdac',
      faces: [
        [[6.085,12.2,3.435],[6.012,13.049999999999999,3.651],[5.812,13.672243186433544,4.241],[5.54,13.899999999999999,5.046],[5.267,13.672243186433544,5.851],[5.068,13.049999999999999,6.44],[4.995,12.2,6.656],[5.068,11.35,6.44],[5.267,10.727756813566454,5.851],[5.54,10.5,5.046],[5.812,10.727756813566454,4.241],[6.012,11.349999999999998,3.651]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '262c34',
      faces: [
        [[6.013,12.2,3.834],[5.958,12.85,3.998],[5.805,13.325833024919769,4.449],[5.597,13.5,5.065],[5.388,13.32583302491977,5.681],[5.236,12.85,6.131],[5.18,12.2,6.296],[5.236,11.549999999999999,6.131],[5.388,11.07416697508023,5.681],[5.597,10.899999999999999,5.065],[5.805,11.07416697508023,4.449],[5.958,11.549999999999999,3.998]]
      ],
      near: 1
    },
    { t: 'box', at: [-8.682,0,-16.66], size: [0.8,11,0.8], color: '98503c', deg: 18.7 },
    { t: 'box', at: [-8.682,11,-16.66], size: [0.612,1.26,0.612], color: 'c6bdac', deg: 18.7, near: 1 },
    {
      t: 'turned',
      at: [-8.682,-16.66],
      layers: [[12.26,0.44999999999999996],[12.54,0.34199999999999997],[13.8,0.02]],
      color: 'c6bdac',
      n: 4,
      near: 1
    },
    { t: 'box', at: [7.989,0,-11.017], size: [0.8,11,0.8], color: '98503c', deg: 18.7 },
    { t: 'box', at: [7.989,11,-11.017], size: [0.612,1.26,0.612], color: 'c6bdac', deg: 18.7, near: 1 },
    {
      t: 'turned',
      at: [7.989,-11.017],
      layers: [[12.26,0.44999999999999996],[12.54,0.34199999999999997],[13.8,0.02]],
      color: 'c6bdac',
      n: 4,
      near: 1
    },
    { t: 'box', at: [-10.606,0,-10.977], size: [0.8,11,0.8], color: '98503c', deg: 18.7 },
    { t: 'box', at: [-10.606,11,-10.977], size: [0.612,1.26,0.612], color: 'c6bdac', deg: 18.7, near: 1 },
    {
      t: 'turned',
      at: [-10.606,-10.977],
      layers: [[12.26,0.44999999999999996],[12.54,0.34199999999999997],[13.8,0.02]],
      color: 'c6bdac',
      n: 4,
      near: 1
    },
    { t: 'box', at: [6.065,0,-5.334], size: [0.8,11,0.8], color: '98503c', deg: 18.7 },
    { t: 'box', at: [6.065,11,-5.334], size: [0.612,1.26,0.612], color: 'c6bdac', deg: 18.7, near: 1 },
    {
      t: 'turned',
      at: [6.065,-5.334],
      layers: [[12.26,0.44999999999999996],[12.54,0.34199999999999997],[13.8,0.02]],
      color: 'c6bdac',
      n: 4,
      near: 1
    },
    { t: 'box', at: [-12.209,0,-6.241], size: [0.8,11,0.8], color: '98503c', deg: 18.7 },
    { t: 'box', at: [-12.209,11,-6.241], size: [0.612,1.26,0.612], color: 'c6bdac', deg: 18.7, near: 1 },
    {
      t: 'turned',
      at: [-12.209,-6.241],
      layers: [[12.26,0.44999999999999996],[12.54,0.34199999999999997],[13.8,0.02]],
      color: 'c6bdac',
      n: 4,
      near: 1
    },
    { t: 'box', at: [4.462,0,-0.598], size: [0.8,11,0.8], color: '98503c', deg: 18.7 },
    { t: 'box', at: [4.462,11,-0.598], size: [0.612,1.26,0.612], color: 'c6bdac', deg: 18.7, near: 1 },
    {
      t: 'turned',
      at: [4.462,-0.598],
      layers: [[12.26,0.44999999999999996],[12.54,0.34199999999999997],[13.8,0.02]],
      color: 'c6bdac',
      n: 4,
      near: 1
    },
    { t: 'box', at: [-15.415,0,3.231], size: [0.8,11,0.8], color: '98503c', deg: 18.7 },
    { t: 'box', at: [-15.415,11,3.231], size: [0.612,1.26,0.612], color: 'c6bdac', deg: 18.7, near: 1 },
    {
      t: 'turned',
      at: [-15.415,3.231],
      layers: [[12.26,0.44999999999999996],[12.54,0.34199999999999997],[13.8,0.02]],
      color: 'c6bdac',
      n: 4,
      near: 1
    },
    { t: 'box', at: [1.256,0,8.874], size: [0.8,11,0.8], color: '98503c', deg: 18.7 },
    { t: 'box', at: [1.256,11,8.874], size: [0.612,1.26,0.612], color: 'c6bdac', deg: 18.7, near: 1 },
    {
      t: 'turned',
      at: [1.256,8.874],
      layers: [[12.26,0.44999999999999996],[12.54,0.34199999999999997],[13.8,0.02]],
      color: 'c6bdac',
      n: 4,
      near: 1
    },
    { t: 'box', at: [-17.018,0,7.967], size: [0.8,11,0.8], color: '98503c', deg: 18.7 },
    { t: 'box', at: [-17.018,11,7.967], size: [0.612,1.26,0.612], color: 'c6bdac', deg: 18.7, near: 1 },
    {
      t: 'turned',
      at: [-17.018,7.967],
      layers: [[12.26,0.44999999999999996],[12.54,0.34199999999999997],[13.8,0.02]],
      color: 'c6bdac',
      n: 4,
      near: 1
    },
    { t: 'box', at: [-0.347,0,13.61], size: [0.8,11,0.8], color: '98503c', deg: 18.7 },
    { t: 'box', at: [-0.347,11,13.61], size: [0.612,1.26,0.612], color: 'c6bdac', deg: 18.7, near: 1 },
    {
      t: 'turned',
      at: [-0.347,13.61],
      layers: [[12.26,0.44999999999999996],[12.54,0.34199999999999997],[13.8,0.02]],
      color: 'c6bdac',
      n: 4,
      near: 1
    },
    { t: 'box', at: [-18.621,0,12.703], size: [0.8,11,0.8], color: '98503c', deg: 18.7 },
    { t: 'box', at: [-18.621,11,12.703], size: [0.612,1.26,0.612], color: 'c6bdac', deg: 18.7, near: 1 },
    {
      t: 'turned',
      at: [-18.621,12.703],
      layers: [[12.26,0.44999999999999996],[12.54,0.34199999999999997],[13.8,0.02]],
      color: 'c6bdac',
      n: 4,
      near: 1
    },
    { t: 'box', at: [-1.95,0,18.346], size: [0.8,11,0.8], color: '98503c', deg: 18.7 },
    { t: 'box', at: [-1.95,11,18.346], size: [0.612,1.26,0.612], color: 'c6bdac', deg: 18.7, near: 1 },
    {
      t: 'turned',
      at: [-1.95,18.346],
      layers: [[12.26,0.44999999999999996],[12.54,0.34199999999999997],[13.8,0.02]],
      color: 'c6bdac',
      n: 4,
      near: 1
    },
    { t: 'steps', mass: 0, edge: 0, w: 6, h: 0.6, n: 3, out: 0.4, color: '8a877f' }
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
