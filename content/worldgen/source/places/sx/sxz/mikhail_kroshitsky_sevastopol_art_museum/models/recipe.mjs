// Mikhail Kroshitsky Sevastopol Art Museum: The Kroshitsky Art Museum in a former apartment house of 1899 on Nakhimov Avenue: a richly dressed cream front with big arched windows and a row of small gables along the top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mikhail_kroshitsky_sevastopol_art_museum',
  title: 'Mikhail Kroshitsky Sevastopol Art Museum',
  anchor: [33.52249178,44.61359077],
  heading: 36.87,
  description: 'The Kroshitsky Art Museum in a former apartment house of 1899 on Nakhimov Avenue: a richly dressed cream front with big arched windows and a row of small gables along the top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-2.73,14.34],[-2.18,-5.46],[17.8,-6.1],[17.79,-14.61],[-18.21,-14.43],[-18.26,14.56]]}],
  parts: []
};

const design = {
  front: 4,
  tone: { wall: 'e2dbc6', trim: 'f0ebdc', roof: '6e6a66', base: 'aaa598', glass: '45525c', door: '5a2f26' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 18.2,
      floors: [4.8,5,4.2,4.2],
      face: {
        style: 'classical',
        bay: 3.2,
        w: 1.5,
        h: 0.6,
        surround: 'flat',
        trim: 'f4f1e7',
        frame: '6a6660',
        rows: {
          "0": { w: 1.7, h: 0.56, sillAt: 0.22, head: 'round' },
          "1": { w: 1.75, h: 0.6, sillAt: 0.14, head: 'round', surround: 'arch' },
          "2": { style: 'classical', w: 1.35, h: 0.64, surround: 'pediment' },
          "3": { style: 'arched', w: 1.05, h: 0.6, head: 'round', surround: 'hood' }
        }
      },
      faces: { "5": { style: 'classical', bay: 3.4 } },
      base: { h: 1.1, out: 0.14 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, over: 0.3 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [13.75], h: 0.55, d: 0.45, edges: [4], color: 'f0ede3' },
    { t: 'bands', mass: 0, ys: [4.55], h: 0.35, d: 0.22, edges: [4], color: 'e6e2d6' },
    {
      t: 'front',
      mass: 0,
      edge: 4,
      u: 0.05555555555555555,
      w: 3,
      h: 3,
      shape: 'baroque',
      thick: 0.4,
      out: 0.14,
      finial: 'ball',
      finialH: 0.7
    },
    {
      t: 'front',
      mass: 0,
      edge: 4,
      u: 0.16666666666666666,
      w: 2.3,
      h: 1.9,
      shape: 'triangle',
      thick: 0.4,
      out: 0.14,
      finial: 'ball',
      finialH: 0.7
    },
    {
      t: 'front',
      mass: 0,
      edge: 4,
      u: 0.2777777777777778,
      w: 2.3,
      h: 1.9,
      shape: 'triangle',
      thick: 0.4,
      out: 0.14,
      finial: 'ball',
      finialH: 0.7
    },
    {
      t: 'front',
      mass: 0,
      edge: 4,
      u: 0.3888888888888889,
      w: 2.3,
      h: 1.9,
      shape: 'triangle',
      thick: 0.4,
      out: 0.14,
      finial: 'ball',
      finialH: 0.7
    },
    {
      t: 'front',
      mass: 0,
      edge: 4,
      u: 0.5,
      w: 3.1,
      h: 2.5,
      shape: 'arch',
      thick: 0.4,
      out: 0.14,
      finial: 'ball',
      finialH: 0.7
    },
    {
      t: 'front',
      mass: 0,
      edge: 4,
      u: 0.6111111111111112,
      w: 2.3,
      h: 1.9,
      shape: 'triangle',
      thick: 0.4,
      out: 0.14,
      finial: 'ball',
      finialH: 0.7
    },
    {
      t: 'front',
      mass: 0,
      edge: 4,
      u: 0.7222222222222222,
      w: 2.3,
      h: 1.9,
      shape: 'triangle',
      thick: 0.4,
      out: 0.14,
      finial: 'ball',
      finialH: 0.7
    },
    {
      t: 'front',
      mass: 0,
      edge: 4,
      u: 0.8333333333333334,
      w: 2.3,
      h: 1.9,
      shape: 'triangle',
      thick: 0.4,
      out: 0.14,
      finial: 'ball',
      finialH: 0.7
    },
    {
      t: 'front',
      mass: 0,
      edge: 4,
      u: 0.9444444444444444,
      w: 3,
      h: 3,
      shape: 'baroque',
      thick: 0.4,
      out: 0.14,
      finial: 'ball',
      finialH: 0.7
    },
    { t: 'box', at: [-18.42,18.2,-11.177777777777777], size: [0.5,1.7,0.45], slot: 'trim' },
    { t: 'box', at: [-18.42,18.2,-7.955555555555556], size: [0.5,1.7,0.45], slot: 'trim' },
    { t: 'box', at: [-18.42,18.2,-4.733333333333334], size: [0.5,1.7,0.45], slot: 'trim' },
    { t: 'box', at: [-18.42,18.2,-1.511111111111111], size: [0.5,1.7,0.45], slot: 'trim' },
    { t: 'box', at: [-18.42,18.2,1.7111111111111104], size: [0.5,1.7,0.45], slot: 'trim' },
    { t: 'box', at: [-18.42,18.2,4.933333333333332], size: [0.5,1.7,0.45], slot: 'trim' },
    { t: 'box', at: [-18.42,18.2,8.155555555555557], size: [0.5,1.7,0.45], slot: 'trim' },
    { t: 'box', at: [-18.42,18.2,11.377777777777778], size: [0.5,1.7,0.45], slot: 'trim' },
    {
      t: 'rods',
      near: 2,
      color: 'f0ebdc',
      lines: [
        [[-18.42,5.25,-11.417777777777777],[-18.42,8.1,-11.417777777777777],0.13],
        [[-18.42,5.25,-10.937777777777777],[-18.42,8.1,-10.937777777777777],0.13],
        [[-18.42,5.25,-8.195555555555556],[-18.42,8.1,-8.195555555555556],0.13],
        [[-18.42,5.25,-7.7155555555555555],[-18.42,8.1,-7.7155555555555555],0.13],
        [[-18.42,5.25,-4.9733333333333345],[-18.42,8.1,-4.9733333333333345],0.13],
        [[-18.42,5.25,-4.493333333333334],[-18.42,8.1,-4.493333333333334],0.13],
        [[-18.42,5.25,-1.751111111111111],[-18.42,8.1,-1.751111111111111],0.13],
        [[-18.42,5.25,-1.271111111111111],[-18.42,8.1,-1.271111111111111],0.13],
        [[-18.42,5.25,1.4711111111111104],[-18.42,8.1,1.4711111111111104],0.13],
        [[-18.42,5.25,1.9511111111111104],[-18.42,8.1,1.9511111111111104],0.13],
        [[-18.42,5.25,4.693333333333332],[-18.42,8.1,4.693333333333332],0.13],
        [[-18.42,5.25,5.173333333333332],[-18.42,8.1,5.173333333333332],0.13],
        [[-18.42,5.25,7.915555555555557],[-18.42,8.1,7.915555555555557],0.13],
        [[-18.42,5.25,8.395555555555557],[-18.42,8.1,8.395555555555557],0.13],
        [[-18.42,5.25,11.137777777777778],[-18.42,8.1,11.137777777777778],0.13],
        [[-18.42,5.25,11.617777777777778],[-18.42,8.1,11.617777777777778],0.13]
      ]
    },
    {
      t: 'boxes',
      near: 2,
      at: [[-18.42,8.1,-11.177777777777777,0.45,0.28,0.85,0],[-18.42,4.95,-11.177777777777777,0.45,0.3,0.85,0],[-18.42,8.1,-7.955555555555556,0.45,0.28,0.85,0],[-18.42,4.95,-7.955555555555556,0.45,0.3,0.85,0],[-18.42,8.1,-4.733333333333334,0.45,0.28,0.85,0],[-18.42,4.95,-4.733333333333334,0.45,0.3,0.85,0],[-18.42,8.1,-1.511111111111111,0.45,0.28,0.85,0],[-18.42,4.95,-1.511111111111111,0.45,0.3,0.85,0],[-18.42,8.1,1.7111111111111104,0.45,0.28,0.85,0],[-18.42,4.95,1.7111111111111104,0.45,0.3,0.85,0],[-18.42,8.1,4.933333333333332,0.45,0.28,0.85,0],[-18.42,4.95,4.933333333333332,0.45,0.3,0.85,0],[-18.42,8.1,8.155555555555557,0.45,0.28,0.85,0],[-18.42,4.95,8.155555555555557,0.45,0.3,0.85,0],[-18.42,8.1,11.377777777777778,0.45,0.28,0.85,0],[-18.42,4.95,11.377777777777778,0.45,0.3,0.85,0]],
      slot: 'trim'
    },
    { t: 'balcony', mass: 0, edge: 4, u: 0.5, y: 9.8, w: 3.6, depth: 1.1 },
    { t: 'balcony', mass: 0, edge: 4, u: 0.83, y: 4.8, w: 6, depth: 1 },
    { t: 'balcony', mass: 0, edge: 4, u: 0.17, y: 9.8, w: 3, depth: 0.8 },
    { t: 'door', mass: 0, edge: 4, u: 0.55, w: 1.7, h: 3.4, head: 'round', hood: 'pediment' }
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
