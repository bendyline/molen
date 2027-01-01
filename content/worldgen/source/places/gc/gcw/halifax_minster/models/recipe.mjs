// Halifax Minster: Halifax Minster: a long low Perpendicular church of dark gritstone with flat-headed clerestory windows, a great traceried east window, rows of pinnacles and a tall square west tower with clock and corner pinnacles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'halifax_minster',
  title: 'Halifax Minster',
  anchor: [-1.85380534,53.72321936],
  heading: 83.99099404,
  description: 'Halifax Minster: a long low Perpendicular church of dark gritstone with flat-headed clerestory windows, a great traceried east window, rows of pinnacles and a tall square west tower with clock and corner pinnacles.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18.9,
    z: -35.2,
    step: 6,
    nx: 8,
    h: [-2.3,-2.3,-2.3,-2.5,-2.6,-2.6,-2.6,-2.5,-1.9,-1.9,-1.9,-2,-2.1,-2.1,-2.1,-2,-1.4,-1.5,-1.5,-1.6,-1.6,-1.6,-1.6,-1.5,-1,-1.1,-1.1,-1.2,-1.2,-1.2,-1.1,-1,-0.6,-0.7,-0.7,-0.8,-0.7,-0.7,-0.6,-0.5,-0.2,-0.3,-0.3,-0.4,-0.3,-0.3,-0.2,-0.1,0.2,0.1,0.1,0.1,0.1,0.1,0.1,0.2,0.6,0.5,0.5,0.5,0.4,0.4,0.5,0.5,0.9,0.9,0.9,0.9,0.8,0.8,0.8,0.9,1.3,1.3,1.3,1.3,1.2,1.2,1.2,1.2,1.7,1.7,1.7,1.7,1.6,1.5,1.5,1.5,2.1,2.2,2.1,2,1.9,1.9,1.9,1.9,2.6,2.6,2.5,2.4,2.3,2.3,2.3,2.3]
  }
};

const design = {
  front: 0,
  tone: { wall: '776750', roof: '6a7076', trim: '93836a', base: '595044', glass: '232a30', door: '3f342a' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam' },
  masses: [
    {
      y: 0,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [0.46,-4.95,11.6,51.1,0.7] },
      h: 13.5,
      roof: { type: 'gable', pitch: 24, dir: 90.7, over: 0.25, verge: 'coped' },
      face: {
        style: 'gothic',
        bay: 4,
        w: 2.4,
        h: 0.2,
        sillAt: 0.72,
        lights: [4,1],
        head: 'flat',
        trim: '93836a',
        frame: '40392f'
      }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-7.59,-4.998,4.5,50.6,0.7] },
      h: 7.6,
      roof: { type: 'shed', down: 180.7, pitch: 16, over: 0.15 },
      face: { style: 'gothic', bay: 4.9, w: 3.2, h: 0.6, sillAt: 0.22, lights: [4,2], trim: '93836a', frame: '40392f' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [8.557,-4.601,4.6,51,0.7] },
      h: 7.6,
      roof: { type: 'shed', down: 0.7, pitch: 16, over: 0.15 },
      face: { style: 'gothic', bay: 4.9, w: 3.2, h: 0.6, sillAt: 0.22, lights: [4,2], trim: '93836a', frame: '40392f' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-12.131,-9.854,5.3,12.6,0.7] },
      h: 7,
      roof: { type: 'gable', pitch: 30, dir: 0.7, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 4.9, w: 3.2, h: 0.6, sillAt: 0.22, lights: [4,2], trim: '93836a', frame: '40392f' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [12.919,2.653,5.5,11.4,0.7] },
      h: 6.2,
      roof: { type: 'gable', pitch: 40, dir: 0.7, over: 0.25, verge: 'coped' },
      face: 'blank'
    }
  ],
  parts: [
    { t: 'door', mass: 4, edge: 1, w: 2.4, h: 3.8, head: 'pointed', surround: 'arch', hood: true },
    { t: 'window', mass: 3, edge: 3, y: 1.6, w: 4, h: 4.4, head: 'pointed', lights: [4,2], trim: '93836a' },
    { t: 'window', mass: 0, edge: 2, y: 3.5, w: 8.4, h: 9.8, head: 'pointed', lights: [7,3], trim: '93836a', rows: 3 },
    { t: 'window', mass: 1, edge: 2, y: 1.8, w: 3, h: 5, head: 'pointed', lights: [3,2], trim: '93836a' },
    { t: 'window', mass: 2, edge: 2, y: 1.8, w: 3, h: 5, head: 'pointed', lights: [3,2], trim: '93836a' },
    { t: 'window', mass: 1, edge: 0, y: 1.8, w: 2.6, h: 4.6, head: 'pointed', lights: [3,2], trim: '93836a' },
    { t: 'door', mass: 2, edge: 0, w: 1.6, h: 3, head: 'pointed', surround: 'arch' },
    { t: 'buttresses', mass: 1, edges: [3], bay: 4.9, w: 0.8, d: 0.9, h: 7.6, pinnacle: 2.6 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 4.9, w: 0.8, d: 0.9, h: 7.6, pinnacle: 2.6 },
    { t: 'buttresses', mass: 1, edges: [2], bay: 4.6, w: 0.9, d: 0.9, h: 8, pinnacle: 3, n: 2 },
    { t: 'buttresses', mass: 2, edges: [2], bay: 4.6, w: 0.9, d: 0.9, h: 8, pinnacle: 3, n: 2 },
    {
      t: 'turned',
      at: [-5.031,-30.269],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.569,-30.127],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.093,-25.169],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.506,-25.027],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.155,-20.069],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.444,-19.928],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.218,-14.97],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.382,-14.828],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.28,-9.87],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.319,-9.728],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.342,-4.771],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.257,-4.629],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.404,0.329],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.195,0.471],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.467,5.429],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.132,5.57],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.529,10.528],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.07,10.67],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.591,15.628],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.008,15.77],
      layers: [[13.2,0.32],[14.459999999999999,0.32],[14.6,0.43200000000000005],[14.824,0.272],[16,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.027,-30.569],
      layers: [[14,0.4],[15.53,0.4],[15.7,0.54],[15.972,0.34],[17.4,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [0.773,-30.498],
      layers: [[16.3,0.4],[17.830000000000002,0.4],[18,0.54],[18.272000000000002,0.34],[19.7,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.572,-30.427],
      layers: [[14,0.4],[15.53,0.4],[15.7,0.54],[15.972,0.34],[17.4,0.03]],
      color: '776750',
      n: 4,
      near: 1
    },
    {
      t: 'tower',
      at: [0.091,25.298],
      w: 9.2,
      d: 9.8,
      h: 34,
      deg: 0.7,
      stages: [1.5,1,1.2],
      belfry: { n: 2, w: 1.5, h: 0.7, head: 'pointed' },
      clock: { r: 1.5 },
      buttress: { w: 1.2, d: 0.8 },
      pinnacles: 5,
      crenel: true,
      top: 'crenel'
    },
    { t: 'window', at: [0.029,30.348], y: 6, w: 4.2, h: 8, head: 'pointed', lights: [4,3], deg: 0.7, trim: '93836a' },
    { t: 'door', at: [0.029,30.348], w: 2.4, h: 4, head: 'pointed', deg: 0.7 }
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
