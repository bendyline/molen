// Golden Buddha (statue): The Phra Maha Mondop of Wat Traimit, which houses the Golden Buddha: stepped white marble storeys with gilded gables and a tall golden tiered spire. Two white lions sit at the foot of the front stair.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wat_traimit_golden_buddha_shrine',
  title: 'Golden Buddha (statue)',
  anchor: [100.51397549,13.73807898],
  heading: 0,
  description: 'The Phra Maha Mondop of Wat Traimit, which houses the Golden Buddha: stepped white marble storeys with gilded gables and a tall golden tiered spire. Two white lions sit at the foot of the front stair.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-7.88,3.11],[-5.56,2.82],[-4.4,12.39],[-2.37,12.1],[-1.79,16.74],[7.49,15.58],[6.91,11.52],[8.65,11.23],[7.49,1.94],[9.81,1.65],[8.65,-8.5],[6.33,-8.21],[5.46,-13.72],[3.43,-13.43],[3.14,-16.91],[1.11,-16.62],[1.11,-18.07],[-4.69,-17.49],[-4.4,-15.46],[-6.43,-15.17],[-5.85,-11.11],[-7.59,-10.82],[-7.01,-5.89],[-8.75,-5.02]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'efece4', trim: 'dba63a', roof: 'e3ded2', base: 'd8d4ca', glass: '3a2e28', door: '7a1f18', gold: 'dba63a' },
  mat: { wall: 'stone_marble', roof: 'tile_glazed', trim: 'stone_marble', base: 'stone_marble' },
  masses: [
    {
      of: 'plan',
      y: 0,
      h: 6.2,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.3,
        h: 0.62,
        surround: 'pediment',
        trim: 'dba63a',
        frame: 'dba63a',
        glass: '3a2a20'
      },
      base: { h: 0.6, out: 0.3 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9, coping: 'efece4' }
    },
    {
      of: { rect: [0.5,-1.75,14.6,22.5,0] },
      y: 6.2,
      h: 5.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.3,
        h: 0.62,
        surround: 'pediment',
        trim: 'dba63a',
        frame: 'dba63a',
        glass: '3a2a20'
      },
      base: { h: 0.6, out: 0.3 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9, coping: 'efece4' }
    },
    {
      of: { rect: [0,-1,11.6,15,0] },
      y: 11.8,
      h: 5.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.3,
        h: 0.62,
        surround: 'pediment',
        trim: 'dba63a',
        frame: 'dba63a',
        glass: '3a2a20'
      },
      base: { h: 0.6, out: 0.3 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9, coping: 'efece4' }
    },
    {
      of: { rect: [0,-1,10,10,0] },
      y: 17.2,
      h: 6,
      floors: 1,
      color: 'efece4',
      face: { style: 'arched', bay: 2.4, w: 1, h: 0.62, surround: 'pediment', trim: 'dba63a', frame: 'dba63a' },
      cornice: 'band',
      corniceColor: 'dba63a',
      roof: { type: 'flared', rise: 2.4, over: 1.1, lift: 0.5, color: 'dba63a', trim: 'b8802c' }
    },
    {
      of: { rect: [0,-1,8,8,0] },
      y: 24,
      h: 2.2,
      floors: 1,
      color: 'efece4',
      face: { style: 'arched', bay: 2.4, w: 1, h: 0.62, surround: 'pediment', trim: 'dba63a', frame: 'dba63a' },
      cornice: 'band',
      corniceColor: 'dba63a',
      roof: { type: 'flared', rise: 2, over: 1.1, lift: 0.5, color: 'dba63a', trim: 'b8802c' }
    },
    {
      of: { rect: [0,-1,6,6,0] },
      y: 27.4,
      h: 1.8,
      floors: 1,
      color: 'efece4',
      face: { style: 'arched', bay: 2.4, w: 1, h: 0.62, surround: 'pediment', trim: 'dba63a', frame: 'dba63a' },
      cornice: 'band',
      corniceColor: 'dba63a',
      roof: { type: 'flared', rise: 1.8, over: 1.1, lift: 0.5, color: 'dba63a', trim: 'b8802c' }
    },
    {
      of: { rect: [0,-1,4.4,4.4,0] },
      y: 30.4,
      h: 1.4,
      floors: 1,
      color: 'efece4',
      face: { style: 'arched', bay: 2.4, w: 1, h: 0.62, surround: 'pediment', trim: 'dba63a', frame: 'dba63a' },
      cornice: 'band',
      corniceColor: 'dba63a',
      roof: { type: 'flared', rise: 1.6, over: 1.1, lift: 0.5, color: 'dba63a', trim: 'b8802c' }
    },
    {
      of: { rect: [0,6.6,5,3,0] },
      y: 17.2,
      h: 3.4,
      floors: 1,
      color: 'efece4',
      face: { style: 'arched', bay: 4, w: 1.8, h: 0.75, trim: 'dba63a', frame: 'dba63a' },
      cornice: 'band',
      corniceColor: 'dba63a',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.5, gableColor: 'dba63a', color: 'dba63a', verge: 'board' }
    },
    {
      of: { rect: [-6.3,-1,5,3,90] },
      y: 17.2,
      h: 3.4,
      floors: 1,
      color: 'efece4',
      face: { style: 'arched', bay: 4, w: 1.8, h: 0.75, trim: 'dba63a', frame: 'dba63a' },
      cornice: 'band',
      corniceColor: 'dba63a',
      roof: { type: 'gable', pitch: 52, dir: 180, over: 0.5, gableColor: 'dba63a', color: 'dba63a', verge: 'board' }
    },
    {
      of: { rect: [6.3,-1,5,3,90] },
      y: 17.2,
      h: 3.4,
      floors: 1,
      color: 'efece4',
      face: { style: 'arched', bay: 4, w: 1.8, h: 0.75, trim: 'dba63a', frame: 'dba63a' },
      cornice: 'band',
      corniceColor: 'dba63a',
      roof: { type: 'gable', pitch: 52, dir: 180, over: 0.5, gableColor: 'dba63a', color: 'dba63a', verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,-1],
      layers: [[33,2.3],[33.7,2],[34.4,1.3],[35,1.45],[35.4,1],[36.2,1.1],[36.6,0.7],[38,0.55],[38.4,0.75],[38.8,0.45],[40.6,0.28],[41,0.42],[41.4,0.2],[45.5,0.05]],
      n: 12,
      slot: 'trim',
      color: 'dba63a'
    },
    {
      t: 'turned',
      at: [-5.6,-11.8],
      layers: [[11.8,0.935],[12.82,0.85],[12.99,1.36],[13.670000000000002,0.68],[13.925,0.9774999999999999],[14.520000000000001,0.51],[14.775,0.7224999999999999],[15.370000000000001,0.34],[16.05,0.3825],[16.39,0.17],[18.175,0.04]],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'dba63a',
      near: 1
    },
    {
      t: 'turned',
      at: [6.6,-11.8],
      layers: [[11.8,0.935],[12.82,0.85],[12.99,1.36],[13.670000000000002,0.68],[13.925,0.9774999999999999],[14.520000000000001,0.51],[14.775,0.7224999999999999],[15.370000000000001,0.34],[16.05,0.3825],[16.39,0.17],[18.175,0.04]],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'dba63a',
      near: 1
    },
    {
      t: 'turned',
      at: [-5.6,8.3],
      layers: [[11.8,0.935],[12.82,0.85],[12.99,1.36],[13.670000000000002,0.68],[13.925,0.9774999999999999],[14.520000000000001,0.51],[14.775,0.7224999999999999],[15.370000000000001,0.34],[16.05,0.3825],[16.39,0.17],[18.175,0.04]],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'dba63a',
      near: 1
    },
    {
      t: 'turned',
      at: [6.6,8.3],
      layers: [[11.8,0.935],[12.82,0.85],[12.99,1.36],[13.670000000000002,0.68],[13.925,0.9774999999999999],[14.520000000000001,0.51],[14.775,0.7224999999999999],[15.370000000000001,0.34],[16.05,0.3825],[16.39,0.17],[18.175,0.04]],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'dba63a',
      near: 1
    },
    {
      t: 'turned',
      at: [-4.8,-7.5],
      layers: [[17.2,0.77],[18.04,0.7],[18.18,1.1199999999999999],[18.74,0.5599999999999999],[18.95,0.8049999999999999],[19.439999999999998,0.42],[19.65,0.595],[20.14,0.27999999999999997],[20.7,0.315],[20.98,0.13999999999999999],[22.45,0.04]],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'dba63a',
      near: 1
    },
    {
      t: 'turned',
      at: [4.8,-7.5],
      layers: [[17.2,0.77],[18.04,0.7],[18.18,1.1199999999999999],[18.74,0.5599999999999999],[18.95,0.8049999999999999],[19.439999999999998,0.42],[19.65,0.595],[20.14,0.27999999999999997],[20.7,0.315],[20.98,0.13999999999999999],[22.45,0.04]],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'dba63a',
      near: 1
    },
    {
      t: 'turned',
      at: [-4.8,5.5],
      layers: [[17.2,0.77],[18.04,0.7],[18.18,1.1199999999999999],[18.74,0.5599999999999999],[18.95,0.8049999999999999],[19.439999999999998,0.42],[19.65,0.595],[20.14,0.27999999999999997],[20.7,0.315],[20.98,0.13999999999999999],[22.45,0.04]],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'dba63a',
      near: 1
    },
    {
      t: 'turned',
      at: [4.8,5.5],
      layers: [[17.2,0.77],[18.04,0.7],[18.18,1.1199999999999999],[18.74,0.5599999999999999],[18.95,0.8049999999999999],[19.439999999999998,0.42],[19.65,0.595],[20.14,0.27999999999999997],[20.7,0.315],[20.98,0.13999999999999999],[22.45,0.04]],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'dba63a',
      near: 1
    },
    {
      t: 'turned',
      at: [-7,1],
      layers: [[6.2,0.8800000000000001],[7.16,0.8],[7.32,1.2800000000000002],[7.960000000000001,0.6400000000000001],[8.2,0.9199999999999999],[8.760000000000002,0.48],[9,0.68],[9.56,0.32000000000000006],[10.2,0.36000000000000004],[10.52,0.16000000000000003],[12.2,0.04]],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'dba63a',
      near: 1
    },
    {
      t: 'turned',
      at: [7.8,0],
      layers: [[6.2,0.8800000000000001],[7.16,0.8],[7.32,1.2800000000000002],[7.960000000000001,0.6400000000000001],[8.2,0.9199999999999999],[8.760000000000002,0.48],[9,0.68],[9.56,0.32000000000000006],[10.2,0.36000000000000004],[10.52,0.16000000000000003],[12.2,0.04]],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'dba63a',
      near: 1
    },
    {
      t: 'turned',
      at: [2.4,15],
      layers: [[6.2,0.8800000000000001],[7.16,0.8],[7.32,1.2800000000000002],[7.960000000000001,0.6400000000000001],[8.2,0.9199999999999999],[8.760000000000002,0.48],[9,0.68],[9.56,0.32000000000000006],[10.2,0.36000000000000004],[10.52,0.16000000000000003],[12.2,0.04]],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'dba63a',
      near: 1
    },
    {
      t: 'turned',
      at: [-2.4,-15],
      layers: [[6.2,0.8800000000000001],[7.16,0.8],[7.32,1.2800000000000002],[7.960000000000001,0.6400000000000001],[8.2,0.9199999999999999],[8.760000000000002,0.48],[9,0.68],[9.56,0.32000000000000006],[10.2,0.36000000000000004],[10.52,0.16000000000000003],[12.2,0.04]],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'dba63a',
      near: 1
    },
    { t: 'steps', mass: 0, edge: 4, n: 14, w: 7, h: 5.4, out: 6, color: 'e4e1d8', slot: 'base' },
    { t: 'door', mass: 1, edge: 0, w: 2.2, h: 3.8, color: '7a1f18', surround: 'flat' },
    {
      t: 'front',
      mass: 1,
      edge: 0,
      shape: 'triangle',
      w: 6,
      h: 3,
      thick: 0.35,
      out: 0.1,
      color: 'dba63a',
      finial: 'spire'
    },
    {
      t: 'front',
      mass: 0,
      edge: 4,
      shape: 'triangle',
      w: 6.4,
      h: 2.6,
      thick: 0.35,
      out: 0.1,
      color: 'dba63a',
      finial: 'spire'
    },
    {
      t: 'front',
      near: 1,
      mass: 1,
      edge: 1,
      shape: 'triangle',
      w: 6,
      h: 2.6,
      thick: 0.35,
      out: 0.1,
      color: 'dba63a',
      finial: 'spire'
    },
    {
      t: 'front',
      near: 1,
      mass: 1,
      edge: 3,
      shape: 'triangle',
      w: 6,
      h: 2.6,
      thick: 0.35,
      out: 0.1,
      color: 'dba63a',
      finial: 'spire'
    },
    { t: 'door', mass: 0, edge: 4, w: 2.4, h: 3.6, y: 0, color: '7a1f18', surround: 'flat' },
    { t: 'box', slot: 'base', color: 'd8d4ca', at: [8.5,0,24], size: [1.3,1.3,1.9], deg: -7 },
    {
      t: 'statue',
      kind: 'lion',
      pose: 'sit',
      at: [8.5,24],
      y: 1.3,
      deg: -7,
      h: 2.7,
      pedestal: [0,0],
      color: 'f3f1ea',
      slot: 'base'
    },
    { t: 'box', slot: 'base', color: 'd8d4ca', at: [-0.7,0,25.1], size: [1.3,1.3,1.9], deg: -7 },
    {
      t: 'statue',
      kind: 'lion',
      pose: 'sit',
      at: [-0.7,25.1],
      y: 1.3,
      deg: -7,
      h: 2.7,
      pedestal: [0,0],
      color: 'f3f1ea',
      slot: 'base'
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
