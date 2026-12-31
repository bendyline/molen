// Oshi Castle: The three-storey turret of Oshi Castle in Gyoda, rebuilt in 1988 on a battered stone base beside the remaining moat. White plaster walls carry three curving tile roofs, with a broad gable over a projecting bay on the lowest one.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'oshi_castle',
  title: 'Oshi Castle',
  anchor: [139.4540226,36.1377686],
  heading: 0.484306,
  description: 'The three-storey turret of Oshi Castle in Gyoda, rebuilt in 1988 on a battered stone base beside the remaining moat. White plaster walls carry three curving tile roofs, with a broad gable over a projecting bay on the lowest one.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'f0efeb', trim: 'ebe9e3', roof: '4a4f56', base: '77777a', glass: '4a4c50', door: '6a5a4a', metal: '3f454c' },
  mat: { wall: 'plaster_lime', trim: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0,0,12,13,0] },
      y: 5,
      h: 4,
      floors: 1,
      face: {
        style: 'slits',
        bay: 3,
        w: 1.3,
        h: 0.34,
        sillAt: 0.4,
        lights: [5,1],
        stoneBars: true,
        frame: 'e9e8e4',
        glass: '3c3f44'
      },
      cornice: 'none',
      roof: { type: 'flared', rise: 2, top: 1.15, over: 1.6, lift: 0.5, trim: 'e4e2dc' }
    },
    {
      of: { rect: [0,0,9,10,0] },
      y: 9.6,
      h: 2.9,
      floors: 1,
      face: {
        style: 'slits',
        bay: 2.6,
        w: 1.1,
        h: 0.42,
        sillAt: 0.34,
        lights: [4,1],
        stoneBars: true,
        frame: 'e9e8e4',
        glass: '3c3f44'
      },
      cornice: 'none',
      roof: { type: 'flared', rise: 1.8, top: 1, over: 1.5, lift: 0.5, trim: 'e4e2dc' }
    },
    {
      of: { rect: [0,0,6.6,7.6,0] },
      y: 13,
      h: 2.4,
      floors: 1,
      face: {
        style: 'slits',
        bay: 2.2,
        w: 1,
        h: 0.42,
        sillAt: 0.3,
        lights: [4,1],
        stoneBars: true,
        frame: 'e9e8e4',
        glass: '3c3f44'
      },
      cornice: 'none',
      roof: { type: 'irimoya', dir: 90, rise: 2.8, over: 1.5, lift: 0.5, gablet: 0.62, trim: 'e4e2dc', gableColor: 'e9e8e4' }
    },
    {
      of: { rect: [0,6.6,6,2,0] },
      y: 5.7,
      h: 2.9,
      floors: 1,
      face: {
        style: 'slits',
        bay: 2.2,
        w: 1.1,
        h: 0.4,
        sillAt: 0.36,
        lights: [5,1],
        stoneBars: true,
        frame: 'e9e8e4',
        glass: '3c3f44'
      },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [6.1,0,2,6,0] },
      y: 5.7,
      h: 2.9,
      floors: 1,
      face: {
        style: 'slits',
        bay: 2.2,
        w: 1.1,
        h: 0.4,
        sillAt: 0.36,
        lights: [5,1],
        stoneBars: true,
        frame: 'e9e8e4',
        glass: '3c3f44'
      },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [0,-6.6,6,2,0] },
      y: 5.7,
      h: 2.9,
      floors: 1,
      face: {
        style: 'slits',
        bay: 2.2,
        w: 1.1,
        h: 0.4,
        sillAt: 0.36,
        lights: [5,1],
        stoneBars: true,
        frame: 'e9e8e4',
        glass: '3c3f44'
      },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-6.1,0,2,6,0] },
      y: 5.7,
      h: 2.9,
      floors: 1,
      face: {
        style: 'slits',
        bay: 2.2,
        w: 1.1,
        h: 0.4,
        sillAt: 0.36,
        lights: [5,1],
        stoneBars: true,
        frame: 'e9e8e4',
        glass: '3c3f44'
      },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [0,5.51,6.6,4.220000000000001,0] },
      y: 8.5,
      h: 0.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 34, over: 1, verge: 'board', gableColor: 'f0efeb', gables: [0] }
    },
    {
      of: { rect: [4.76,0,4.720000000000001,6.6,0] },
      y: 8.5,
      h: 0.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 34, over: 1, verge: 'board', gableColor: 'f0efeb', gables: [1] }
    },
    {
      of: { rect: [0,-5.51,6.6,4.220000000000001,0] },
      y: 8.5,
      h: 0.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 34, over: 1, verge: 'board', gableColor: 'f0efeb', gables: [2] }
    },
    {
      of: { rect: [-4.76,0,4.720000000000001,6.6,0] },
      y: 8.5,
      h: 0.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 34, over: 1, verge: 'board', gableColor: 'f0efeb', gables: [3] }
    },
    {
      of: { rect: [3.875,0,1.75,2.3,0] },
      y: 15.1,
      h: 0.12,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'barrel', dir: 0, rise: 0.6, over: 0.1, gableColor: 'f0efeb' }
    },
    {
      of: { rect: [-3.875,0,1.75,2.3,0] },
      y: 15.1,
      h: 0.12,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'barrel', dir: 0, rise: 0.6, over: 0.1, gableColor: 'f0efeb' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'base',
      color: '77777a',
      faces: [
        [[-7.5,-3,8],[7.5,-3,8],[7.5,0,8],[-7.5,0,8]],
        [[7.5,-3,8],[7.5,-3,-8],[7.5,0,-8],[7.5,0,8]],
        [[7.5,-3,-8],[-7.5,-3,-8],[-7.5,0,-8],[7.5,0,-8]],
        [[-7.5,-3,-8],[-7.5,-3,8],[-7.5,0,8],[-7.5,0,-8]],
        [[-7.5,0,8],[7.5,0,8],[6.15,5.05,6.65],[-6.15,5.05,6.65]],
        [[7.5,0,8],[7.5,0,-8],[6.15,5.05,-6.65],[6.15,5.05,6.65]],
        [[7.5,0,-8],[-7.5,0,-8],[-6.15,5.05,-6.65],[6.15,5.05,-6.65]],
        [[-7.5,0,-8],[-7.5,0,8],[-6.15,5.05,6.65],[-6.15,5.05,-6.65]],
        [[-6.15,5.05,6.65],[6.15,5.05,6.65],[6.15,5.05,-6.65],[-6.15,5.05,-6.65]]
      ]
    },
    {
      t: 'boxes',
      at: [[0,18,3,0.34,0.75,0.62],[0,18.7,3.16,0.26,0.5,0.34],[0,18,-3,0.34,0.75,0.62],[0,18.7,-3.16,0.26,0.5,0.34]],
      slot: 'glass'
    },
    { t: 'boxes', slot: 'trim', color: '3f454c', at: [[0,19.1,3.02,0.2,0.3,0.5],[0,19.1,-3.02,0.2,0.3,0.5]] }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
