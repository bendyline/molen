// Abbeystrewry Church: Abbeystrewry Church of Ireland in Skibbereen: brown rubble stone with pale dressings, a tall nave with dark purple slate roof over low lean-to aisles, a gabled transept and a tall square tower with paired louvred openings and a battlemented top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'abbeystrewry_church',
  title: 'Abbeystrewry Church',
  anchor: [-9.27040848,51.54915398],
  heading: 68.19859051,
  description: 'Abbeystrewry Church of Ireland in Skibbereen: brown rubble stone with pale dressings, a tall nave with dark purple slate roof over low lean-to aisles, a gabled transept and a tall square tower with paired louvred openings and a battlemented top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '7b6a58', roof: '57474a', trim: 'b3a48c', base: '66584a', glass: '343b44', door: 'd8d4c8' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { rect: [-0.6,0.2,10.4,29.6,0] },
      h: 9.8,
      floors: 1,
      face: { style: 'arched', bay: 3.8, w: 0.8, h: 0.16, sillAt: 0.72, frame: 'b3a48c' },
      faces: {
        "0": { style: 'lancet', bay: 2.2, w: 0.9, h: 0.6, sillAt: 0.22, frame: 'b3a48c' },
        "2": { style: 'lancet', bay: 2.2, w: 0.9, h: 0.6, sillAt: 0.22, frame: 'b3a48c' }
      },
      base: { h: 0.6, out: 0.15 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.4, gableColor: '7b6a58', verge: 'coped' }
    },
    {
      of: { rect: [-7.3,5,3.2,19.6,0] },
      y: 0.02,
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 2.8, w: 0.9, h: 0.5, sillAt: 0.28, frame: 'b3a48c' },
      cornice: 'eaves',
      roof: { type: 'shed', down: 180, pitch: 36 }
    },
    {
      of: { rect: [6.4,9.6,3.8,10,0] },
      y: 0.03,
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 2.8, w: 0.9, h: 0.5, sillAt: 0.28, frame: 'b3a48c' },
      cornice: 'eaves',
      roof: { type: 'shed', down: 0, pitch: 36 }
    },
    {
      of: { rect: [-9.4,5.2,6.8,9,0] },
      y: 0.04,
      h: 6,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1, h: 0.62, sillAt: 0.2, frame: 'b3a48c', surround: 'arch', trim: 'b3a48c' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.4, gableColor: '7b6a58', verge: 'coped' }
    },
    {
      of: { rect: [-3.2,-13.6,5.4,2.8,0] },
      y: 0.05,
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 2.8, w: 0.9, h: 0.5, sillAt: 0.28, frame: 'b3a48c' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.4, gableColor: '7b6a58' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [8.9,4.2],
      w: 5.6,
      h: 19,
      stages: [1.3,1,1.1],
      belfry: { n: 2, w: 0.8, h: 2.8 },
      clock: false,
      buttress: false,
      top: 'crenel',
      pinnacles: true,
      quoins: 'b3a48c',
      color: '7b6a58'
    },
    { t: 'box', at: [8.9,12.4,4.2], size: [6,0.4,6], color: 'b3a48c', near: 1 },
    { t: 'door', at: [8.9,7.05], w: 1.6, h: 2.6, head: 'flat' },
    { t: 'window', at: [8.9,7.05], y: 4.6, w: 1, h: 3.4, head: 'pointed', frame: 'b3a48c' },
    { t: 'finial', at: [-0.6,14.7], y: 15.2, kind: 'cross', h: 1 },
    { t: 'buttresses', mass: 1, edges: [3], bay: 4.6, w: 0.6, h: 3.2, d: 0.6 }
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
