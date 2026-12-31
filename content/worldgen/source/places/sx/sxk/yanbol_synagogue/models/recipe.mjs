// Yanbol Synagogue: Synagogue in Balat hidden behind a narrow street front: a pale carved stone arch round a tall light blue door with an iron-railed opening above, and a tiled hall behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yanbol_synagogue',
  title: 'Yanbol Synagogue',
  anchor: [28.94786889,41.03319859],
  heading: 141.34019175,
  description: 'Synagogue in Balat hidden behind a narrow street front: a pale carved stone arch round a tall light blue door with an iron-railed opening above, and a tiled hall behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd5cfc0', trim: 'e6e0d0', roof: 'a85a40', base: '9a948a', glass: '2e3438', door: '8aa6c4' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'stone_marble' },
  masses: [
    {
      of: { rect: [-0.6,0.2,12,18.6,0] },
      h: 7.2,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.2, h: 0.6 },
      faces: { "1": 'blank' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { rect: [6.3,0.2,1.8,13.4,0] },
      y: 0.02,
      h: 7.6,
      floors: 2,
      color: 'd8d2c6',
      face: 'blank',
      faces: { "1": { style: 'victorian', bay: 3.4, w: 1.2, h: 0.6, frame: '6a4a3a', rows: { "0": 'blank' } } },
      cornice: 'simple',
      corniceColor: '8a4232',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [7.35,0,-1.55], size: [0.35,4,0.6], color: 'e8e2d2', deg: 0 },
    { t: 'box', at: [7.35,0,1.95], size: [0.35,4,0.6], color: 'e8e2d2', deg: 0 },
    {
      t: 'sheet',
      color: 'e8e2d2',
      faces: [
        [[7.52,3.3,2.25],[7.52,4.084501036348434,2.093953041648138],[7.52,3.85489097692938,1.5396253221413656],[7.52,3.3,1.65]],
        [[7.52,4.084501036348434,2.093953041648138],[7.52,4.749568901432422,1.6495689014324224],[7.52,4.3253048327204935,1.2253048327204938],[7.52,3.85489097692938,1.5396253221413656]],
        [[7.52,4.749568901432422,1.6495689014324224],[7.52,5.193953041648138,0.9845010363484341],[7.52,4.639625322141366,0.7548909769293803],[7.52,4.3253048327204935,1.2253048327204938]],
        [[7.52,5.193953041648138,0.9845010363484341],[7.52,5.35,0.20000000000000015],[7.52,4.75,0.2000000000000001],[7.52,4.639625322141366,0.7548909769293803]],
        [[7.52,5.35,0.20000000000000015],[7.52,5.193953041648138,-0.5845010363484338],[7.52,4.639625322141366,-0.35489097692938004],[7.52,4.75,0.2000000000000001]],
        [[7.52,5.193953041648138,-0.5845010363484338],[7.52,4.749568901432422,-1.2495689014324223],[7.52,4.3253048327204935,-0.8253048327204939],[7.52,4.639625322141366,-0.35489097692938004]],
        [[7.52,4.749568901432422,-1.2495689014324223],[7.52,4.084501036348434,-1.6939530416481376],[7.52,3.85489097692938,-1.1396253221413657],[7.52,4.3253048327204935,-0.8253048327204939]],
        [[7.52,4.084501036348434,-1.6939530416481376],[7.52,3.3000000000000003,-1.8499999999999999],[7.52,3.3,-1.25],[7.52,3.85489097692938,-1.1396253221413657]]
      ]
    },
    {
      t: 'sheet',
      color: '8aa6c4',
      faces: [
        [[7.28,0,1.64],[7.28,0,-1.24],[7.28,3.3,-1.24],[7.28,3.3,1.64]],
        [[7.28,3.3,0.2],[7.28,3.3,1.64],[7.28,3.851064142605729,1.5303865268162529]],
        [[7.28,3.3,0.2],[7.28,3.851064142605729,1.5303865268162529],[7.28,4.318233764908628,1.2182337649086283]],
        [[7.28,3.3,0.2],[7.28,4.318233764908628,1.2182337649086283],[7.28,4.6303865268162525,0.7510641426057294]],
        [[7.28,3.3,0.2],[7.28,4.6303865268162525,0.7510641426057294],[7.28,4.74,0.2000000000000001]],
        [[7.28,3.3,0.2],[7.28,4.74,0.2000000000000001],[7.28,4.6303865268162525,-0.3510641426057292]],
        [[7.28,3.3,0.2],[7.28,4.6303865268162525,-0.3510641426057292],[7.28,4.318233764908628,-0.8182337649086284]],
        [[7.28,3.3,0.2],[7.28,4.318233764908628,-0.8182337649086284],[7.28,3.851064142605729,-1.130386526816253]],
        [[7.28,3.3,0.2],[7.28,3.851064142605729,-1.130386526816253],[7.28,3.3,-1.24]]
      ]
    },
    { t: 'box', at: [7.3,0,0.2], size: [0.06,3.3,0.08], color: '4a5a70', deg: 0 },
    { t: 'box', at: [7.55,5.45,0.2], size: [0.7,0.35,4.6], color: 'eae4d6', deg: 0 },
    { t: 'box', at: [7.34,5.9,0.2], size: [0.12,1.4,2.6], color: '3a3c40', deg: 0 },
    { t: 'box', at: [7.46,5.8,-1], size: [0.06,1.7,0.06], color: '26282c', deg: 0 },
    { t: 'box', at: [7.46,5.8,-0.6], size: [0.06,1.7,0.06], color: '26282c', deg: 0 },
    { t: 'box', at: [7.46,5.8,-0.19999999999999996], size: [0.06,1.7,0.06], color: '26282c', deg: 0 },
    { t: 'box', at: [7.46,5.8,0.20000000000000018], size: [0.06,1.7,0.06], color: '26282c', deg: 0 },
    { t: 'box', at: [7.46,5.8,0.6000000000000001], size: [0.06,1.7,0.06], color: '26282c', deg: 0 },
    { t: 'box', at: [7.46,5.8,1], size: [0.06,1.7,0.06], color: '26282c', deg: 0 },
    { t: 'box', at: [7.46,5.8,1.4000000000000004], size: [0.06,1.7,0.06], color: '26282c', deg: 0 },
    { t: 'box', at: [7.46,7.45,0.2], size: [0.08,0.08,2.6], color: '26282c', deg: 0 },
    { t: 'box', at: [7.5,0,0.2], size: [0.5,0.18,3], color: 'b0aaa0', deg: 0 }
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
