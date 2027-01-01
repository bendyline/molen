// Haltdalen Stave Church: Haltdalen stave church, moved to the Sverresborg folk museum in Trondheim: a tiny church of upright tarred planks and round corner staves on stone, with a steep shingled nave roof and a lower narrow chancel.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'haltdalen_stave_church',
  title: 'Haltdalen Stave Church',
  anchor: [10.35513214,63.41789369],
  heading: 81.86989765,
  description: 'Haltdalen stave church, moved to the Sverresborg folk museum in Trondheim: a tiny church of upright tarred planks and round corner staves on stone, with a steep shingled nave roof and a lower narrow chancel.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '93622f', wall2: '6e4726', trim: '533520', roof: '4c443c', base: '86827a', glass: '1c1a18', door: '7c5028' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', trim: 'wood_vertical' },
  masses: [
    {
      of: { rect: [-0.22,1.8,5.65,7.1,0] },
      h: 0.45,
      floors: 1,
      face: 'blank',
      slot: 'base',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.22,-3.4,3.55,3.3,0] },
      h: 0.45,
      floors: 1,
      face: 'blank',
      slot: 'base',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.25,1.77,5.2,6.65,0] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 55, dir: 90, over: 0.45, verge: 'board', gableColor: '7a5028' }
    },
    {
      of: { rect: [-0.22,-3.2,3.15,3.3,0] },
      h: 3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 53, dir: 90, over: 0.35, verge: 'board', gableColor: '7a5028' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-2.95,5.25],
      color: '3e2a1c',
      layers: [[0.35,0.25],[0.5,0.4],[0.7,0.4],[0.88,0.2],[1,0.17],[3.3,0.17]]
    },
    {
      t: 'turned',
      at: [2.45,5.15],
      color: '3e2a1c',
      layers: [[0.35,0.25],[0.5,0.4],[0.7,0.4],[0.88,0.2],[1,0.17],[3.3,0.17]]
    },
    {
      t: 'turned',
      at: [2.3,-1.65],
      color: '3e2a1c',
      layers: [[0.35,0.25],[0.5,0.4],[0.7,0.4],[0.88,0.2],[1,0.17],[3.3,0.17]]
    },
    {
      t: 'turned',
      at: [-2.95,-1.6],
      color: '3e2a1c',
      layers: [[0.35,0.25],[0.5,0.4],[0.7,0.4],[0.88,0.2],[1,0.17],[3.3,0.17]]
    },
    {
      t: 'turned',
      at: [1.45,-4.95],
      color: '3e2a1c',
      layers: [[0.35,0.25],[0.5,0.4],[0.7,0.4],[0.88,0.2],[1,0.17],[3.3,0.17]]
    },
    {
      t: 'turned',
      at: [-1.9,-4.95],
      color: '3e2a1c',
      layers: [[0.35,0.25],[0.5,0.4],[0.7,0.4],[0.88,0.2],[1,0.17],[3.3,0.17]]
    },
    { t: 'door', mass: 2, edge: 0, w: 1.05, h: 2.3, y: 0.45, head: 'round', surround: 'arch', color: '5a3a20' },
    { t: 'door', mass: 2, edge: 1, u: 0.7, w: 0.85, h: 2, y: 0.45, head: 'round', surround: 'arch' },
    { t: 'door', mass: 3, edge: 1, w: 0.75, h: 1.75, y: 0.45, head: 'round', surround: 'arch' },
    { t: 'bands', mass: 2, ys: [0.55,3.55], h: 0.24, out: 0.09, color: '4a301e' },
    { t: 'bands', mass: 3, ys: [0.55,2.7], h: 0.2, out: 0.08, color: '4a301e' },
    { t: 'relief', near: 2, mass: 2, edge: 1, u: 0.18, w: 0.07, y: 0.7, h: 2.8, d: 0.04, color: '4a301e' },
    { t: 'relief', near: 2, mass: 2, edge: 1, u: 0.38, w: 0.07, y: 0.7, h: 2.8, d: 0.04, color: '4a301e' },
    { t: 'relief', near: 2, mass: 2, edge: 1, u: 0.52, w: 0.07, y: 0.7, h: 2.8, d: 0.04, color: '4a301e' },
    { t: 'relief', near: 2, mass: 2, edge: 1, u: 0.86, w: 0.07, y: 0.7, h: 2.8, d: 0.04, color: '4a301e' },
    { t: 'relief', near: 2, mass: 2, edge: 3, u: 0.18, w: 0.07, y: 0.7, h: 2.8, d: 0.04, color: '4a301e' },
    { t: 'relief', near: 2, mass: 2, edge: 3, u: 0.38, w: 0.07, y: 0.7, h: 2.8, d: 0.04, color: '4a301e' },
    { t: 'relief', near: 2, mass: 2, edge: 3, u: 0.52, w: 0.07, y: 0.7, h: 2.8, d: 0.04, color: '4a301e' },
    { t: 'relief', near: 2, mass: 2, edge: 3, u: 0.86, w: 0.07, y: 0.7, h: 2.8, d: 0.04, color: '4a301e' }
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
