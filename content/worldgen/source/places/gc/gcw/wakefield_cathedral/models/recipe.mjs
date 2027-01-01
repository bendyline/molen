// Wakefield Cathedral: Wakefield Cathedral: a long buff sandstone Perpendicular church with large traceried windows, battlements and a forest of slim pinnacles, a tall east end and a west tower carrying a very tall stone spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wakefield_cathedral',
  title: 'Wakefield Cathedral',
  anchor: [-1.49681511,53.68296998],
  heading: 118.30075577,
  description: 'Wakefield Cathedral: a long buff sandstone Perpendicular church with large traceried windows, battlements and a forest of slim pinnacles, a tall east end and a west tower carrying a very tall stone spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'bda678', trim: 'd2bd90', roof: '6e7476', base: '9a8660', glass: '2d333a', door: '4a3426' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-0.9389431255717817,-1.7658951857178538,58,10.4,62] },
      h: 17,
      floors: [10.5,6],
      face: { style: 'gothic', bay: 3.6, w: 2, h: 0.6, sillAt: 0.18, lights: [3,3], rows: { "0": 'blank' } },
      faces: { "1": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 16, over: 0.15, dir: 62, verge: 'coped' }
    },
    {
      of: { rect: [6.243080873050259,-6.150930109548801,49,6.6,62] },
      h: 10.4,
      floors: 1,
      face: { style: 'gothic', bay: 4.9, w: 3, h: 0.68, sillAt: 0.18, lights: [3,3] },
      base: { h: 1.2, out: 0.22 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.6, gap: 0.55, h: 0.45 }, coping: 'd2bd90' }
    },
    {
      of: { rect: [-8.590438686979713,1.7361921452541664,49,6.6,62] },
      h: 10.4,
      floors: 1,
      face: { style: 'gothic', bay: 4.9, w: 3, h: 0.68, sillAt: 0.18, lights: [3,3] },
      base: { h: 1.2, out: 0.22 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.6, gap: 0.55, h: 0.45 }, coping: 'd2bd90' }
    },
    {
      of: { rect: [-15.398667259377218,-28.960681045772798,11,23.4,62] },
      h: 16.4,
      floors: 1,
      face: { style: 'gothic', bay: 5.6, w: 3.4, h: 0.7, sillAt: 0.18, lights: [3,3] },
      base: { h: 1.6, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.6, gap: 0.55, h: 0.45 }, coping: 'd2bd90' }
    },
    {
      of: { rect: [15.940449283740318,0.5848731764261208,6,5,62] },
      h: 5.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 36, over: 0.4, dir: 152, verge: 'coped' }
    },
    {
      of: { rect: [14.92919569659133,28.077733452913876,10.2,10.2,62] },
      y: 0,
      h: 37,
      floors: [13,11,13],
      face: {
        style: 'gothic',
        bay: 3.4,
        w: 1.6,
        h: 0.62,
        sillAt: 0.18,
        lights: [3,3],
        n: 2,
        rows: { "0": { n: 1, w: 3.4 }, "1": { n: 1, w: 1.8, h: 0.45 } }
      },
      courses: [1,2],
      cornice: 'corbel',
      base: { h: 1.4, out: 0.3 },
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.6, gap: 0.55, h: 0.45 }, coping: 'd2bd90' }
    },
    {
      of: { rect: [-13.6,30,9,11,62] },
      h: 5,
      floors: 1,
      face: { style: 'modern', bay: 3, w: 1, h: 0.45 },
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'door', mass: 4, edge: 0, w: 2.2, h: 3.2, head: 'pointed' },
    { t: 'door', mass: 5, edge: 1, w: 2.8, h: 4.6, head: 'pointed', hood: 'pediment' },
    { t: 'buttresses', near: 1, mass: 5, edges: [0,1,2], n: 2, w: 1.1, d: 0.9, h: 34 },
    { t: 'buttresses', near: 1, mass: 1, edges: [0,2], n: 8, w: 0.7, d: 0.8, h: 10.2 },
    { t: 'buttresses', near: 1, mass: 2, edges: [2,0], n: 8, w: 0.7, d: 0.8, h: 10.2 },
    {
      t: 'turned',
      near: 1,
      at: [-1.7874790366978246,-28.49640185520561],
      layers: [[10.4,0.4],[12.02,0.34],[12.200000000000001,0.5],[14,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-22.6250422281685,-17.416872973458588],
      layers: [[10.4,0.4],[12.02,0.34],[12.200000000000001,0.5],[14,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-6.587695264709069,-23.678941511379467],
      layers: [[17,0.3],[18.17,0.255],[18.3,0.375],[19.6,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-15.946939749013694,-18.70254294584902],
      layers: [[17,0.3],[18.17,0.255],[18.3,0.375],[19.6,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [1.0293503400175208,-23.198716298052048],
      layers: [[10.4,0.4],[12.02,0.34],[12.200000000000001,0.5],[14,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-19.808212851453156,-12.119187416305024],
      layers: [[10.4,0.4],[12.02,0.34],[12.200000000000001,0.5],[14,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-3.7708658879937236,-18.381255954225907],
      layers: [[17,0.3],[18.17,0.255],[18.3,0.375],[19.6,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-13.130110372298349,-13.404857388695463],
      layers: [[17,0.3],[18.17,0.255],[18.3,0.375],[19.6,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [3.8461797167328653,-17.901030740898488],
      layers: [[10.4,0.4],[12.02,0.34],[12.200000000000001,0.5],[14,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-16.99138347473781,-6.821501859151463],
      layers: [[10.4,0.4],[12.02,0.34],[12.200000000000001,0.5],[14,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-0.9540365112783782,-13.083570397072343],
      layers: [[17,0.3],[18.17,0.255],[18.3,0.375],[19.6,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-10.313280995583003,-8.107171831541901],
      layers: [[17,0.3],[18.17,0.255],[18.3,0.375],[19.6,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [6.663009093448211,-12.603345183744928],
      layers: [[10.4,0.4],[12.02,0.34],[12.200000000000001,0.5],[14,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-14.174554098022465,-1.5238163019979023],
      layers: [[10.4,0.4],[12.02,0.34],[12.200000000000001,0.5],[14,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [1.8627928654369672,-7.785884839918783],
      layers: [[17,0.3],[18.17,0.255],[18.3,0.375],[19.6,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-7.496451618867658,-2.8094862743883398],
      layers: [[17,0.3],[18.17,0.255],[18.3,0.375],[19.6,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [9.479838470163555,-7.305659626591367],
      layers: [[10.4,0.4],[12.02,0.34],[12.200000000000001,0.5],[14,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-11.35772472130712,3.7738692551556587],
      layers: [[10.4,0.4],[12.02,0.34],[12.200000000000001,0.5],[14,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [4.679622242152313,-2.4881992827652213],
      layers: [[17,0.3],[18.17,0.255],[18.3,0.375],[19.6,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.679622242152313,2.4881992827652213],
      layers: [[17,0.3],[18.17,0.255],[18.3,0.375],[19.6,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [12.2966678468789,-2.007974069437805],
      layers: [[10.4,0.4],[12.02,0.34],[12.200000000000001,0.5],[14,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-8.540895344591775,9.07155481230922],
      layers: [[10.4,0.4],[12.02,0.34],[12.200000000000001,0.5],[14,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [7.496451618867658,2.8094862743883398],
      layers: [[17,0.3],[18.17,0.255],[18.3,0.375],[19.6,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-1.8627928654369672,7.785884839918783],
      layers: [[17,0.3],[18.17,0.255],[18.3,0.375],[19.6,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [15.113497223594246,3.2897114877157554],
      layers: [[10.4,0.4],[12.02,0.34],[12.200000000000001,0.5],[14,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-5.724065967876429,14.36924036946278],
      layers: [[10.4,0.4],[12.02,0.34],[12.200000000000001,0.5],[14,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [10.313280995583003,8.107171831541901],
      layers: [[17,0.3],[18.17,0.255],[18.3,0.375],[19.6,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [0.9540365112783782,13.083570397072343],
      layers: [[17,0.3],[18.17,0.255],[18.3,0.375],[19.6,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [17.93032660030959,8.587397044869316],
      layers: [[10.4,0.4],[12.02,0.34],[12.200000000000001,0.5],[14,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-2.907236591161084,19.666925926616344],
      layers: [[10.4,0.4],[12.02,0.34],[12.200000000000001,0.5],[14,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [13.130110372298349,13.404857388695463],
      layers: [[17,0.3],[18.17,0.255],[18.3,0.375],[19.6,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [3.7708658879937236,18.381255954225907],
      layers: [[17,0.3],[18.17,0.255],[18.3,0.375],[19.6,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [20.74715597702494,13.88508260202288],
      layers: [[10.4,0.4],[12.02,0.34],[12.200000000000001,0.5],[14,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-0.0904072144457384,24.964611483769904],
      layers: [[10.4,0.4],[12.02,0.34],[12.200000000000001,0.5],[14,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [15.946939749013694,18.70254294584902],
      layers: [[17,0.3],[18.17,0.255],[18.3,0.375],[19.6,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [6.587695264709069,23.678941511379467],
      layers: [[17,0.3],[18.17,0.255],[18.3,0.375],[19.6,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-7.520631655956979,-39.49189916293489],
      layers: [[16.4,0.55],[18.83,0.4675],[19.099999999999998,0.6875],[21.799999999999997,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-28.53478436599944,-28.318475968630686],
      layers: [[16.4,0.55],[18.83,0.4675],[19.099999999999998,0.6875],[21.799999999999997,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.891590904355988,-34.5473926429249],
      layers: [[16.4,0.55],[18.83,0.4675],[19.099999999999998,0.6875],[21.799999999999997,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-25.905743614398446,-23.3739694486207],
      layers: [[16.4,0.55],[18.83,0.4675],[19.099999999999998,0.6875],[21.799999999999997,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-2.30949730903359,-29.691180882200804],
      layers: [[16.4,0.55],[18.83,0.4675],[19.099999999999998,0.6875],[21.799999999999997,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-23.323650019076048,-18.517757687896605],
      layers: [[16.4,0.55],[18.83,0.4675],[19.099999999999998,0.6875],[21.799999999999997,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-14.495917639542501,-35.783073816926354],
      layers: [[16.4,0.55],[18.83,0.4675],[19.099999999999998,0.6875],[21.799999999999997,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [17.267059678085474,21.398332880704395],
      layers: [[17,0.4],[18.35,0.34],[18.5,0.5],[20,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [-21.559498382413917,-32.027301314639224],
      layers: [[16.4,0.55],[18.83,0.4675],[19.099999999999998,0.6875],[21.799999999999997,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 1,
      at: [8.084404712352633,26.280837133677657],
      layers: [[17,0.4],[18.35,0.34],[18.5,0.5],[20,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    { t: 'buttresses', near: 1, mass: 3, edges: [0,1,2,3], n: 3, w: 0.9, d: 0.9, h: 15.8 },
    {
      t: 'turned',
      near: 0,
      at: [16.955228243949207,21.450879590254267],
      layers: [[37,0.75],[40.375,0.6375],[40.75,0.9375],[44.5,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 0,
      at: [21.556049559250937,30.103766000271754],
      layers: [[37,0.75],[40.375,0.6375],[40.75,0.9375],[44.5,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 0,
      at: [12.903163149233455,34.704587315573484],
      layers: [[37,0.75],[40.375,0.6375],[40.75,0.9375],[44.5,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      near: 0,
      at: [8.302341833931722,26.051700905555997],
      layers: [[37,0.75],[40.375,0.6375],[40.75,0.9375],[44.5,0.04]],
      n: 4,
      deg: 62,
      color: 'd2bd90'
    },
    {
      t: 'turned',
      at: [14.92919569659133,28.077733452913876],
      layers: [[37.6,4.1],[75,0.15]],
      n: 8,
      deg: 84.5,
      color: '96845f'
    },
    { t: 'finial', at: [14.92919569659133,28.077733452913876], y: 74.6, h: 2.4, kind: 'vane' }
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
