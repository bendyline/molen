// Sagunto Castle: Sagunto Castle: walls of tan stone and rammed earth that follow the ridge for more than half a kilometer, from the Almenara gate with its pointed gable and the high wall on the rock beside it to the citadel with the telegraph tower on the highest point.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sagunto_castle',
  title: 'Sagunto Castle',
  anchor: [-0.2775,39.6758333],
  heading: 12,
  description: 'Sagunto Castle: walls of tan stone and rammed earth that follow the ridge for more than half a kilometer, from the Almenara gate with its pointed gable and the high wall on the rock beside it to the citadel with the telegraph tower on the highest point.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -433.2,
    z: -147.9,
    step: 27,
    nx: 25,
    h: [-27,-26.5,-25.7,-24.2,-23.3,-23,-24.4,-26.4,-27.8,-29.7,-31.7,-33.3,-34.5,-35.1,-34.7,-32.8,-30,-25.8,-19.5,-12.6,-7.8,-5.9,-7.7,-13.7,-22.8,-19.4,-18.1,-15.9,-13.2,-11.7,-12.1,-14.5,-17.7,-20.1,-22.9,-25.3,-27,-29,-30.1,-29.9,-27.8,-24.3,-19.4,-13.2,-6.7,-2.1,-0.7,-3.7,-10.3,-20.1,-8.5,-7.8,-5.2,-2.6,-1.4,-2.2,-4.9,-9,-12.7,-16.4,-19.6,-21.9,-24.1,-24.8,-24.5,-22.4,-18.2,-13.3,-7.3,-1.4,1.7,2.4,-2.4,-10.7,-20.9,4.5,4.4,5.1,6.9,7.2,5.9,2.7,-1.5,-5.8,-10.2,-13.7,-16.2,-18.4,-19.2,-18.7,-16.2,-12.2,-7.2,-1.8,2.8,3.9,2,-4.9,-14.5,-25.1,13.2,14.2,14,14.4,14.3,12.8,9.3,5.5,1.1,-3.4,-7.1,-9.8,-11.8,-12.7,-12,-9.6,-6,-1.7,1.9,4.5,3.6,-2.1,-11.2,-21.5,-32,16.5,18.4,18.9,19,18.7,16.5,13.8,10.7,7.3,4.3,0.7,-2.5,-4.9,-6.1,-5.5,-3.8,-1.1,1.4,2.9,2.5,-1.6,-10.1,-19.9,-30.2,-39.6,15.4,17.1,17.5,18.1,17.9,16.2,14.5,13,11.3,9.3,7.1,4.1,1.3,-0.9,-1.8,-1.1,-0.1,0.3,-0.7,-4.9,-11.2,-20.1,-29.7,-39,-46.6,8.5,10.7,11.8,13,13.4,12.4,11.6,11.4,11.5,10.5,8.6,6.1,2.9,-0.3,-2.9,-3.8,-4.4,-6,-9.5,-15.4,-22.6,-30.8,-39.1,-46.7,-52.2,-2,1.1,3.5,5,5.6,5.4,5.5,5.9,6.8,6.9,5.5,2.8,-1.7,-6,-9.2,-11.7,-14.3,-17.6,-21.6,-27.6,-34.3,-41,-47.5,-52.9,-56.7,-11.5,-8.5,-6.1,-4.9,-4.1,-3.9,-3.4,-3.3,-2.7,-2.2,-3.1,-6.3,-10.9,-15.6,-19.2,-23,-27.3,-31,-34.7,-39.9,-45.2,-49.9,-54.4,-58,-60.7]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'c4a67c',
    wall2: 'd9ccb0',
    trim: 'cfb48a',
    base: 'a48f70',
    roof: 'a8977c',
    roof2: 'a5775a',
    glass: '2e2a26',
    door: '4c3626'
  },
  mat: {
    wall: 'stone_sandstone',
    wall2: 'plaster_lime',
    trim: 'stone_sandstone',
    base: 'stone_drywall',
    roof: 'gravel',
    roof2: 'tile_ceramic'
  },
  masses: [
    {
      of: { ring: [[45.8,-9.5],[37,-5.5],[43.2,7],[47.5,5.2],[46.3,2.6],[51.6,0.1]] },
      h: 5.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'classical', bay: 4, w: 1.1, h: 0.46 },
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { slot: 'roof2', type: 'gable', pitch: 22, dir: 65, over: 0.3 }
    },
    {
      of: { ring: [[58.8,8.7],[55.7,1.6],[43.2,7],[46.4,14.3]] },
      h: 4.2,
      floors: 1,
      face: 'cottage',
      roof: { slot: 'roof2', type: 'gable', pitch: 20, over: 0.4 }
    },
    {
      of: { ring: [[-138.8,64],[-135.9,68.6],[-97.4,49.6],[-102.6,43.9]] },
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 5 },
      roof: { slot: 'roof2', type: 'gable', pitch: 20, over: 0.4 }
    },
    {
      of: { rect: [-385.6,35.2,5.8,6,12] },
      h: 15,
      floors: 4,
      face: { bay: 99, n: 1, w: 0.9, h: 0.3, lights: [1,1], surround: 'flat' },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[-396,26],[-376,30],[-360,22],[-364,4],[-382,-4],[-398,6]] },
      h: 5,
      floors: 1,
      face: 'slits',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 } }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [97.5,-64.4],
      deg: 63,
      w: 12.2,
      h: 9.6,
      thick: 5.6,
      arches: [{"w":3.6,"h":6.4}],
      cornice: 'none',
      roof: { type: 'gable', dir: 153, rise: 2.2, over: 0.15, color: 'c4a67c', slot: 'wall', verge: 'coped' }
    },
    {
      t: 'rock',
      of: { ring: [[97,-54],[101,-34],[112,-20],[122,-24],[111,-36],[104,-62]] },
      h: 4.6,
      rough: 0.1,
      seed: 4,
      color: 'a48f70'
    },
    { t: 'wall', path: [[100.4,-58.6],[104.4,-50],[112.5,-33]], h: 11, thick: 3 },
    {
      t: 'tower',
      at: [114.5,-28.5],
      w: 8.4,
      d: 8.4,
      h: 14.6,
      deg: 63,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 1.4, h: 0.12, sillAt: 0.6, surround: 'none' },
      cornice: 'none',
      top: 'flat',
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 },
      parapet: 0.8
    },
    {
      t: 'wall',
      path: [[94.6,-70],[85,-92],[118,-139],[152,-143],[188,-138],[197,-118],[161,-52],[139,-36],[118,-28]],
      h: 6,
      thick: 1.6,
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 }
    },
    {
      t: 'tower',
      at: [85,-92],
      w: 7,
      d: 7,
      h: 9,
      deg: 0,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.35, h: 0.2, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 },
      near: 1
    },
    {
      t: 'tower',
      at: [118,-139],
      w: 7,
      d: 7,
      h: 9,
      deg: 20,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.35, h: 0.2, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 },
      near: 1
    },
    {
      t: 'tower',
      at: [190,-136],
      w: 7.4,
      d: 7.4,
      h: 9,
      deg: 10,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.35, h: 0.2, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 }
    },
    {
      t: 'tower',
      at: [161,-52],
      w: 7,
      d: 7,
      h: 9,
      deg: 30,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.35, h: 0.2, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 },
      near: 1
    },
    {
      t: 'wall',
      path: [[111,-26],[86,-8],[72,6],[63,25],[40,31],[0,39],[-40,53],[-95,70],[-140,80],[-190,86],[-240,78],[-300,70],[-345,62],[-398,42]],
      h: 6,
      thick: 1.6,
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 }
    },
    {
      t: 'tower',
      at: [86,-8],
      w: 6.6,
      d: 6.6,
      h: 8.6,
      deg: 40,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.35, h: 0.2, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 },
      near: 1
    },
    {
      t: 'tower',
      at: [63,25],
      w: 7,
      d: 7,
      h: 9,
      deg: 20,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.35, h: 0.2, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 }
    },
    {
      t: 'tower',
      at: [0,39],
      w: 6.6,
      d: 6.6,
      h: 8.6,
      deg: 12,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.35, h: 0.2, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 },
      near: 1
    },
    {
      t: 'tower',
      at: [-95,70],
      w: 7,
      d: 7,
      h: 9,
      deg: 14,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.35, h: 0.2, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 },
      near: 1
    },
    {
      t: 'tower',
      at: [-190,86],
      w: 7.6,
      d: 7.6,
      h: 9.4,
      deg: 0,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.35, h: 0.2, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 }
    },
    {
      t: 'tower',
      at: [-300,70],
      w: 7,
      d: 7,
      h: 9,
      deg: 6,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.35, h: 0.2, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 }
    },
    {
      t: 'wall',
      path: [[84,-92],[61,-85],[39,-66],[27,-38],[18,-20]],
      h: 6,
      thick: 1.6,
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 }
    },
    {
      t: 'gate',
      at: [14.6,-15.6],
      deg: 146,
      w: 9,
      h: 7.4,
      thick: 4.4,
      arches: [{"w":3,"h":4.6}],
      cornice: 'none',
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 }
    },
    {
      t: 'wall',
      path: [[10.4,-12.8],[-40,-15],[-78,-19],[-112,-21],[-150,-14],[-196,-34],[-232,-44],[-270,-50],[-318,-58],[-352,-46],[-400,-34],[-424,-10],[-414,24],[-398,42]],
      h: 6,
      thick: 1.6,
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 }
    },
    {
      t: 'tower',
      at: [-40,-15],
      w: 6.6,
      d: 6.6,
      h: 8.6,
      deg: 2,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.35, h: 0.2, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 },
      near: 1
    },
    {
      t: 'tower',
      at: [-112,-21],
      w: 7,
      d: 7,
      h: 9,
      deg: 0,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.35, h: 0.2, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 },
      near: 1
    },
    {
      t: 'tower',
      at: [-196,-34],
      w: 7,
      d: 7,
      h: 9,
      deg: 24,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.35, h: 0.2, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 },
      near: 1
    },
    {
      t: 'tower',
      at: [-270,-50],
      w: 7,
      d: 7,
      h: 9,
      deg: 10,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.35, h: 0.2, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 },
      near: 1
    },
    {
      t: 'tower',
      at: [-352,-46],
      w: 7.4,
      d: 7.4,
      h: 10,
      deg: 0,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.35, h: 0.2, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 }
    },
    {
      t: 'tower',
      at: [-424,-10],
      w: 8,
      d: 8,
      h: 10,
      deg: 20,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.35, h: 0.2, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 }
    },
    {
      t: 'wall',
      path: [[-176,-24],[-168,20],[-178,84]],
      h: 6.4,
      thick: 1.8,
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 }
    },
    {
      t: 'wall',
      path: [[-292,-54],[-284,10],[-292,68]],
      h: 7.4,
      thick: 1.8,
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 }
    },
    {
      t: 'tower',
      at: [-284,10],
      w: 9,
      d: 9,
      h: 10.6,
      deg: 4,
      stages: 1,
      belfry: false,
      face: { bay: 99, w: 0.35, h: 0.2, surround: 'none', lights: [1,1] },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 }
    },
    {
      t: 'wall',
      path: [[-420,0],[-392,-18],[-362,-14],[-336,0],[-334,24],[-352,40],[-398,42]],
      h: 7.4,
      thick: 1.8,
      ragged: 0.25,
      step: 3
    },
    {
      t: 'portico',
      near: 1,
      mass: 0,
      edge: 5,
      w: 5,
      depth: 2.6,
      h: 4.6,
      n: 4,
      r: 0.24,
      order: 'doric',
      ped: 1.2,
      steps: 3
    },
    { t: 'door', mass: 0, edge: 5, w: 1.4, h: 2.8 }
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
