// Fuling Mausoleum: Fuling, the tomb of Nurhaci: a walled square of grey brick with corner pavilions and a gate tower, the Long en hall on its terrace and side halls, all with yellow glazed roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fuling_mausoleum',
  title: 'Fuling Mausoleum',
  anchor: [123.58351603,41.83291203],
  heading: -15,
  description: 'Fuling, the tomb of Nurhaci: a walled square of grey brick with corner pavilions and a gate tower, the Long en hall on its terrace and side halls, all with yellow glazed roofs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -42.7,
    z: -40.4,
    step: 6,
    nx: 16,
    h: [2.1,2.6,3.2,3.7,4,4.2,4.3,4.4,4.5,4.6,4.7,4.8,4.5,4.2,3.9,3.6,1.8,2.4,2.9,3.4,3.6,3.7,3.8,4,4.1,4.2,4.3,4.3,4,3.7,3.5,3.4,1.5,2,2.4,2.9,3.2,3.3,3.4,3.5,3.6,3.8,3.9,3.8,3.4,3.2,3.2,3.2,1.2,1.5,1.8,2.1,2.3,2.6,2.8,3,3.2,3.3,3.4,3.2,2.9,2.8,2.9,3,0.6,0.9,1.1,1.3,1.5,1.8,2,2.2,2.4,2.6,2.8,2.7,2.5,2.4,2.5,2.6,-0.1,0.1,0.3,0.5,0.7,0.9,1.2,1.4,1.6,1.8,2,2,1.9,2,2.1,2.2,-0.9,-0.7,-0.5,-0.3,-0.1,0.1,0.4,0.6,0.8,1,1.2,1.4,1.5,1.6,1.7,1.9,-1.3,-1.2,-1.1,-0.9,-0.8,-0.7,-0.5,-0.2,0,0.2,0.4,0.6,0.9,1.1,1.3,1.7,-1.7,-1.6,-1.5,-1.4,-1.3,-1.1,-1,-0.9,-0.8,-0.6,-0.4,-0.2,0.2,0.6,0.9,1.5,-2,-2,-1.9,-1.8,-1.7,-1.6,-1.5,-1.3,-1.2,-1.1,-1,-0.9,-0.4,0.1,0.6,1.2,-2.2,-2.4,-2.3,-2.2,-2.1,-2,-1.9,-1.8,-1.7,-1.6,-1.4,-1.2,-0.7,-0.2,0.3,0.8,-2.5,-2.7,-2.7,-2.6,-2.5,-2.4,-2.3,-2.2,-2.1,-1.9,-1.8,-1.5,-1,-0.5,0,0.5,-2.6,-2.7,-2.7,-2.7,-2.7,-2.7,-2.6,-2.5,-2.4,-2.1,-1.9,-1.5,-1.1,-0.7,-0.3,0.2,-2.7,-2.7,-2.7,-2.7,-2.7,-2.7,-2.6,-2.6,-2.5,-2.2,-1.8,-1.4,-0.9,-0.7,-0.4,-0.1,-2.4,-2.6,-2.7,-2.7,-2.7,-2.7,-2.4,-2.3,-2,-1.7,-1.5,-1.2,-0.8,-0.7,-0.6,-0.3,-2.2,-2.5,-2.7,-2.6,-2.5,-2.4,-2.1,-1.8,-1.5,-1.2,-1,-0.9,-0.8,-0.8,-0.8,-0.5,-1.9,-2.4,-2.7,-2.4,-2.1,-1.9,-1.6,-1.3,-1,-0.7,-0.7,-0.8,-0.8,-0.8,-0.8,-0.6,-1.4,-1.7,-1.9,-1.8,-1.7,-1.4,-1,-0.7,-0.5,-0.2,-0.5,-0.7,-0.8,-0.8,-0.8,-0.7,-0.8,-1,-1.2,-1.2,-1.1,-0.8,-0.5,-0.3,-0.1,0,-0.4,-0.7,-0.8,-0.8,-0.9,-1,-0.6,-0.8,-0.8,-0.8,-0.6,-0.3,-0.1,0,0.1,-0.1,-0.5,-0.8,-0.8,-0.8,-1,-1.3,-0.6,-0.8,-0.8,-0.8,-0.6,-0.2,0,0.1,0.2,-0.2,-0.6,-0.9,-1.1,-1.2,-1.6,-1.9]
  }
};

const design = {
  tone: { wall: '8d8b86', trim: 'e4e0d4', roof: 'd79a35', base: 'b9b4a8', glass: '3a2a24', door: '7c261e' },
  mat: { wall: 'brick', roof: 'tile_glazed', trim: 'stone_marble', base: 'stone_ashlar' },
  masses: [
    { of: { rect: [0,0,24,26,0] }, h: 1.6, slot: 'base', face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [0,-1,17,13,0] },
      y: 1.6,
      h: 5.4,
      floors: 1,
      color: '9c2f26',
      face: { style: 'shoji', bay: 3, w: 2, h: 0.72, glass: '4a2a22', frame: '7c261e' },
      cornice: 'band',
      corniceColor: '4a7c78',
      roof: {
        type: 'irimoya',
        rise: 5.8,
        over: 1.5,
        lift: 0.55,
        gablet: 0.55,
        color: 'd79a35',
        gableColor: '9c2f26',
        trim: 'c4862a'
      },
      id: 'main'
    },
    {
      of: { rect: [-21,45.5,11,22,0] },
      y: 0.5,
      h: 4.2,
      floors: 1,
      color: '9c2f26',
      face: { style: 'shoji', bay: 3, w: 2, h: 0.72, glass: '4a2a22', frame: '7c261e' },
      cornice: 'band',
      corniceColor: '4a7c78',
      roof: {
        type: 'irimoya',
        rise: 3.6,
        over: 1.5,
        lift: 0.55,
        gablet: 0.55,
        color: 'd79a35',
        gableColor: '9c2f26',
        trim: 'c4862a'
      }
    },
    {
      of: { rect: [23.5,44.5,11,22,0] },
      y: 0.5,
      h: 4.2,
      floors: 1,
      color: '9c2f26',
      face: { style: 'shoji', bay: 3, w: 2, h: 0.72, glass: '4a2a22', frame: '7c261e' },
      cornice: 'band',
      corniceColor: '4a7c78',
      roof: {
        type: 'irimoya',
        rise: 3.6,
        over: 1.5,
        lift: 0.55,
        gablet: 0.55,
        color: 'd79a35',
        gableColor: '9c2f26',
        trim: 'c4862a'
      }
    },
    {
      of: { rect: [0,-30,12,12,0] },
      h: 7.5,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.8, gap: 0.6, h: 0.6 } }
    },
    {
      of: { rect: [0,-30,8.4,8.4,0] },
      y: 7.5,
      h: 2.6,
      floors: 1,
      color: '9c2f26',
      face: { style: 'shoji', bay: 2, w: 1.3, h: 0.6, glass: '4a2a22', frame: '7c261e' },
      cornice: 'band',
      corniceColor: '4a7c78',
      roof: { type: 'flared', rise: 1.5, over: 1.7, lift: 0.6, top: 1.1, color: 'd79a35' }
    },
    {
      of: { rect: [0,-30,6.800000000000001,6.800000000000001,0] },
      y: 10.7,
      h: 2.6,
      floors: 1,
      color: '9c2f26',
      face: { style: 'shoji', bay: 3, w: 2, h: 0.72, glass: '4a2a22', frame: '7c261e' },
      cornice: 'band',
      corniceColor: '4a7c78',
      roof: {
        type: 'irimoya',
        rise: 3.2,
        over: 1.5,
        lift: 0.55,
        gablet: 0.55,
        color: 'd79a35',
        gableColor: '9c2f26',
        trim: 'c4862a'
      }
    },
    {
      of: { rect: [-34,-29,8.5,8.5,0] },
      h: 6.2,
      floors: 1,
      face: 'blank',
      y: 0.02,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [34,-29,8.5,8.5,0] },
      h: 6.2,
      floors: 1,
      face: 'blank',
      y: 0.02,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-34,66,8.5,8.5,0] },
      h: 6.2,
      floors: 1,
      face: 'blank',
      y: 0.02,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [34,66,8.5,8.5,0] },
      h: 6.2,
      floors: 1,
      face: 'blank',
      y: 0.02,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-34,-29,6,6,0] },
      y: 6.2,
      h: 2.6,
      floors: 1,
      color: '9c2f26',
      face: { style: 'shoji', bay: 2, w: 1.3, h: 0.6, glass: '4a2a22', frame: '7c261e' },
      cornice: 'band',
      corniceColor: '4a7c78',
      roof: { type: 'flared', rise: 1.5, over: 1.7, lift: 0.6, top: 1.1, color: 'd79a35' }
    },
    {
      of: { rect: [-34,-29,4.4,4.4,0] },
      y: 9.4,
      h: 2.6,
      floors: 1,
      color: '9c2f26',
      face: { style: 'shoji', bay: 3, w: 2, h: 0.72, glass: '4a2a22', frame: '7c261e' },
      cornice: 'band',
      corniceColor: '4a7c78',
      roof: {
        type: 'irimoya',
        rise: 3.2,
        over: 1.5,
        lift: 0.55,
        gablet: 0.55,
        color: 'd79a35',
        gableColor: '9c2f26',
        trim: 'c4862a'
      }
    },
    {
      of: { rect: [34,-29,6,6,0] },
      y: 6.2,
      h: 2.6,
      floors: 1,
      color: '9c2f26',
      face: { style: 'shoji', bay: 2, w: 1.3, h: 0.6, glass: '4a2a22', frame: '7c261e' },
      cornice: 'band',
      corniceColor: '4a7c78',
      roof: { type: 'flared', rise: 1.5, over: 1.7, lift: 0.6, top: 1.1, color: 'd79a35' }
    },
    {
      of: { rect: [34,-29,4.4,4.4,0] },
      y: 9.4,
      h: 2.6,
      floors: 1,
      color: '9c2f26',
      face: { style: 'shoji', bay: 3, w: 2, h: 0.72, glass: '4a2a22', frame: '7c261e' },
      cornice: 'band',
      corniceColor: '4a7c78',
      roof: {
        type: 'irimoya',
        rise: 3.2,
        over: 1.5,
        lift: 0.55,
        gablet: 0.55,
        color: 'd79a35',
        gableColor: '9c2f26',
        trim: 'c4862a'
      }
    },
    {
      of: { rect: [-34,66,6,6,0] },
      y: 6.2,
      h: 2.6,
      floors: 1,
      color: '9c2f26',
      face: { style: 'shoji', bay: 2, w: 1.3, h: 0.6, glass: '4a2a22', frame: '7c261e' },
      cornice: 'band',
      corniceColor: '4a7c78',
      roof: { type: 'flared', rise: 1.5, over: 1.7, lift: 0.6, top: 1.1, color: 'd79a35' }
    },
    {
      of: { rect: [-34,66,4.4,4.4,0] },
      y: 9.4,
      h: 2.6,
      floors: 1,
      color: '9c2f26',
      face: { style: 'shoji', bay: 3, w: 2, h: 0.72, glass: '4a2a22', frame: '7c261e' },
      cornice: 'band',
      corniceColor: '4a7c78',
      roof: {
        type: 'irimoya',
        rise: 3.2,
        over: 1.5,
        lift: 0.55,
        gablet: 0.55,
        color: 'd79a35',
        gableColor: '9c2f26',
        trim: 'c4862a'
      }
    },
    {
      of: { rect: [34,66,6,6,0] },
      y: 6.2,
      h: 2.6,
      floors: 1,
      color: '9c2f26',
      face: { style: 'shoji', bay: 2, w: 1.3, h: 0.6, glass: '4a2a22', frame: '7c261e' },
      cornice: 'band',
      corniceColor: '4a7c78',
      roof: { type: 'flared', rise: 1.5, over: 1.7, lift: 0.6, top: 1.1, color: 'd79a35' }
    },
    {
      of: { rect: [34,66,4.4,4.4,0] },
      y: 9.4,
      h: 2.6,
      floors: 1,
      color: '9c2f26',
      face: { style: 'shoji', bay: 3, w: 2, h: 0.72, glass: '4a2a22', frame: '7c261e' },
      cornice: 'band',
      corniceColor: '4a7c78',
      roof: {
        type: 'irimoya',
        rise: 3.2,
        over: 1.5,
        lift: 0.55,
        gablet: 0.55,
        color: 'd79a35',
        gableColor: '9c2f26',
        trim: 'c4862a'
      }
    },
    {
      of: { rect: [0,66,14,9,0] },
      h: 7,
      floors: 1,
      face: 'blank',
      y: 0.02,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.8, gap: 0.6, h: 0.6 } }
    },
    {
      of: { rect: [0,66,10.5,7.4,0] },
      y: 7,
      h: 3,
      floors: 1,
      color: '9c2f26',
      face: { style: 'shoji', bay: 2, w: 1.3, h: 0.6, glass: '4a2a22', frame: '7c261e' },
      cornice: 'band',
      corniceColor: '4a7c78',
      roof: { type: 'flared', rise: 1.5, over: 1.7, lift: 0.6, top: 1.1, color: 'd79a35' }
    },
    {
      of: { rect: [0,66,8.8,6,0] },
      y: 10.6,
      h: 2.4,
      floors: 1,
      color: '9c2f26',
      face: { style: 'shoji', bay: 2, w: 1.3, h: 0.6, glass: '4a2a22', frame: '7c261e' },
      cornice: 'band',
      corniceColor: '4a7c78',
      roof: { type: 'flared', rise: 1.5, over: 1.7, lift: 0.6, top: 1.1, color: 'd79a35' }
    },
    {
      of: { rect: [0,66,7.2,5,0] },
      y: 13.6,
      h: 2.2,
      floors: 1,
      color: '9c2f26',
      face: { style: 'shoji', bay: 3, w: 2, h: 0.72, glass: '4a2a22', frame: '7c261e' },
      cornice: 'band',
      corniceColor: '4a7c78',
      roof: {
        type: 'irimoya',
        rise: 3,
        over: 1.5,
        lift: 0.55,
        gablet: 0.55,
        color: 'd79a35',
        gableColor: '9c2f26',
        trim: 'c4862a'
      }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-34,-29],[34,-29],[34,66],[-34,66]],
      closed: true,
      h: 5.4,
      thick: 2,
      crenel: { w: 0.9, gap: 0.7, h: 0.7 }
    },
    {
      t: 'colonnade',
      mass: 1,
      edges: 'all',
      y: 0,
      h: 5,
      depth: 1.7,
      bay: 3.2,
      r: 0.28,
      beam: 0.4,
      color: '9c2f26',
      roof: 0
    },
    { t: 'balustrade', mass: 0, edges: 'all', kind: 'stone' },
    { t: 'steps', mass: 0, edge: 0, x: 12, n: 8, w: 4, h: 1.6, out: 2.6 },
    { t: 'steps', mass: 0, edge: 0, x: 4, n: 8, w: 3, h: 1.6, out: 2.6 },
    { t: 'steps', mass: 0, edge: 0, x: 20, n: 8, w: 3, h: 1.6, out: 2.6 },
    { t: 'box', at: [0,0,70.55], size: [3.4,3.4,0.12], color: '3a1c18', slot: 'trim' },
    { t: 'box', at: [0,3.6,70.55], size: [5,2,0.12], color: '9c2f26', slot: 'trim' },
    { t: 'box', at: [0,0,-23.95], size: [2.6,3.2,0.12], color: '3a1c18', slot: 'trim' }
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
