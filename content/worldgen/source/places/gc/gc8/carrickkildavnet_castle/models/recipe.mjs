// Carrickkildavnet Castle: Carrickkildavnet Castle on Achill Island: a tall, narrow roofless tower house of grey stone with a few slits, projecting machicolations and stepped battlements, and a low round stone wall at its foot.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'carrickkildavnet_castle',
  title: 'Carrickkildavnet Castle',
  anchor: [-9.9458843,53.8808515],
  heading: 117,
  description: 'Carrickkildavnet Castle on Achill Island: a tall, narrow roofless tower house of grey stone with a few slits, projecting machicolations and stepped battlements, and a low round stone wall at its foot.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '817b70', trim: '99928a', base: '6d675d' },
  mat: { wall: 'stone_drywall', trim: 'stone_drywall', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0.1,0.2,5.9,6.1,4]},"h":0.6,"face":"blank","roof":{"type":"flat"}}],
  parts: [
    { t: 'prism', of: { rect: [0.1,0.2,5.9,6.1,0] }, y: 0.6, h: 13.4, inset: 0.3, slot: 'wall' },
    { t: 'prism', of: { rect: [0.1,0.2,5.6,5.8,0] }, y: 14, h: 0.35, slot: 'trim' },
    {
      t: 'wall',
      path: [[-2.45,-2.45],[2.65,-2.45],[2.65,2.85],[-2.45,2.85]],
      h: 1,
      thick: 0.45,
      closed: true,
      color: '817b70'
    },
    { t: 'box', at: [-2.45,14.3,-2.45], size: [1.15,1.55,1.15], color: '817b70', deg: 0, slot: 'wall' },
    { t: 'box', at: [-2.45,15.85,-2.45], size: [0.6,0.5,0.6], color: '817b70', deg: 0, slot: 'wall' },
    { t: 'box', at: [2.65,14.3,-2.45], size: [1.15,1.55,1.15], color: '817b70', deg: 0, slot: 'wall' },
    { t: 'box', at: [2.65,15.85,-2.45], size: [0.6,0.5,0.6], color: '817b70', deg: 0, slot: 'wall' },
    { t: 'box', at: [2.65,14.3,2.85], size: [1.15,1.55,1.15], color: '817b70', deg: 0, slot: 'wall' },
    { t: 'box', at: [2.65,15.85,2.85], size: [0.6,0.5,0.6], color: '817b70', deg: 0, slot: 'wall' },
    { t: 'box', at: [-2.45,14.3,2.85], size: [1.15,1.55,1.15], color: '817b70', deg: 0, slot: 'wall' },
    { t: 'box', at: [-2.45,15.85,2.85], size: [0.6,0.5,0.6], color: '817b70', deg: 0, slot: 'wall' },
    { t: 'box', at: [0.1,14.3,-2.5], size: [1.1,1.45,1.1], color: '817b70', deg: 0, slot: 'wall' },
    { t: 'box', at: [0.1,14.3,2.9], size: [1.1,1.45,1.1], color: '817b70', deg: 0, slot: 'wall' },
    { t: 'box', at: [-2.5,14.3,0.2], size: [1.1,1.45,1.1], color: '817b70', deg: 0, slot: 'wall' },
    { t: 'box', at: [2.7,14.3,0.2], size: [1.1,1.45,1.1], color: '817b70', deg: 0, slot: 'wall' },
    { t: 'box', at: [0.1,13.1,3.1], size: [1.4,1.2,0.8], color: '8b857a', deg: 0 },
    { t: 'box', at: [2.9,13.1,0.2], size: [0.8,1.2,1.4], color: '8b857a', deg: 0 },
    { t: 'box', at: [0.2,4.2,3.14936], size: [0.28,0.9,0.28], color: '1d1c19', deg: 0, slot: 'trim' },
    { t: 'box', at: [0.2,7.4,3.07768], size: [0.28,0.9,0.28], color: '1d1c19', deg: 0, slot: 'trim' },
    { t: 'box', at: [0.2,10.4,3.01048], size: [0.28,0.9,0.28], color: '1d1c19', deg: 0, slot: 'trim' },
    { t: 'box', at: [2.9179999999999997,5.6,-0.4], size: [0.28,0.9,0.28], color: '1d1c19', deg: 0, slot: 'trim' },
    { t: 'box', at: [2.84184,9,-0.4], size: [0.28,0.9,0.28], color: '1d1c19', deg: 0, slot: 'trim' },
    { t: 'box', at: [2.77912,11.8,-0.4], size: [0.28,0.9,0.28], color: '1d1c19', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.7000800000000003,6.4,0.6], size: [0.28,0.9,0.28], color: '1d1c19', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.6015200000000003,10.8,0.6], size: [0.28,0.9,0.28], color: '1d1c19', deg: 0, slot: 'trim' },
    { t: 'box', at: [-0.6,8,-2.66424], size: [0.28,0.9,0.28], color: '1d1c19', deg: 0, slot: 'trim' },
    { t: 'box', at: [1,0,3.22], size: [0.9,1.6,0.2], color: '1d1c19', deg: 0 },
    {
      t: 'wall',
      path: [[-1.78,4.45],[-2.4,5.12],[-3.24,5.47],[-4.14,5.43],[-4.95,5.01],[-5.5,4.29],[-5.7,3.4],[-5.5,2.51],[-4.95,1.79],[-4.14,1.37],[-3.24,1.33],[-2.4,1.68],[-1.78,2.35]],
      h: 1.3,
      thick: 0.6,
      ragged: 0.15,
      color: '7a746a'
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
