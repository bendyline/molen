// Dharma Drum Mountain: The main halls of Dharma Drum Mountain, the Chan Buddhist monastery and education park: long earth-brown buildings of several storeys under broad, low-pitched dark tiled roofs, with an open columned gateway and wings pierced by square openings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dharma_drum_mountain',
  title: 'Dharma Drum Mountain',
  anchor: [121.61494422,25.24033273],
  heading: -37.606,
  description: 'The main halls of Dharma Drum Mountain, the Chan Buddhist monastery and education park: long earth-brown buildings of several storeys under broad, low-pitched dark tiled roofs, with an open columned gateway and wings pierced by square openings.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -84.1,
    z: -43.2,
    step: 6,
    nx: 24,
    h: [-0.7,0.7,2.1,3.6,4.8,5.6,6.3,6.9,7.6,8.5,9.6,10.4,11,11.7,12.3,12.7,12.9,13,13.2,13.1,12.8,12.4,12,11.4,-1.3,0.1,1.5,2.8,3.6,4.5,5.4,6,6.6,7.4,8.5,9.5,10.3,10.9,11.4,11.7,12.1,12.3,12.2,12,11.9,11.8,11,10.3,-2,-0.6,0.8,1.6,2.5,3.4,4.2,4.7,5.3,6.1,7,8,9.2,10,10.2,10.5,10.9,11.2,10.9,10.7,10.6,10.3,9.8,9.1,-2.7,-1.3,-0.3,0.5,1.4,2.2,2.8,3.4,4,4.5,5.4,6.4,7.5,8.3,8.9,9.2,9.4,9.4,9.4,9.4,9,8.6,8.2,7.7,-3.3,-2.2,-1.4,-0.6,0.3,0.9,1.5,2.1,2.7,3.2,3.8,4.6,5.5,6.2,6.9,7.7,7.5,7.4,7.4,7.5,7.4,6.9,6.5,5.9,-4.1,-3.2,-2.5,-1.6,-0.9,-0.2,0.3,0.8,1.3,1.9,2.4,2.9,3.4,4.1,4.8,5.2,5.4,5.3,5.3,5.3,5.2,5.2,4.7,4.1,-5.1,-4.1,-3.3,-2.6,-1.9,-1.2,-0.7,-0.3,0.1,0.6,1.1,1.3,1.6,2,2.6,2.9,3.1,3.1,3.1,3,3,3,2.7,2.1,-5.9,-4.9,-4.1,-3.6,-2.9,-2.2,-1.8,-1.6,-1.2,-0.7,-0.6,-0.5,-0.2,0.2,0.4,0.7,0.9,0.9,0.8,0.8,0.8,0.8,0.6,0.1,-6.7,-5.7,-5.2,-4.6,-4,-3.4,-3.1,-2.9,-2.6,-2.4,-2.4,-2.3,-2,-1.8,-1.6,-1.3,-1.2,-1.3,-1.4,-1.4,-1.2,-1.1,-1.3,-1.7,-7.6,-7,-6.4,-5.8,-5.2,-5.1,-4.8,-4.4,-4.2,-4.1,-4.1,-4.1,-4,-3.8,-3.6,-3.4,-3.4,-3.5,-3.6,-3.4,-3.1,-2.9,-2.9,-3.4,-8.8,-8.2,-7.6,-7.1,-7,-6.9,-6.6,-6.3,-6.1,-5.9,-5.9,-5.8,-5.8,-5.7,-5.6,-5.5,-5.5,-5.6,-5.6,-5.2,-4.9,-4.6,-4.7,-5,-10.3,-9.5,-8.9,-8.7,-8.7,-8.7,-8.5,-8.3,-8.1,-7.8,-7.6,-7.6,-7.5,-7.5,-7.4,-7.4,-7.4,-7.5,-7.2,-6.9,-6.5,-6.4,-6.5,-6.8,-12,-11.2,-10.5,-10.5,-10.4,-10.4,-10.4,-10.3,-10,-9.8,-9.5,-9.3,-9.2,-9.1,-9,-9.1,-9.2,-9,-8.7,-8.4,-8.1,-8.1,-8.2,-8.4,-13.9,-13.1,-12.6,-12.2,-12.2,-12.2,-12.1,-12.1,-12,-11.6,-11.3,-11.1,-10.9,-10.6,-10.5,-10.5,-10.5,-10.4,-10.2,-9.9,-10,-9.9,-9.8,-10.1,-16,-15.3,-14.7,-14.3,-14,-13.9,-13.9,-13.8,-13.6,-13.4,-13,-12.8,-12.5,-12.1,-11.8,-11.8,-11.9,-11.9,-11.7,-11.8,-11.9,-11.9,-11.8,-12.1,-17.8,-17.3,-16.7,-16.3,-15.9,-15.7,-15.7,-15.5,-15.2,-14.9,-14.6,-14.3,-14,-13.7,-13.4,-13.4,-13.4,-13.4,-13.5,-13.7,-14,-14,-14.1,-14.4,-19.6,-19.1,-18.6,-18.1,-17.7,-17.5,-17.3,-17,-16.7,-16.4,-16.2,-15.9,-15.6,-15.2,-15.3,-15.3,-15.2,-15.2,-15.4,-15.7,-15.9,-16.2,-16.3,-16.6,-21.3,-20.8,-20.4,-19.9,-19.4,-19.1,-18.8,-18.6,-18.3,-18,-17.7,-17.4,-17.1,-17.2,-17.3,-17.3,-17.3,-17.3,-17.4,-17.6,-17.9,-18.2,-18.4,-18.6,-23.1,-22.6,-22.1,-21.7,-21.2,-20.7,-20.4,-20.1,-19.8,-19.5,-19.2,-18.9,-18.8,-19.1,-19.3,-19.5,-19.5,-19.5,-19.5,-19.6,-20.1,-20.4,-20.6,-20.7,-24.9,-24.4,-23.9,-23.5,-23,-22.4,-21.9,-21.6,-21.3,-21,-20.7,-20.5,-20.8,-21,-21.3,-21.5,-21.7,-21.7,-21.8,-22,-22.3,-22.7,-22.9,-22.9,-26.7,-26.2,-25.8,-25.3,-24.8,-24.2,-23.7,-23.2,-22.8,-22.5,-22.2,-22.5,-22.7,-23,-23.2,-23.3,-23.6,-24,-24,-24.2,-24.5,-25,-25.1,-25.2,-28.5,-28,-27.5,-27.1,-26.6,-26.1,-25.5,-24.8,-24.4,-24,-24.1,-24.4,-24.6,-24.9,-24.9,-25,-25.3,-25.7,-26.1,-26.3,-26.6,-27,-27.3,-27.4,-30,-29.8,-29.3,-28.8,-28.3,-27.8,-27,-26.4,-25.9,-25.8,-26.1,-26.3,-26.6,-26.6,-26.6,-26.6,-26.9,-27.3,-27.8,-28.2,-28.8,-29.2,-29.5,-29.6,-31.2,-31.2,-31.1,-30.6,-30.1,-29.3,-28.6,-27.8,-27.4,-27.6,-27.8,-28.2,-28.3,-28.3,-28.3,-28.3,-28.6,-29,-29.5,-30,-30.7,-31.4,-31.8,-31.5,-32.5,-32.4,-32.3,-32.2,-31.7,-30.9,-30.1,-29.4,-29.2,-29.3,-29.5,-29.7,-29.9,-30.1,-30.1,-30,-30.2,-30.6,-31.1,-31.7,-32.4,-33.2,-33.6,-33.3]
  }
};

const design = {
  front: 0,
  tone: { wall: '96705e', trim: 'b49a86', base: '80756a', roof: '584a44', glass: '343438', door: '4a2c24' },
  mat: { wall: 'stucco', base: 'stone_granite', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-0.09999999999999787,-18.2,93.4,38.800000000000004,0] },
      h: 15,
      floors: 4,
      face: { style: 'modern', bay: 4.2, w: 1.9, h: 0.5, frame: '4a3c36' },
      courses: true,
      base: { h: 1, color: '80756a' },
      cornice: 'eaves',
      corniceColor: 'b49a86',
      roof: { type: 'irimoya', rise: 8, over: 1.6, lift: 0.25, color: '584a44', cap: '4a3e3a', gableColor: '96705e' }
    },
    {
      of: { rect: [13.4,10.6,56.400000000000006,18.8,0] },
      h: 11,
      floors: 3,
      face: { style: 'modern', bay: 4.2, w: 1.9, h: 0.5, frame: '4a3c36' },
      courses: true,
      base: { h: 1, color: '80756a' },
      cornice: 'eaves',
      corniceColor: 'b49a86',
      roof: { type: 'irimoya', rise: 5, over: 1.6, lift: 0.25, color: '584a44', cap: '4a3e3a', gableColor: '96705e' }
    },
    {
      of: { rect: [12.4,28.8,39.2,17.6,0] },
      h: 8,
      floors: 2,
      face: { style: 'modern', bay: 4.2, w: 1.9, h: 0.5, frame: '4a3c36' },
      courses: true,
      base: { h: 1, color: '80756a' },
      cornice: 'eaves',
      corniceColor: 'b49a86',
      roof: { type: 'irimoya', rise: 4, over: 1.6, lift: 0.25, color: '584a44', cap: '4a3e3a', gableColor: '96705e' }
    },
    {
      of: { rect: [-63.800000000000004,13,29.200000000000003,56,0] },
      h: 12,
      floors: 3,
      face: { style: 'modern', bay: 4.2, w: 1.9, h: 0.5, frame: '4a3c36' },
      courses: true,
      base: { h: 1, color: '80756a' },
      cornice: 'eaves',
      corniceColor: 'b49a86',
      roof: { type: 'irimoya', rise: 6, over: 1.6, lift: 0.25, color: '584a44', cap: '4a3e3a', gableColor: '96705e' }
    },
    {
      of: { rect: [-44.8,54.9,47.599999999999994,27.799999999999997,0] },
      h: 12,
      floors: 3,
      face: { style: 'modern', bay: 4.2, w: 1.9, h: 0.5, frame: '4a3c36' },
      courses: true,
      base: { h: 1, color: '80756a' },
      cornice: 'eaves',
      corniceColor: 'b49a86',
      roof: { type: 'irimoya', rise: 6, over: 1.6, lift: 0.25, color: '584a44', cap: '4a3e3a', gableColor: '96705e' }
    },
    {
      of: { rect: [-35,26.5,28,29,0] },
      h: 9,
      floors: 2,
      face: { style: 'modern', bay: 4.2, w: 1.9, h: 0.5, frame: '4a3c36' },
      courses: true,
      base: { h: 1, color: '80756a' },
      cornice: 'eaves',
      corniceColor: 'b49a86',
      roof: { type: 'irimoya', rise: 4.5, over: 1.6, lift: 0.25, color: '584a44', cap: '4a3e3a', gableColor: '96705e' }
    },
    {
      of: { rect: [-37.5,79.9,48.2,22.200000000000003,0] },
      h: 9,
      floors: 2,
      face: { style: 'modern', bay: 4.2, w: 1.9, h: 0.5, frame: '4a3c36' },
      courses: true,
      base: { h: 1, color: '80756a' },
      cornice: 'eaves',
      corniceColor: 'b49a86',
      roof: { type: 'irimoya', rise: 4.5, over: 1.6, lift: 0.25, color: '584a44', cap: '4a3e3a', gableColor: '96705e' }
    },
    {
      of: { rect: [6.8,49,7.6,5,0] },
      h: 4.8,
      floors: 1,
      face: { style: 'slits', bay: 2.6, w: 1.6, h: 1.6 },
      cornice: 'band',
      corniceColor: 'b49a86',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [27.2,49,7.600000000000001,5,0] },
      h: 4.8,
      floors: 1,
      face: { style: 'slits', bay: 2.6, w: 1.6, h: 1.6 },
      cornice: 'band',
      corniceColor: 'b49a86',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [17,49,14.399999999999999,6.400000000000006,0] },
      y: 7,
      h: 0.6,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.6, over: 1.5, lift: 0.4, color: '584a44', cap: '4a3e3a', gableColor: '96705e' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      at: [[11.4,0,51,0.7,6.2,0.7],[13.2,0,51,0.7,6.2,0.7],[20.8,0,51,0.7,6.2,0.7],[22.6,0,51,0.7,6.2,0.7]],
      color: '8c5c4c'
    },
    {
      t: 'boxes',
      at: [[11.4,0,47,0.7,6.2,0.7],[13.2,0,47,0.7,6.2,0.7],[20.8,0,47,0.7,6.2,0.7],[22.6,0,47,0.7,6.2,0.7]],
      color: '8c5c4c'
    },
    { t: 'box', at: [17,6.2,49], size: [13,0.8,5], color: '96705e' },
    { t: 'door', mass: 7, edge: 0, w: 2.2, h: 2.6, color: '4a2c24' }
  ],
  eastern: 'cn',
  rafters: '6a4a3c',
  brackets: false,
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
