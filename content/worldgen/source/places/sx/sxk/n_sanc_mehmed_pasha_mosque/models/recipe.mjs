// Nışançı Mehmed Pasha Mosque: Nisanci Mehmed Pasha Mosque in Istanbul: a pale stone mosque with a large lead dome on a windowed drum, half domes and small domes around it, a polygonal mihrab bay, one slender minaret and a courtyard ringed by domed porticoes.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'n_sanc_mehmed_pasha_mosque',
  title: 'Nışançı Mehmed Pasha Mosque',
  anchor: [28.94486904,41.02421974],
  heading: 135,
  description: 'Nisanci Mehmed Pasha Mosque in Istanbul: a pale stone mosque with a large lead dome on a windowed drum, half domes and small domes around it, a polygonal mihrab bay, one slender minaret and a courtyard ringed by domed porticoes.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'cbbfa6', trim: 'ddd3bc', roof: '9aa2a9', base: 'a89c86', glass: '2e2826', door: '5a4030', gold: 'c9a33c' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_marble', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [2,-8.5,29.6,27,0] },
      h: 11.6,
      floors: 2,
      face: { style: 'islamic', bay: 3.6, w: 1.3, h: 0.6, trim: 'ddd3bc', glass: '2c333a' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [3.4,-26,13.6,8,0] },
      h: 10,
      floors: 2,
      face: { style: 'islamic', bay: 3.6, w: 1.3, h: 0.6, trim: 'ddd3bc', glass: '2c333a' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { circle: [3.4,-9,11.6,8,22.5] },
      h: 3.2,
      floors: 1,
      face: { style: 'islamic', bay: 3.6, w: 1.3, h: 0.6, trim: 'ddd3bc', glass: '2c333a' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 },
      y: 11.6,
      base: false
    },
    {
      of: { circle: [3.4,-9,8.4,12,11.25] },
      y: 14.8,
      h: 3.6,
      floors: 1,
      face: { style: 'islamic', bay: 2.2, w: 0.85, h: 0.66, n: 1, edge: 0.12, trim: 'ddd3bc', glass: '30373e' },
      cornice: 'simple',
      base: false,
      roof: { type: 'dome', rise: 6.8, over: 0.3, ribs: true, color: '9aa2a9' }
    },
    {
      of: { circle: [-5.4,-17.6,3.5,8,11.25] },
      y: 11.6,
      h: 1.8,
      floors: 1,
      face: { style: 'islamic', bay: 2.2, w: 0.85, h: 0.66, n: 1, edge: 0.12, trim: 'ddd3bc', glass: '30373e' },
      cornice: 'simple',
      base: false,
      roof: { type: 'dome', rise: 2.8, over: 0.3, ribs: true, color: '9aa2a9' }
    },
    {
      of: { circle: [12.2,-17.6,3.5,8,11.25] },
      y: 11.6,
      h: 1.8,
      floors: 1,
      face: { style: 'islamic', bay: 2.2, w: 0.85, h: 0.66, n: 1, edge: 0.12, trim: 'ddd3bc', glass: '30373e' },
      cornice: 'simple',
      base: false,
      roof: { type: 'dome', rise: 2.8, over: 0.3, ribs: true, color: '9aa2a9' }
    },
    {
      of: { circle: [-5.4,-0.4,3.5,8,11.25] },
      y: 11.6,
      h: 1.8,
      floors: 1,
      face: { style: 'islamic', bay: 2.2, w: 0.85, h: 0.66, n: 1, edge: 0.12, trim: 'ddd3bc', glass: '30373e' },
      cornice: 'simple',
      base: false,
      roof: { type: 'dome', rise: 2.8, over: 0.3, ribs: true, color: '9aa2a9' }
    },
    {
      of: { circle: [12.2,-0.4,3.5,8,11.25] },
      y: 11.6,
      h: 1.8,
      floors: 1,
      face: { style: 'islamic', bay: 2.2, w: 0.85, h: 0.66, n: 1, edge: 0.12, trim: 'ddd3bc', glass: '30373e' },
      cornice: 'simple',
      base: false,
      roof: { type: 'dome', rise: 2.8, over: 0.3, ribs: true, color: '9aa2a9' }
    },
    {
      of: { circle: [3.4,-23.6,4.6,8,11.25] },
      y: 10,
      h: 2,
      floors: 1,
      face: { style: 'islamic', bay: 2.2, w: 0.85, h: 0.66, n: 1, edge: 0.12, trim: 'ddd3bc', glass: '30373e' },
      cornice: 'simple',
      base: false,
      roof: { type: 'dome', rise: 3.4, over: 0.3, ribs: true, color: '9aa2a9' }
    },
    {
      of: { rect: [-10.4,16,4.4,22,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'islamic', bay: 3.4, w: 1.2, h: 0.55, trim: 'ddd3bc' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [15.6,16.5,5,21,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'islamic', bay: 3.4, w: 1.2, h: 0.55, trim: 'ddd3bc' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [2.6,27.6,30,3.4,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'islamic', bay: 3.4, w: 1.2, h: 0.55, trim: 'ddd3bc' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { near: 1, t: 'dome', at: [-10.4,7], y: 4.6, r: 1.9, drum: 0.4, rise: 1.6, n: 12, dome: '9aa2a9', finial: false },
    { near: 1, t: 'dome', at: [15.6,7], y: 4.6, r: 1.9, drum: 0.4, rise: 1.6, n: 12, dome: '9aa2a9', finial: false },
    { near: 1, t: 'dome', at: [-10.4,12], y: 4.6, r: 1.9, drum: 0.4, rise: 1.6, n: 12, dome: '9aa2a9', finial: false },
    { near: 1, t: 'dome', at: [15.6,12], y: 4.6, r: 1.9, drum: 0.4, rise: 1.6, n: 12, dome: '9aa2a9', finial: false },
    { near: 1, t: 'dome', at: [-10.4,17], y: 4.6, r: 1.9, drum: 0.4, rise: 1.6, n: 12, dome: '9aa2a9', finial: false },
    { near: 1, t: 'dome', at: [15.6,17], y: 4.6, r: 1.9, drum: 0.4, rise: 1.6, n: 12, dome: '9aa2a9', finial: false },
    { near: 1, t: 'dome', at: [-10.4,22], y: 4.6, r: 1.9, drum: 0.4, rise: 1.6, n: 12, dome: '9aa2a9', finial: false },
    { near: 1, t: 'dome', at: [15.6,22], y: 4.6, r: 1.9, drum: 0.4, rise: 1.6, n: 12, dome: '9aa2a9', finial: false },
    { near: 1, t: 'dome', at: [-9,7], y: 5.6, r: 1.9, drum: 0.4, rise: 1.6, n: 12, dome: '9aa2a9', finial: false },
    { near: 1, t: 'dome', at: [-3.6,7], y: 5.6, r: 1.9, drum: 0.4, rise: 1.6, n: 12, dome: '9aa2a9', finial: false },
    { near: 1, t: 'dome', at: [1.8,7], y: 5.6, r: 1.9, drum: 0.4, rise: 1.6, n: 12, dome: '9aa2a9', finial: false },
    { near: 1, t: 'dome', at: [7.2,7], y: 5.6, r: 1.9, drum: 0.4, rise: 1.6, n: 12, dome: '9aa2a9', finial: false },
    { near: 1, t: 'dome', at: [12.6,7], y: 5.6, r: 1.9, drum: 0.4, rise: 1.6, n: 12, dome: '9aa2a9', finial: false },
    { near: 1, t: 'arcade', mass: 0, edge: 0, depth: 0, bay: 4.6, w: 3.4, open: 4.6, thick: 0.4, head: 'pointed' },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 4.4, head: 'pointed' },
    { t: 'minaret', at: [18.3,2.5], r: 1.5, h: 40, balconies: 1, top: 'cone', topColor: '9aa2a9', color: 'cbbfa6' },
    { t: 'turned', at: [3.4,-9], layers: [[25,0.4],[25.9,0.6],[26.5,0.12],[28.2,0.04]], color: 'b89a4a', n: 8 }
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
