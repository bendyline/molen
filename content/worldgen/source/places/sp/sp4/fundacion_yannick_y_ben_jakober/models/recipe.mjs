// Fundacion Yannick y Ben Jakober: Museum Sa Bassa Blanca, the Yannick and Ben Jakober foundation near Alcúdia: a white house like a small desert fort round a courtyard garden, with closed walls topped by pointed battlements and a higher block with horned corners, behind a low rubble stone outbuilding and gate with tiled roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fundacion_yannick_y_ben_jakober',
  title: 'Fundacion Yannick y Ben Jakober',
  anchor: [3.17874005,39.84297441],
  heading: -18.004,
  description: 'Museum Sa Bassa Blanca, the Yannick and Ben Jakober foundation near Alcúdia: a white house like a small desert fort round a courtyard garden, with closed walls topped by pointed battlements and a higher block with horned corners, behind a low rubble stone outbuilding and gate with tiled roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-20.85,-7.92],[-23.68,-7.39],[-23.42,17.03],[23.78,17.19],[23.63,6.53],[19.78,6.49],[19.63,-4.17],[21.08,-4.18],[20.83,-17.51],[-21.14,-17.42]],
      holes: [
        [[-9.16,-5.32],[-9.33,10.05],[-4.26,10.01],[-4.45,13.56],[7.87,13.47],[7.84,9.85],[15.53,9.94],[15.63,-5.22]]
      ]
    }
  ],
  parts: []
};

const design = {
  front: 8,
  ground: false,
  tone: {
    wall: 'eeece6',
    wall2: '93866f',
    trim: 'c79f82',
    roof: 'd8d2c6',
    base: 'dedad0',
    glass: '33383a',
    door: '6b4a34',
    roof2: 'a8765a'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'stone_drywall',
    trim: 'stone_sandstone',
    roof: 'membrane',
    base: 'plaster_lime',
    roof2: 'tile_ceramic'
  },
  masses: [
    {
      of: 'plan',
      h: 6.2,
      floors: [3.3,2.9],
      face: { style: 'slits', bay: 6.2, w: 0.8, h: 0.34, sillAt: 0.36 },
      courtFace: {
        style: 'arched',
        bay: 4.1,
        w: 2.2,
        h: 0.76,
        sillAt: 0.02,
        lights: [2,2],
        rows: { "1": { style: 'slits', w: 0.9, h: 0.4, sillAt: 0.3 } }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.95, gap: 0.14, h: 0.85, style: 'pointed' } }
    },
    {
      of: { rect: [12.6,-11.4,15.6,11.6,0] },
      y: 0.02,
      h: 8.7,
      floors: [3.3,2.9,2.5],
      face: 'blank',
      faces: { "2": { style: 'slits', bay: 5, w: 0.8, h: 0.34, sillAt: 0.36, rows: { "2": 'blank' } } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.7, coping: 'eeece6' }
    },
    {
      of: { ring: [[-23.5,-43.2],[-6.6,-36.3],[-7.1,-33.3],[-0.2,-31.6],[-1.4,-26.2],[-21.7,-32.8]] },
      y: 0.02,
      h: 2.7,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 5, w: 0.6, h: 0.3 },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 21, over: 0.55, slot: 'roof2', color: 'a8765a' }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [-26,-36.2],
      deg: -75.7,
      w: 7.6,
      h: 4.7,
      thick: 5.4,
      arches: [{"u":0.5,"w":3.2,"h":3.7,"head":"round"}],
      slot: 'wall2',
      color: '7d7c5c',
      roof: { type: 'hip', pitch: 22, over: 0.6, slot: 'roof2', color: 'a8765a' }
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'eeece6',
      faces: [
        [[4.9,9.3,-17.1],[6.4,9.3,-17.1],[4.9,10.9,-17.1]],
        [[4.9,9.3,-17.1],[4.9,9.3,-15.600000000000001],[4.9,10.9,-17.1]],
        [[6.4,9.3,-17.1],[4.9,9.3,-15.600000000000001],[4.9,10.9,-17.1]],
        [[20.3,9.3,-17.1],[18.8,9.3,-17.1],[20.3,10.9,-17.1]],
        [[20.3,9.3,-17.1],[20.3,9.3,-15.600000000000001],[20.3,10.9,-17.1]],
        [[18.8,9.3,-17.1],[20.3,9.3,-15.600000000000001],[20.3,10.9,-17.1]],
        [[20.3,9.3,-5.7],[18.8,9.3,-5.7],[20.3,10.9,-5.7]],
        [[20.3,9.3,-5.7],[20.3,9.3,-7.2],[20.3,10.9,-5.7]],
        [[18.8,9.3,-5.7],[20.3,9.3,-7.2],[20.3,10.9,-5.7]],
        [[4.9,9.3,-5.7],[6.4,9.3,-5.7],[4.9,10.9,-5.7]],
        [[4.9,9.3,-5.7],[4.9,9.3,-7.2],[4.9,10.9,-5.7]],
        [[6.4,9.3,-5.7],[4.9,9.3,-7.2],[4.9,10.9,-5.7]]
      ]
    },
    { t: 'window', mass: 0, edge: 8, x: 38.7, y: 2.9, w: 1.5, h: 2.3, head: 'round', surround: 'arch', trim: 'b98a6e' },
    { t: 'door', mass: 0, edge: 2, w: 2.2, h: 2.9, head: 'pointed', surround: 'arch', trim: 'b98a6e', color: '6b4a34' },
    { t: 'door', mass: 0, edge: 8, x: 29, w: 1.6, h: 2.5, surround: 'flat', trim: 'b98a6e', color: '6b4a34' },
    {
      t: 'turned',
      near: 1,
      at: [3.2,2.4],
      slot: 'trim',
      color: 'd9d3c4',
      layers: [[0,1.7],[0.5,1.7],[0.52,1.4],[0.4,0.3],[1.2,0.25],[1.3,0.7],[1.4,0.7]]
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
