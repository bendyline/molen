// New England Regional Art Museum: NERAM, the New England Regional Art Museum in Armidale: low glazed galleries under ribbed grey metal roofs, a tall white pyramid roof, a black wall carrying the white NERAM sign and a steel mast sculpture by the road.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'new_england_regional_art_museum',
  title: 'New England Regional Art Museum',
  anchor: [151.6648724,-30.52528889],
  heading: 16.39,
  description: 'NERAM, the New England Regional Art Museum in Armidale: low glazed galleries under ribbed grey metal roofs, a tall white pyramid roof, a black wall carrying the white NERAM sign and a steel mast sculpture by the road.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -46.1,
    z: -23.3,
    step: 6,
    nx: 17,
    h: [4.9,4.2,3.3,2.5,1.7,1.3,0.8,0.4,-0.1,-0.5,-0.8,-0.9,-1,-1,-0.8,-0.8,-0.7,4.7,3.9,3.1,2.3,1.6,1,0.6,0.1,-0.3,-0.7,-1,-1.1,-1.3,-1.5,-1.4,-1.5,-1.5,4.6,3.8,3,2.2,1.4,0.8,0.4,0,-0.3,-0.6,-0.9,-1.2,-1.5,-1.8,-2,-2.1,-2.3,4.5,3.7,2.9,2.2,1.5,0.9,0.5,0.2,-0.2,-0.5,-0.8,-1.2,-1.6,-2.1,-2.4,-2.6,-3,4.4,3.7,3.1,2.4,1.7,1,0.6,0.3,-0.1,-0.5,-0.9,-1.4,-1.9,-2.4,-2.8,-3.1,-3.6,4.2,3.7,3.2,2.6,1.9,1.2,0.7,0.3,-0.3,-0.8,-1.2,-1.7,-2.1,-2.6,-3.1,-3.5,-3.8,4,3.6,3.1,2.7,2,1.4,0.8,0.2,-0.4,-1,-1.4,-1.9,-2.4,-2.8,-3.1,-3.4,-3.7,3.9,3.3,2.9,2.4,1.9,1.4,1,0.3,-0.4,-1.1,-1.5,-2.1,-2.6,-2.9,-3.1,-3.3,-3.6,3.7,3.1,2.6,2.2,1.7,1.3,0.9,0.2,-0.4,-0.9,-1.5,-2.2,-2.9,-3.1,-3.1,-3.2,-3.5]
  }
};

const design = {
  front: 5,
  tone: { wall: 'e8e6e0', trim: 'b9bcbc', base: '8a6a58', roof: '99a0a2', glass: '2a3a44', door: '2a3238', wall2: '2e2d2e' },
  mat: { wall: 'stucco', wall2: 'wood_vertical', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: { ring: [[-13.3,11.8],[17.3,11.8],[17.3,-9.8],[-13.3,-9.8]] },
      h: 3.8,
      floors: 1,
      face: { style: 'curtain', bay: 2 },
      base: false,
      cornice: 'band',
      roof: { type: 'gable', pitch: 17, dir: 0, over: 1.4 }
    },
    {
      of: { ring: [[17.2,3.8],[40.3,3.8],[40.3,-14.5],[17.2,-14.5]] },
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      faces: { "1": { style: 'modern', bay: 5, w: 1.6 } },
      base: false,
      cornice: 'band',
      roof: { type: 'shed', down: 90, rise: 1.2, over: 0.4 }
    },
    {
      of: { ring: [[-41.1,10.2],[-13.3,14.4],[-13.3,-10],[-38.4,-10.6]] },
      h: 3.8,
      floors: 1,
      face: { style: 'ribbon', h: 0.45 },
      base: false,
      cornice: 'band',
      roof: { type: 'hip', pitch: 14, over: 0.8 }
    },
    {
      of: { ring: [[-36,10],[-19,10],[-19,-7],[-36,-7]] },
      y: 3.8,
      h: 2.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'pyramid', rise: 7.6, over: 0.6, color: 'e4e6e4' }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'trim', color: 'f2f0ea', at: [[32,0.9,-14.7,11,3,0.2,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '222224',
      near: 1,
      at: [[35,3.286,-14.86,0.214,0.214,0.08,180],[34.143,2.643,-14.86,0.214,0.857,0.08,180],[34.893,2.857,-14.86,0.429,0.429,0.08,180],[35,2,-14.86,0.214,0.857,0.08,180],[34.571,2.643,-14.86,0.214,0.214,0.08,180],[34.25,2.214,-14.86,0.429,0.429,0.08,180],[34.143,2,-14.86,0.214,0.214,0.08,180],[33.286,3.286,-14.86,1.071,0.214,0.08,180],[33.714,2.857,-14.86,0.214,0.429,0.08,180],[33.393,2.643,-14.86,0.857,0.214,0.08,180],[33.714,2.214,-14.86,0.214,0.429,0.08,180],[33.286,2,-14.86,1.071,0.214,0.08,180],[32.107,3.286,-14.86,0.857,0.214,0.08,180],[32.429,2.857,-14.86,0.214,0.429,0.08,180],[31.571,2.857,-14.86,0.214,0.429,0.08,180],[32.107,2.643,-14.86,0.857,0.214,0.08,180],[32.429,2,-14.86,0.214,0.643,0.08,180],[32,2.429,-14.86,0.214,0.214,0.08,180],[31.786,2.214,-14.86,0.214,0.214,0.08,180],[31.571,2,-14.86,0.214,0.214,0.08,180],[30.714,3.286,-14.86,0.643,0.214,0.08,180],[31.143,2.857,-14.86,0.214,0.429,0.08,180],[30.286,2.857,-14.86,0.214,0.429,0.08,180],[30.714,2.643,-14.86,1.071,0.214,0.08,180],[31.143,2,-14.86,0.214,0.643,0.08,180],[30.286,2,-14.86,0.214,0.643,0.08,180],[29.857,3.286,-14.86,0.214,0.214,0.08,180],[29,3.286,-14.86,0.214,0.214,0.08,180],[29.75,3.071,-14.86,0.429,0.214,0.08,180],[29.107,3.071,-14.86,0.429,0.214,0.08,180],[29.857,2,-14.86,0.214,1.071,0.08,180],[29.429,2.643,-14.86,0.214,0.429,0.08,180],[29,2,-14.86,0.214,1.071,0.08,180]]
    },
    { t: 'boxes', slot: 'trim', color: 'c8502e', at: [[32,1.35,-14.85,9,0.25,0.08,0]] },
    {
      t: 'rods',
      color: '6a6e72',
      lines: [
        [[2,0,-19],[2,11,-19],0.14],
        [[5,0,-19],[5,12.5,-19],0.14],
        [[-3,7,-19],[10,8,-19],0.07],
        [[2,11,-19],[-3,7,-19],0.06],
        [[5,12.5,-19],[10,8,-19],0.06],
        [[-3,7,-19],[2,3,-19],0.06],
        [[10,8,-19],[5,3,-19],0.06]
      ]
    },
    { t: 'rods', color: 'b98a3a', lines: [[[2.4,3,-19.2],[4,10,-19.2],0.18]] }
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
