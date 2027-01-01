// Western Qing Tombs: Changling of the Western Qing Tombs: a red-walled axial compound with yellow-glazed roofs, the double-eaved sacrificial hall on a white marble terrace, side halls, a triple gate and the square soul tower on its grey brick bastion.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'western_qing_tombs',
  title: 'Western Qing Tombs',
  anchor: [115.3395592,39.3627615],
  heading: -4.899,
  description: 'Changling of the Western Qing Tombs: a red-walled axial compound with yellow-glazed roofs, the double-eaved sacrificial hall on a white marble terrace, side halls, a triple gate and the square soul tower on its grey brick bastion.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -50.5,
    z: -126.5,
    step: 10,
    nx: 12,
    h: [6.2,7,7.9,8.6,9.2,9.9,10.1,9.7,8.4,7,5.7,4.4,5.6,6.6,7.9,8.6,9.3,10,10.1,9.5,8.2,6.9,5.5,4,5.7,6.5,7.4,8.2,8.9,9.6,9.7,9.1,7.8,6.6,5.3,3.9,5.1,5.9,6.8,7.6,8.2,8.9,9,8.3,7,5.7,4.7,3.9,3.9,4.9,6.2,6.9,7.3,7.5,7.2,6.6,5.7,4.8,4.3,4,3.3,4,4.9,5.3,5.6,5.7,5.4,4.9,4.4,3.9,3.9,4,2.6,2.9,3.2,3.4,3.6,3.8,3.9,3.5,3.2,3.2,3.7,4,1.9,1.5,1.2,1.4,2,2.4,2.6,2.1,1.9,2,2.7,3.3,0.6,0.5,0.4,0.5,0.8,1.3,1.6,1,0.8,0.9,1.4,2.2,-0.4,-0.3,-0.3,-0.2,0,0.4,0.9,0.3,0.1,0.1,0.3,1.2,-0.9,-0.9,-0.9,-0.8,-0.2,0.1,0.3,0.1,-0.3,-0.5,-0.5,0.3,-0.9,-0.9,-0.6,-0.3,-0.1,0,-0.1,-0.3,-0.6,-0.9,-0.9,-0.5,-0.8,-0.6,-0.3,0,0,0,-0.2,-0.8,-0.9,-0.9,-0.9,-0.8,-0.6,-0.1,0,0,0,0,-0.3,-0.9,-0.9,-0.9,-0.9,-1.2,-0.1,0,0,0,0,-0.3,-0.7,-1.3,-1.3,-1.2,-1.2,-1.7,0.3,0,-0.2,-0.3,-0.3,-0.8,-1.4,-2,-2,-1.9,-1.9,-1.9,0.6,-0.1,-0.7,-0.9,-0.9,-1.6,-1.9,-2.1,-2.5,-2.5,-2.5,-2.4,0.6,-0.1,-0.8,-1.3,-1.7,-2.3,-2.4,-2.5,-3.1,-3.2,-3.1,-2.9,0.3,-0.3,-1.1,-1.8,-2.4,-3,-3.1,-3.3,-3.9,-3.9,-3.6,-2.9,-0.1,-0.6,-1.9,-2.5,-3.1,-3.8,-4.2,-4.5,-4.6,-4.5,-4,-2.9,-0.8,-1.1,-2,-3.1,-3.9,-4.5,-5.1,-5.3,-5.3,-5,-4.2,-3,-1.4,-1.6,-2.1,-3.4,-4.3,-5,-5.7,-6,-5.8,-5.1,-4.4,-3.7,-2.2,-2.1,-2.3,-3.5,-4.4,-5,-5.8,-6,-5.9,-5.6,-5,-4.3,-2.9,-2.7,-2.9,-3.8,-4.8,-5.7,-6.3,-6.4,-6.4,-6.3,-5.6,-4.9]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a04a38', trim: 'e9e5da', roof: 'c9922f', base: 'e2ded2', glass: '3c2a24', door: '6e241c', wall2: '8f8a80' },
  mat: { wall: 'stucco', wall2: 'brick', roof: 'tile_glazed', base: 'stone_marble', trim: 'stone_marble' },
  masses: [
    {
      of: { rect: [0,0,38,25.5,0] },
      h: 1.7,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,30,17,0] },
      y: 1.7,
      h: 5.6,
      floors: 1,
      face: { style: 'shoji', bay: 4.2, w: 3.4, h: 0.8, glass: '4a2a22', frame: '7c2c20' },
      cornice: 'band',
      corniceColor: '2f5a4c',
      base: false,
      roof: { type: 'flared', rise: 3.2, top: 3, over: 2.8, lift: 0.9, trim: 'b07d28' }
    },
    {
      of: { rect: [0,0,24,11.4,0] },
      y: 8.2,
      h: 3.2,
      floors: 1,
      face: 'blank',
      color: '7c2c20',
      cornice: 'band',
      corniceColor: '2f5a4c',
      base: false,
      roof: { type: 'irimoya', rise: 6, over: 2.8, lift: 1.1, gablet: 0.58, gableColor: 'a04a38', trim: 'b07d28' }
    },
    {
      of: { rect: [-33.5,35,14,25,0] },
      h: 4.4,
      floors: 1,
      color: 'a04a38',
      face: { style: 'shoji', bay: 3.4, w: 2.6, h: 0.7, glass: '4a2a22', frame: '7c2c20' },
      pilasters: { bay: 3.4, w: 0.45, d: 0.22, color: '8e2f22' },
      cornice: 'band',
      corniceColor: '2f5a4c',
      roof: { type: 'irimoya', rise: 3.6, over: 1.6, lift: 0.7, gablet: 0.55, gableColor: 'a04a38', trim: 'b07d28' }
    },
    {
      of: { rect: [35,35.5,14,25,0] },
      h: 4.4,
      floors: 1,
      color: 'a04a38',
      face: { style: 'shoji', bay: 3.4, w: 2.6, h: 0.7, glass: '4a2a22', frame: '7c2c20' },
      pilasters: { bay: 3.4, w: 0.45, d: 0.22, color: '8e2f22' },
      cornice: 'band',
      corniceColor: '2f5a4c',
      roof: { type: 'irimoya', rise: 3.6, over: 1.6, lift: 0.7, gablet: 0.55, gableColor: 'a04a38', trim: 'b07d28' }
    },
    {
      of: { rect: [-33,88,13,16,0] },
      h: 4,
      floors: 1,
      color: 'a04a38',
      face: { style: 'shoji', bay: 3.4, w: 2.6, h: 0.7, glass: '4a2a22', frame: '7c2c20' },
      pilasters: { bay: 3.4, w: 0.45, d: 0.22, color: '8e2f22' },
      cornice: 'band',
      corniceColor: '2f5a4c',
      roof: { type: 'irimoya', rise: 3.6, over: 1.6, lift: 0.7, gablet: 0.55, gableColor: 'a04a38', trim: 'b07d28' }
    },
    {
      of: { rect: [47,80,13,16,0] },
      h: 4,
      floors: 1,
      color: 'a04a38',
      face: { style: 'shoji', bay: 3.4, w: 2.6, h: 0.7, glass: '4a2a22', frame: '7c2c20' },
      pilasters: { bay: 3.4, w: 0.45, d: 0.22, color: '8e2f22' },
      cornice: 'band',
      corniceColor: '2f5a4c',
      roof: { type: 'irimoya', rise: 3.6, over: 1.6, lift: 0.7, gablet: 0.55, gableColor: 'a04a38', trim: 'b07d28' }
    },
    {
      of: { rect: [-1,-28,22,4.6,0] },
      h: 5,
      floors: 1,
      face: 'blank',
      base: { h: 0.8 },
      roof: { type: 'irimoya', rise: 2.2, over: 1, lift: 0.5, trim: 'b07d28', gableColor: 'a04a38' }
    },
    {
      of: { rect: [-1,-28,7,5,0] },
      h: 7,
      floors: 1,
      face: 'blank',
      roof: { type: 'irimoya', rise: 2.6, over: 1.2, lift: 0.6, trim: 'b07d28', gableColor: 'a04a38' },
      y: 0.02
    },
    {
      of: { rect: [-11,-112,19.6,19.6,0] },
      h: 9.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 1.2 },
      cornice: 'corbel',
      corniceColor: 'b7b2a6',
      roof: { type: 'flat', parapet: 1.5, crenel: { w: 1.4, gap: 0.8, h: 0.8 } }
    },
    {
      of: { rect: [-11,-112,11.4,11.4,0] },
      y: 9.6,
      h: 5.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: '2f5a4c',
      roof: { type: 'flared', rise: 2.2, top: 1.7, over: 2.2, lift: 0.9, trim: 'b07d28' }
    },
    {
      of: { rect: [-11,-112,8,8,0] },
      y: 15.6,
      h: 2.4,
      floors: 1,
      face: 'blank',
      color: '7c2c20',
      base: false,
      cornice: 'band',
      corniceColor: '2f5a4c',
      roof: { type: 'irimoya', rise: 4.2, over: 2.2, lift: 1, gablet: 0.5, gableColor: 'a04a38', trim: 'b07d28' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 1,
      edges: 'all',
      y: 0,
      h: 5.4,
      depth: 1.9,
      inset: -0.2,
      bay: 4.2,
      r: 0.28,
      beam: 0.4,
      color: '8e2f22',
      roof: 0
    },
    { t: 'balustrade', mass: 0, edges: 'all', kind: 'stone', y: 1.7 },
    { t: 'steps', mass: 0, edge: 0, n: 8, w: 9, h: 1.7, out: 4 },
    { t: 'door', mass: 8, edge: 0, w: 2.6, h: 4, head: 'round' },
    { t: 'door', mass: 7, edge: 0, x: 3.5999999999999996, w: 2.4, h: 3.6, head: 'round' },
    { t: 'door', mass: 7, edge: 0, x: 18.4, w: 2.4, h: 3.6, head: 'round' },
    { t: 'door', mass: 9, edge: 0, w: 3.6, h: 5.4, head: 'round', color: '2c201c' },
    { t: 'door', mass: 10, edge: 0, y: 0, w: 2.6, h: 3.8, head: 'round' },
    { t: 'wall', path: [[-46,62],[-46,-92],[-21,-92],[-21,-108]], thick: 1, h: 3.6, color: 'a04a38' },
    { t: 'wall', path: [[-1,-108],[-1,-92],[48,-92],[48,62]], thick: 1, h: 3.6, color: 'a04a38' },
    { t: 'wall', path: [[-46,-28.5],[-12.2,-28.5]], thick: 0.9, h: 3.4, color: 'a04a38' },
    { t: 'wall', path: [[10.2,-28.5],[48,-28.5]], thick: 0.9, h: 3.4, color: 'a04a38' },
    { t: 'wall', path: [[-46,62],[-10,62]], thick: 1, h: 3.6, color: 'a04a38' },
    { t: 'wall', path: [[10,62],[48,62]], thick: 1, h: 3.6, color: 'a04a38' },
    { t: 'box', at: [-7,0,-70], size: [1.2,2.2,1.2], color: 'e2ded2', slot: 'trim' },
    { t: 'box', at: [-3,0,-70], size: [1.2,2.2,1.2], color: 'e2ded2', slot: 'trim' },
    { t: 'box', at: [1,0,-70], size: [1.2,2.2,1.2], color: 'e2ded2', slot: 'trim' },
    { t: 'finial', at: [-9.2,17.2,0], h: 1.3, kind: 'ball' },
    { t: 'finial', at: [9.2,17.2,0], h: 1.3, kind: 'ball' }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
