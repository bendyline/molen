// U.S. Army Museum of Hawaii: Battery Randolph, home of the U.S. Army Museum of Hawaii: a long low concrete coastal battery with open gun decks behind angled parapets at both ends, a raised flat-roofed middle block and a white entrance canopy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'u_s_army_museum_of_hawaii',
  title: 'U.S. Army Museum of Hawaii',
  anchor: [-157.83385186,21.27900047],
  heading: 32.005,
  description: 'Battery Randolph, home of the U.S. Army Museum of Hawaii: a long low concrete coastal battery with open gun decks behind angled parapets at both ends, a raised flat-roofed middle block and a white entrance canopy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-49.49,16.9],[-28.84,15.8],[-24.27,17.87],[11.3,18.6],[18.55,16.04],[39.41,18.43],[59.72,4.74],[60.17,-7.68],[61.17,-10.27],[63.5,-13.37],[63.61,-14.75],[62.02,-15.72],[60.4,-15.7],[60.46,-17.7],[36.93,-18.09],[36.96,-11.21],[-14.36,-11.96],[-14.45,-16.82],[-23.71,-16.94],[-23.71,-14.31],[-29.91,-11.1],[-55.59,-11.78],[-55.72,-10.39],[-63.34,-10.54],[-63.73,7.74]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'b3a185', trim: 'd9d4c6', roof: 'bdb7a8', base: '8f836c', glass: '2b2f31', door: '3a3428' },
  mat: { wall: 'concrete_plain', roof: 'membrane', trim: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 5,
      floors: 1,
      face: { style: 'modern', bay: 5, w: 2, h: 0.34, sillAt: 0.45 },
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [6,1.5,60,21,0] },
      y: 5,
      h: 3.6,
      floors: 1,
      face: { style: 'ribbon', h: 0.42 },
      color: 'bfae90',
      roof: { type: 'flat', parapet: 0.5, coping: 'd9d4c6' }
    },
    {
      of: { rect: [1,-3,26,18,0] },
      y: 8.6,
      h: 0.8,
      floors: 1,
      face: 'blank',
      color: 'd9d4c6',
      roof: { type: 'flat', parapet: 0.2 },
      y2: 0
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-28,15.6],[-49,16.4],[-62,7.4],[-62,-9.6],[-30,-10.4]],
      y: 5,
      h: 2,
      thick: 1.6,
      color: 'b3a185'
    },
    { t: 'wall', path: [[39,17.4],[58.6,4.4],[59.4,-7.6],[62,-14.4],[38,-17]], y: 5, h: 2, thick: 1.6, color: 'b3a185' },
    { t: 'turned', at: [-44,2], color: '8c877a', n: 16, layers: [[5,5],[5.5,5],[5.55,0.1]] },
    { t: 'turned', at: [-44,2], color: '4f5744', n: 10, layers: [[5.5,1.5],[6.7,1.3],[6.75,0.1]] },
    { t: 'rods', color: '3f4637', lines: [[[-44,6.4,2],[-44,8,-4],0.32]] },
    { t: 'turned', at: [49,-2], color: '8c877a', n: 16, layers: [[5,5],[5.5,5],[5.55,0.1]] },
    { t: 'turned', at: [49,-2], color: '4f5744', n: 10, layers: [[5.5,1.5],[6.7,1.3],[6.75,0.1]] },
    { t: 'rods', color: '3f4637', lines: [[[49,6.4,-2],[49,8,-8],0.32]] },
    { t: 'door', mass: 0, edge: 2, u: 0.45, w: 3.2, h: 3 },
    { t: 'relief', mass: 0, edge: 2, u: 0.25, w: 9, y: 3.5, h: 0.7, d: 0.08, color: '3a332a' },
    { t: 'boxes', color: 'ecebe4', at: [[-4,3.1,21.6,7,0.35,6,0]] },
    {
      t: 'sheet',
      color: 'f1f0ea',
      faces: [
        [[-7.5,3.45,18.6],[-7.031088913245536,4.3,18.6],[-7.031088913245536,4.3,24.6],[-7.5,3.45,24.6]],
        [[-7.031088913245536,4.3,18.6],[-5.75,4.922243186433546,18.6],[-5.75,4.922243186433546,24.6],[-7.031088913245536,4.3,24.6]],
        [[-5.75,4.922243186433546,18.6],[-4,5.15,18.6],[-4,5.15,24.6],[-5.75,4.922243186433546,24.6]],
        [[-4,5.15,18.6],[-2.250000000000001,4.922243186433546,18.6],[-2.250000000000001,4.922243186433546,24.6],[-4,5.15,24.6]],
        [[-2.250000000000001,4.922243186433546,18.6],[-0.9689110867544644,4.3,18.6],[-0.9689110867544644,4.3,24.6],[-2.250000000000001,4.922243186433546,24.6]],
        [[-0.9689110867544644,4.3,18.6],[-0.5,3.45,18.6],[-0.5,3.45,24.6],[-0.9689110867544644,4.3,24.6]]
      ]
    },
    {
      t: 'rods',
      color: '35524a',
      lines: [
        [[-7.2,0,18.9],[-7.2,3.2,18.9],0.12],
        [[-7.2,0,24.3],[-7.2,3.2,24.3],0.12],
        [[-0.8,0,18.9],[-0.8,3.2,18.9],0.12],
        [[-0.8,0,24.3],[-0.8,3.2,24.3],0.12]
      ]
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
