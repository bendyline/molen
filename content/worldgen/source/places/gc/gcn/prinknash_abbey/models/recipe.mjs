// Prinknash Abbey: Prinknash Abbey at St Peter's Grange: an old Cotswold house of honey limestone round a small court, with a row of steep gables, stone mullioned windows, tall chimneys and a projecting bay, and a chapel range to the west.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'prinknash_abbey',
  title: 'Prinknash Abbey',
  anchor: [-2.1761,51.8224731],
  heading: 9,
  description: 'Prinknash Abbey at St Peter\'s Grange: an old Cotswold house of honey limestone round a small court, with a row of steep gables, stone mullioned windows, tall chimneys and a projecting bay, and a chapel range to the west.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -53.1,
    z: -24.6,
    step: 6,
    nx: 15,
    h: [-7.2,-6.4,-5.6,-4.8,-4.1,-3.4,-2.7,-2.1,-1.4,-0.7,-0.1,0.6,1.2,1.9,2.6,-6.9,-6.1,-5.3,-4.5,-3.8,-3.1,-2.4,-1.8,-1.1,-0.5,0.1,0.8,1.4,2.1,2.8,-6.6,-5.8,-5,-4.2,-3.5,-2.8,-2.2,-1.5,-0.9,-0.3,0.3,1,1.6,2.3,3,-6.4,-5.6,-4.8,-4,-3.3,-2.6,-2,-1.3,-0.6,-0.1,0.5,1.2,1.8,2.5,3.1,-6.2,-5.4,-4.6,-3.8,-3.1,-2.4,-1.8,-1.1,-0.5,0.1,0.7,1.3,1.9,2.5,3.1,-6.1,-5.3,-4.5,-3.7,-3,-2.3,-1.6,-1,-0.4,0.2,0.8,1.4,2,2.6,3.2,-6,-5.1,-4.3,-3.6,-2.9,-2.2,-1.5,-0.9,-0.4,0.2,0.8,1.4,2,2.6,3.3,-5.9,-5.1,-4.3,-3.5,-2.8,-2.1,-1.5,-0.9,-0.3,0.3,0.8,1.4,2,2.6,3.2,-5.9,-5,-4.3,-3.5,-2.8,-2.1,-1.5,-0.9,-0.3,0.3,0.8,1.4,2,2.6,3.2,-5.9,-5.1,-4.3,-3.6,-2.9,-2.2,-1.6,-0.9,-0.3,0.3,0.8,1.4,2,2.5,3.1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'c4ad80', trim: 'd8c8a4', roof: '6e675c', base: 'a08e6a', glass: '2e2826', door: '5a4632', gold: 'c9a33c' },
  mat: { wall: 'stone_limestone', roof: 'slate', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-2.6,8.5,22,7.6,8] },
      h: 7.4,
      floors: 2,
      face: { style: 'tudor', bay: 3, w: 1.5, h: 0.48, sillAt: 0.3, trim: 'd8c8a4', frame: '4a4438' },
      cornice: 'eaves',
      base: { h: 0.4, out: 0.08 },
      roof: { type: 'gable', rise: 4, over: 0.35, verge: 'coped', dir: 0, gableColor: 'c4ad80' }
    },
    {
      of: { rect: [17,6.5,8,29,8] },
      h: 7.8,
      floors: 2,
      face: { style: 'tudor', bay: 3, w: 1.5, h: 0.48, sillAt: 0.3, trim: 'd8c8a4', frame: '4a4438' },
      cornice: 'eaves',
      base: { h: 0.4, out: 0.08 },
      roof: { type: 'gable', rise: 4, over: 0.35, verge: 'coped', dir: 90, gableColor: 'c4ad80' },
      y: 0.02
    },
    {
      of: { rect: [9,-11.5,22,7.6,8] },
      h: 7,
      floors: 2,
      face: { style: 'tudor', bay: 3, w: 1.5, h: 0.48, sillAt: 0.3, trim: 'd8c8a4', frame: '4a4438' },
      cornice: 'eaves',
      base: { h: 0.4, out: 0.08 },
      roof: { type: 'gable', rise: 3.8, over: 0.35, verge: 'coped', dir: 0, gableColor: 'c4ad80' }
    },
    {
      of: { rect: [2.4,-8,8,24,8] },
      h: 7.2,
      floors: 2,
      face: { style: 'tudor', bay: 3, w: 1.5, h: 0.48, sillAt: 0.3, trim: 'd8c8a4', frame: '4a4438' },
      cornice: 'eaves',
      base: { h: 0.4, out: 0.08 },
      roof: { type: 'gable', rise: 3.6, over: 0.35, verge: 'coped', dir: 90, gableColor: 'c4ad80' },
      y: 0.04
    },
    {
      of: { rect: [-17.4,1,10.6,21,8] },
      h: 7.2,
      floors: 2,
      face: { style: 'tudor', bay: 3, w: 1.5, h: 0.48, sillAt: 0.3, trim: 'd8c8a4', frame: '4a4438' },
      cornice: 'eaves',
      base: { h: 0.4, out: 0.08 },
      roof: { type: 'gable', rise: 4.4, over: 0.35, verge: 'coped', dir: 90, gableColor: 'c4ad80' },
      y: 0.06
    },
    {
      of: { rect: [-9,10,6,7,8] },
      h: 8.2,
      floors: 3,
      face: { style: 'tudor', bay: 3, w: 1.5, h: 0.48, sillAt: 0.3, trim: 'd8c8a4', frame: '4a4438' },
      cornice: 'eaves',
      base: { h: 0.4, out: 0.08 },
      roof: { type: 'gable', rise: 3.8, over: 0.35, verge: 'coped', dir: 90, gableColor: 'c4ad80' },
      y: 0.08
    },
    {
      of: { rect: [3,11.8,6,7,8] },
      h: 8.2,
      floors: 3,
      face: { style: 'tudor', bay: 3, w: 1.5, h: 0.48, sillAt: 0.3, trim: 'd8c8a4', frame: '4a4438' },
      cornice: 'eaves',
      base: { h: 0.4, out: 0.08 },
      roof: { type: 'gable', rise: 3.8, over: 0.35, verge: 'coped', dir: 90, gableColor: 'c4ad80' },
      y: 0.1
    },
    {
      of: { rect: [13.8,16,7,8.4,8] },
      h: 8.6,
      floors: 3,
      face: { style: 'tudor', bay: 3, w: 1.5, h: 0.48, sillAt: 0.3, trim: 'd8c8a4', frame: '4a4438' },
      cornice: 'eaves',
      base: { h: 0.4, out: 0.08 },
      roof: { type: 'gable', rise: 4.2, over: 0.35, verge: 'coped', dir: 90, gableColor: 'c4ad80' },
      y: 0.12
    },
    {
      of: { rect: [-36,-4,24,10,8] },
      h: 6,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 1.5, h: 0.6, trim: 'd8c8a4' },
      cornice: 'eaves',
      base: { h: 0.4, out: 0.08 },
      roof: { type: 'gable', rise: 5.4, over: 0.35, verge: 'coped', dir: 0, gableColor: 'c4ad80' }
    }
  ],
  parts: [
    { t: 'bay', mass: 7, edge: 0, w: 3.2, depth: 1, y: 3, h: 3.4, shape: 'cant', roof: 1 },
    { t: 'door', mass: 0, edge: 0, u: 0.62, w: 1.5, h: 2.7, head: 'tudor' },
    {
      t: 'chimneys',
      at: [[-9,6,14.6,1.6,0.8,8],[4,7.5,14.6,1.6,0.8,8],[17.6,-2,14.6,0.8,1.6,8],[15.5,10,14.6,0.8,1.6,8],[-17.4,-5,14.4,1.4,0.8,8],[8,-12,13.6,1.6,0.8,8]],
      pots: true
    },
    { t: 'box', at: [-47,11.4,-5.6], size: [0.14,1.2,0.14], color: 'd8c8a4', deg: 0, near: 1 },
    { t: 'box', at: [-47,12.144,-5.6], size: [0.66,0.14,0.14], color: 'd8c8a4', deg: 0, near: 1 }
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
