// Nieuwe Toren, Kampen: The Nieuwe Toren of Kampen, a city tower of the seventeenth century by Philips Vingboons: a square brown brick shaft with pale quoins and pairs of tall round-headed windows, a white and gold clock stage behind a balustrade, and an open eight-sided bell lantern with a white dome and a gilded crown. Torenstraat runs through the arch at its foot. Heights are read from the photographs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nieuwe_toren_kampen',
  title: 'Nieuwe Toren, Kampen',
  anchor: [5.9161538,52.5590785],
  heading: 0.446624,
  description: 'The Nieuwe Toren of Kampen, a city tower of the seventeenth century by Philips Vingboons: a square brown brick shaft with pale quoins and pairs of tall round-headed windows, a white and gold clock stage behind a balustrade, and an open eight-sided bell lantern with a white dome and a gilded crown. Torenstraat runs through the arch at its foot. Heights are read from the photographs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: {
    wall: '8d7560',
    wall2: 'e9e4d4',
    trim: 'e2d8bd',
    roof: '6b5a50',
    roof2: 'e6e9e8',
    base: '7a6a5b',
    glass: '3a3632',
    door: '43372d',
    gold: 'd9a53a'
  },
  mat: {
    wall: 'brick',
    wall2: 'wood_painted_lap',
    trim: 'stone_limestone',
    roof: 'tile_flat',
    roof2: 'metal_painted',
    base: 'brick'
  },
  masses: [
    {
      of: { rect: [0.45,0.1,9.2,9.5,0] },
      y: 9.4,
      h: 23.6,
      floors: 2,
      face: {
        bay: 3.9,
        n: 2,
        w: 1.95,
        h: 0.7,
        sillAt: 0.13,
        head: 'round',
        lights: [2,5],
        surround: 'arch',
        trim: 'e2d8bd',
        frame: 'efe8d6'
      },
      base: false,
      quoins: 'ddd2b6',
      courses: true,
      courseColor: 'ddd2b6',
      cornice: 'classical',
      corniceScale: 1.1,
      corniceColor: 'ddd2b6',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0.45,0.1,3.75,8,22.5] },
      y: 34.4,
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: { bay: 9, n: 1, w: 0.8, h: 0.2, sillAt: 0.5, lights: [1,1], surround: 'flat', trim: 'd9a53a' },
      faces: { "1": 'blank', "3": 'blank', "5": 'blank', "7": 'blank' },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      corniceColor: 'd9a53a',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-5.6,-6.3],[-5.8,-2.2],[-4.4,-1.9],[-4.2,-4.9],[4.4,-4.9],[4.8,-6.3]] },
      h: 7.2,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 0.9, h: 0.4 },
      cornice: 'none',
      roof: { type: 'shed', down: 270, pitch: 24, over: 0.02 }
    },
    {
      of: { ring: [[-4.2,4.95],[-4.2,6.7],[5.2,7.3],[5,4.95]] },
      h: 6.6,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 0.9, h: 0.4 },
      cornice: 'none',
      roof: { type: 'shed', down: 90, pitch: 24, over: 0.02 }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [0.45,0.1],
      deg: -90,
      y: -1.4,
      w: 9.5,
      h: 10.8,
      thick: 9.2,
      arches: [{"w":3.1,"h":5.9}],
      cornice: 'none',
      color: '6f6156'
    },
    {
      t: 'gate',
      at: [5.35,0.1],
      deg: -90,
      y: -1.4,
      w: 5.6,
      h: 7.7,
      thick: 0.7,
      slot: 'trim',
      color: 'e0d3b8',
      arches: [{"w":3.1,"h":5.9}],
      cornice: 'classical'
    },
    {
      near: 1,
      t: 'gate',
      at: [-4.35,0.1],
      deg: 90,
      y: -1.4,
      w: 5,
      h: 7.2,
      thick: 0.6,
      slot: 'trim',
      color: 'e0d3b8',
      arches: [{"w":3.1,"h":5.9}],
      cornice: 'band'
    },
    {
      near: 1,
      t: 'boxes',
      deg: -90,
      slot: 'trim',
      color: 'e0d3b8',
      at: [[5.3,6.6,0.1,4.4,0.6,0.55],[5.3,7.2,0.1,3.4,0.5,0.5],[5.3,7.7,0.1,2,0.4,0.45]]
    },
    { near: 1, t: 'boxes', deg: -90, slot: 'trim', color: '2f7fc0', at: [[5.62,6.9,0.1,0.9,1.1,0.2]] },
    {
      near: 1,
      t: 'boxes',
      deg: -90,
      slot: 'trim',
      color: 'd9a53a',
      at: [[5.35,7.5,-1.25,1,0.85,0.5],[5.35,7.5,1.45,1,0.85,0.5],[5.4,8.15,0.1,0.95,0.8,0.55]]
    },
    { t: 'balustrade', mass: 0, edges: 'all', y: 24.2, h: 1.1, color: 'ece7da' },
    {
      near: 1,
      t: 'turned',
      at: [-3.9,-4.4],
      n: 8,
      slot: 'trim',
      color: 'e2d8bd',
      layers: [[33.6,0.45],[35.3,0.45],[35.4,0.2],[35.8,0.42],[36.3,0.3],[36.7,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [4.8,-4.4],
      n: 8,
      slot: 'trim',
      color: 'e2d8bd',
      layers: [[33.6,0.45],[35.3,0.45],[35.4,0.2],[35.8,0.42],[36.3,0.3],[36.7,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [4.8,4.6],
      n: 8,
      slot: 'trim',
      color: 'e2d8bd',
      layers: [[33.6,0.45],[35.3,0.45],[35.4,0.2],[35.8,0.42],[36.3,0.3],[36.7,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-3.9,4.6],
      n: 8,
      slot: 'trim',
      color: 'e2d8bd',
      layers: [[33.6,0.45],[35.3,0.45],[35.4,0.2],[35.8,0.42],[36.3,0.3],[36.7,0.05]]
    },
    {
      t: 'turned',
      at: [0.45,0.1],
      n: 8,
      deg: 22.5,
      slot: 'wall2',
      color: 'efe9da',
      layers: [[33.2,4.55],[33.8,4.3],[34.5,3.8]]
    },
    { t: 'clock', mass: 1, edge: 0, y: 2.35, r: 1.12, color: '23262a' },
    { t: 'clock', mass: 1, edge: 2, y: 2.35, r: 1.12, color: '23262a' },
    { t: 'clock', mass: 1, edge: 4, y: 2.35, r: 1.12, color: '23262a' },
    { t: 'clock', mass: 1, edge: 6, y: 2.35, r: 1.12, color: '23262a' },
    {
      t: 'turned',
      at: [3.175444620908296,1.2289161254770151],
      n: 4,
      deg: 0,
      slot: 'trim',
      color: 'e9e4d6',
      layers: [[39,0.52],[45,0.46]]
    },
    {
      t: 'turned',
      at: [1.578916125477015,2.825444620908296],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'e9e4d6',
      layers: [[39,0.52],[45,0.46]]
    },
    {
      t: 'turned',
      at: [-0.6789161254770149,2.825444620908296],
      n: 4,
      deg: 90,
      slot: 'trim',
      color: 'e9e4d6',
      layers: [[39,0.52],[45,0.46]]
    },
    {
      t: 'turned',
      at: [-2.2754446209082957,1.2289161254770153],
      n: 4,
      deg: 135,
      slot: 'trim',
      color: 'e9e4d6',
      layers: [[39,0.52],[45,0.46]]
    },
    {
      t: 'turned',
      at: [-2.275444620908296,-1.0289161254770145],
      n: 4,
      deg: 180,
      slot: 'trim',
      color: 'e9e4d6',
      layers: [[39,0.52],[45,0.46]]
    },
    {
      t: 'turned',
      at: [-0.6789161254770142,-2.6254446209082962],
      n: 4,
      deg: 225,
      slot: 'trim',
      color: 'e9e4d6',
      layers: [[39,0.52],[45,0.46]]
    },
    {
      t: 'turned',
      at: [1.5789161254770154,-2.625444620908296],
      n: 4,
      deg: 270,
      slot: 'trim',
      color: 'e9e4d6',
      layers: [[39,0.52],[45,0.46]]
    },
    {
      t: 'turned',
      at: [3.1754446209082965,-1.0289161254770143],
      n: 4,
      deg: 315,
      slot: 'trim',
      color: 'e9e4d6',
      layers: [[39,0.52],[45,0.46]]
    },
    {
      near: 1,
      t: 'turned',
      at: [3.175444620908296,1.2289161254770151],
      n: 4,
      deg: 0,
      slot: 'trim',
      color: '55595a',
      layers: [[43.3,0.5],[43.5,0.7],[43.8,0.72],[43.9,0.5]]
    },
    {
      near: 1,
      t: 'turned',
      at: [1.578916125477015,2.825444620908296],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: '55595a',
      layers: [[43.3,0.5],[43.5,0.7],[43.8,0.72],[43.9,0.5]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-0.6789161254770149,2.825444620908296],
      n: 4,
      deg: 90,
      slot: 'trim',
      color: '55595a',
      layers: [[43.3,0.5],[43.5,0.7],[43.8,0.72],[43.9,0.5]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-2.2754446209082957,1.2289161254770153],
      n: 4,
      deg: 135,
      slot: 'trim',
      color: '55595a',
      layers: [[43.3,0.5],[43.5,0.7],[43.8,0.72],[43.9,0.5]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-2.275444620908296,-1.0289161254770145],
      n: 4,
      deg: 180,
      slot: 'trim',
      color: '55595a',
      layers: [[43.3,0.5],[43.5,0.7],[43.8,0.72],[43.9,0.5]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-0.6789161254770142,-2.6254446209082962],
      n: 4,
      deg: 225,
      slot: 'trim',
      color: '55595a',
      layers: [[43.3,0.5],[43.5,0.7],[43.8,0.72],[43.9,0.5]]
    },
    {
      near: 1,
      t: 'turned',
      at: [1.5789161254770154,-2.625444620908296],
      n: 4,
      deg: 270,
      slot: 'trim',
      color: '55595a',
      layers: [[43.3,0.5],[43.5,0.7],[43.8,0.72],[43.9,0.5]]
    },
    {
      near: 1,
      t: 'turned',
      at: [3.1754446209082965,-1.0289161254770143],
      n: 4,
      deg: 315,
      slot: 'trim',
      color: '55595a',
      layers: [[43.3,0.5],[43.5,0.7],[43.8,0.72],[43.9,0.5]]
    },
    { near: 1, t: 'boxes', deg: 90, slot: 'trim', color: 'dcd8cc', at: [[3.25,43.75,0.1,1.6,0.8,0.4]] },
    {
      near: 1,
      t: 'boxes',
      deg: 135,
      slot: 'trim',
      color: 'dcd8cc',
      at: [[2.4298989873223333,43.75,2.079898987322333,1.6,0.8,0.4]]
    },
    { near: 1, t: 'boxes', deg: 180, slot: 'trim', color: 'dcd8cc', at: [[0.4500000000000002,43.75,2.9,1.6,0.8,0.4]] },
    {
      near: 1,
      t: 'boxes',
      deg: 225,
      slot: 'trim',
      color: 'dcd8cc',
      at: [[-1.5298989873223328,43.75,2.0798989873223332,1.6,0.8,0.4]]
    },
    {
      near: 1,
      t: 'boxes',
      deg: 270,
      slot: 'trim',
      color: 'dcd8cc',
      at: [[-2.3499999999999996,43.75,0.10000000000000035,1.6,0.8,0.4]]
    },
    {
      near: 1,
      t: 'boxes',
      deg: 315,
      slot: 'trim',
      color: 'dcd8cc',
      at: [[-1.5298989873223334,43.75,-1.8798989873223326,1.6,0.8,0.4]]
    },
    {
      near: 1,
      t: 'boxes',
      deg: 360,
      slot: 'trim',
      color: 'dcd8cc',
      at: [[0.4499999999999995,43.75,-2.6999999999999997,1.6,0.8,0.4]]
    },
    {
      near: 1,
      t: 'boxes',
      deg: 405,
      slot: 'trim',
      color: 'dcd8cc',
      at: [[2.4298989873223324,43.75,-1.8798989873223333,1.6,0.8,0.4]]
    },
    {
      t: 'turned',
      at: [0.45,0.1],
      n: 8,
      deg: 22.5,
      slot: 'wall2',
      color: '6e7475',
      layers: [[44.4,3.2],[45.3,3.3],[45.7,4],[46.25,3.9],[46.3,0]]
    },
    {
      near: 1,
      t: 'turned',
      at: [0.45,0.1],
      n: 8,
      slot: 'door',
      color: '4a4a42',
      layers: [[40.4,1.15],[41,0.85],[42.2,0.6],[42.6,0.1]]
    },
    { near: 1, t: 'balustrade', mass: 1, edges: 'all', y: 4.9, h: 0.8, color: 'ece7da' },
    {
      t: 'turned',
      at: [0.45,0.1],
      n: 8,
      deg: 22.5,
      slot: 'roof2',
      color: 'e8ebea',
      layers: [[46.2,3.55],[47,3.1],[48.8,1.2],[50,0.95],[50.05,0]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'd9a53a',
      lines: [
        [[1.3,50,0.1],[1.5999999999999999,51.2,0.1],0.09],
        [[1.5999999999999999,51.2,0.1],[1,52.4,0.1],0.09],
        [[1,52.4,0.1],[0.5700000000000001,53.4,0.1],0.09],
        [[0.8750000000000001,50,0.8361215932167728],[1.0250000000000001,51.2,1.0959292143521044],0.09],
        [[1.0250000000000001,51.2,1.0959292143521044],[0.7250000000000001,52.4,0.5763139720814413],0.09],
        [[0.7250000000000001,52.4,0.5763139720814413],[0.51,53.4,0.20392304845413262],0.09],
        [[0.02500000000000019,50,0.8361215932167728],[-0.12499999999999972,51.2,1.0959292143521044],0.09],
        [[-0.12499999999999972,51.2,1.0959292143521044],[0.1750000000000001,52.4,0.5763139720814413],0.09],
        [[0.1750000000000001,52.4,0.5763139720814413],[0.39,53.4,0.20392304845413264],0.09],
        [[-0.39999999999999997,50,0.10000000000000012],[-0.7,51.2,0.10000000000000014],0.09],
        [[-0.7,51.2,0.10000000000000014],[-0.10000000000000003,52.4,0.10000000000000007],0.09],
        [[-0.10000000000000003,52.4,0.10000000000000007],[0.33,53.4,0.10000000000000002],0.09],
        [[0.024999999999999634,50,-0.6361215932167728],[-0.1250000000000005,51.2,-0.8959292143521042],0.09],
        [[-0.1250000000000005,51.2,-0.8959292143521042],[0.17499999999999977,52.4,-0.37631397208144124],0.09],
        [[0.17499999999999977,52.4,-0.37631397208144124],[0.38999999999999996,53.4,-0.003923048454132605],0.09],
        [[0.8750000000000001,50,-0.6361215932167729],[1.0250000000000001,51.2,-0.8959292143521044],0.09],
        [[1.0250000000000001,51.2,-0.8959292143521044],[0.7250000000000001,52.4,-0.37631397208144124],0.09],
        [[0.7250000000000001,52.4,-0.37631397208144124],[0.51,53.4,-0.003923048454132619],0.09]
      ]
    },
    { t: 'turned', at: [0.45,0.1], n: 8, slot: 'trim', color: 'd9a53a', layers: [[53.3,0.1],[54,0.52],[54.7,0.08]] },
    {
      near: 1,
      t: 'rods',
      color: '3b3a36',
      lines: [[[0.45,54.6,0.1],[0.45,57.8,0.1],0.07],[[0.45,56.4,-0.8],[0.45,56.4,1],0.07]]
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
