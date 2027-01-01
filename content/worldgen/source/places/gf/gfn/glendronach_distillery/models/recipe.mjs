// Glendronach Distillery: The GlenDronach Distillery at Forgue: stone ranges round a courtyard, the still house with its tall wall of glass between rubble piers, a slim pale chimney, the twin-gabled warehouse that carries the red name board, and the arched visitor centre over the burn.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'glendronach_distillery',
  title: 'Glendronach Distillery',
  anchor: [-2.62517808,57.48485508],
  heading: -17,
  description: 'The GlenDronach Distillery at Forgue: stone ranges round a courtyard, the still house with its tall wall of glass between rubble piers, a slim pale chimney, the twin-gabled warehouse that carries the red name board, and the arched visitor centre over the burn.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -88.7,
    z: -26.3,
    step: 6,
    nx: 20,
    h: [-1.8,-2,-2.1,-2.1,-2.1,-2,-1.9,-1.8,-1.6,-1.5,-1.2,-0.9,-0.6,-0.3,0,0.3,0.6,0.9,1.3,1.7,-1.7,-1.9,-2,-2,-2,-1.9,-1.8,-1.7,-1.6,-1.4,-1.2,-0.9,-0.6,-0.4,-0.1,0.2,0.6,0.9,1.2,1.6,-1.6,-1.8,-1.8,-1.9,-1.8,-1.8,-1.7,-1.7,-1.5,-1.4,-1.2,-0.9,-0.7,-0.4,-0.1,0.2,0.5,0.9,1.2,1.5,-1.5,-1.6,-1.7,-1.7,-1.7,-1.7,-1.6,-1.6,-1.5,-1.3,-1.1,-0.9,-0.7,-0.4,-0.1,0.2,0.5,0.8,1.2,1.5,-1.3,-1.5,-1.6,-1.6,-1.6,-1.6,-1.5,-1.4,-1.4,-1.3,-1.1,-0.9,-0.7,-0.4,-0.2,0.1,0.4,0.8,1.2,1.5,-1.2,-1.4,-1.5,-1.5,-1.5,-1.5,-1.4,-1.3,-1.3,-1.2,-1,-0.9,-0.7,-0.4,-0.2,0,0.3,0.7,1.1,1.4,-1,-1.2,-1.3,-1.3,-1.3,-1.3,-1.3,-1.2,-1.2,-1.1,-1,-0.8,-0.7,-0.5,-0.3,0,0.3,0.7,1,1.3,-0.8,-1,-1.1,-1.2,-1.1,-1.1,-1.1,-1.1,-1.1,-1,-0.9,-0.8,-0.6,-0.4,-0.2,0,0.3,0.6,0.9,1.3,-0.6,-0.8,-0.9,-1,-1,-1,-1,-1,-0.9,-0.9,-0.8,-0.7,-0.6,-0.4,-0.2,0,0.3,0.6,0.9,1.3,-0.5,-0.6,-0.8,-0.8,-0.9,-0.9,-0.8,-0.9,-0.8,-0.8,-0.7,-0.7,-0.6,-0.4,-0.2,0,0.3,0.6,1,1.3]
  }
};

const design = {
  front: 3,
  tone: {
    wall: '8c847a',
    wall2: '8b867d',
    roof: '4b4e57',
    roof2: '55585c',
    trim: 'a39b8f',
    base: '7c756c',
    glass: '4e6170',
    door: '6e2b28'
  },
  mat: { wall: 'stone_drywall', wall2: 'plaster_lime', roof: 'slate', roof2: 'metal_painted', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-18.2,4.6],[-7.2,4.6],[-7.2,-14.4],[-18.2,-14.4]] },
      h: 8.2,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { ring: [[-18.2,19.9],[-7.2,19.9],[-7.2,4.6],[-18.2,4.6]] },
      h: 5.3,
      floors: 2,
      face: { style: 'cottage', bay: 3.1, w: 1, h: 0.52, head: 'flat', lights: [2,2], frame: '6e2b28', surround: 'lintel' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.25 }
    },
    {
      of: { ring: [[-7.2,20.2],[15.5,20.2],[15.5,12.1],[-7.2,12.1]] },
      h: 5.6,
      floors: 2,
      face: { style: 'cottage', bay: 3.4, w: 1, h: 0.5, head: 'flat', lights: [2,2], frame: '6e2b28', surround: 'lintel' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.25 }
    },
    {
      of: { ring: [[7.1,12.1],[15.6,12.1],[15.6,-4],[7.1,-4]] },
      h: 5.6,
      floors: 2,
      face: { style: 'cottage', bay: 3.4, w: 1, h: 0.5, head: 'flat', lights: [2,2], frame: '6e2b28', surround: 'lintel' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.25 }
    },
    {
      of: { ring: [[-7.2,-4],[15.6,-4],[15.6,-14.2],[-7.2,-14.2]] },
      h: 6.4,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1.05, h: 0.48, head: 'flat', lights: [2,2], frame: '6e2b28', surround: 'lintel' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.25 }
    },
    {
      of: { ring: [[-9.2,-14.2],[14.7,-14.2],[14.7,-20.7],[-9.2,-20.7]] },
      h: 4.6,
      face: { style: 'cottage', bay: 4, w: 1, h: 0.4, head: 'flat', surround: 'lintel', frame: '6e2b28' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.2 }
    },
    {
      of: { ring: [[-84.4,21.3],[-69.55,21.3],[-69.55,-21.8],[-84.4,-21.8]] },
      slot: 'wall2',
      h: 5.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.05, verge: 'none', slot: 'roof2' }
    },
    {
      of: { ring: [[-69.55,21.3],[-54.7,21.3],[-54.7,-21.8],[-69.55,-21.8]] },
      slot: 'wall2',
      h: 5.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.05, verge: 'none', slot: 'roof2' },
      faces: {  }
    },
    {
      of: { ring: [[-51.4,20.7],[-44.4,20.7],[-44.4,0.4],[-51.4,0.4]] },
      h: 4.6,
      face: { style: 'cottage', bay: 4, w: 1, h: 0.4, head: 'flat', frame: '6e2b28' },
      faces: { "0": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.1, verge: 'coped', verge2: true }
    },
    {
      of: { ring: [[-44.4,20.3],[-31.6,20.3],[-31.6,8.4],[-44.4,8.4]] },
      h: 4.2,
      face: { style: 'cottage', bay: 4.2, w: 1, h: 0.36, head: 'flat', frame: '6e2b28' },
      faces: { "0": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 37, dir: 0, over: 0.2 }
    },
    {
      of: { ring: [[-31.6,20],[-23.6,20],[-23.6,9.4],[-31.6,9.4]] },
      h: 3.2,
      face: 'blank',
      faces: {  },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 35, dir: 0, over: 0.2 }
    },
    {
      of: { ring: [[-44.4,8.4],[-35.5,8.4],[-35.5,0.4],[-44.4,0.4]] },
      h: 3.4,
      face: { style: 'cottage', bay: 4, w: 1, h: 0.4, head: 'flat', frame: '6e2b28' },
      base: false,
      cornice: 'none',
      roof: { type: 'shed', down: -90, pitch: 18, over: 0.2 }
    },
    {
      of: { ring: [[-54.7,-4],[-51.9,-4],[-51.9,-21],[-54.7,-21]] },
      slot: 'wall2',
      h: 2.7,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'shed', down: 0, pitch: 16, over: 0.15, slot: 'roof2' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'wall2',
      color: '9c7767',
      at: [[-18.22,0.35,-4.1,0.1,2.15,12.8,0],[-18.22,7.05,-4.1,0.1,0.85,12.8,0]]
    },
    {
      t: 'window',
      at: [-18.2,-4.1],
      deg: 90,
      y: 2.55,
      w: 12.5,
      h: 4.4,
      head: 'flat',
      lights: [10,4],
      frame: 'b9b7b0',
      surround: 'none'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c9c6bd',
      near: 2,
      at: [[-18.3,2.45,-4.1,0.28,0.12,12.9,0],[-18.3,6.95,-4.1,0.28,0.12,12.9,0]]
    },
    {
      t: 'window',
      near: 2,
      at: [-18.275,-9.4],
      deg: 90,
      y: 0.95,
      w: 1.5,
      h: 0.62,
      head: 'flat',
      lights: [2,1],
      frame: 'c9c6bd',
      surround: 'none'
    },
    {
      t: 'window',
      near: 2,
      at: [-18.275,-5.9],
      deg: 90,
      y: 0.95,
      w: 1.5,
      h: 0.62,
      head: 'flat',
      lights: [2,1],
      frame: 'c9c6bd',
      surround: 'none'
    },
    {
      t: 'window',
      near: 2,
      at: [-18.275,-2.4],
      deg: 90,
      y: 0.95,
      w: 1.5,
      h: 0.62,
      head: 'flat',
      lights: [2,1],
      frame: 'c9c6bd',
      surround: 'none'
    },
    {
      t: 'window',
      near: 2,
      at: [-18.275,1.1],
      deg: 90,
      y: 0.95,
      w: 1.5,
      h: 0.62,
      head: 'flat',
      lights: [2,1],
      frame: 'c9c6bd',
      surround: 'none'
    },
    { t: 'turned', slot: 'wall2', color: 'aab4bb', at: [-4.6,-2], n: 16, layers: [[0,0.86],[15.2,0.8]] },
    {
      t: 'turned',
      slot: 'wall2',
      color: '35383d',
      at: [-4.6,-2],
      n: 16,
      layers: [[15.2,0.8],[15.5,0.84],[16.6,1.12],[17,1.14],[17,0.7],[15.4,0.6]]
    },
    { t: 'boxes', slot: 'wall2', color: '4a4c50', at: [[-12.7,9,8.2,1.9,1.6,1.9,0]] },
    { t: 'boxes', slot: 'trim', color: '2f3135', at: [[-12.7,10.6,8.2,2.5,0.16,2.5,0],[-12.7,10.76,8.2,1.7,0.14,1.7,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '6a6d72',
      near: 3,
      at: [[-12.7,9.25,8.2,2.04,0.1,2.04,0],[-12.7,9.6,8.2,2.04,0.1,2.04,0],[-12.7,9.95,8.2,2.04,0.1,2.04,0],[-12.7,10.3,8.2,2.04,0.1,2.04,0]]
    },
    { t: 'door', mass: 1, edge: 3, u: 0.3, w: 1.1, h: 2.1, color: '6e2b28' },
    { t: 'door', mass: 2, edge: 0, u: 0.6, w: 2.6, h: 2.8, color: '6e2b28', near: 2 },
    { t: 'chimneys', at: [[-12.7,19.4,9.9,1.2,0.7],[14.8,16.1,10,0.7,1.2]] },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '827d74',
      near: 1,
      at: [[-84.2,0,-22.14,0.36,5.1,0.24,0],[-79.4,0,-22.14,0.36,5.1,0.24,0],[-74.5,0,-22.14,0.36,5.1,0.24,0],[-64.6,0,-22.14,0.36,5.1,0.24,0],[-59.7,0,-22.14,0.36,5.1,0.24,0],[-54.9,0,-22.14,0.36,5.1,0.24,0]]
    },
    {
      t: 'sign',
      text: 'THE GLENDRONACH DISTILLERY',
      at: [-69.55,-22.23],
      deg: 180,
      y: 4.5,
      h: 0.52,
      w: 8,
      color: 'e9e4d8',
      board: '8c2c2c'
    },
    { t: 'boxes', slot: 'paint', color: '8c2c2c', near: 1, at: [[-69.55,0,-22.1,1.05,2.1,0.12,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '35373a',
      near: 2,
      at: [[-82,0.5,-22.08,0.7,0.35,0.1,0],[-77,0.5,-22.08,0.7,0.35,0.1,0],[-72.4,0.5,-22.08,0.7,0.35,0.1,0],[-66.7,0.5,-22.08,0.7,0.35,0.1,0],[-62,0.5,-22.08,0.7,0.35,0.1,0],[-57,0.5,-22.08,0.7,0.35,0.1,0]]
    },
    {
      t: 'window',
      mass: 8,
      edge: 0,
      u: 0.5,
      y: 0,
      w: 3.7,
      h: 3.5,
      head: 'round',
      lights: [4,3],
      frame: '6e2b28',
      surround: 'arch',
      trim: 'a39b8f'
    },
    { t: 'rose', mass: 8, edge: 0, u: 0.5, y: 5.6, r: 0.62, petals: 0 },
    {
      t: 'window',
      mass: 9,
      edge: 0,
      x: 2.3,
      y: 0.7,
      w: 2.5,
      h: 2.5,
      head: 'round',
      lights: [2,2],
      frame: '6e2b28',
      surround: 'arch',
      trim: 'a39b8f'
    },
    {
      t: 'window',
      mass: 9,
      edge: 0,
      x: 6.2,
      y: 0.7,
      w: 2.5,
      h: 2.5,
      head: 'round',
      lights: [2,2],
      frame: '6e2b28',
      surround: 'arch',
      trim: 'a39b8f'
    },
    {
      t: 'window',
      mass: 9,
      edge: 0,
      x: 10.1,
      y: 0.7,
      w: 2.5,
      h: 2.5,
      head: 'round',
      lights: [2,2],
      frame: '6e2b28',
      surround: 'arch',
      trim: 'a39b8f'
    },
    { t: 'door', mass: 10, edge: 0, x: 2, w: 1.2, h: 2.1, color: '9b2e2c' },
    { t: 'door', mass: 10, edge: 0, x: 5.4, w: 1.2, h: 2.1, color: '9b2e2c' },
    { t: 'turned', slot: 'paint', color: 'c6cace', at: [-20.6,17.6], n: 14, layers: [[0,1.25],[4,1.25],[4.5,0.5]] },
    { t: 'turned', slot: 'paint', color: 'c6cace', at: [-20.6,14.4], n: 14, layers: [[0,1.25],[4,1.25],[4.5,0.5]] }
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
