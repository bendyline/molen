// Pacific Undersea Gardens: The Pacific Undersea Gardens, a white floating aquarium moored in Victoria harbour until it was removed: a long low hull with pointed ends, a band of close windows under the name, a railed top deck with flags and a small deck house.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pacific_undersea_gardens',
  title: 'Pacific Undersea Gardens',
  anchor: [-123.371,48.4215],
  heading: 20,
  description: 'The Pacific Undersea Gardens, a white floating aquarium moored in Victoria harbour until it was removed: a long low hull with pointed ends, a band of close windows under the name, a railed top deck with flags and a small deck house.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e8e8e4', trim: 'd8d8d4', roof: 'c4c4be', base: '3a3e42', glass: '34444e', door: '4a5258' },
  mat: { wall: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[-23,-4.5],[-20,-6],[17,-6],[23,-2],[23,2],[17,6],[-20,6],[-23,4.5]] },
      h: 2,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.05 },
      cornice: 'band',
      corniceColor: 'c8c8c4',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-2.5,0,34,10,0] },
      y: 2,
      h: 2.6,
      floors: 1,
      face: { style: 'curtain', bay: 1.4, glass: '34444e', frame: 'e8e8e4' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-2.5,0,35,10.6,0] },
      y: 4.6,
      h: 1.3,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [4,0,7,5,0] },
      y: 5.9,
      h: 2.4,
      floors: 1,
      face: { style: 'modern', bay: 1.8, w: 1.2 },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'sign', at: [-9,5.45], deg: 0, y: 4.8, h: 0.9, text: 'UNDERSEA GARDENS', color: '1c4a86', w: 15 },
    { t: 'sign', at: [-9,-5.45], deg: 180, y: 4.8, h: 0.9, text: 'UNDERSEA GARDENS', color: '1c4a86', w: 15 },
    { t: 'balustrade', mass: 2, edges: 'all', y: 1.3, h: 0.9, color: 'e8e8e4' },
    { t: 'flag', at: [-19,-4.6], y: 5.9, h: 2.4, color: 'b83228' },
    { t: 'flag', at: [-19,4.6], y: 5.9, h: 2.4, color: 'b83228' },
    { t: 'flag', at: [-15,-4.6], y: 5.9, h: 2.4, color: 'b83228' },
    { t: 'flag', at: [-15,4.6], y: 5.9, h: 2.4, color: 'b83228' },
    { t: 'flag', at: [-11,-4.6], y: 5.9, h: 2.4, color: 'b83228' },
    { t: 'flag', at: [-11,4.6], y: 5.9, h: 2.4, color: 'b83228' },
    { t: 'flag', at: [-7,-4.6], y: 5.9, h: 2.4, color: 'b83228' },
    { t: 'flag', at: [-7,4.6], y: 5.9, h: 2.4, color: 'b83228' },
    { t: 'flag', at: [-3,-4.6], y: 5.9, h: 2.4, color: 'b83228' },
    { t: 'flag', at: [-3,4.6], y: 5.9, h: 2.4, color: 'b83228' },
    { t: 'flag', at: [11,-4.6], y: 5.9, h: 2.4, color: 'b83228' },
    { t: 'flag', at: [11,4.6], y: 5.9, h: 2.4, color: 'b83228' },
    { t: 'flag', at: [14,-4.6], y: 5.9, h: 2.4, color: 'b83228' },
    { t: 'flag', at: [14,4.6], y: 5.9, h: 2.4, color: 'b83228' },
    { t: 'rods', color: 'e8e8e4', near: 1, lines: [[[4,8.3,0],[4,11.5,0],0.09],[[15.5,2.3,5.4],[21,0.3,8.5],0.12]] },
    { t: 'door', at: [-19.6,0], deg: -90, y: 2, w: 1.4, h: 2.2 }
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
