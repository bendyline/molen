// Margam Abbey: Margam Abbey near Port Talbot: the surviving Cistercian nave, now the parish church, with a Norman west front of a round doorway, three round-headed windows and pinnacle turrets, and beside it the roofless twelve-sided chapter house with its tall pointed openings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'margam_abbey',
  title: 'Margam Abbey',
  anchor: [-3.73041523,51.56277077],
  heading: 90,
  description: 'Margam Abbey near Port Talbot: the surviving Cistercian nave, now the parish church, with a Norman west front of a round doorway, three round-headed windows and pinnacle turrets, and beside it the roofless twelve-sided chapter house with its tall pointed openings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a49c8c', trim: 'c2bbaa', roof: '565b62', base: '8a8274', glass: '333c42', door: '4a3428', wall2: '8e8a7e' },
  mat: { wall: 'stone_limestone', roof: 'slate', wall2: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0,0,11,37,0] },
      h: 11,
      floors: [5,6],
      face: { style: 'romanesque', bay: 5, w: 1.3, h: 0.5 },
      faces: { "2": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 32, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-7.9,0,4.8,37,0] },
      h: 5.6,
      floors: 1,
      y: 0.02,
      face: { style: 'romanesque', bay: 5, w: 1.2, h: 0.45 },
      faces: { "2": 'blank' },
      roof: { type: 'shed', pitch: 20, down: 180 }
    },
    {
      of: { rect: [7.9,0,4.8,37,0] },
      h: 5.6,
      floors: 1,
      y: 0.02,
      face: { style: 'romanesque', bay: 5, w: 1.2, h: 0.45 },
      faces: { "2": 'blank' },
      roof: { type: 'shed', pitch: 20, down: 0 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 2, w: 3, h: 4.6, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 2, x: 2.7, y: 6, w: 1.4, h: 3.6, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 2, x: 5.5, y: 6, w: 1.4, h: 3.6, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 2, x: 8.3, y: 6, w: 1.4, h: 3.6, head: 'round', surround: 'arch' },
    { t: 'box', at: [-5.6,0,-18.6], size: [1.6,13.6,1.6], slot: 'wall' },
    { t: 'prism', of: { rect: [-5.6,-18.6,2,2,0] }, h: 2.8, y: 13.6, inset: 0.92, slot: 'trim' },
    { t: 'box', at: [5.6,0,-18.6], size: [1.6,13.6,1.6], slot: 'wall' },
    { t: 'prism', of: { rect: [5.6,-18.6,2,2,0] }, h: 2.8, y: 13.6, inset: 0.92, slot: 'trim' },
    {
      t: 'wall',
      closed: true,
      ragged: 0.18,
      step: 1.4,
      thick: 0.8,
      h: 8.6,
      color: '9c968a',
      path: [[-16.66,31.97],[-18.63,35.37],[-22.03,37.34],[-25.97,37.34],[-29.37,35.37],[-31.34,31.97],[-31.34,28.03],[-29.37,24.63],[-25.97,22.66],[-22.03,22.66],[-18.63,24.63],[-16.66,28.03]],
      holes: [
        { edge: 0, w: 2.4, h: 4.8, sill: 1.9, head: 'pointed' },
        { edge: 1, w: 2.4, h: 4.8, sill: 1.9, head: 'pointed' },
        { edge: 2, w: 2.4, h: 4.8, sill: 1.9, head: 'pointed' },
        { edge: 3, w: 2.4, h: 4.8, sill: 1.9, head: 'pointed' },
        { edge: 4, w: 2.4, h: 4.8, sill: 1.9, head: 'pointed' },
        { edge: 5, w: 2.4, h: 4.8, sill: 1.9, head: 'pointed' },
        { edge: 6, w: 2.4, h: 4.8, sill: 1.9, head: 'pointed' },
        { edge: 7, w: 2.4, h: 4.8, sill: 1.9, head: 'pointed' },
        { edge: 8, w: 2.4, h: 4.8, sill: 1.9, head: 'pointed' },
        { edge: 9, w: 2.4, h: 4.8, sill: 1.9, head: 'pointed' },
        { edge: 10, w: 2.4, h: 4.8, sill: 1.9, head: 'pointed' },
        { edge: 11, w: 2.4, h: 4.8, sill: 1.9, head: 'pointed' }
      ]
    },
    { t: 'box', at: [-16.13,0,32.11], size: [0.9,7,0.9], deg: 15, slot: 'trim' },
    { t: 'box', at: [-18.24,0,35.76], size: [0.9,7,0.9], deg: 45, slot: 'trim' },
    { t: 'box', at: [-21.89,0,37.87], size: [0.9,7,0.9], deg: 75, slot: 'trim' },
    { t: 'box', at: [-26.11,0,37.87], size: [0.9,7,0.9], deg: 105, slot: 'trim' },
    { t: 'box', at: [-29.76,0,35.76], size: [0.9,7,0.9], deg: 135, slot: 'trim' },
    { t: 'box', at: [-31.87,0,32.11], size: [0.9,7,0.9], deg: 165, slot: 'trim' },
    { t: 'box', at: [-31.87,0,27.89], size: [0.9,7,0.9], deg: 195, slot: 'trim' },
    { t: 'box', at: [-29.76,0,24.24], size: [0.9,7,0.9], deg: 225, slot: 'trim' },
    { t: 'box', at: [-26.11,0,22.13], size: [0.9,7,0.9], deg: 255, slot: 'trim' },
    { t: 'box', at: [-21.89,0,22.13], size: [0.9,7,0.9], deg: 285, slot: 'trim' },
    { t: 'box', at: [-18.24,0,24.24], size: [0.9,7,0.9], deg: 315, slot: 'trim' },
    { t: 'box', at: [-16.13,0,27.89], size: [0.9,7,0.9], deg: 345, slot: 'trim' },
    { t: 'turned', at: [-24,30], layers: [[0,0.7],[0.4,0.4],[5.6,0.4],[7,1.3],[7.2,1.2]], color: '8e8a7e' },
    {
      t: 'wall',
      ragged: 0.4,
      thick: 0.7,
      h: 4,
      color: '8e8a7e',
      path: [[-16.2,31],[-9,31.5]],
      holes: [{"edge":0,"n":2,"w":2,"h":2.4,"sill":0,"head":"pointed"}]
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
