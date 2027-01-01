// Jameh Mosque of Saveh: Brick Friday mosque round an open court: two tall framed iwans facing each other, two-storey arched galleries between them, a blue-patterned dome behind the southern iwan and a thick patterned minaret stump without a cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jameh_mosque_of_saveh',
  title: 'Jameh Mosque of Saveh',
  anchor: [50.36293491,35.0100532],
  heading: 42,
  description: 'Brick Friday mosque round an open court: two tall framed iwans facing each other, two-storey arched galleries between them, a blue-patterned dome behind the southern iwan and a thick patterned minaret stump without a cap.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -28.7,
    z: -41.2,
    step: 6,
    nx: 11,
    h: [-0.7,-1,-1.3,-1.6,-1.8,-1.9,-2,-2.3,-2.7,-3,-3,-1,-1,-1.1,-1.3,-1.6,-1.9,-2,-2.3,-2.8,-3,-3,-1,-1,-1,-1.1,-1.4,-1.6,-1.9,-2.2,-2.5,-2.8,-3,-1,-1,-1,-1,-1.1,-1.4,-1.6,-1.9,-2.2,-2.5,-2.7,-0.7,-0.9,-0.8,-0.8,-0.9,-1.1,-1.2,-1.5,-1.9,-2.2,-2.3,-0.4,-0.5,-0.4,-0.4,-0.5,-0.5,-0.6,-0.9,-1.5,-2,-2,-0.1,-0.1,0,0,-0.2,-0.2,0,-0.5,-1.2,-1.7,-1.9,0.1,0,0.1,0.1,0,0,-0.1,-0.4,-1,-1.5,-1.8,0.3,0.1,0.1,0.1,0.1,0,-0.2,-0.5,-1,-1.3,-1.5,0.4,0.2,0.1,0.1,0.1,0.1,-0.1,-0.4,-0.8,-1,-1.3,0.4,0.2,0,0.1,0.1,0.1,0,-0.4,-0.8,-1,-1.1,0.3,0,-0.1,-0.1,0.1,0,-0.3,-0.6,-0.9,-1.2,-1.4,0.2,-0.3,-0.4,-0.4,-0.3,-0.4,-0.6,-0.9,-1.3,-1.7,-2,0,-0.5,-0.9,-0.9,-0.8,-0.8,-0.9,-1.5,-2,-2.4,-2.6,-0.4,-0.9,-1.2,-1.4,-1.4,-1.3,-1.7,-2.3,-2.8,-3.2,-3.2]
  }
};

const design = {
  tone: { wall: 'b59a74', trim: 'c8ae86', roof: 'a18866', base: '937b5c', glass: '3e3224', door: '4a3526' },
  mat: { wall: 'brick', roof: 'brick' },
  masses: [
    {
      of: { rect: [-20,4,9,50,0] },
      h: 8,
      floors: [4,3.6],
      faces: {
        "0": 'blank',
        "1": { style: 'arched', bay: 4.2, w: 3, h: 0.78, head: 'pointed', sillAt: 0.05, glass: '3e3224' },
        "2": 'blank',
        "3": 'blank'
      },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [20,4,9,50,0] },
      h: 8,
      floors: [4,3.6],
      faces: {
        "0": 'blank',
        "1": 'blank',
        "2": 'blank',
        "3": { style: 'arched', bay: 4.2, w: 3, h: 0.78, head: 'pointed', sillAt: 0.05, glass: '3e3224' }
      },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [0,26,31,8,0] },
      h: 8,
      floors: [4,3.6],
      faces: {
        "0": 'blank',
        "1": 'blank',
        "2": { style: 'arched', bay: 4.2, w: 3, h: 0.78, head: 'pointed', sillAt: 0.05, glass: '3e3224' },
        "3": 'blank'
      },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [0,-27,49,20,0] },
      h: 8,
      floors: [4,3.6],
      faces: {
        "0": { style: 'arched', bay: 4.2, w: 3, h: 0.78, head: 'pointed', sillAt: 0.05, glass: '3e3224' },
        "1": 'blank',
        "2": 'blank',
        "3": 'blank'
      },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [0,-18.4,17,5,0] },
      h: 16.5,
      face: 'blank',
      faces: { "0": { style: 'arched', bay: 13, w: 0.1, h: 0.1 } },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [0,23,15,5,0] },
      h: 14,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'window', mass: 4, edge: 0, y: 0, w: 10.4, h: 13.6, head: 'pointed', glass: '6e5940', frame: 'd0b890' },
    { t: 'window', mass: 5, edge: 2, y: 0, w: 9, h: 11.6, head: 'pointed', glass: '6e5940', frame: 'd0b890' },
    { t: 'window', mass: 4, edge: 0, x: 1.7000000000000002, y: 1, w: 1.6, h: 3.4, head: 'pointed', glass: '4a3a28' },
    { t: 'window', mass: 4, edge: 0, x: 1.7000000000000002, y: 6, w: 1.6, h: 3.4, head: 'pointed', glass: '4a3a28' },
    { t: 'window', mass: 4, edge: 0, x: 15.3, y: 1, w: 1.6, h: 3.4, head: 'pointed', glass: '4a3a28' },
    { t: 'window', mass: 4, edge: 0, x: 15.3, y: 6, w: 1.6, h: 3.4, head: 'pointed', glass: '4a3a28' },
    { t: 'window', mass: 5, edge: 2, x: 1.5, y: 1, w: 1.6, h: 3.4, head: 'pointed', glass: '4a3a28' },
    { t: 'window', mass: 5, edge: 2, x: 1.5, y: 6, w: 1.6, h: 3.4, head: 'pointed', glass: '4a3a28' },
    { t: 'window', mass: 5, edge: 2, x: 13.5, y: 1, w: 1.6, h: 3.4, head: 'pointed', glass: '4a3a28' },
    { t: 'window', mass: 5, edge: 2, x: 13.5, y: 6, w: 1.6, h: 3.4, head: 'pointed', glass: '4a3a28' },
    { t: 'door', mass: 4, edge: 0, w: 2.4, h: 3.4, head: 'pointed' },
    {
      t: 'dome',
      at: [0,-28.5],
      y: 8.6,
      r: 7,
      drum: 4.6,
      rise: 7.6,
      shape: 'pointed',
      n: 20,
      ribs: 16,
      dome: '8f9a8c',
      wins: 8
    },
    { t: 'turned', at: [0,-28.5], layers: [[11.4,7.12],[12.6,7.12]], n: 20, color: '4f7680' },
    {
      t: 'turned',
      at: [18.5,31],
      layers: [[0,2.5],[6,2.35],[6.3,2.5],[15,2.05],[15.4,2.2],[16.2,2.1]],
      n: 16,
      color: 'b79c76'
    },
    { t: 'turned', near: 1, at: [18.5,31], layers: [[7.6,2.5],[8.4,2.46]], n: 16, color: '8f7656' },
    { t: 'turned', near: 1, at: [18.5,31], layers: [[10.4,2.5],[11.200000000000001,2.46]], n: 16, color: '8f7656' },
    { t: 'turned', near: 1, at: [18.5,31], layers: [[13.2,2.5],[14,2.46]], n: 16, color: '8f7656' },
    { t: 'box', at: [0,0.02,5], size: [8,0.35,12], color: '4a8aa0' }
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
