// Richmond River Light: Richmond River Light at Ballina: a very small white rendered tower with a blue plinth and blue finial, a white railed gallery and little domed lantern, with a flat-roofed entrance room in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'richmond_river_light',
  title: 'Richmond River Light',
  anchor: [153.592,-28.867],
  heading: -18,
  description: 'Richmond River Light at Ballina: a very small white rendered tower with a blue plinth and blue finial, a white railed gallery and little domed lantern, with a flat-roofed entrance room in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'f3f2ee', trim: 'e8e6de', roof: '5f6468', base: 'aaa598', glass: '303c45', door: 'e4e2da' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'metal_painted', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-1.5,0.8],[1.5,0.8],[1.5,3.2],[-1.5,3.2]] },
      h: 3,
      floors: 1,
      color: 'f3f2ee',
      face: 'blank',
      base: { h: 0.55, color: '2c4a86' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.15 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 2, w: 0.95, h: 2.2, y: 0.1, color: 'dcdad2' },
    {
      t: 'beacon',
      at: [0,0],
      h: 4.5,
      r: 1.75,
      top: 1.4,
      color: 'f3f2ee',
      marks: [[0,0.55,"2c4a86"]],
      door: false,
      windows: { n: 1, deg: [90,270], from: 2, to: 2.4, w: 0.5, h: 0.9 },
      gallery: { out: 0.55, style: 'corbel', color: 'efeee9' },
      lantern: {
        r: 1.1,
        h: 1.45,
        sill: 0.45,
        n: 8,
        color: 'eeede7',
        roof: 'eeede7',
        top: 'dome',
        rise: 0.75,
        ball: 0.22,
        vane: true
      }
    },
    { t: 'turned', at: [0,0], n: 8, slot: 'trim', color: '2c4a86', layers: [[7.1,0.12],[7.4,0.3],[7.7,0.12]] }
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
