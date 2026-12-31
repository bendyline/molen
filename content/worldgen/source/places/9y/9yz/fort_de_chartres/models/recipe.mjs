// Fort de Chartres: The old stone powder magazine of Fort de Chartres: a low rubble stone house with a very steep shingle roof edged in red, buttresses on the side and a red plank door in the gable end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_de_chartres',
  title: 'Fort de Chartres',
  anchor: [-90.15726442,38.08473146],
  heading: -8.74616226,
  description: 'The old stone powder magazine of Fort de Chartres: a low rubble stone house with a very steep shingle roof edged in red, buttresses on the side and a red plank door in the gable end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.3,4.54],[6.8,4.41],[6.62,-3.7],[-6.26,-3.53]]}], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'a29c8e', roof: '5d5a57', trim: '7a2f28', base: '8b857a', glass: '1f1b18', door: '74302a' },
  mat: { wall: 'stone_drywall', roof: 'shingle_cedar', trim: 'wood_painted_lap', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 3,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'gable', pitch: 56, over: 0.35, dir: 0, verge: 'board', gables: [1,3] }
    }
  ],
  parts: [
    { t: 'door', edge: 1, w: 1.5, h: 2.5 },
    {
      t: 'sheet',
      slot: 'wall',
      color: '969084',
      faces: [
        [[-4.15,2.9,4.35],[-3.05,2.9,4.35],[-3.05,0.7,5.85],[-4.15,0.7,5.85]],
        [[-4.15,0.7,5.85],[-3.05,0.7,5.85],[-3.05,-0.5,5.85],[-4.15,-0.5,5.85]],
        [[-4.15,-0.5,4.35],[-4.15,2.9,4.35],[-4.15,0.7,5.85],[-4.15,-0.5,5.85]],
        [[-3.05,-0.5,4.35],[-3.05,2.9,4.35],[-3.05,0.7,5.85],[-3.05,-0.5,5.85]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '969084',
      faces: [
        [[-4.15,2.9,-3.55],[-3.05,2.9,-3.55],[-3.05,0.7,-5.05],[-4.15,0.7,-5.05]],
        [[-4.15,0.7,-5.05],[-3.05,0.7,-5.05],[-3.05,-0.5,-5.05],[-4.15,-0.5,-5.05]],
        [[-4.15,-0.5,-3.55],[-4.15,2.9,-3.55],[-4.15,0.7,-5.05],[-4.15,-0.5,-5.05]],
        [[-3.05,-0.5,-3.55],[-3.05,2.9,-3.55],[-3.05,0.7,-5.05],[-3.05,-0.5,-5.05]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '969084',
      faces: [
        [[1.6500000000000001,2.9,4.35],[2.75,2.9,4.35],[2.75,0.7,5.85],[1.6500000000000001,0.7,5.85]],
        [[1.6500000000000001,0.7,5.85],[2.75,0.7,5.85],[2.75,-0.5,5.85],[1.6500000000000001,-0.5,5.85]],
        [[1.6500000000000001,-0.5,4.35],[1.6500000000000001,2.9,4.35],[1.6500000000000001,0.7,5.85],[1.6500000000000001,-0.5,5.85]],
        [[2.75,-0.5,4.35],[2.75,2.9,4.35],[2.75,0.7,5.85],[2.75,-0.5,5.85]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '969084',
      faces: [
        [[1.6500000000000001,2.9,-3.55],[2.75,2.9,-3.55],[2.75,0.7,-5.05],[1.6500000000000001,0.7,-5.05]],
        [[1.6500000000000001,0.7,-5.05],[2.75,0.7,-5.05],[2.75,-0.5,-5.05],[1.6500000000000001,-0.5,-5.05]],
        [[1.6500000000000001,-0.5,-3.55],[1.6500000000000001,2.9,-3.55],[1.6500000000000001,0.7,-5.05],[1.6500000000000001,-0.5,-5.05]],
        [[2.75,-0.5,-3.55],[2.75,2.9,-3.55],[2.75,0.7,-5.05],[2.75,-0.5,-5.05]]
      ]
    },
    { t: 'window', edge: 1, y: 6, w: 0.5, h: 0.7 }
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
