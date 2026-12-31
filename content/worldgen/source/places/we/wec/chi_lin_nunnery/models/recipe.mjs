// Chi Lin Nunnery: Chi Lin Nunnery: a Tang style timber monastery with dark red-brown halls and grey tile roofs around a court, the Great Hall with gilded ridge ornaments at the far end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chi_lin_nunnery',
  title: 'Chi Lin Nunnery',
  anchor: [114.2049269,22.34023731],
  heading: -59.42077313,
  description: 'Chi Lin Nunnery: a Tang style timber monastery with dark red-brown halls and grey tile roofs around a court, the Great Hall with gilded ridge ornaments at the far end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '7c4532', trim: 'e9e2d2', roof: '5c6064', base: 'c9c5ba', glass: '3a241c', door: '5a2c1e', gold: 'd0a63e' },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-5.5,-32.45,51,7.899999999999999,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.1, h: 0.66, glass: '4a2a1e', frame: 'caa98a' },
      cornice: 'band',
      corniceColor: '7c4532',
      roof: { type: 'flared', rise: 2, over: 1.1, lift: 0.3, dir: 0, color: '5c6064', trim: '3e4246' }
    },
    {
      of: { rect: [-5.5,32.45,51,7.899999999999999,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.1, h: 0.66, glass: '4a2a1e', frame: 'caa98a' },
      cornice: 'band',
      corniceColor: '7c4532',
      roof: { type: 'flared', rise: 2, over: 1.1, lift: 0.3, dir: 0, color: '5c6064', trim: '3e4246' }
    },
    {
      of: { rect: [-31.7,-18.7,7.399999999999999,19.4,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.1, h: 0.66, glass: '4a2a1e', frame: 'caa98a' },
      cornice: 'band',
      corniceColor: '7c4532',
      roof: { type: 'flared', rise: 2, over: 1.1, lift: 0.3, dir: 90, color: '5c6064', trim: '3e4246' }
    },
    {
      of: { rect: [-31.7,18.7,7.399999999999999,19.4,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.1, h: 0.66, glass: '4a2a1e', frame: 'caa98a' },
      cornice: 'band',
      corniceColor: '7c4532',
      roof: { type: 'flared', rise: 2, over: 1.1, lift: 0.3, dir: 90, color: '5c6064', trim: '3e4246' }
    },
    {
      of: { rect: [25.3,-16.5,12.600000000000001,13.399999999999999,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.1, h: 0.66, glass: '4a2a1e', frame: 'caa98a' },
      cornice: 'band',
      corniceColor: '7c4532',
      roof: { type: 'flared', rise: 2, over: 1.1, lift: 0.3, dir: 0, color: '5c6064', trim: '3e4246' }
    },
    {
      of: { rect: [25.3,16.6,12.600000000000001,13.599999999999998,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.1, h: 0.66, glass: '4a2a1e', frame: 'caa98a' },
      cornice: 'band',
      corniceColor: '7c4532',
      roof: { type: 'flared', rise: 2, over: 1.1, lift: 0.3, dir: 0, color: '5c6064', trim: '3e4246' }
    },
    { of: { rect: [29.05,0,19.1,20,0] }, h: 1.6, slot: 'base', face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [29.5,0,14,16.4,0] },
      y: 1.6,
      h: 6.4,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.1, h: 0.66, glass: '4a2a1e', frame: 'caa98a' },
      cornice: 'band',
      corniceColor: '7c4532',
      roof: {
        type: 'irimoya',
        rise: 6,
        over: 2,
        lift: 0.55,
        gablet: 0.55,
        dir: 90,
        color: '5c6064',
        gableColor: 'e9e2d2',
        trim: '3e4246'
      }
    },
    {
      of: { rect: [-33.8,0,9.600000000000001,19.2,0] },
      y: 0.02,
      h: 4.8,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.1, h: 0.66, glass: '4a2a1e', frame: 'caa98a' },
      cornice: 'band',
      corniceColor: '7c4532',
      roof: {
        type: 'irimoya',
        rise: 3.8,
        over: 2,
        lift: 0.55,
        gablet: 0.55,
        dir: 90,
        color: '5c6064',
        gableColor: 'e9e2d2',
        trim: '3e4246'
      }
    },
    {
      of: { rect: [26,-17,8,8,0] },
      y: 0.03,
      h: 6.6,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.1, h: 0.66, glass: '4a2a1e', frame: 'caa98a' },
      cornice: 'band',
      corniceColor: '7c4532',
      roof: { type: 'flared', rise: 1.2, over: 1.7, lift: 0.5, top: 0.9, color: '5c6064' }
    },
    {
      of: { rect: [26,-17,6,6,0] },
      y: 7.5,
      h: 2.6,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.1, h: 0.66, glass: '4a2a1e', frame: 'caa98a' },
      cornice: 'band',
      corniceColor: '7c4532',
      roof: {
        type: 'irimoya',
        rise: 2.8,
        over: 2,
        lift: 0.55,
        gablet: 0.55,
        dir: 90,
        color: '5c6064',
        gableColor: 'e9e2d2',
        trim: '3e4246'
      }
    },
    {
      of: { rect: [26,17,8,8,0] },
      y: 0.03,
      h: 6.6,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.1, h: 0.66, glass: '4a2a1e', frame: 'caa98a' },
      cornice: 'band',
      corniceColor: '7c4532',
      roof: { type: 'flared', rise: 1.2, over: 1.7, lift: 0.5, top: 0.9, color: '5c6064' }
    },
    {
      of: { rect: [26,17,6,6,0] },
      y: 7.5,
      h: 2.6,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.1, h: 0.66, glass: '4a2a1e', frame: 'caa98a' },
      cornice: 'band',
      corniceColor: '7c4532',
      roof: {
        type: 'irimoya',
        rise: 2.8,
        over: 2,
        lift: 0.55,
        gablet: 0.55,
        dir: 90,
        color: '5c6064',
        gableColor: 'e9e2d2',
        trim: '3e4246'
      }
    },
    {
      of: { rect: [-3,-30,14,10,0] },
      y: 0.04,
      h: 5.4,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.1, h: 0.66, glass: '4a2a1e', frame: 'caa98a' },
      cornice: 'band',
      corniceColor: '7c4532',
      roof: {
        type: 'irimoya',
        rise: 4,
        over: 2,
        lift: 0.55,
        gablet: 0.55,
        dir: 0,
        color: '5c6064',
        gableColor: 'e9e2d2',
        trim: '3e4246'
      }
    },
    {
      of: { rect: [-3,30,14,10,0] },
      y: 0.04,
      h: 5.4,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.1, h: 0.66, glass: '4a2a1e', frame: 'caa98a' },
      cornice: 'band',
      corniceColor: '7c4532',
      roof: {
        type: 'irimoya',
        rise: 4,
        over: 2,
        lift: 0.55,
        gablet: 0.55,
        dir: 0,
        color: '5c6064',
        gableColor: 'e9e2d2',
        trim: '3e4246'
      }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edges: [0],
      h: 3.6,
      depth: 1.6,
      bay: 3,
      r: 0.17,
      beam: 0.3,
      color: '7c4532',
      roofColor: '5c6064',
      near: 1
    },
    {
      t: 'colonnade',
      mass: 1,
      edges: [2],
      h: 3.6,
      depth: 1.6,
      bay: 3,
      r: 0.17,
      beam: 0.3,
      color: '7c4532',
      roofColor: '5c6064',
      near: 1
    },
    {
      t: 'colonnade',
      mass: 2,
      edges: [1],
      h: 3.6,
      depth: 1.6,
      bay: 3,
      r: 0.17,
      beam: 0.3,
      color: '7c4532',
      roofColor: '5c6064',
      near: 1
    },
    {
      t: 'colonnade',
      mass: 3,
      edges: [1],
      h: 3.6,
      depth: 1.6,
      bay: 3,
      r: 0.17,
      beam: 0.3,
      color: '7c4532',
      roofColor: '5c6064',
      near: 1
    },
    {
      t: 'colonnade',
      mass: 4,
      edges: [3],
      h: 3.6,
      depth: 1.6,
      bay: 3,
      r: 0.17,
      beam: 0.3,
      color: '7c4532',
      roofColor: '5c6064',
      near: 1
    },
    {
      t: 'colonnade',
      mass: 5,
      edges: [3],
      h: 3.6,
      depth: 1.6,
      bay: 3,
      r: 0.17,
      beam: 0.3,
      color: '7c4532',
      roofColor: '5c6064',
      near: 1
    },
    { t: 'colonnade', mass: 7, edges: [3], h: 5.6, depth: 1.5, bay: 2.8, r: 0.24, beam: 0.45, color: '7c4532', roof: 0 },
    { t: 'colonnade', mass: 8, edges: [1], h: 4.2, depth: 1.4, bay: 3, r: 0.22, beam: 0.4, color: '7c4532', roof: 0 },
    { t: 'door', mass: 7, edge: 3, w: 2.6, h: 3.6, color: '3e1e14' },
    { t: 'door', mass: 8, edge: 3, w: 2.4, h: 3.4, color: '3e1e14' },
    { t: 'door', mass: 8, edge: 1, w: 2.4, h: 3.4, color: '3e1e14' },
    { t: 'steps', mass: 6, edge: 3, n: 8, w: 6, h: 1.6, out: 2.6 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd0a63e',
      faces: [[[29.5,13.7,-5.199999999999999],[29.5,13.7,-3.9999999999999996],[29.5,15.3,-4.3],[29.5,15.5,-4.6]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd0a63e',
      faces: [[[29.5,13.7,3.9999999999999996],[29.5,13.7,5.199999999999999],[29.5,15.3,4.3],[29.5,15.5,4.6]]]
    },
    {
      t: 'turned',
      at: [12,0],
      slot: 'trim',
      color: '6a5434',
      layers: [[0,0.9],[0.5,0.5],[2,0.35],[2.3,0.8],[3.6,0.7],[4,1.1],[4.3,0.3],[5.2,0.05]],
      near: 1
    },
    {
      t: 'turned',
      at: [9,-7],
      slot: 'trim',
      color: 'e6e2d8',
      layers: [[0,0.7],[0.4,0.3],[1.9,0.28],[2.1,0.6],[2.9,0.55],[3,0.85],[3.6,0.08]],
      near: 1
    },
    {
      t: 'turned',
      at: [9,7],
      slot: 'trim',
      color: 'e6e2d8',
      layers: [[0,0.7],[0.4,0.3],[1.9,0.28],[2.1,0.6],[2.9,0.55],[3,0.85],[3.6,0.08]],
      near: 1
    }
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
