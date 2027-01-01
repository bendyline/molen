// Russian Orthodox Cathedral, Nice: The Russian Orthodox cathedral in Nice: orange brick with cream stone, rounded gables, five green onion domes, a belfry with a gilded cupola and tent-roofed porches.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'russian_orthodox_cathedral_nice',
  title: 'Russian Orthodox Cathedral, Nice',
  anchor: [7.253889,43.7038351],
  heading: 60,
  description: 'The Russian Orthodox cathedral in Nice: orange brick with cream stone, rounded gables, five green onion domes, a belfry with a gilded cupola and tent-roofed porches.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18.2,
    z: -22.3,
    step: 6,
    nx: 8,
    h: [-0.4,-0.6,-0.7,-0.8,-0.8,-0.8,-0.8,-0.7,-0.2,-0.4,-0.5,-0.7,-0.7,-0.7,-0.7,-0.7,0,-0.2,-0.3,-0.5,-0.5,-0.6,-0.6,-0.6,0.4,0.2,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,0.9,0.6,0.4,0.1,0,-0.1,-0.3,-0.4,1.4,1.1,0.8,0.6,0.4,0.1,-0.1,-0.2,1.9,1.6,1.3,1,0.8,0.5,0.2,-0.1,2.4,2.1,1.8,1.5,1.1,0.8,0.5,0.2,3,2.6,2.2,1.9,1.5,1.1,0.7,0.4]
  }
};

const design = {
  tone: {
    wall: 'c87450',
    wall2: 'efe5cd',
    trim: 'efe5cd',
    roof: '2f7860',
    base: 'd9d0bb',
    glass: '2e3a46',
    door: '4a2c20',
    gold: 'd8ac3e'
  },
  mat: { wall: 'brick', wall2: 'stone_limestone', roof: 'tile_glazed', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.25,-1.75,20.5,22.5,0] },
      h: 14,
      floors: [6,8],
      face: { style: 'arched', bay: 3.2, w: 1.2, h: 0.55, surround: 'arch', trim: 'efe5cd', frame: 'efe5cd', lights: [2,3] },
      base: { h: 2.2, out: 0.3 },
      courses: [1],
      quoins: 'efe5cd',
      cornice: 'corbel',
      corniceColor: 'efe5cd',
      roof: { type: 'hip', pitch: 20, over: 0.4 }
    },
    {
      of: { rect: [0,-15,11,6,0] },
      y: 0.02,
      h: 10,
      floors: 2,
      face: { style: 'arched', bay: 3.2, w: 1.2, h: 0.55, surround: 'arch', trim: 'efe5cd', frame: 'efe5cd', lights: [2,3] },
      base: { h: 2.2, out: 0.3 },
      quoins: 'efe5cd',
      cornice: 'corbel',
      corniceColor: 'efe5cd',
      roof: { type: 'hip', pitch: 28, over: 0.3 }
    },
    {
      of: { rect: [0,12.5,10,6,0] },
      y: 0.02,
      h: 8.5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.3, w: 2.4, h: 0.7, glass: '2a211c', surround: 'arch' },
      base: { h: 1.2 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.3, gableColor: 'efe5cd' }
    },
    {
      of: { rect: [-10,13.3,6,6,45] },
      y: 0.02,
      h: 7,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 6, w: 2.6, h: 0.7, glass: '2a211c' },
      base: { h: 1.2 },
      cornice: 'corbel',
      roof: { type: 'flat' },
      near: 1
    },
    {
      of: { rect: [10,13.5,6,6,45] },
      y: 0.02,
      h: 7,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 6, w: 2.6, h: 0.7, glass: '2a211c' },
      base: { h: 1.2 },
      cornice: 'corbel',
      roof: { type: 'flat' },
      near: 1
    },
    {
      of: { rect: [0,-2.75,12,12.5,0] },
      y: 13,
      h: 6.5,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.3, h: 0.55, trim: 'efe5cd' },
      quoins: 'efe5cd',
      cornice: 'corbel',
      corniceColor: 'efe5cd',
      roof: { type: 'hip', pitch: 22, over: 0.3 }
    },
    {
      of: { rect: [0,6.5,7.2,6,0] },
      y: 13,
      h: 7.5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 2.4, w: 1.6, h: 0.65, glass: '2a211c' },
      cornice: 'corbel',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 1,
      u: 0.2,
      shape: [[0,1],[0.2,0.95],[0.55,0.75],[0.82,0.45],[1,0]],
      w: 5.6,
      h: 2.6,
      thick: 0.4,
      out: 0.12,
      color: 'efe5cd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 1,
      u: 0.5,
      shape: [[0,1],[0.2,0.95],[0.55,0.75],[0.82,0.45],[1,0]],
      w: 5.6,
      h: 2.6,
      thick: 0.4,
      out: 0.12,
      color: 'efe5cd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 1,
      u: 0.8,
      shape: [[0,1],[0.2,0.95],[0.55,0.75],[0.82,0.45],[1,0]],
      w: 5.6,
      h: 2.6,
      thick: 0.4,
      out: 0.12,
      color: 'efe5cd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 3,
      u: 0.2,
      shape: [[0,1],[0.2,0.95],[0.55,0.75],[0.82,0.45],[1,0]],
      w: 5.6,
      h: 2.6,
      thick: 0.4,
      out: 0.12,
      color: 'efe5cd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 3,
      u: 0.5,
      shape: [[0,1],[0.2,0.95],[0.55,0.75],[0.82,0.45],[1,0]],
      w: 5.6,
      h: 2.6,
      thick: 0.4,
      out: 0.12,
      color: 'efe5cd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 3,
      u: 0.8,
      shape: [[0,1],[0.2,0.95],[0.55,0.75],[0.82,0.45],[1,0]],
      w: 5.6,
      h: 2.6,
      thick: 0.4,
      out: 0.12,
      color: 'efe5cd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 0,
      u: 0.12,
      shape: [[0,1],[0.2,0.95],[0.55,0.75],[0.82,0.45],[1,0]],
      w: 4.4,
      h: 2.4,
      thick: 0.4,
      out: 0.12,
      color: 'efe5cd'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 0,
      u: 0.88,
      shape: [[0,1],[0.2,0.95],[0.55,0.75],[0.82,0.45],[1,0]],
      w: 4.4,
      h: 2.4,
      thick: 0.4,
      out: 0.12,
      color: 'efe5cd'
    },
    {
      t: 'front',
      near: 1,
      mass: 5,
      edge: 0,
      u: 0.5,
      shape: [[0,1],[0.2,0.95],[0.55,0.75],[0.82,0.45],[1,0]],
      w: 5,
      h: 2.6,
      thick: 0.4,
      out: 0.12,
      color: 'efe5cd'
    },
    {
      t: 'front',
      near: 1,
      mass: 5,
      edge: 1,
      u: 0.27,
      shape: [[0,1],[0.2,0.95],[0.55,0.75],[0.82,0.45],[1,0]],
      w: 4.6,
      h: 2.4,
      thick: 0.4,
      out: 0.12,
      color: 'efe5cd'
    },
    {
      t: 'front',
      near: 1,
      mass: 5,
      edge: 1,
      u: 0.73,
      shape: [[0,1],[0.2,0.95],[0.55,0.75],[0.82,0.45],[1,0]],
      w: 4.6,
      h: 2.4,
      thick: 0.4,
      out: 0.12,
      color: 'efe5cd'
    },
    {
      t: 'front',
      near: 1,
      mass: 5,
      edge: 3,
      u: 0.27,
      shape: [[0,1],[0.2,0.95],[0.55,0.75],[0.82,0.45],[1,0]],
      w: 4.6,
      h: 2.4,
      thick: 0.4,
      out: 0.12,
      color: 'efe5cd'
    },
    {
      t: 'front',
      near: 1,
      mass: 5,
      edge: 3,
      u: 0.73,
      shape: [[0,1],[0.2,0.95],[0.55,0.75],[0.82,0.45],[1,0]],
      w: 4.6,
      h: 2.4,
      thick: 0.4,
      out: 0.12,
      color: 'efe5cd'
    },
    {
      t: 'front',
      near: 1,
      mass: 6,
      edge: 0,
      u: 0.5,
      shape: [[0,1],[0.2,0.95],[0.55,0.75],[0.82,0.45],[1,0]],
      w: 6,
      h: 2.8,
      thick: 0.4,
      out: 0.12,
      color: 'efe5cd'
    },
    {
      t: 'front',
      near: 1,
      mass: 6,
      edge: 1,
      u: 0.5,
      shape: [[0,1],[0.2,0.95],[0.55,0.75],[0.82,0.45],[1,0]],
      w: 4.6,
      h: 2.4,
      thick: 0.4,
      out: 0.12,
      color: 'efe5cd'
    },
    {
      t: 'front',
      near: 1,
      mass: 6,
      edge: 3,
      u: 0.5,
      shape: [[0,1],[0.2,0.95],[0.55,0.75],[0.82,0.45],[1,0]],
      w: 4.6,
      h: 2.4,
      thick: 0.4,
      out: 0.12,
      color: 'efe5cd'
    },
    {
      t: 'cupola',
      near: 0,
      at: [0,-3],
      y: 20.5,
      r: 3.4,
      n: 8,
      drum: 6.5,
      wins: 8,
      head: 'round',
      color: 'c87450',
      slot: 'wall',
      rise: 7.819999999999999,
      shape: 'onion',
      dome: '2f7860',
      roofSlot: 'roof',
      ribs: 12,
      finial: 'cross',
      finialH: 3.8600000000000003
    },
    {
      t: 'turned',
      near: 2,
      at: [0,-3],
      slot: 'trim',
      color: 'efe5cd',
      layers: [[26.65,3.468],[26.9,4.08],[27.15,3.468]]
    },
    {
      t: 'turned',
      near: 2,
      at: [0,-3],
      slot: 'trim',
      color: 'efe5cd',
      layers: [[20.5,4.25],[21.1,3.9099999999999997],[21.4,3.4]]
    },
    {
      t: 'cupola',
      near: 1,
      at: [-6.8,-9.8],
      y: 15.5,
      r: 1.55,
      n: 8,
      drum: 4.8,
      wins: 8,
      head: 'round',
      color: 'c87450',
      slot: 'wall',
      rise: 3.565,
      shape: 'onion',
      dome: '2f7860',
      roofSlot: 'roof',
      ribs: 12,
      finial: 'cross',
      finialH: 2.1950000000000003
    },
    {
      t: 'turned',
      near: 2,
      at: [-6.8,-9.8],
      slot: 'trim',
      color: 'efe5cd',
      layers: [[19.95,1.5810000000000002],[20.2,1.8599999999999999],[20.45,1.5810000000000002]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-6.8,-9.8],
      slot: 'trim',
      color: 'efe5cd',
      layers: [[15.5,1.9375],[16.1,1.7825],[16.4,1.55]]
    },
    {
      t: 'cupola',
      near: 1,
      at: [7.3,-9.8],
      y: 15.5,
      r: 1.55,
      n: 8,
      drum: 4.8,
      wins: 8,
      head: 'round',
      color: 'c87450',
      slot: 'wall',
      rise: 3.565,
      shape: 'onion',
      dome: '2f7860',
      roofSlot: 'roof',
      ribs: 12,
      finial: 'cross',
      finialH: 2.1950000000000003
    },
    {
      t: 'turned',
      near: 2,
      at: [7.3,-9.8],
      slot: 'trim',
      color: 'efe5cd',
      layers: [[19.95,1.5810000000000002],[20.2,1.8599999999999999],[20.45,1.5810000000000002]]
    },
    {
      t: 'turned',
      near: 2,
      at: [7.3,-9.8],
      slot: 'trim',
      color: 'efe5cd',
      layers: [[15.5,1.9375],[16.1,1.7825],[16.4,1.55]]
    },
    {
      t: 'cupola',
      near: 1,
      at: [-6.8,4.8],
      y: 15.5,
      r: 1.55,
      n: 8,
      drum: 4.8,
      wins: 8,
      head: 'round',
      color: 'c87450',
      slot: 'wall',
      rise: 3.565,
      shape: 'onion',
      dome: '2f7860',
      roofSlot: 'roof',
      ribs: 12,
      finial: 'cross',
      finialH: 2.1950000000000003
    },
    {
      t: 'turned',
      near: 2,
      at: [-6.8,4.8],
      slot: 'trim',
      color: 'efe5cd',
      layers: [[19.95,1.5810000000000002],[20.2,1.8599999999999999],[20.45,1.5810000000000002]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-6.8,4.8],
      slot: 'trim',
      color: 'efe5cd',
      layers: [[15.5,1.9375],[16.1,1.7825],[16.4,1.55]]
    },
    {
      t: 'cupola',
      near: 1,
      at: [7.3,4.8],
      y: 15.5,
      r: 1.55,
      n: 8,
      drum: 4.8,
      wins: 8,
      head: 'round',
      color: 'c87450',
      slot: 'wall',
      rise: 3.565,
      shape: 'onion',
      dome: '2f7860',
      roofSlot: 'roof',
      ribs: 12,
      finial: 'cross',
      finialH: 2.1950000000000003
    },
    {
      t: 'turned',
      near: 2,
      at: [7.3,4.8],
      slot: 'trim',
      color: 'efe5cd',
      layers: [[19.95,1.5810000000000002],[20.2,1.8599999999999999],[20.45,1.5810000000000002]]
    },
    {
      t: 'turned',
      near: 2,
      at: [7.3,4.8],
      slot: 'trim',
      color: 'efe5cd',
      layers: [[15.5,1.9375],[16.1,1.7825],[16.4,1.55]]
    },
    {
      t: 'tower',
      at: [0,6.5],
      y: 20.5,
      w: 4.6,
      n: 8,
      h: 5.5,
      stages: 1,
      belfry: { n: 1, w: 1, h: 0.65, head: 'round' },
      cornice: 'corbel',
      top: 'none',
      color: 'efe5cd',
      near: 1
    },
    {
      t: 'cupola',
      near: 0,
      at: [0,6.5],
      y: 26,
      r: 1.7,
      n: 8,
      drum: 2.2,
      wins: 8,
      head: 'round',
      color: 'c87450',
      slot: 'wall',
      rise: 3.9099999999999997,
      shape: 'onion',
      dome: 'b8925a',
      roofSlot: 'roof',
      ribs: 12,
      finial: 'cross',
      finialH: 2.33
    },
    {
      t: 'turned',
      near: 2,
      at: [0,6.5],
      slot: 'trim',
      color: 'efe5cd',
      layers: [[27.849999999999998,1.734],[28.099999999999998,2.04],[28.349999999999998,1.734]]
    },
    {
      t: 'turned',
      near: 2,
      at: [0,6.5],
      slot: 'trim',
      color: 'efe5cd',
      layers: [[26,2.125],[26.6,1.9549999999999998],[26.9,1.7]]
    },
    { t: 'turned', at: [0,13.2], n: 8, slot: 'roof', color: '3c6f86', layers: [[12,2.3],[12.5,2],[19.5,0.18]] },
    {
      t: 'turned',
      near: 1,
      at: [0,13.2],
      slot: 'trim',
      color: 'd8ac3e',
      layers: [[19.4,0.15],[19.85,0.45],[20.3,0.12],[21.5,0.03]]
    },
    {
      t: 'rods',
      near: 2,
      color: 'efe5cd',
      lines: [
        [[2.04,12.45,13.2],[0.18,19.5,13.2],0.09],
        [[1.4424978336205572,12.45,14.642497833620556],[0.12727922061357855,19.5,13.327279220613578],0.09],
        [[1.2491397351303002e-16,12.45,15.239999999999998],[1.1021821192326179e-17,19.5,13.379999999999999],0.09],
        [[-1.442497833620557,12.45,14.642497833620556],[-0.12727922061357855,19.5,13.327279220613578],0.09],
        [[-2.04,12.45,13.2],[-0.18,19.5,13.2],0.09],
        [[-1.4424978336205574,12.45,11.757502166379442],[-0.12727922061357858,19.5,13.07272077938642],0.09],
        [[-3.7474192053909004e-16,12.45,11.16],[-3.306546357697853e-17,19.5,13.02],0.09],
        [[1.4424978336205567,12.45,11.757502166379442],[0.12727922061357852,19.5,13.07272077938642],0.09]
      ]
    },
    { near: 1, t: 'turned', at: [-10,13.3], n: 8, slot: 'roof', color: '3c6f86', layers: [[7,2.76],[7.5,2.4],[14,0.18]] },
    {
      near: 1,
      t: 'turned',
      at: [-10,13.3],
      slot: 'trim',
      color: 'd8ac3e',
      layers: [[13.9,0.15],[14.35,0.45],[14.8,0.12],[16,0.03]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'efe5cd',
      lines: [
        [[-7.552,7.45,13.3],[-9.82,14,13.3],0.09],
        [[-8.269002599655332,7.45,15.030997400344669],[-9.872720779386421,14,13.42727922061358],0.09],
        [[-10,7.45,15.748000000000001],[-10,14,13.48],0.09],
        [[-11.730997400344668,7.45,15.030997400344669],[-10.127279220613579,14,13.42727922061358],0.09],
        [[-12.448,7.45,13.3],[-10.18,14,13.3],0.09],
        [[-11.73099740034467,7.45,11.569002599655333],[-10.127279220613579,14,13.172720779386422],0.09],
        [[-10,7.45,10.852],[-10,14,13.120000000000001],0.09],
        [[-8.269002599655332,7.45,11.569002599655331],[-9.872720779386421,14,13.172720779386422],0.09]
      ]
    },
    { near: 1, t: 'turned', at: [10,13.5], n: 8, slot: 'roof', color: '3c6f86', layers: [[7,2.76],[7.5,2.4],[13,0.18]] },
    {
      near: 1,
      t: 'turned',
      at: [10,13.5],
      slot: 'trim',
      color: 'd8ac3e',
      layers: [[12.9,0.15],[13.35,0.45],[13.8,0.12],[15,0.03]]
    },
    {
      near: 2,
      t: 'rods',
      color: 'efe5cd',
      lines: [
        [[12.448,7.45,13.5],[10.18,13,13.5],0.09],
        [[11.730997400344668,7.45,15.230997400344668],[10.127279220613579,13,13.627279220613579],0.09],
        [[10,7.45,15.948],[10,13,13.68],0.09],
        [[8.269002599655332,7.45,15.230997400344668],[9.872720779386421,13,13.627279220613579],0.09],
        [[7.552,7.45,13.5],[9.82,13,13.5],0.09],
        [[8.26900259965533,7.45,11.769002599655332],[9.872720779386421,13,13.372720779386421],0.09],
        [[10,7.45,11.052],[10,13,13.32],0.09],
        [[11.730997400344668,7.45,11.76900259965533],[10.127279220613579,13,13.372720779386421],0.09]
      ]
    },
    { t: 'door', mass: 2, edge: 0, w: 2.8, h: 4.6, head: 'round', surround: 'arch' },
    { t: 'steps', mass: 2, edge: 0, n: 8, w: 6, h: 1.4, out: 3 }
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
