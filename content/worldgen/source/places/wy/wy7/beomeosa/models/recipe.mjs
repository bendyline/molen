// Beomeosa: Beomeosa, the Daeungjeon main hall: a small three-bay hall with dancheong painted brackets in green and red under a heavy grey tile roof, raised on a high stone terrace with a broad triple stair, and the three-storey stone pagoda of the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'beomeosa',
  title: 'Beomeosa',
  anchor: [129.0681499,35.2839365],
  heading: -0.151525,
  description: 'Beomeosa, the Daeungjeon main hall: a small three-bay hall with dancheong painted brackets in green and red under a heavy grey tile roof, raised on a high stone terrace with a broad triple stair, and the three-storey stone pagoda of the court.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -12.1,
    z: -14.5,
    step: 6,
    nx: 8,
    h: [3,1.4,0.1,-1.2,-2.1,-2.8,-3.6,-4.3,2.9,1.3,0.1,-1.1,-1.9,-2.6,-3.4,-4,2.7,1.1,0,-0.9,-1.8,-2.5,-3.3,-3.7,2.5,0.8,0,-0.9,-1.6,-2.4,-3.2,-3.6,2.2,0.7,0,-0.8,-1.5,-2.3,-3,-3.7,2.1,0.9,0.1,-0.7,-1.4,-2.2,-2.9,-3.7]
  }
};

const design = {
  front: 1,
  eastern: 'kr',
  tone: { wall: '8a3a30', wall2: '3f7a66', roof: '595d62', trim: '3f7a66', base: 'a79c88', glass: '2c2220', door: '74342a' },
  mat: { wall: 'wood_painted_lap', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-1.2,0,13.4,15.4,0] },
      h: 2.6,
      floors: 1,
      face: 'blank',
      slot: 'base',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-1.8,0,8.4,11.4,0] },
      y: 2.6,
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 3.6, w: 2.5, h: 0.72, sillAt: 0.03, frame: '3f7a66', glass: '2c2220' },
      faces: { "0": 'blank', "2": 'blank', "3": 'blank' },
      base: { h: 0.35, out: 0.4, color: 'a79c88' },
      cornice: 'none',
      roof: {
        type: 'irimoya',
        pitch: 34,
        over: 2.1,
        gablet: 0.82,
        dir: 90,
        lift: 0.9,
        rafters: '3f7a66',
        brackets: '4a8470',
        gableColor: '8a3a30',
        cap: '45494e'
      }
    }
  ],
  parts: [
    { t: 'colonnade', mass: 1, edges: [1], depth: 0.5, h: 3.5, bay: 3.8, r: 0.24, roof: 0, color: '8a3a30' },
    { t: 'box', at: [2.75,5.3,0], size: [0.18,1,3], color: '1b1a1a' },
    { t: 'box', at: [2.86,5.55,0], size: [0.06,0.5,2.3], color: 'ded8c6' },
    { t: 'bands', mass: 1, ys: [3.3], h: 0.45, d: 0.12, color: '3f7a66' },
    { t: 'steps', at: [6.4,0], deg: -90, w: 9, h: 2.6, n: 10, out: 0.3, color: 'b9b2a0' },
    { t: 'rods', lines: [[[5.4,2.9,-4.6],[9.4,0.3,-4.6],0.22]], color: 'b9b2a0' },
    { t: 'rods', lines: [[[5.4,2.9,-1.6],[9.4,0.3,-1.6],0.22]], color: 'b9b2a0' },
    { t: 'rods', lines: [[[5.4,2.9,1.6],[9.4,0.3,1.6],0.22]], color: 'b9b2a0' },
    { t: 'rods', lines: [[[5.4,2.9,4.6],[9.4,0.3,4.6],0.22]], color: 'b9b2a0' },
    { t: 'box', at: [19,0,-9], size: [3,0.7,3], color: 'a79c88' },
    { t: 'box', at: [19,0.7,-9], size: [2.3,0.8,2.3], color: 'a79c88' },
    { t: 'box', at: [19,1.5,-9], size: [1.5,1.2,1.5], color: 'a79c88' },
    { t: 'box', at: [19,2.7,-9], size: [2.3,0.3,2.3], color: '948a78' },
    { t: 'box', at: [19,3,-9], size: [1.15,0.7,1.15], color: 'a79c88' },
    { t: 'box', at: [19,3.7,-9], size: [1.9,0.3,1.9], color: '948a78' },
    { t: 'box', at: [19,4.05,-9], size: [0.95,0.55,0.95], color: 'a79c88' },
    { t: 'box', at: [19,4.6,-9], size: [1.6,0.3,1.6], color: '948a78' },
    { t: 'turned', at: [19,-9], layers: [[4.9,0.25],[5.4,0.35],[6.2,0.05]], color: 'a79c88', n: 8 }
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
