// Church of Saint John the Baptist (Belém): The Church of Saint John the Baptist in Belém: a small baroque chapel with a tall cream front framed by ochre pilasters in pairs, a heavy middle cornice, a doorway with a curved crown and a pediment with pinnacles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_saint_john_the_baptist_belem',
  title: 'Church of Saint John the Baptist (Belém)',
  anchor: [-48.5026461,-1.4574739],
  heading: 144,
  description: 'The Church of Saint John the Baptist in Belém: a small baroque chapel with a tall cream front framed by ochre pilasters in pairs, a heavy middle cornice, a doorway with a curved crown and a pediment with pinnacles.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[8.48,-10.71],[-1.78,-17.42],[-8.66,-6.93],[-8.58,17.85],[8.74,17.88]]}],
  parts: [],
  ground: {
    x: -13.4,
    z: -22.2,
    step: 6,
    nx: 6,
    h: [-1.7,-1.4,-1.2,-0.9,-0.6,-0.6,-1.5,-1.2,-1,-0.6,-0.3,-0.2,-1.3,-1,-0.7,-0.2,0.2,0.4,-1.1,-0.8,-0.4,0.1,0.6,1.1,-1.1,-0.5,0,0.5,1,1.5,-1.1,-0.5,0.3,0.9,1.4,1.9,-1.2,-0.5,0.2,1,1.7,2.2,-1.3,-0.7,0,0.8,1.6,2.6,-1.5,-0.9,-0.3,0.4,1.3,2.2]
  }
};

const design = {
  tone: { wall: 'e6dcc2', trim: 'c8953f', roof: 'a4553a', base: 'b39465', glass: '333b40', door: '33513e' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: 2,
      face: { style: 'arched', bay: 5, w: 1.2, h: 0.35 },
      faces: { "3": 'blank' },
      base: { h: 0.8 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { rect: [0,17.1,17.2,1.4000000000000021,0] },
      h: 14,
      floors: [8,6],
      face: 'blank',
      base: { h: 1.4, out: 0.14 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'front', mass: 1, edge: 0, shape: 'triangle', w: 12.4, h: 3.8, thick: 0.7, finial: 'cross', finialH: 1.6 },
    { t: 'column', at: [-7.9,18.25], y: 1.4, h: 6.6, r: 0.38, order: 'corinthian' },
    { t: 'column', at: [-6.6,18.25], y: 1.4, h: 6.6, r: 0.38, order: 'corinthian' },
    { t: 'column', at: [6.6,18.25], y: 1.4, h: 6.6, r: 0.38, order: 'corinthian' },
    { t: 'column', at: [7.9,18.25], y: 1.4, h: 6.6, r: 0.38, order: 'corinthian' },
    { t: 'column', at: [-7.9,18.25], y: 8.6, h: 5, r: 0.28, order: 'corinthian' },
    { t: 'column', at: [-6.6,18.25], y: 8.6, h: 5, r: 0.28, order: 'corinthian' },
    { t: 'column', at: [6.6,18.25], y: 8.6, h: 5, r: 0.28, order: 'corinthian' },
    { t: 'column', at: [7.9,18.25], y: 8.6, h: 5, r: 0.28, order: 'corinthian' },
    { t: 'box', at: [0,8,18.2], size: [17.8,0.7,0.9], slot: 'trim' },
    { t: 'door', mass: 1, edge: 0, w: 2.2, h: 4.2, head: 'segment', surround: 'arch', hood: 'pediment' },
    { t: 'window', mass: 1, edge: 0, y: 9.4, w: 1.6, h: 2.6, head: 'segment' },
    { t: 'turned', at: [-8,17.2], n: 6, slot: 'trim', layers: [[14.2,0.55],[15.2,0.55],[15.4,0.3],[17.6,0.04]] },
    { t: 'turned', at: [8,17.2], n: 6, slot: 'trim', layers: [[14.2,0.55],[15.2,0.55],[15.4,0.3],[17.6,0.04]] }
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
