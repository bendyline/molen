// Museo Torres García: Museum of the painter Joaquín Torres García on the Sarandí walking street: a narrow pale early twentieth century front with an angled bay rising four storeys, dark iron-framed windows, a black shop front and a red banner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museo_torres_garcia',
  title: 'Museo Torres García',
  anchor: [-56.20128365,-34.90637707],
  heading: -90,
  description: 'Museum of the painter Joaquín Torres García on the Sarandí walking street: a narrow pale early twentieth century front with an angled bay rising four storeys, dark iron-framed windows, a black shop front and a red banner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-11.5,-3.13],[-11.01,5.44],[11.27,4.71],[10.78,-4.84]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'ddd5c2', wall2: '2b2c2e', trim: 'e8e2d2', roof: '6a665e', base: '222326', glass: '222a30', door: '1d1f22' },
  mat: { wall: 'stucco', wall2: 'stone_granite', roof: 'membrane' },
  ground: false,
  masses: [
    { of: 'plan', h: 4.6, floors: 1, slot: 'wall2', face: 'blank', base: false, cornice: 'band', roof: { type: 'none' } },
    {
      of: 'plan',
      y: 4.6,
      h: 18.4,
      floors: 5,
      face: { style: 'georgian', bay: 4, w: 1.4, h: 0.6 },
      faces: { "0": 'blank', "1": 'blank', "3": 'blank' },
      base: false,
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 1.1 }
    }
  ],
  parts: [
    { t: 'relief', edge: 0, y: 0.1, w: 7.2, h: 3.4, d: 0.1, slot: 'glass', color: '39444a' },
    { t: 'relief', near: 1, edge: 0, x: 1.9, y: 0.1, w: 0.14, h: 3.4, d: 0.18, color: '141517' },
    { t: 'relief', near: 1, edge: 0, x: 4.3, y: 0.1, w: 0.14, h: 3.4, d: 0.18, color: '141517' },
    { t: 'relief', near: 1, edge: 0, x: 6.699999999999999, y: 0.1, w: 0.14, h: 3.4, d: 0.18, color: '141517' },
    { t: 'boxes', slot: 'trim', color: 'b3242a', at: [[-12.7,0,1.6,0.35,4.2,0.9,0]] },
    { t: 'bay', mass: 1, edge: 0, w: 5.2, depth: 1, y: 0.2, h: 14.4, floors: 4, shape: 'cant', roof: 'flat' },
    { t: 'window', mass: 1, edge: 0, x: 0.8999999999999999, y: 1, w: 1.1, h: 2.2, head: 'flat' },
    { t: 'window', mass: 1, edge: 0, x: 7.699999999999999, y: 1, w: 1.1, h: 2.2, head: 'flat' },
    { t: 'window', mass: 1, edge: 0, x: 0.8999999999999999, y: 4.6, w: 1.1, h: 2.2, head: 'flat' },
    { t: 'window', mass: 1, edge: 0, x: 7.699999999999999, y: 4.6, w: 1.1, h: 2.2, head: 'flat' },
    { t: 'window', mass: 1, edge: 0, x: 0.8999999999999999, y: 8.2, w: 1.1, h: 2.2, head: 'flat' },
    { t: 'window', mass: 1, edge: 0, x: 7.699999999999999, y: 8.2, w: 1.1, h: 2.2, head: 'flat' },
    { t: 'window', mass: 1, edge: 0, x: 0.8999999999999999, y: 11.8, w: 1.1, h: 2.2, head: 'flat' },
    { t: 'window', mass: 1, edge: 0, x: 7.699999999999999, y: 11.8, w: 1.1, h: 2.2, head: 'flat' },
    { t: 'window', mass: 1, edge: 0, x: 2.4, y: 15.4, w: 1.2, h: 2.1, head: 'round' },
    { t: 'window', mass: 1, edge: 0, x: 4.3, y: 15.4, w: 1.2, h: 2.1, head: 'round' },
    { t: 'window', mass: 1, edge: 0, x: 6.199999999999999, y: 15.4, w: 1.2, h: 2.1, head: 'round' },
    { t: 'relief', mass: 1, edge: 0, x: 0.25, y: 0, w: 0.35, h: 17.4, d: 0.35, color: '34363a' },
    { t: 'relief', mass: 1, edge: 0, x: 8.35, y: 0, w: 0.35, h: 17.4, d: 0.35, color: '34363a' },
    { t: 'front', mass: 1, edge: 0, shape: 'raised', w: 5.4, h: 1.2, thick: 0.35 }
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
