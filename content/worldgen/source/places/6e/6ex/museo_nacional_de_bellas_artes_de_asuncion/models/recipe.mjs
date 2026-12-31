// Museo Nacional de Bellas Artes de Asunción: The Museo Nacional de Bellas Artes in Asuncion: an ochre yellow mansion behind a raised portico of slender white fluted columns with gilt capitals, white balustrades below and above, and a small white dome with gold ribs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museo_nacional_de_bellas_artes_de_asuncion',
  title: 'Museo Nacional de Bellas Artes de Asunción',
  anchor: [-57.62114536,-25.28863712],
  heading: -57.095,
  description: 'The Museo Nacional de Bellas Artes in Asuncion: an ochre yellow mansion behind a raised portico of slender white fluted columns with gilt capitals, white balustrades below and above, and a small white dome with gold ribs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e0b04a', trim: 'efe8d2', roof: 'b9a680', base: 'd8c488', glass: '3a2a24', door: '7a3222' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-2.25,0.09999999999999964,16.5,17,0] },
      y: 1.8,
      h: 7,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.3,
        w: 1.3,
        h: 0.7,
        head: 'segment',
        surround: 'pediment',
        trim: 'efe8d2',
        frame: '7a3222',
        glass: '3a2a24'
      },
      cornice: 'classical',
      corniceColor: 'efe8d2',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [0.04999999999999982,0.09999999999999964,21.1,17,0] },
      h: 1.8,
      floors: 1,
      face: { style: 'slits', bay: 3, w: 0.8, h: 0.3 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [8.1,0.09999999999999964,4.6000000000000005,17,0] },
      y: 7.8,
      h: 1,
      floors: 1,
      face: 'blank',
      color: 'e8c264',
      cornice: 'classical',
      corniceColor: 'efe8d2',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [9.8,1.8,-7.6], size: [1,1.2,1], slot: 'trim' },
    { t: 'column', at: [9.8,-7.6], y: 3, h: 4.8, r: 0.27, order: 'corinthian', color: 'efe8d2' },
    { t: 'box', at: [9.8,7.25,-7.6], size: [0.75,0.4,0.75], slot: 'trim', color: 'c8922c' },
    { t: 'box', at: [9.8,1.8,-5.9], size: [1,1.2,1], slot: 'trim' },
    { t: 'column', at: [9.8,-5.9], y: 3, h: 4.8, r: 0.27, order: 'corinthian', color: 'efe8d2' },
    { t: 'box', at: [9.8,7.25,-5.9], size: [0.75,0.4,0.75], slot: 'trim', color: 'c8922c' },
    { t: 'box', at: [9.8,1.8,-2.3], size: [1,1.2,1], slot: 'trim' },
    { t: 'column', at: [9.8,-2.3], y: 3, h: 4.8, r: 0.27, order: 'corinthian', color: 'efe8d2' },
    { t: 'box', at: [9.8,7.25,-2.3], size: [0.75,0.4,0.75], slot: 'trim', color: 'c8922c' },
    { t: 'box', at: [9.8,1.8,2.3], size: [1,1.2,1], slot: 'trim' },
    { t: 'column', at: [9.8,2.3], y: 3, h: 4.8, r: 0.27, order: 'corinthian', color: 'efe8d2' },
    { t: 'box', at: [9.8,7.25,2.3], size: [0.75,0.4,0.75], slot: 'trim', color: 'c8922c' },
    { t: 'box', at: [9.8,1.8,5.9], size: [1,1.2,1], slot: 'trim' },
    { t: 'column', at: [9.8,5.9], y: 3, h: 4.8, r: 0.27, order: 'corinthian', color: 'efe8d2' },
    { t: 'box', at: [9.8,7.25,5.9], size: [0.75,0.4,0.75], slot: 'trim', color: 'c8922c' },
    { t: 'box', at: [9.8,1.8,7.6], size: [1,1.2,1], slot: 'trim' },
    { t: 'column', at: [9.8,7.6], y: 3, h: 4.8, r: 0.27, order: 'corinthian', color: 'efe8d2' },
    { t: 'box', at: [9.8,7.25,7.6], size: [0.75,0.4,0.75], slot: 'trim', color: 'c8922c' },
    { t: 'balustrade', mass: 2, edges: 'all', y: 1, kind: 'stone' },
    { t: 'balustrade', mass: 0, edges: [0,2,3], y: 7, kind: 'stone' },
    { t: 'box', at: [10.45,1.8,-6.7], size: [0.25,0.9,3.4], slot: 'trim' },
    { t: 'box', at: [10.45,1.8,6.7], size: [0.25,0.9,3.4], slot: 'trim' },
    { t: 'steps', mass: 1, edge: 1, n: 9, w: 4, h: 1.8, out: 3 },
    {
      t: 'dome',
      at: [-1,0],
      y: 8.8,
      r: 3,
      n: 8,
      drum: 2.6,
      wins: 8,
      rise: 3.2,
      shape: 'dome',
      ribs: 8,
      ribColor: 'c8922c',
      dome: 'f2eee0',
      roofSlot: 'wall',
      finial: 'spire',
      finialH: 1.6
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
