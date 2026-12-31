// Dusit Palace: Dusit Palace in Bangkok, shown with the buildings it is known for: the white marble Ananta Samakhom Throne Hall with one large and six small domes, Vimanmek Mansion, a three-storey golden teak house with red roofs, and the Abhisek Dusit Throne Hall behind its fretwork veranda.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dusit_palace',
  title: 'Dusit Palace',
  anchor: [100.51245088,13.77419783],
  heading: -18.435,
  description: 'Dusit Palace in Bangkok, shown with the buildings it is known for: the white marble Ananta Samakhom Throne Hall with one large and six small domes, Vimanmek Mansion, a three-storey golden teak house with red roofs, and the Abhisek Dusit Throne Hall behind its fretwork veranda.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -71.3,
    z: -41.7,
    step: 16,
    nx: 11,
    h: [-0.3,1.7,3.6,4.9,5.5,5.3,3.5,1.5,0.2,0.8,2.6,-0.5,1.2,2.7,4.1,4.1,3.4,2.4,1.4,0,0.8,2.9,-0.5,0.6,1.5,2.3,1.4,1,0.8,0.4,-0.1,0.4,2.3,-0.2,0.2,0,-0.4,-0.6,-0.6,-0.3,-0.1,-0.2,0.3,1.9,0.4,0.1,-1,-1.6,-1.7,-1.4,-1,-0.2,-0.2,0.4,1,0.9,0.6,-0.5,-2,-2.4,-1.7,-0.8,-0.2,-0.1,0.6,0.8,1.6,1.2,-0.3,-2,-3.1,-2.2,-1.1,-0.3,0.1,0.8,0.8,1.8,1.6,0,-1.4,-2,-1.4,-0.9,-0.3,0.4,1,1.1,2.7,2.3,0.5,-0.1,-0.5,-0.3,0.2,0.7,0.7,1.7,1.9,2.5,2.2,1.6,0.6,0.4,0.5,0.8,1,1.4,2.7,2.1,1.1,1.3,1.3,0.6,0.4,0.7,0.8,1,1.9,2.9,2.6,-0.9,-1.2,-1.2,-0.6,-0.1,0.6,0.2,0.7,1.5,2.4,2.5,-2.9,-3.7,-3.2,-2,-1.3,-0.8,-0.4,0.7,1.7,3.1,2.9,-4.1,-4.8,-4.3,-3.2,-2.1,-1.4,-0.8,0.6,2.2,3.8,4,-3.5,-4.6,-4.4,-3.3,-2.1,-1.6,-1.3,0.2,2.4,4.1,4.9,-1.2,-3,-3.3,-3.1,-2.6,-2.5,-2.1,-1.2,1.6,4.1,5.2,1.9,0,-1.6,-2.1,-2.8,-4.3,-4.7,-3.6,-0.9,2.5,4.2,4.5,3,1.5,0.1,-1.9,-4,-5.6,-5.2,-2.7,1.5,3.3,5.8,5.1,4,2.3,0,-2.3,-4.2,-4.3,-1.8,0.8,1.9,6.7,6.3,5.2,3.4,1.2,-0.3,-0.8,-1.4,-0.5,-0.3,-0.5,7.6,7.1,5.5,3.6,1.7,0.7,0.7,-0.1,-1,-2.6,-3.4,7.5,7.3,6.2,4.7,2.7,0.1,-1.2,-2,-3.6,-5.8,-7.1,5.1,5.8,5.9,5.3,3.2,-0.2,-3.5,-5.2,-7,-8.7,-9.3,1.3,3.5,4.7,4.2,1.6,-2.6,-6.1,-8.5,-9.9,-10,-9.4,-0.6,1.1,1.8,1.1,-1.5,-4.9,-7.3,-9.5,-9.9,-9.2,-7.7]
  }
};

const design = {
  front: 0,
  deg: 43.5,
  crossDeg: 43.5,
  tone: {
    wall: 'ebe6da',
    wall2: 'ead9b4',
    trim: 'f3eee2',
    roof: '9a6252',
    roof2: '93a69b',
    base: 'bdb5a6',
    glass: '46535a',
    door: '6b4a35',
    gold: 'd2a640'
  },
  mat: {
    wall: 'stone_marble',
    wall2: 'wood_painted_lap',
    trim: 'plaster_lime',
    roof: 'tile_flat',
    roof2: 'metal_copper',
    base: 'stone_granite'
  },
  masses: [
    {
      of: {
        ring: [[-65.7,-28.2],[-56.6,-36.2],[-40.6,-21],[-29.3,-20.9],[-20.8,-13.5],[-20.4,-4.5],[-4.7,8.7],[15,-12.6],[17.5,-10.2],[36.7,-32],[65.6,-5.8],[58.7,1.1],[63.3,6.6],[55,16],[33.6,-2.4],[13.7,17.8],[26.1,30.2],[22.2,34.4],[8.9,23],[-2,33],[-31,6],[-40.4,5.9],[-53.2,19.4],[-60.4,12.7],[-47.7,-0.8],[-47.8,-10.3]]
      },
      h: 12,
      floors: [4.2,4.2,3.6],
      slot: 'wall2',
      face: { bay: 3.1, w: 1.3, h: 0.62, lights: [2,3], surround: 'flat', trim: 'f3eee2', glass: '6b5442' },
      base: { h: 0.9 },
      courses: true,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 33, over: 1.1 }
    },
    {
      of: { circle: [-7.4,29.4,7,8,22.5] },
      h: 15.4,
      floors: 4,
      slot: 'wall2',
      face: { bay: 99, n: 2, w: 1.2, h: 0.62, lights: [2,3], surround: 'flat', trim: 'f3eee2', glass: '6b5442' },
      courses: true,
      cornice: 'eaves',
      roof: { type: 'cone', rise: 5.4, over: 1, finial: 'spire', finialH: 1.8 }
    },
    {
      of: { circle: [22.4,10.4,6.8,8,22.5] },
      h: 13.2,
      floors: 3,
      slot: 'wall2',
      face: { bay: 99, n: 2, w: 1.2, h: 0.62, lights: [2,3], surround: 'flat', trim: 'f3eee2', glass: '6b5442' },
      courses: true,
      cornice: 'eaves',
      roof: { type: 'cone', rise: 4.6, over: 1 }
    },
    {
      of: {
        ring: [[-58.1,249.8],[-51.6,251],[-41.6,256.2],[-36.7,250.5],[-30.1,252.4],[-34.9,261.8],[-17.5,279.2],[-10.2,271.9],[-4.9,270.9],[1.2,278],[1.2,282.7],[-6.4,290.9],[8.3,309.2],[10.6,306.9],[20.1,315.9],[9.7,326.8],[-0.1,317.7],[2.2,315.4],[-6.9,307.2],[-9,309.6],[-16.4,302.5],[-23.9,310.4],[-31.3,310.7],[-35.7,306.4],[-35.5,299.2],[-28.9,291.3],[-47.7,275.3],[-55,281.7],[-59.6,278],[-53.9,269.2],[-61.5,261.8]]
      },
      h: 17.4,
      floors: [9.6,7.8],
      face: { style: 'arched', bay: 4.6, w: 2, h: 0.64, lights: [2,3], rows: { "1": { style: 'palazzo', w: 1.6, h: 0.56 } } },
      base: { h: 1.8, out: 0.3 },
      courses: true,
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      pilasters: { bay: 4.6, w: 0.7, d: 0.22, under: 1.2 },
      roof: { type: 'flat', parapet: 1.5, slot: 'roof2', color: 'c9c6bb' }
    },
    {
      of: {
        ring: [[30.4,117.6],[41.6,105.6],[42.6,97.8],[53.5,87],[63.2,90.2],[71.6,99.6],[76,107.4],[66.6,119.8],[66.2,129.6],[52,137.4],[41.2,128.6]]
      },
      h: 6.2,
      floors: 1,
      slot: 'wall2',
      color: 'efe7d2',
      face: { bay: 3, w: 1.3, h: 0.56, lights: [2,3], surround: 'flat', trim: 'f3eee2', glass: '7a6450' },
      base: { h: 0.9, color: 'd9b8a4' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: { rect: [54,111.4,26,11,-46.5] },
      h: 9,
      floors: [6.4,2.6],
      slot: 'wall2',
      color: 'efe7d2',
      face: { bay: 2.6, w: 1.2, h: 0.5, lights: [3,1], rows: { "0": { none: true, n: 0 } } },
      cornice: 'eaves',
      roof: { type: 'gable', dir: -46.5, pitch: 36, over: 1.1, verge: 'board' }
    },
    {
      of: { rect: [36.4,100.2,7,7,43.5] },
      h: 9.8,
      floors: [5.6,4.2],
      slot: 'wall2',
      color: 'f3eee2',
      face: { style: 'islamic', bay: 99, n: 1, w: 3, h: 0.66 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 1.6, finial: 'spire' }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [-16.8,291],
      y: 18,
      r: 8.9,
      drum: 8.4,
      rise: 12.4,
      shape: 'pointed',
      wins: 16,
      ribs: 16,
      ribColor: 'b4c2b8',
      roofSlot: 'roof2',
      dome: '93a69b',
      trim: 'f3eee2',
      finial: false
    },
    {
      near: 1,
      t: 'cupola',
      at: [-16.8,291],
      y: 38,
      r: 1.7,
      n: 8,
      columns: 8,
      drum: 2.8,
      rise: 2,
      dome: '93a69b',
      roofSlot: 'roof2',
      color: 'f3eee2',
      finial: 'spire',
      finialH: 3.4
    },
    {
      near: 0,
      t: 'dome',
      at: [-30.546,278.097],
      y: 18,
      r: 4.4,
      drum: 3.6,
      rise: 5.6,
      shape: 'pointed',
      wins: 8,
      ribs: 12,
      ribColor: 'b4c2b8',
      roofSlot: 'roof2',
      dome: '93a69b',
      trim: 'f3eee2',
      finial: 'spire',
      finialH: 2.6
    },
    {
      near: 0,
      t: 'dome',
      at: [-43.958499999999994,265.35049999999995],
      y: 18,
      r: 4.4,
      drum: 3.6,
      rise: 5.6,
      shape: 'pointed',
      wins: 8,
      ribs: 12,
      ribColor: 'b4c2b8',
      roofSlot: 'roof2',
      dome: '93a69b',
      trim: 'f3eee2',
      finial: 'spire',
      finialH: 2.6
    },
    {
      near: 0,
      t: 'dome',
      at: [-3.3584999999999994,303.93449999999996],
      y: 18,
      r: 4.4,
      drum: 3.6,
      rise: 5.6,
      shape: 'pointed',
      wins: 8,
      ribs: 12,
      ribColor: 'b4c2b8',
      roofSlot: 'roof2',
      dome: '93a69b',
      trim: 'f3eee2',
      finial: 'spire',
      finialH: 2.6
    },
    {
      near: 0,
      t: 'dome',
      at: [9.691499999999998,316.3365],
      y: 18,
      r: 4.4,
      drum: 3.6,
      rise: 5.6,
      shape: 'pointed',
      wins: 8,
      ribs: 12,
      ribColor: 'b4c2b8',
      roofSlot: 'roof2',
      dome: '93a69b',
      trim: 'f3eee2',
      finial: 'spire',
      finialH: 2.6
    },
    {
      near: 1,
      t: 'dome',
      at: [-26.7034,301.2038],
      y: 18,
      r: 4.4,
      drum: 3.6,
      rise: 5.6,
      shape: 'pointed',
      wins: 8,
      ribs: 12,
      ribColor: 'b4c2b8',
      roofSlot: 'roof2',
      dome: '93a69b',
      trim: 'f3eee2',
      finial: 'spire',
      finialH: 2.6
    },
    {
      near: 1,
      t: 'dome',
      at: [-7.687000000000001,281.1938],
      y: 18,
      r: 4.4,
      drum: 3.6,
      rise: 5.6,
      shape: 'pointed',
      wins: 8,
      ribs: 12,
      ribColor: 'b4c2b8',
      roofSlot: 'roof2',
      dome: '93a69b',
      trim: 'f3eee2',
      finial: 'spire',
      finialH: 2.6
    },
    {
      t: 'gate',
      at: [-35.5,311],
      deg: 43.5,
      w: 7.6,
      h: 9.4,
      thick: 5,
      arches: [{"w":3.8,"h":7.2}],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8, slot: 'roof2', color: 'c9c6bb' }
    },
    { near: 1, t: 'front', mass: 3, edge: 7, shape: 'triangle', h: 3, w: 6, thick: 0.8, y: 0 },
    { near: 1, t: 'front', mass: 3, edge: 21, shape: 'triangle', h: 3, w: 6, thick: 0.8, y: 0 },
    {
      near: 1,
      t: 'arcade',
      mass: 4,
      edges: 'all',
      depth: 2.6,
      thick: 0.16,
      h: 4.7,
      bay: 2.9,
      w: 2.5,
      open: 4,
      head: 'ogee',
      slot: 'trim',
      color: 'f3eee2',
      roofColor: 'ab5743',
      rise: 1.3
    },
    {
      near: 2,
      t: 'veranda',
      mass: 0,
      edge: 5,
      floors: 1,
      y: 0.5,
      h: 3.7,
      depth: 1.8,
      bay: 2.6,
      color: 'f3eee2',
      roofColor: 'ab5743'
    },
    {
      near: 2,
      t: 'veranda',
      mass: 0,
      edge: 11,
      floors: 1,
      y: 0.5,
      h: 3.7,
      depth: 1.8,
      bay: 2.6,
      color: 'f3eee2',
      roofColor: 'ab5743'
    },
    {
      near: 2,
      t: 'veranda',
      mass: 0,
      edge: 15,
      floors: 1,
      y: 0.5,
      h: 3.7,
      depth: 1.8,
      bay: 2.6,
      color: 'f3eee2',
      roofColor: 'ab5743'
    },
    {
      near: 2,
      t: 'veranda',
      mass: 0,
      edge: 25,
      floors: 1,
      y: 0.5,
      h: 3.7,
      depth: 1.8,
      bay: 2.6,
      color: 'f3eee2',
      roofColor: 'ab5743'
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
