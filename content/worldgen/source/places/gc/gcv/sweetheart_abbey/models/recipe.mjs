// Sweetheart Abbey: The roofless red sandstone church of Sweetheart Abbey: open nave arcades under a clerestory, a west gable with three tall lancets, a square crossing tower standing on great arches with gabled tops, and transepts and presbytery with large empty window openings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sweetheart_abbey',
  title: 'Sweetheart Abbey',
  anchor: [-3.61902553,54.98003978],
  heading: 75,
  description: 'The roofless red sandstone church of Sweetheart Abbey: open nave arcades under a clerestory, a west gable with three tall lancets, a square crossing tower standing on great arches with gabled tops, and transepts and presbytery with large empty window openings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '9a6553', base: '8a5a4a' },
  mat: { wall: 'stone_sandstone' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-22.352,-26.003],[-33.954,8.077]],
      y: 0,
      h: [9,9],
      thick: 1.3,
      ragged: 0.0001,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":6,"bay":5.8,"w":4.2,"h":7.6,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-22.352,-26.003],[-33.954,8.077]],
      y: 9,
      h: [4.6,4.6],
      thick: 1.3,
      ragged: 0.12,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":6,"bay":5.8,"w":2,"h":3,"sill":0.4,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-12.318,-22.587],[-23.919,11.493]],
      y: 0,
      h: [9,9],
      thick: 1.3,
      ragged: 0.0001,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":6,"bay":5.8,"w":4.2,"h":7.6,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-12.318,-22.587],[-23.919,11.493]],
      y: 9,
      h: [4.6,4.6],
      thick: 1.3,
      ragged: 0.12,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":6,"bay":5.8,"w":2,"h":3,"sill":0.4,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-34.999,8.355],[-23.26,12.351]],
      y: 0,
      h: [7,7],
      thick: 1.6,
      ragged: 0.0001,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":1,"bay":4,"w":2.4,"h":4.6,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-34.999,8.355],[-23.26,12.351]],
      y: 7,
      h: [8.6,8.6],
      thick: 1.6,
      ragged: 0.0001,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":3,"bay":2.6,"w":1.8,"h":7.4,"sill":0.6,"head":"pointed"}]
    },
    {
      t: 'sheet',
      color: '9a6553',
      faces: [
        [[-35.241,15.4,9.065],[-23.502,15.4,13.061],[-29.371,23,11.063]],
        [[-34.757,15.4,7.645],[-28.888,23,9.643],[-23.019,15.4,11.641]],
        [[-35.241,15.4,9.065],[-34.757,15.4,7.645],[-23.019,15.4,11.641],[-23.502,15.4,13.061]],
        [[-23.502,15.4,13.061],[-23.019,15.4,11.641],[-28.888,23,9.643],[-29.371,23,11.063]],
        [[-29.371,23,11.063],[-28.888,23,9.643],[-34.757,15.4,7.645],[-35.241,15.4,9.065]]
      ]
    },
    {
      t: 'wall',
      path: [[-26.749,-25.809],[-37.706,6.377]],
      y: 0,
      h: [1.4,1.4],
      thick: 0.9,
      ragged: 0.5,
      step: 1.2,
      color: '8a5a4a'
    },
    {
      t: 'wall',
      path: [[-8.952,-19.751],[-19.909,12.435]],
      y: 0,
      h: [1.4,1.4],
      thick: 0.9,
      ragged: 0.5,
      step: 1.2,
      color: '8a5a4a'
    },
    {
      t: 'wall',
      path: [[-18.789,-39.262],[-7.051,-35.266]],
      y: 0,
      h: [17,17],
      thick: 1.5,
      ragged: 0.0001,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":1,"bay":8,"w":8.4,"h":14.5,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-18.789,-39.262],[-7.051,-35.266]],
      y: 17,
      h: [9.5,9.5],
      thick: 1.5,
      ragged: 0.0001,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":2,"bay":4.2,"w":1.5,"h":4.5,"sill":2.5,"head":"pointed"}]
    },
    {
      t: 'sheet',
      color: '9a6553',
      faces: [
        [[-19.204,26.4,-38.664],[-7.087,26.4,-34.539],[-13.145,30.5,-36.601]],
        [[-18.753,26.4,-39.989],[-12.694,30.5,-37.927],[-6.636,26.4,-35.864]],
        [[-19.204,26.4,-38.664],[-18.753,26.4,-39.989],[-6.636,26.4,-35.864],[-7.087,26.4,-34.539]],
        [[-7.087,26.4,-34.539],[-6.636,26.4,-35.864],[-12.694,30.5,-37.927],[-13.145,30.5,-36.601]],
        [[-13.145,30.5,-36.601],[-12.694,30.5,-37.927],[-18.753,26.4,-39.989],[-19.204,26.4,-38.664]]
      ]
    },
    {
      t: 'wall',
      path: [[-22.849,-27.334],[-11.111,-23.338]],
      y: 0,
      h: [17,17],
      thick: 1.5,
      ragged: 0.0001,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":1,"bay":8,"w":8.4,"h":14.5,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-22.849,-27.334],[-11.111,-23.338]],
      y: 17,
      h: [9.5,9.5],
      thick: 1.5,
      ragged: 0.0001,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":2,"bay":4.2,"w":1.5,"h":4.5,"sill":2.5,"head":"pointed"}]
    },
    {
      t: 'sheet',
      color: '9a6553',
      faces: [
        [[-23.264,26.4,-26.736],[-11.147,26.4,-22.611],[-17.206,30.5,-24.673]],
        [[-22.813,26.4,-28.061],[-16.755,30.5,-25.999],[-10.696,26.4,-23.936]],
        [[-23.264,26.4,-26.736],[-22.813,26.4,-28.061],[-10.696,26.4,-23.936],[-11.147,26.4,-22.611]],
        [[-11.147,26.4,-22.611],[-10.696,26.4,-23.936],[-16.755,30.5,-25.999],[-17.206,30.5,-24.673]],
        [[-17.206,30.5,-24.673],[-16.755,30.5,-25.999],[-22.813,26.4,-28.061],[-23.264,26.4,-26.736]]
      ]
    },
    {
      t: 'wall',
      path: [[-18.447,-38.406],[-22.056,-27.803]],
      y: 0,
      h: [17,17],
      thick: 1.4,
      ragged: 0.0001,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":1,"bay":8,"w":7.6,"h":14.5,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-18.447,-38.406],[-22.056,-27.803]],
      y: 17,
      h: [9.5,9.5],
      thick: 1.4,
      ragged: 0.0001,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":2,"bay":4.2,"w":1.5,"h":4.5,"sill":2.5,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-7.844,-34.797],[-11.453,-24.194]],
      y: 0,
      h: [17,17],
      thick: 1.4,
      ragged: 0.0001,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":1,"bay":8,"w":7.6,"h":14.5,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-7.844,-34.797],[-11.453,-24.194]],
      y: 17,
      h: [9.5,9.5],
      thick: 1.4,
      ragged: 0.0001,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":2,"bay":4.2,"w":1.5,"h":4.5,"sill":2.5,"head":"pointed"}]
    },
    { t: 'box', at: [-18.884,0,-39.294], size: [1.9,28,1.9], color: '8a5a4a', deg: 18.8 },
    { t: 'box', at: [-6.956,0,-35.234], size: [1.9,28,1.9], color: '8a5a4a', deg: 18.8 },
    { t: 'box', at: [-22.944,0,-27.366], size: [1.9,28,1.9], color: '8a5a4a', deg: 18.8 },
    { t: 'box', at: [-11.016,0,-23.306], size: [1.9,28,1.9], color: '8a5a4a', deg: 18.8 },
    {
      t: 'wall',
      path: [[-27.772,-43.905],[-32.799,-29.137]],
      y: 0,
      h: [14.5,14.5],
      thick: 1.3,
      ragged: 0.14,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":1,"bay":8,"w":7,"h":10,"sill":3.6,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-23.712,-26.043],[-32.799,-29.137]],
      y: 0,
      h: [13.5,13.5],
      thick: 1.3,
      ragged: 0.12,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":2,"bay":4.4,"w":1.9,"h":5.5,"sill":5.5,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-18.684,-40.811],[-27.772,-43.905]],
      y: 0,
      h: [13,13],
      thick: 1.3,
      ragged: 0.15,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":2,"bay":4.4,"w":3.2,"h":7,"sill":0,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[2.899,-33.463],[-2.128,-18.695]],
      y: 0,
      h: [14.5,14.5],
      thick: 1.3,
      ragged: 0.04,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":1,"bay":8,"w":7,"h":10,"sill":3.6,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-11.216,-21.789],[-2.128,-18.695]],
      y: 0,
      h: [13.5,13.5],
      thick: 1.3,
      ragged: 0.12,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":2,"bay":4.4,"w":1.9,"h":5.5,"sill":5.5,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-6.188,-36.557],[2.899,-33.463]],
      y: 0,
      h: [13,13],
      thick: 1.3,
      ragged: 0.15,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":2,"bay":4.4,"w":3.2,"h":7,"sill":0,"head":"pointed"}]
    },
    {
      t: 'sheet',
      color: '9a6553',
      faces: [
        [[-32.231,14.4,-28.943],[-27.204,14.4,-43.711],[-29.718,20.5,-36.327]],
        [[-33.367,14.4,-29.33],[-30.854,20.5,-36.714],[-28.34,14.4,-44.098]],
        [[-32.231,14.4,-28.943],[-33.367,14.4,-29.33],[-28.34,14.4,-44.098],[-27.204,14.4,-43.711]],
        [[-27.204,14.4,-43.711],[-28.34,14.4,-44.098],[-30.854,20.5,-36.714],[-29.718,20.5,-36.327]],
        [[-29.718,20.5,-36.327],[-30.854,20.5,-36.714],[-33.367,14.4,-29.33],[-32.231,14.4,-28.943]]
      ]
    },
    {
      t: 'wall',
      path: [[-14.743,-48.976],[-17.901,-39.699]],
      y: 0,
      h: [12.5,12.5],
      thick: 1.3,
      ragged: 0.1,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":2,"bay":4.4,"w":2.2,"h":6.5,"sill":3.8,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-4.329,-45.431],[-7.488,-36.154]],
      y: 0,
      h: [12.5,12.5],
      thick: 1.3,
      ragged: 0.1,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":2,"bay":4.4,"w":2.2,"h":6.5,"sill":3.8,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-15.405,-49.202],[-3.667,-45.206]],
      y: 0,
      h: [15,15],
      thick: 1.5,
      ragged: 0.0001,
      step: 1.2,
      color: '9a6553',
      holes: [{"n":1,"bay":8,"w":7.6,"h":11,"sill":2.8,"head":"pointed"}]
    },
    {
      t: 'sheet',
      color: '9a6553',
      faces: [
        [[-15.631,14.9,-48.539],[-3.892,14.9,-44.543],[-9.762,20,-46.541]],
        [[-15.18,14.9,-49.864],[-9.31,20,-47.866],[-3.441,14.9,-45.868]],
        [[-15.631,14.9,-48.539],[-15.18,14.9,-49.864],[-3.441,14.9,-45.868],[-3.892,14.9,-44.543]],
        [[-3.892,14.9,-44.543],[-3.441,14.9,-45.868],[-9.31,20,-47.866],[-9.762,20,-46.541]],
        [[-9.762,20,-46.541],[-9.31,20,-47.866],[-15.18,14.9,-49.864],[-15.631,14.9,-48.539]]
      ]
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
